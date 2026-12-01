import { useQuery } from '@tanstack/react-query'
import { getUserPlaylists } from '../services/playlistService'
import { useAuth } from '../context/AuthContext'

export function useUserPlaylists() {
	const { user } = useAuth()

	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ['user-playlists', user?.uid],
		queryFn: () => getUserPlaylists(user.uid),
		enabled: !!user?.uid,
		staleTime: 1000 * 60 * 5,
	})

	return {
		playlists: data ?? [],
		loading: isLoading,
		error: error?.message ?? null,
		refresh: refetch,
	}
}
