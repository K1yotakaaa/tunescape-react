import { useQuery } from '@tanstack/react-query'
import { getReceivedShares } from '../services/shareService'
import { useAuth } from '../context/AuthContext'

export function useReceivedShares() {
	const { user } = useAuth()

	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ['received-shares', user?.uid],
		queryFn: () => getReceivedShares(user.uid),
		enabled: !!user?.uid,
	})

	return {
		shares: data ?? [],
		loading: isLoading,
		error: error?.message ?? null,
		refresh: refetch,
	}
}
