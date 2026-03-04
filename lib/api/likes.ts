import { supabase } from '@/lib/supabase';

export async function toggleLike(takeId: string, userId: string): Promise<boolean> {
  // Check if already liked
  const { data: existing } = await supabase
    .from('likes')
    .select('id')
    .eq('take_id', takeId)
    .eq('user_id', userId)
    .maybeSingle();

  if (existing) {
    await supabase.from('likes').delete().eq('id', existing.id);
    return false; // unliked
  } else {
    await supabase.from('likes').insert({ take_id: takeId, user_id: userId });
    return true; // liked
  }
}
