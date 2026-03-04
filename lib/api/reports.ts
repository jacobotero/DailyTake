import { supabase } from '@/lib/supabase';

export async function reportTake(takeId: string, reason: string): Promise<void> {
  const { error } = await supabase
    .from('reports')
    .insert({ take_id: takeId, reason });

  if (error) throw new Error(error.message);
}

export async function reportReply(replyId: string, reason: string): Promise<void> {
  const { error } = await supabase
    .from('reports')
    .insert({ reply_id: replyId, reason });

  if (error) throw new Error(error.message);
}
