import { useQuery } from '@tanstack/react-query';
import { getTodayPrompt } from '@/lib/api/prompts';
import { useAuth } from '@/providers/auth-provider';

export function useTodayPrompt() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['prompt', 'today'],
    queryFn: getTodayPrompt,
    enabled: !!user,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
