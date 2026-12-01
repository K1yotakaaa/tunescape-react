import { useQuery } from '@tanstack/react-query'
import { getFriends } from '../services/friendsService'
import { useAuth } from '../context/AuthContext'

export function useFriends() {
	const { user } = useAuth()

	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ['friends', user?.uid],
		queryFn: () => getFriends(user.uid),
		enabled: !!user?.uid,
	})

	return {
		friends: data ?? [],
		loading: isLoading,
		error: error?.message ?? null,
		refresh: refetch,
	}
}
