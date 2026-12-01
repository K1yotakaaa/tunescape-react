# Tunescape

**Tunescape** is a serverless, frontend-only React Single Page Application (SPA) that acts as an "on-demand Spotify Wrapped." Because the application is fully deployed on Vercel (without a custom backend), it relies on a combination of the Spotify Web API, the ReccoBeats API, and Firebase (Auth & Firestore) to manage data, authentication, and real-time social features.

---

## Implemented Features

- **Spotify Analytics:** View your Top Tracks across 3 time ranges (4 weeks, 6 months, all-time) with deduplicated data.
- **Audio DNA (ReccoBeats):** Deep analysis of your music taste (Danceability, Energy, Valence, Acousticness) powered by ReccoBeats.
- **Playlist Builder:** Create custom Spotify playlists directly from the app. Select tracks, add custom names, descriptions, and upload Base64-encoded cover images.
- **Friends System:** Generate unique invite links to connect with other users on the platform.
- **Playlist Sharing:** Share your created playlists with friends directly through the app.
- **Real-Time Notifications:** A live Firestore listener powers a Notification Bell. The moment a friend shares a playlist, a red badge appears instantly. Notifications auto-expire after 24 hours.
- **PDF Export:** Generate and download a shareable PDF report of your music statistics.
- **Read-Only Demo Mode:** A fully functional sandbox mode for reviewers who don't have a Spotify Developer whitelist.

---

## Local Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- A Spotify Developer Account
- A Firebase Project (with Firestore and Authentication enabled)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/tunescape-react.git
cd tunescape-react
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env` file in the root of the project and add the following variables:

```env
# Spotify API (From your Spotify Developer Dashboard)
VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id
VITE_SPOTIFY_REDIRECT_URI=http://127.0.0.1:5173/callback

# Firebase Configuration (From your Firebase Console -> Project Settings)
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

> **Note:** When deploying to production on Vercel, change `VITE_SPOTIFY_REDIRECT_URI` to your production URL, e.g., `https://your-domain.vercel.app/callback`.

### 4. Spotify Dashboard Configuration

1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).
2. Open your app settings.
3. Add the following to **Redirect URIs**:
   - `http://127.0.0.1:5173/callback` (for local development)
   - `https://your-domain.vercel.app/callback` (for production)

### 5. Run the App

```bash
npm run dev
```

The app will be available at `http://127.0.0.1:5173`.

---

## 1. System Architecture & Data Sources

### A. Spotify Web API (Primary Data)

The Spotify API is the core of the application, handling authentication, track metadata, and playlist creation.

**Authentication (OAuth 2.0 PKCE):** Since there is no backend to store a client secret, the app uses the Proof Key for Code Exchange (PKCE) flow. Tokens are managed globally via a custom Redux `authSlice` and stored securely in Firestore (per user) to allow silent refreshes without re-login.

**Scopes Requested:** `user-top-read`, `user-read-private`, `user-read-email`, `playlist-modify-private`, `playlist-modify-public`, `ugc-image-upload`.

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