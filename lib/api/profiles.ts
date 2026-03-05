import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';

export async function uploadAvatar(userId: string, localUri: string): Promise<string> {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const ext = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const path = `${userId}/avatar.${ext}`;

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, blob, { contentType: `image/${ext}`, upsert: true });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  // Bust cache so the new image loads immediately
  return `${data.publicUrl}?t=${Date.now()}`;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  return data;
}

export async function updateProfile(
  userId: string,
  updates: Partial<Profile>,
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateStreak(userId: string): Promise<void> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('streak_count, longest_streak, last_take_date')
    .eq('id', userId)
    .single();

  if (!profile) return;

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  let newStreak = 1;
  if (profile.last_take_date === yesterday) {
    newStreak = profile.streak_count + 1;
  } else if (profile.last_take_date === today) {
    return; // Already counted today
  }

  const longestStreak = Math.max(newStreak, profile.longest_streak);

  await supabase
    .from('profiles')
    .update({
      streak_count: newStreak,
      longest_streak: longestStreak,
      last_take_date: today,
    })
    .eq('id', userId);
}
