import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { submitTake, getTodayTake } from '@/lib/api/takes';
import { updateStreak } from '@/lib/api/profiles';
import { useAuth } from '@/providers/auth-provider';

export function useTodayTake(promptId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['take', 'today', promptId],
    queryFn: () => getTodayTake(user!.id, promptId!),
    enabled: !!user && !!promptId,
  });
}

export function useSubmitTake() {
  const queryClient = useQueryClient();
  const { user, refreshProfile } = useAuth();

  return useMutation({
    mutationFn: ({ promptId, body }: { promptId: string; body: string }) =>
      submitTake(promptId, body),
    onSuccess: async (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['take', 'today', variables.promptId] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      // Update streak
      if (user) {
        await updateStreak(user.id);
        refreshProfile();
      }
    },
  });
}
