import { useAuth } from '@/providers/auth-provider';

export function useStreak() {
  const { profile } = useAuth();

  return {
    current: profile?.streak_count ?? 0,
    longest: profile?.longest_streak ?? 0,
    lastTakeDate: profile?.last_take_date ?? null,
  };
}
