import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useNotifications } from '../hooks/useNotifications'

export default function NotificationBell() {
  const { notifications, unreadCount } = useNotifications()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="notif-wrapper" ref={dropdownRef}>
      <button 
        className="notif-bell"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notif-dropdown">
          <h4 className="notif-title">Notifications</h4>
          
          {notifications.length === 0 ? (
            <p className="muted" style={{ margin: 0, fontSize: '14px', textAlign: 'center' }}>
              No new notifications.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
              {notifications.map(notif => (
                <Link 
                  key={notif.id} 
                  to="/profile" 
                  className={`notif-item ${notif.read ? 'read' : 'unread'}`}
                  onClick={async () => {
                    setIsOpen(false)
                    if (!notif.read) {
                      try {
                        await updateDoc(doc(db, 'shares', notif.id), { read: true })
                      } catch (err) {
                        console.error('Failed to mark as read', err)
                      }
                    }
                  }}
                >
                  <strong>{notif.senderName}</strong> shared a playlist!
                  <div className="notif-meta">{notif.playlistName}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}