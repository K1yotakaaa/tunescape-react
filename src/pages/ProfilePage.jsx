import { useAuth } from '../context/AuthContext'
import { useUserPlaylists } from '../hooks/useUserPlaylists'
import PlaylistCard from '../components/PlaylistCard'
import { LoadingState } from '../components/States'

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

  return (
    <section className="view">
      <header className="view-header">
        <h1 className="view-title">Profile</h1>
        <p className="view-sub">
          Your account and Spotify connection live here.
        </p>
      </header>

      {error && (
        <div
          className="auth-error"
          role="alert"
          style={{
            maxWidth: 620,
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: '20px',
          }}
        >
          <span style={{ minWidth: 0, wordBreak: 'break-word' }}>{error}</span>
          <button
            type="button"
            onClick={clearError}
            aria-label="Dismiss"
            style={{
              background: 'none',
              border: 0,
              cursor: 'pointer',
              fontWeight: 800,
              color: 'inherit',
            }}
          >
            ✕
          </button>
        </div>
      )}

      <div className="profile-card">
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
          <p className="muted" style={{ margin: 0 }}>
            Checking Spotify connection…
          </p>
        ) : !spotifyConnected ? (
          <button className="btn btn-spotify" onClick={connectSpotify}>
            Connect Spotify
          </button>
        ) : (
          <>
            <p className="muted" style={{ margin: 0 }}>
              Spotify connected as{' '}
              <strong>{spotifyUser?.display_name || 'listener'}</strong>. This
              Spotify account is linked to this Tunescape account only.
            </p>
            <button className="btn btn-ghost" onClick={disconnectSpotify}>
              Disconnect Spotify
            </button>
          </>
        )}
        <button className="btn btn-ghost" onClick={logout}>
          Logout
        </button>
      </div>

      <div style={{ marginTop: '48px' }}>
        <h2 className="ab-section-title">My Created Playlists</h2>
        
        {playlistsLoading ? (
          <LoadingState label="Loading your playlists…" />
        ) : playlists.length === 0 ? (
          <div className="state state-empty">
            <div className="state-icon">🎧</div>
            <p className="state-label">No playlists created yet.</p>
            <p className="state-hint">Head over to the Builder to create your first mix!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {playlists.map(playlist => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}