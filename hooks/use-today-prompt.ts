import { useQuery } from '@tanstack/react-query';
import { getDayStatus } from '@/lib/api/prompts';
import { useAuth } from '@/providers/auth-provider';

export function useDayStatus() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['day-status'],
    queryFn: getDayStatus,
    enabled: !!user,
    staleTime: 1000 * 60 * 2,       // 2 min cache
    refetchInterval: 1000 * 60 * 2, // auto-poll every 2 min so prompt appears without manual refresh
  });
}
