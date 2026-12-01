import { useState } from 'react'
import { useFriends } from '../hooks/useFriends'
import { sharePlaylist } from '../services/shareService'
import { useAuth } from '../context/AuthContext'
import { LoadingState } from './States'

export default function ShareModal({ playlist, onClose }) {
  const { user, spotifyUser } = useAuth()
  const { friends, loading } = useFriends()
  const [isSharing, setIsSharing] = useState(false)
  const [sharedStatus, setSharedStatus] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleShare = async (friendUid) => {
    setIsSharing(true)
    setSharedStatus('')
    setErrorMessage('')
    
    try {
      await sharePlaylist({
        senderId: user.uid,
        senderName: spotifyUser?.display_name || user.displayName || 'A friend',
        receiverId: friendUid,
        playlist: playlist
      })
      setSharedStatus('success')
      setTimeout(() => {
        setSharedStatus('')
        onClose()
      }, 1500)
    } catch (err) {
      if (err.message === 'ALREADY_SHARED') {
        setErrorMessage('You have already sent this playlist to this friend.')
      } else {
        console.error(err)
        setErrorMessage('Failed to share. Please try again.')
      }
      setSharedStatus('error')
    }
    setIsSharing(false)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', display: 'block', padding: '32px' }}>
        <button className="modal-close" onClick={onClose}>✕</button>
        
        <h2 className="detail-title">Share Playlist</h2>
        <p className="muted" style={{ marginBottom: '20px' }}>Send "{playlist.name}" to a friend</p>

        {loading ? (
          <LoadingState label="Loading friends…" />
        ) : friends.length === 0 ? (
          <p className="muted">You don't have any friends yet. Go to the Friends page to add some!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '300px', overflowY: 'auto' }}>
            {friends.map(friend => (
              <button 
                key={friend.uid}
                className="favorite-row"
                onClick={() => handleShare(friend.uid)}
                disabled={isSharing}
                style={{ border: '1px solid var(--line)', background: 'var(--ink-3)' }}
              >
                <div className="user-avatar" style={{ width: '32px', height: '32px', fontSize: '14px' }}>
                  {friend.photoURL ? <img src={friend.photoURL} alt="" /> : friend.displayName?.[0]}
                </div>
                <div className="fav-name" style={{ flex: 1, textAlign: 'left', marginLeft: '10px', fontSize: '14px' }}>
                  {friend.displayName}
                </div>
                <span style={{ color: 'var(--green)', fontWeight: 'bold' }}>Send →</span>
              </button>
            ))}
          </div>
        )}

        {sharedStatus === 'success' && (
          <p style={{ color: 'var(--green)', marginTop: '16px', fontWeight: 'bold' }}>✓ Playlist shared!</p>
        )}
        
        {sharedStatus === 'error' && (
          <div className="auth-error" style={{ marginTop: '16px', marginBottom: 0 }}>
            ⚠️ {errorMessage}
          </div>
        )}
      </div>
    </div>
  )
}