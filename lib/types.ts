export type NotificationPrefs = {
  daily_prompt: boolean;
  likes: boolean;
  comments: boolean;
  friend_requests: boolean;
  streak_reminder: boolean;
};

export const DEFAULT_NOTIF_PREFS: NotificationPrefs = {
  daily_prompt: true,
  likes: true,
  comments: true,
  friend_requests: true,
  streak_reminder: true,
};

export type Profile = {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  is_premium: boolean;
  streak_count: number;
  longest_streak: number;
  last_take_date: string | null;
  push_token: string | null;
  notification_prefs: NotificationPrefs | null;
  created_at: string;
};

export type PromptCategory = 'hot_take' | 'prediction' | 'thought_experiment';

export type Prompt = {
  id: string;
  text: string;
  category: PromptCategory;
  scheduled_date: string;
  scheduled_time: string | null;
  notification_sent: boolean;
  created_at: string;
};

export type Take = {
  id: string;
  user_id: string;
  prompt_id: string;
  body: string;
  like_count: number;
  reply_count: number;
  created_at: string;
  // Joined fields
  profile?: Profile;
  prompt?: Prompt;
  user_has_liked?: boolean;
};

export type Like = {
  id: string;
  user_id: string;
  take_id: string;
  created_at: string;
};

export type Reply = {
  id: string;
  take_id: string;
  user_id: string;
  parent_reply_id: string | null;
  body: string;
  created_at: string;
  // Joined
  profile?: Profile;
  replies?: Reply[];
};

export type FriendshipStatus = 'pending' | 'accepted' | 'declined';

export type Friendship = {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: FriendshipStatus;
  created_at: string;
  // Joined
  requester?: Profile;
  addressee?: Profile;
};
