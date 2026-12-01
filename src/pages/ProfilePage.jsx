import { useAuth } from '../context/AuthContext'
import { useUserPlaylists } from '../hooks/useUserPlaylists'
import { useReceivedShares } from '../hooks/useReceivedShares'
import PlaylistCard from '../components/PlaylistCard'
import { LoadingState } from '../components/States'

function StateSvg({ children }) {
  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

const HeadphonesIcon = () => (
  <StateSvg>
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3" y="14" width="4.5" height="7" rx="1.6" />
    <rect x="16.5" y="14" width="4.5" height="7" rx="1.6" />
  </StateSvg>
)

const InboxIcon = () => (
  <StateSvg>
    <path d="M3 13l3-8h12l3 8" />
    <path d="M3 13v6a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-6" />
    <path d="M3 13h5l1.5 2.5h5L16 13h5" />
  </StateSvg>
)

export default function ProfilePage() {
  const {
    user,
    logout,
    connectSpotify,
    disconnectSpotify,
    spotifyConnected,
    spotifyUser,
    tokensLoading,
    error,
    clearError,
  } = useAuth()

  const { playlists, loading: playlistsLoading } = useUserPlaylists()
  const { shares, loading: sharesLoading } = useReceivedShares()

  return (
    <section className="view">
      <header className="view-header">
        <h1 className="view-title">Profile</h1>
        <p className="view-sub">
          Your account and Spotify connection live here.
        </p>
      </header>

      {error && (
        <div className="auth-error profile-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="profile-error-close"
            onClick={clearError}
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      )}

      <div className="profile-card">
        <div className="profile-card-head">
          <span className="profile-card-brand">
            <span className="brand-dot" />
            Tunescape ID
          </span>
          <span
            className={`profile-card-status ${spotifyConnected ? 'is-on' : ''}`}
          >
            {tokensLoading
              ? 'Checking…'
              : spotifyConnected
                ? 'Spotify linked'
                : 'Not linked'}
          </span>
        </div>
        <div className="profile-row">
          <span>Email</span>
          <strong>{user?.email || '—'}</strong>
        </div>
        <div className="profile-row">
          <span>UID</span>
          <code>{user?.uid}</code>
        </div>
        <div className="profile-row">
          <span>Display name</span>
          <strong>{user?.displayName || '—'}</strong>
        </div>
      </div>

      <div className="profile-actions">
        {tokensLoading ? (
          <p className="profile-spotify-note muted">
            Checking Spotify connection…
          </p>
        ) : !spotifyConnected ? null : (
          <p className="profile-spotify-note muted">
            Spotify connected as{' '}
            <strong>{spotifyUser?.display_name || 'listener'}</strong>. This
            Spotify account is linked to this Tunescape account only.
          </p>
        )}

        <div className="profile-buttons">
          {!tokensLoading && !spotifyConnected && (
            <button className="btn btn-spotify" onClick={connectSpotify}>
              Connect Spotify
            </button>
          )}
          {!tokensLoading && spotifyConnected && (
            <button
              className="btn btn-ghost btn-disconnect"
              onClick={disconnectSpotify}
            >
              Disconnect Spotify
            </button>
          )}
          <button className="btn btn-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <div className="profile-section">
        <h2 className="ab-section-title">My Created Playlists</h2>

        {playlistsLoading ? (
          <LoadingState label="Loading your playlists…" />
        ) : playlists.length === 0 ? (
          <div className="state state-empty">
            <div className="state-icon">
              <HeadphonesIcon />
            </div>
            <p className="state-label">No playlists created yet.</p>
            <p className="state-hint">
              Head over to the Builder to create your first mix!
            </p>
          </div>
        ) : (
          <div className="profile-grid">
            {playlists.map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        )}
      </div>

      <div className="profile-section profile-section--shared">
        <h2 className="ab-section-title">Shared With Me</h2>

        {sharesLoading ? (
          <LoadingState label="Loading shared playlists…" />
        ) : shares.length === 0 ? (
          <div className="state state-empty">
            <div className="state-icon">
              <InboxIcon />
            </div>
            <p className="state-label">Nothing shared yet.</p>
            <p className="state-hint">
              When a friend shares a playlist, it will appear here.
            </p>
          </div>
        ) : (
          <div className="profile-grid">
            {shares.map((share) => (
              <div
                key={share.id}
                className="playlist-card-container playlist-card--shared"
              >
                <div className="playlist-header">
                  <img
                    src={
                      share.playlistCover
                        ? `data:image/jpeg;base64,${share.playlistCover}`
                        : 'https://community.spotify.com/t5/image/serverpage/image-id/25294i2836BD1C1A31BDF2/image-size/original?v=1.0&px=-1'
                    }
                    alt={share.playlistName}
                    className="playlist-cover"
                  />
                  <div className="playlist-info">
                    <div className="share-tag-row">
                      <span className="tag">From {share.senderName}</span>
                    </div>
                    <h3 className="playlist-title">{share.playlistName}</h3>
                    <p className="playlist-meta">
                      {share.trackCount} tracks •{' '}
                      {share.createdAt.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="playlist-actions">
                    <a
                      href={share.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary"
                    >
                      Open
                    </a>
                  </div>
                </div>

                <div className="playlist-embed-wrapper">
                  <iframe
                    title={`Spotify Player for ${share.playlistName}`}
                    src={share.embedUrl}
                    width="100%"
                    height="152"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}