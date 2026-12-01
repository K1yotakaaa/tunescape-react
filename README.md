# Tunescape

Tunescape is a serverless, frontend-only React Single Page Application (SPA) that acts as an "on-demand Spotify Wrapped." Because the application is fully deployed on Vercel (without a custom backend), it relies on a combination of the Spotify Web API, the ReccoBeats API, and Firebase (Auth & Firestore) to manage data, authentication, and real-time social features.

---

## 1. System Architecture & Data Sources

### A. Spotify Web API (Primary Data)

The Spotify API is the core of the application, handling authentication, track metadata, and playlist creation.

**Authentication (OAuth 2.0 PKCE):** Since there is no backend to store a client secret, the app uses the Proof Key for Code Exchange (PKCE) flow. Tokens are managed globally via a custom Redux `authSlice` and stored securely in Firestore (per user) to allow silent refreshes without re-login.

**Scopes Requested:**

- `user-top-read`, `user-read-private`, `user-read-email`
- `playlist-modify-private`, `playlist-modify-public`
- `ugc-image-upload` (required for custom playlist posters)

**Endpoints Used:**

| Request Type | Endpoint | Description |
|---|---|---|
| `GET` | `/v1/me` | Fetches the user's profile (display name, avatar). |
| `GET` | `/v1/me/top/tracks?limit=50&time_range={range}` | Fetches top tracks across three ranges (`short_term`, `medium_term`, `long_term`). |
| `POST` | `/v1/me/playlists` | Creates a new empty playlist on the user's account. |
| `POST` | `/v1/playlists/{id}/items` | Adds tracks to the newly created playlist (batched in groups of 100). |
| `PUT` | `/v1/playlists/{id}/images` | Uploads a Base64-encoded JPEG image as the playlist cover. |

**Data Merging:** A single track can appear in multiple time ranges. The app deduplicates results by the track's `id` and injects a custom `ranges` array (e.g., `["short_term", "long_term"]`) so the UI can dynamically filter without re-fetching.

### B. ReccoBeats API (Enrichment Data)

Spotify deprecated the `/audio-features` endpoint for new applications in November 2024. To replace the lost data and power the "Audio DNA" (Danceability, Energy, Valence, Acousticness), the app uses ReccoBeats.

- **Batch Limits:** The API has a maximum of 40 IDs per request. The app automatically chunks larger arrays to respect this.
- **URL Parsing:** Because ReccoBeats does not return the original Spotify ID directly, the app parses it from the `href` string provided in the response.
- **Graceful Degradation:** If a track is not found in ReccoBeats (404), the app skips it and renders the UI for the tracks that were found.

### C. Firebase (Backend-as-a-Service)

Since the app is serverless, Firebase handles the database, user profiles, and social interactions.

**Firebase Auth:** Handles email/password and Google OAuth.

**Firestore Collections:**

| Collection | Description |
|---|---|
| `users/{uid}` | Stores `displayName`, `email`, `photoURL` (synced from Spotify). |
| `users/{uid}/playlists` | Stores user-created playlists (name, embed URL, base64 cover). |
| `users/{uid}/integrations/spotify` | Stores the encrypted Spotify refresh tokens. |
| `spotifyLinks/{spotifyId}` | A transaction-safe collection ensuring one Spotify account is only linked to one Tunescape account. |
| `invites/{code}` | Temporary 6-character codes for adding friends. |
| `friendships/{uid1_uid2}` | Maps friendships between two users. |
| `shares/{shareId}` | Stores playlist sharing data and notification read states. |

---

## 2. Feature Breakdown & Data Flow

### The Playlist Builder

1. User selects tracks from their deduplicated Top Tracks list (managed via Redux `playlistSlice`).
2. User enters a Name, Description, and uploads an image.
3. React converts the image to Base64 and strips the metadata.
4. App calls `POST /me/playlists` to create the playlist.
5. App calls `POST /playlists/{id}/items` to add the tracks.
6. App calls `PUT /playlists/{id}/images` to upload the cover.
7. The playlist metadata is saved to Firestore so the user can view it on their Profile without leaving the app.

### Friends System (Invite Links)

1. User A clicks "Generate Invite Link" on the Friends page. A random 6-character code is generated and saved to the `invites` collection.
2. User A shares the link (`/invite/ABC123`).
3. User B clicks the link. React reads the `invites` document, fetches User A's `uid`, and creates a new document in the `friendships` collection with both UIDs.
4. The invite code is deleted to prevent reuse.

### Playlist Sharing & Real-Time Notifications

1. User A clicks "Share" on one of their playlists. A modal opens showing their friends list.
2. User A selects User B. React writes a new document to the `shares` collection.
3. **Real-time updates:** User B's browser has an `onSnapshot` listener active (via the `useNotifications` hook). The moment the document is written, User B's NavBar instantly shows a red badge with a `1`.
4. User B clicks the notification, which marks the document as `read: true` and navigates them to the Profile page where the shared playlist is embedded.
5. **24-Hour Expiry:** The notification hook calculates the age of each notification. Any notification older than 24 hours is automatically deleted from Firestore in the background.

---

## 3. Error Handling & Resilience

- **AbortController:** Every API fetch is tied to an `AbortController`. If the user navigates away before the fetch resolves, the request is aborted, preventing React memory leaks and race conditions.
- **Four UI States:** The UI explicitly handles Loading, Error (with a retry button), Empty (e.g., no friends yet), and Success states for every data source.
- **Firestore Transactions:** The Spotify linking process uses a Firestore `runTransaction`. If two users try to link the same Spotify account at the exact same millisecond, the database blocks one of them, preventing data corruption.
- **Duplicate Share Prevention:** The `sharePlaylist` service queries Firestore to check if that exact playlist ID has already been sent to that exact friend. If it exists, it throws an error, which the UI displays as "You have already sent this playlist to this friend."

---

## 4. State Management (Redux Toolkit)

The app uses Redux Toolkit for global state, replacing the older React Context implementation to prevent unnecessary app-wide re-renders.

- **`authSlice`:** Manages Firebase user state, login/signup thunks, and error messages.
- **`playlistSlice`:** Manages the selected track URIs, playlist name, description, cover image, and the async creation thunk.
- **`tracksSlice` & `favoritesSlice`:** Manage the fetched Spotify data and local favorites.
- **TanStack Query:** Used in parallel with Redux for caching API requests (e.g., `useTopTracks`, `useFriends`) and handling background refetching.

---

## 5. Read-Only Demo Mode (Sandbox)

To ensure the application can be reviewed without requiring a Spotify Developer whitelist, the app includes a Demo Mode.

- **Bypassing Network:** API fetching hooks detect `demoMode` and bypass network requests, loading a static `demo-tracks.json` file instead.
- **Strict Sandboxing:** Demo mode is strictly read-only. Reviewers cannot create playlists, connect Spotify, or modify real accounts.
- **Storage Isolation:** Favorites in Demo Mode are stored in a separate `localStorage` namespace (`tunescape_favorites_demo`) so they don't pollute real user data (`tunescape_favorites_real`).

---

## 6. Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, React Router v6 |
| **State** | Redux Toolkit, TanStack Query |
| **Styling** | Pure CSS (Neo-brutalist design system with custom variables) |
| **Backend-as-a-Service** | Firebase Auth, Firestore |
| **Deployment** | Vercel (with auto-deployments on `main` branch pushes) |