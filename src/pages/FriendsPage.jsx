import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useFriends } from '../hooks/useFriends'
import { createInvite } from '../services/friendsService'
import { LoadingState } from '../components/States'

export default function FriendsPage() {
  const { user } = useAuth()
  const { friends, loading } = useFriends()
  const [inviteCode, setInviteCode] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerateInvite = async () => {
    setIsGenerating(true)
    try {
      const code = await createInvite(user.uid)
      setInviteCode(code)
    } catch (err) {
      alert('Failed to generate invite')
    }
    setIsGenerating(false)
  }

  const copyToClipboard = () => {
    const url = `${window.location.origin}/invite/${inviteCode}`
    navigator.clipboard.writeText(url)
    alert('Invite link copied to clipboard!')
  }

  return (
    <section className="view">
      <header className="view-header">
        <h1 className="view-title">Friends</h1>
        <p className="view-sub">Connect with others and share your music taste.</p>
      </header>

      <div className="profile-card" style={{ marginBottom: '32px' }}>
        <div className="profile-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <span>Invite a Friend</span>
          <p className="muted" style={{ margin: '8px 0 16px' }}>
            Generate a link and send it to your friend. When they click it, you'll be connected.
          </p>
          
          {!inviteCode ? (
            <button 
              className="btn btn-primary" 
              onClick={handleGenerateInvite}
              disabled={isGenerating}
            >
              {isGenerating ? 'Generating…' : 'Generate Invite Link'}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '12px', width: '100%', alignItems: 'center' }}>
              <input 
                type="text" 
                className="input" 
                value={`${window.location.origin}/invite/${inviteCode}`} 
                readOnly 
              />
              <button className="btn btn-primary" onClick={copyToClipboard}>
                Copy
              </button>
            </div>
          )}
        </div>
      </div>

      <h2 className="ab-section-title">My Friends</h2>
      
      {loading ? (
        <LoadingState label="Loading friends…" />
      ) : friends.length === 0 ? (
        <div className="state state-empty">
          <div className="state-icon">👋</div>
          <p className="state-label">No friends yet.</p>
          <p className="state-hint">Generate an invite link above to add someone!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {friends.map(friend => (
            <div key={friend.uid} className="favorite-row" style={{ padding: '16px', cursor: 'default' }}>
              
              <div className="user-avatar" style={{ width: '48px', height: '48px', fontSize: '20px' }}>
                {friend.photoURL ? (
                  <img src={friend.photoURL} alt={friend.displayName} />
                ) : (
                  friend.displayName ? friend.displayName[0].toUpperCase() : '?'
                )}
              </div>

              <div className="fav-body">
                <div className="fav-name">{friend.displayName || 'Music Lover'}</div>
                <div className="fav-artist">{friend.email || 'No email'}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}