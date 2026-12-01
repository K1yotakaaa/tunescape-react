import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useAuth } from '../context/AuthContext'
import { useTopTracks } from '../hooks/useTopTracks'
import { 
  toggleTrackUri, 
  setPlaylistName,
  setPlaylistDescription,
  setPlaylistCover,
  createSpotifyPlaylist,
  clearPlaylistError
} from '../store/slices/playlistSlice'
import { LoadingState, ErrorState } from '../components/States'
import TrackRow from '../components/TrackRow'

export default function PlaylistBuilderPage() {
  const dispatch = useDispatch()
  const { getValidToken, spotifyUser, demoMode, user } = useAuth()
  
  const { tracks, loading, error } = useTopTracks()
  
  const { 
    selectedUris, 
    playlistName, 
    playlistDescription,
    playlistCover,
    isCreating, 
    createdPlaylist, 
    error: playlistError 
  } = useSelector((state) => state.playlist)

  const handleToggleTrack = (track) => {
    const uri = `spotify:track:${track.id}`
    dispatch(toggleTrackUri(uri))
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 256 * 1024) {
      alert('Image is too large. Spotify requires covers under 256KB.')
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64String = reader.result.split(',')[1]
      dispatch(setPlaylistCover(base64String))
    }
    reader.readAsDataURL(file)
  }

  const handleCreate = async () => {
    if (!playlistName.trim()) return alert('Please enter a playlist name')
    
    const token = await getValidToken()
    if (!token || !user) return alert('Spotify or User not connected')

    dispatch(createSpotifyPlaylist({
      token,
      spotifyUserId: spotifyUser.id,
      uid: user.uid,
      name: playlistName,
      description: playlistDescription,
      coverBase64: playlistCover,
      uris: selectedUris
    }))
  }

  if (loading) return <LoadingState label="Loading your top tracks…" />
  if (error) return <ErrorState message={error} />
  if (demoMode) return <div className="demo-banner">Log in to create playlists.</div>

  return (
    <section className="view">
      <header className="view-header">
        <h1 className="view-title">Playlist Builder</h1>
        <p className="view-sub">
          Select your favorite tracks and export them directly to Spotify.
        </p>
      </header>

      {playlistError && (
        <div className="auth-error" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between' }}>
          <span>⚠️ {playlistError}</span>
          <button onClick={() => dispatch(clearPlaylistError())} style={{ background: 'none', border: 0, cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
        </div>
      )}

      {createdPlaylist ? (
        <div className="report-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div className="report-icon">🎉</div>
          <h2>Playlist Created!</h2>
          <p>Your playlist "{createdPlaylist.name}" is ready on Spotify.</p>
          <a 
            href={createdPlaylist.external_urls.spotify} 
            target="_blank" 
            rel="noreferrer" 
            className="btn btn-primary"
            style={{ marginBottom: '16px', display: 'inline-block' }}
          >
            Open in Spotify
          </a>
          <iframe
            title="Spotify Embed"
            src={`https://open.spotify.com/embed/playlist/${createdPlaylist.id}?utm_source=generator&theme=0`}
            width="100%"
            height="352"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            style={{ borderRadius: '12px', marginTop: '16px' }}
          />
        </div>
      ) : (
        <div className="favorites-layout">
          <div className="favorite-form">
            <h3 className="form-title">Create Playlist</h3>
            
            <label className="form-field">
              <span>Playlist Name</span>
              <input 
                type="text" 
                className="input" 
                placeholder="My Awesome Mix"
                value={playlistName}
                onChange={(e) => dispatch(setPlaylistName(e.target.value))}
                disabled={isCreating}
              />
            </label>

            <label className="form-field">
              <span>Description (Optional)</span>
              <textarea 
                className="input textarea" 
                placeholder="A mix for late night drives..."
                value={playlistDescription}
                onChange={(e) => dispatch(setPlaylistDescription(e.target.value))}
                disabled={isCreating}
                rows={2}
              />
            </label>

            <div className="form-field">
              <span>Cover Image (Optional, max 256KB)</span>
              
              <input 
                type="file" 
                id="cover-upload"
                accept="image/jpeg, image/png"
                onChange={handleImageUpload}
                disabled={isCreating}
                style={{ display: 'none' }} 
              />
              
              <label 
                htmlFor="cover-upload" 
                className="upload-btn"
                style={{ 
                  opacity: isCreating ? 0.5 : 1, 
                  cursor: isCreating ? 'not-allowed' : 'pointer' 
                }}
              >
                {playlistCover ? '✓ Image Selected (Click to change)' : '📁 Choose an Image'}
              </label>

              {playlistCover && (
                <img 
                  src={`data:image/jpeg;base64,${playlistCover}`} 
                  alt="Cover Preview" 
                  className="upload-preview"
                />
              )}
            </div>

            <p className="muted">
              {selectedUris.length} tracks selected
            </p>

            <button 
              className="btn btn-primary" 
              onClick={handleCreate}
              disabled={isCreating || selectedUris.length === 0 || !playlistName.trim()}
            >
              {isCreating ? 'Creating…' : 'Create on Spotify'}
            </button>
          </div>

          <div>
            <div className="track-list">
              {tracks.map((track, i) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  rank={i + 1}
                  isSelectable={true}
                  isSelected={selectedUris.includes(`spotify:track:${track.id}`)}
                  onClick={() => handleToggleTrack(track)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}