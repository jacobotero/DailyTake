import { useQuery } from '@tanstack/react-query';
import { getTodayPrompt } from '@/lib/api/prompts';

export function useTodayPrompt() {
  return useQuery({
    queryKey: ['prompt', 'today'],
    queryFn: getTodayPrompt,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
