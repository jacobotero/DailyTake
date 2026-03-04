import { supabase } from '@/lib/supabase';
import type { Reply } from '@/lib/types';

export async function getReplies(takeId: string): Promise<Reply[]> {
  const { data } = await supabase
    .from('replies')
    .select('*, profile:profiles(*)')
    .eq('take_id', takeId)
    .order('created_at', { ascending: true });

  if (!data) return [];

  // Build thread tree: top-level replies with nested children
  const topLevel: Reply[] = [];
  const childMap = new Map<string, Reply[]>();

  for (const reply of data) {
    if (reply.parent_reply_id) {
      const children = childMap.get(reply.parent_reply_id) ?? [];
      children.push(reply);
      childMap.set(reply.parent_reply_id, children);
    } else {
      topLevel.push(reply);
    }
  }

  return topLevel.map((reply) => ({
    ...reply,
    replies: childMap.get(reply.id) ?? [],
  }));
}

export async function postReply(
  takeId: string,
  body: string,
  parentReplyId?: string,
): Promise<Reply> {
  const { data, error } = await supabase
    .from('replies')
    .insert({
      take_id: takeId,
      body: body.trim(),
      parent_reply_id: parentReplyId ?? null,
    })
    .select('*, profile:profiles(*)')
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteReply(replyId: string): Promise<void> {
  const { error } = await supabase.from('replies').delete().eq('id', replyId);
  if (error) throw new Error(error.message);
}
