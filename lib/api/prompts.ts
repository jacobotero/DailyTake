import { supabase } from '@/lib/supabase';
import type { Prompt } from '@/lib/types';

export async function getTodayPrompt(): Promise<Prompt | null> {
  const today = new Date().toISOString().split('T')[0];
  // HH:MM:SS in local time — only show prompt once its scheduled_time has passed
  const now = new Date();
  const currentTime = [
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0'),
  ].join(':');

  const { data } = await supabase
    .from('prompts')
    .select('*')
    .eq('scheduled_date', today)
    .or(`scheduled_time.is.null,scheduled_time.lte.${currentTime}`)
    .single();

  return data ?? null;
}

export async function getPromptById(id: string): Promise<Prompt | null> {
  const { data } = await supabase
    .from('prompts')
    .select('*')
    .eq('id', id)
    .single();

  return data;
}
