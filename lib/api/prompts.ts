import { supabase } from '@/lib/supabase';
import type { Prompt } from '@/lib/types';

export async function getTodayPrompt(): Promise<Prompt | null> {
  const today = new Date().toISOString().split('T')[0];

  const { data } = await supabase
    .from('prompts')
    .select('*')
    .eq('scheduled_date', today)
    .single();

  return data;
}

export async function getPromptById(id: string): Promise<Prompt | null> {
  const { data } = await supabase
    .from('prompts')
    .select('*')
    .eq('id', id)
    .single();

  return data;
}
