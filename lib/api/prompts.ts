import { supabase } from '@/lib/supabase';
import type { Prompt } from '@/lib/types';

export type DayStatus = {
  livePrompt: Prompt | null;
  comingSoon: boolean;
  yesterdayPrompt: Prompt | null;
};

// Full UTC drop datetime for a prompt
function getDropTime(p: Prompt): Date {
  return new Date(
    p.scheduled_time
      ? `${p.scheduled_date}T${p.scheduled_time}Z`
      : `${p.scheduled_date}T00:00:00Z`,
  );
}

// Local calendar date string (device timezone) — so "today" matches the user's clock
function localDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function getDayStatus(): Promise<DayStatus> {
  const now = new Date();
  const todayLocal = localDateStr(now);

  // Fetch last 3 days worth of prompts to handle timezone edge cases
  const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0];

  const { data: prompts } = await supabase
    .from('prompts')
    .select('*')
    .gte('scheduled_date', threeDaysAgo)
    .order('scheduled_date', { ascending: false });

  if (!prompts || prompts.length === 0) {
    return { livePrompt: null, comingSoon: false, yesterdayPrompt: null };
  }

  // Sort by full UTC drop datetime descending
  const sorted = [...prompts].sort(
    (a, b) => getDropTime(b).getTime() - getDropTime(a).getTime(),
  );

  // Live prompt = most recent one whose drop time has already passed
  const livePrompt = sorted.find(p => getDropTime(p) <= now) ?? null;

  // Previous prompt = the one before the live one (for "yesterday's prompt" display)
  const liveIdx = livePrompt ? sorted.indexOf(livePrompt) : -1;
  const yesterdayPrompt = liveIdx >= 0 ? (sorted[liveIdx + 1] ?? null) : null;

  // Coming soon = live prompt is from a previous LOCAL day AND a future prompt exists.
  // Using local date means UTC midnight crossing doesn't falsely trigger the banner.
  const liveIsFromToday = livePrompt
    ? localDateStr(getDropTime(livePrompt)) === todayLocal
    : false;
  const hasFuturePrompt = sorted.some(p => getDropTime(p) > now);
  const comingSoon = !liveIsFromToday && hasFuturePrompt;

  return { livePrompt, comingSoon, yesterdayPrompt };
}

export async function getPromptById(id: string): Promise<Prompt | null> {
  const { data } = await supabase
    .from('prompts')
    .select('*')
    .eq('id', id)
    .single();

  return data;
}
