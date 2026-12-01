import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { acceptInvite } from '../services/friendsService'
import { useAuth } from '../context/AuthContext'
import { LoadingState } from '../components/States'

export default function InviteHandlerPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      navigate('/login')
      return
    }

    const handleInvite = async () => {
      try {
        await acceptInvite(code, user.uid)
        setStatus('success')
        setTimeout(() => navigate('/friends'), 2000)
      } catch (err) {
        setStatus('error')
        setMessage(err.message)
      }
    }

    handleInvite()
  }, [code, user, authLoading, navigate])

  if (status === 'loading') return <LoadingState label="Accepting invite…" />

  return (
    <section className="view" style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
      <div className="report-card">
        <div className="report-icon">{status === 'success' ? '🎉' : '⚠️'}</div>
        <h2>{status === 'success' ? 'Friend Added!' : 'Oops!'}</h2>
        <p>{status === 'success' ? 'You are now friends. Redirecting to your Friends page…' : message}</p>
        {status === 'error' && (
          <button className="btn btn-primary" onClick={() => navigate('/friends')}>
            Go to Friends
          </button>
        )}
      </div>
    </section>
  )
}