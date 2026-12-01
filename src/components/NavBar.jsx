import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { NetworkBadge } from './ConnectivityIndicator'
import NotificationBell from './NotificationBell'

function Svg({ children }) {
  return (
    <svg
      width="20"
      height="20"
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

const HomeIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="9.5" />
    <circle cx="12" cy="12" r="5.5" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </Svg>
)

const AboutIcon = () => (
  <Svg>
    <rect x="2.5" y="5" width="19" height="14" rx="3" />
    <circle cx="8.5" cy="11" r="2" />
    <circle cx="15.5" cy="11" r="2" />
    <path d="M7 19l1.6-3h6.8L17 19" />
  </Svg>
)

const TracksIcon = () => (
  <Svg>
    <path d="M9 18V5l12-2v13" />
    <path d="M9 9l12-2" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </Svg>
)

const FavoritesIcon = () => (
  <Svg>
    <path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z" />
  </Svg>
)

const BuilderIcon = () => (
  <Svg>
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3" y="14" width="4.5" height="7" rx="1.6" />
    <rect x="16.5" y="14" width="4.5" height="7" rx="1.6" />
  </Svg>
)

const FriendsIcon = () => (
  <Svg>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
    <circle cx="17.5" cy="9" r="2.5" />
    <path d="M17 14.4c2.7.2 4.5 2.1 4.5 5.1" />
  </Svg>
)

const ReportIcon = () => (
  <Svg>
    <path d="M12 3v12" />
    <path d="M7 10.5l5 5 5-5" />
    <path d="M4 20h16" />
  </Svg>
)

const NAV = [
  { to: '/', label: 'Home', icon: <HomeIcon />, end: true },
  { to: '/about', label: 'About', icon: <AboutIcon /> },
  { to: '/tracks', label: 'Top Tracks', icon: <TracksIcon /> },
  { to: '/favorites', label: 'Favorites', icon: <FavoritesIcon /> },
  { to: '/builder', label: 'Builder', icon: <BuilderIcon /> },
  { to: '/friends', label: 'Friends', icon: <FriendsIcon /> },
  { to: '/report', label: 'Report', icon: <ReportIcon /> },
]

export default function NavBar() {
  const { user, loading, spotifyConnected, spotifyUser, logout } = useAuth()
  const { pathname } = useLocation()
  const [openedAt, setOpenedAt] = useState(null)
  const open = openedAt === pathname

  const avatarUrl = spotifyUser?.images?.[0]?.url || user?.photoURL
  const displayName =
    spotifyUser?.display_name ||
    user?.displayName ||
    user?.email ||
    'Listener'
  const initial = (displayName || '?')[0].toUpperCase()

  const close = () => setOpenedAt(null)

  useEffect(() => {
    document.body.classList.toggle('nav-open', open)
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenedAt(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.classList.remove('nav-open')
    }
  }, [open])

  return (
    <>
      <header className="mobile-topbar">
        <button
          type="button"
          className="menu-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="sidebar"
          onClick={() => setOpenedAt(open ? null : pathname)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        <span className="mobile-brand">
          <span className="brand-dot" />
          TUNESCAPE
        </span>
        <NetworkBadge compact />
      </header>

      <div
        className={`sidebar-backdrop ${open ? 'show' : ''}`}
        onClick={close}
        aria-hidden="true"
      />

      <aside id="sidebar" className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-dot" />
          TUNESCAPE
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 12px', order: 2.5 }}>
          <NetworkBadge />
          <NotificationBell />
        </div>

        {user && (
          <NavLink to="/profile" className="sidebar-user" title="Profile">
            <div className="user-avatar">
              {avatarUrl ? <img src={avatarUrl} alt="" /> : initial}
            </div>
            <div>
              <div className="user-name">{displayName}</div>
              <div className="user-tag">
                {spotifyConnected ? 'Spotify connected' : 'Spotify not connected'}
              </div>
            </div>
          </NavLink>
        )}

        <nav className="sidebar-nav" aria-label="Main">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={item.label}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {user ? (
          <button
            className="btn btn-ghost btn-sm sidebar-exit"
            onClick={logout}
          >
            Sign out
          </button>
        ) : (
          !loading && (
            <div className="sidebar-auth">
              <NavLink to="/login" className="btn btn-ghost btn-sm">
                Login
              </NavLink>
              <NavLink to="/signup" className="btn btn-primary btn-sm">
                Signup
              </NavLink>
            </div>
          )
        )}
      </aside>
    </>
  )
}