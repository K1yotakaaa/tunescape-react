import { useState } from 'react'
import ShareModal from './ShareModal'

export default function PlaylistCard({ playlist }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isShareOpen, setIsShareOpen] = useState(false)

  const coverImage = playlist.coverBase64 
    ? `data:image/jpeg;base64,${playlist.coverBase64}`
    : 'https://community.spotify.com/t5/image/serverpage/image-id/25294i2836BD1C1A31BDF2/image-size/original?v=1.0&px=-1'

  return (
    <div className="playlist-card-container">
      <div className="playlist-header">
        <img src={coverImage} alt={playlist.name} className="playlist-cover" />
        
        <div className="playlist-info">
          <h3 className="playlist-title">{playlist.name}</h3>
          <p className="playlist-meta">
            {playlist.trackCount} tracks • {playlist.createdAt.toLocaleDateString()}
          </p>
          {playlist.description && (
            <p className="playlist-desc">"{playlist.description}"</p>
          )}
        </div>

        <div className="playlist-actions" style={{ gap: '8px' }}>
          <button 
            className="btn btn-primary" 
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Hide Player' : 'Play'}
          </button>

          <button 
            className="btn btn-ghost" 
            onClick={() => setIsShareOpen(true)}
            style={{ border: '1px solid var(--line)', padding: '8px 12px' }}
          >
            Share
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="playlist-embed-wrapper">
          <iframe
            title={`Spotify Player for ${playlist.name}`}
            src={playlist.embedUrl}
            width="100%"
            height="152"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      )}

      {isShareOpen && (
        <ShareModal playlist={playlist} onClose={() => setIsShareOpen(false)} />
      )}
    </div>
  )
}