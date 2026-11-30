import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { subscribeToAuth } from '../services/authService'
import { setUser } from '../store/slices/authSlice'

export function useAuthListener() {
	const dispatch = useDispatch()

	useEffect(() => {
		const unsubscribe = subscribeToAuth(fbUser => {
			dispatch(setUser(fbUser))
		})
		return () => unsubscribe()
	}, [dispatch])
}
