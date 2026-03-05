import { supabase } from '@/lib/supabase';
import type { Prompt } from '@/lib/types';

export type DayStatus = {
  livePrompt: Prompt | null;
  comingSoon: boolean;
  yesterdayPrompt: Prompt | null;
};

function currentUTCTimeString(): string {
  const now = new Date();
  return [
    String(now.getUTCHours()).padStart(2, '0'),
    String(now.getUTCMinutes()).padStart(2, '0'),
    String(now.getUTCSeconds()).padStart(2, '0'),
  ].join(':');
}

export async function getDayStatus(): Promise<DayStatus> {
  // Use UTC date to match how Supabase stores scheduled_date and scheduled_time
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const currentTime = currentUTCTimeString();

  const [todayRes, yesterdayRes] = await Promise.all([
    supabase.from('prompts').select('*').eq('scheduled_date', today).single(),
    supabase.from('prompts').select('*').eq('scheduled_date', yesterday).single(),
  ]);

  const todayPrompt: Prompt | null = todayRes.data ?? null;
  const yesterdayPrompt: Prompt | null = yesterdayRes.data ?? null;

  const livePrompt =
    todayPrompt &&
    (!todayPrompt.scheduled_time || todayPrompt.scheduled_time <= currentTime)
      ? todayPrompt
      : null;

  return {
    livePrompt,
    comingSoon: !!todayPrompt && !livePrompt,
    yesterdayPrompt,
  };
}

export async function getPromptById(id: string): Promise<Prompt | null> {
  const { data } = await supabase
    .from('prompts')
    .select('*')
    .eq('id', id)
    .single();

  return data;
}
