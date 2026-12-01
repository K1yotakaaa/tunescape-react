import { useAuth } from '../context/AuthContext'
import { useUserPlaylists } from '../hooks/useUserPlaylists'
import { useReceivedShares } from '../hooks/useReceivedShares'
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

      <div style={{ marginTop: '48px' }}>
        <h2 className="ab-section-title" style={{ color: 'var(--lilac)' }}>Shared With Me</h2>
        
        {sharesLoading ? (
          <LoadingState label="Loading shared playlists…" />
        ) : shares.length === 0 ? (
          <div className="state state-empty">
            <div className="state-icon">📩</div>
            <p className="state-label">Nothing shared yet.</p>
            <p className="state-hint">When a friend shares a playlist, it will appear here.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {shares.map(share => (
              <div key={share.id} className="playlist-card-container" style={{ borderColor: 'var(--lilac)' }}>
                <div className="playlist-header">
                  <img 
                    src={share.playlistCover ? `data:image/jpeg;base64,${share.playlistCover}` : 'https://community.spotify.com/t5/image/serverpage/image-id/25294i2836BD1C1A31BDF2/image-size/original?v=1.0&px=-1'} 
                    alt={share.playlistName} 
                    className="playlist-cover" 
                  />
                  <div className="playlist-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="tag" style={{ background: 'var(--lilac)', color: 'var(--ink)', borderColor: 'var(--lilac)' }}>
                        From {share.senderName}
                      </span>
                    </div>
                    <h3 className="playlist-title">{share.playlistName}</h3>
                    <p className="playlist-meta">
                      {share.trackCount} tracks • {share.createdAt.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="playlist-actions">
                    <a 
                      href={share.externalUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="btn btn-primary"
                      style={{ background: 'var(--lilac)', borderColor: 'var(--lilac)' }}
                    >
                      Open
                    </a>
                  </div>
                </div>
                
                <div className="playlist-embed-wrapper" style={{ marginTop: '12px' }}>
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