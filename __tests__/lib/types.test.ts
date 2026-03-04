import type { Profile, Prompt, Take, Like, Reply, Friendship } from '@/lib/types';

describe('Type definitions', () => {
  it('should define Profile type correctly', () => {
    const profile: Profile = {
      id: '123',
      username: 'testuser',
      avatar_url: null,
      bio: null,
      is_premium: false,
      streak_count: 0,
      longest_streak: 0,
      last_take_date: null,
      push_token: null,
      created_at: new Date().toISOString(),
    };
    expect(profile.username).toBe('testuser');
    expect(profile.is_premium).toBe(false);
  });

  it('should define Prompt type correctly', () => {
    const prompt: Prompt = {
      id: '456',
      text: 'What is your hot take?',
      category: 'hot_take',
      scheduled_date: '2026-03-04',
      scheduled_time: '14:30:00',
      notification_sent: false,
      created_at: new Date().toISOString(),
    };
    expect(prompt.category).toBe('hot_take');
    expect(prompt.scheduled_time).toBe('14:30:00');
  });

  it('should define Take type correctly', () => {
    const take: Take = {
      id: '789',
      user_id: '123',
      prompt_id: '456',
      body: 'This is my take',
      like_count: 5,
      reply_count: 2,
      created_at: new Date().toISOString(),
      user_has_liked: false,
    };
    expect(take.body).toBe('This is my take');
    expect(take.like_count).toBe(5);
  });

  it('should define Friendship type correctly', () => {
    const friendship: Friendship = {
      id: 'abc',
      requester_id: '123',
      addressee_id: '456',
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    expect(friendship.status).toBe('pending');
  });

  it('should allow all prompt categories', () => {
    const categories: Prompt['category'][] = ['hot_take', 'prediction', 'thought_experiment'];
    expect(categories).toHaveLength(3);
  });

  it('should allow all friendship statuses', () => {
    const statuses: Friendship['status'][] = ['pending', 'accepted', 'declined'];
    expect(statuses).toHaveLength(3);
  });
});
