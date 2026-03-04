import { useQuery } from '@tanstack/react-query';
import { getFeedTakes, getFriendsTakes } from '@/lib/api/takes';
import { getFriendIds } from '@/lib/api/friends';
import { useAuth } from '@/providers/auth-provider';

export function useFeed(promptId: string | undefined, sortBy: 'likes' | 'recent' = 'likes') {
  const { user } = useAuth();

  const friendIdsQuery = useQuery({
    queryKey: ['friendIds', user?.id],
    queryFn: () => getFriendIds(user!.id),
    enabled: !!user,
  });

  const friendsTakesQuery = useQuery({
    queryKey: ['feed', 'friends', promptId],
    queryFn: () => getFriendsTakes(promptId!, user!.id, friendIdsQuery.data!),
    enabled: !!user && !!promptId && !!friendIdsQuery.data,
  });

  const allTakesQuery = useQuery({
    queryKey: ['feed', 'all', promptId, sortBy],
    queryFn: () => getFeedTakes(promptId!, user!.id, { sortBy }),
    enabled: !!user && !!promptId,
  });

  return {
    friendsTakes: friendsTakesQuery.data ?? [],
    allTakes: allTakesQuery.data ?? [],
    isLoading: allTakesQuery.isLoading,
    refetch: () => {
      friendsTakesQuery.refetch();
      allTakesQuery.refetch();
    },
  };
}
