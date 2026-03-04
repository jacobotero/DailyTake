import { supabase } from '@/lib/supabase';
import type { Take } from '@/lib/types';

export async function submitTake(promptId: string, body: string): Promise<Take> {
  const { data, error } = await supabase
    .from('takes')
    .insert({ prompt_id: promptId, body: body.trim() })
    .select('*, profile:profiles(*)')
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getTodayTake(userId: string, promptId: string): Promise<Take | null> {
  const { data } = await supabase
    .from('takes')
    .select('*, profile:profiles(*)')
    .eq('user_id', userId)
    .eq('prompt_id', promptId)
    .single();

  return data;
}

export async function getFeedTakes(
  promptId: string,
  userId: string,
  { sortBy = 'likes', limit = 50, offset = 0 }: { sortBy?: 'likes' | 'recent'; limit?: number; offset?: number } = {},
): Promise<Take[]> {
  let query = supabase
    .from('takes')
    .select('*, profile:profiles(*)')
    .eq('prompt_id', promptId)
    .range(offset, offset + limit - 1);

  if (sortBy === 'likes') {
    query = query.order('like_count', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data } = await query;

  if (!data) return [];

  // Check which takes the user has liked
  const takeIds = data.map((t) => t.id);
  const { data: userLikes } = await supabase
    .from('likes')
    .select('take_id')
    .eq('user_id', userId)
    .in('take_id', takeIds);

  const likedSet = new Set(userLikes?.map((l) => l.take_id));

  return data.map((take) => ({
    ...take,
    user_has_liked: likedSet.has(take.id),
  }));
}

export async function getFriendsTakes(
  promptId: string,
  userId: string,
  friendIds: string[],
): Promise<Take[]> {
  if (friendIds.length === 0) return [];

  const { data } = await supabase
    .from('takes')
    .select('*, profile:profiles(*)')
    .eq('prompt_id', promptId)
    .in('user_id', friendIds)
    .order('created_at', { ascending: false });

  if (!data) return [];

  const takeIds = data.map((t) => t.id);
  const { data: userLikes } = await supabase
    .from('likes')
    .select('take_id')
    .eq('user_id', userId)
    .in('take_id', takeIds);

  const likedSet = new Set(userLikes?.map((l) => l.take_id));

  return data.map((take) => ({
    ...take,
    user_has_liked: likedSet.has(take.id),
  }));
}

export async function getUserTakes(userId: string, limit = 20): Promise<Take[]> {
  const { data } = await supabase
    .from('takes')
    .select('*, profile:profiles(*), prompt:prompts(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  return data ?? [];
}
