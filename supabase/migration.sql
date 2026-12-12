-- DailyTake Database Schema
-- Run this in Supabase SQL Editor to set up all tables

-- ============================================
-- PROFILES
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL CHECK (char_length(username) >= 3 AND char_length(username) <= 20),
  avatar_url TEXT,
  bio TEXT CHECK (char_length(bio) <= 200),
  is_premium BOOLEAN DEFAULT FALSE,
  streak_count INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_take_date DATE,
  push_token TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_username ON profiles(username);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Premium status can only be changed server-side (the revenuecat-webhook
-- Edge Function uses the service role). App users can still edit the rest
-- of their own profile, but any change they make to is_premium is ignored.
CREATE OR REPLACE FUNCTION protect_premium_flag()
RETURNS TRIGGER AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.is_premium := FALSE;
    ELSIF NEW.is_premium IS DISTINCT FROM OLD.is_premium THEN
      NEW.is_premium := OLD.is_premium;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS protect_premium_flag_trigger ON profiles;
CREATE TRIGGER protect_premium_flag_trigger
  BEFORE INSERT OR UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION protect_premium_flag();

-- ============================================
-- PROMPTS
-- ============================================
CREATE TABLE IF NOT EXISTS prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL CHECK (char_length(text) <= 500),
  category TEXT NOT NULL DEFAULT 'hot_take' CHECK (category IN ('hot_take', 'prediction', 'thought_experiment')),
  scheduled_date DATE UNIQUE,
  scheduled_time TIME,
  notification_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_prompts_scheduled_date ON prompts(scheduled_date);

ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Prompts are viewable by authenticated users"
  ON prompts FOR SELECT TO authenticated USING (true);

-- ============================================
-- TAKES
-- ============================================
CREATE TABLE IF NOT EXISTS takes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  prompt_id UUID NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) >= 1 AND char_length(body) <= 500),
  like_count INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, prompt_id)
);

CREATE INDEX idx_takes_prompt_id ON takes(prompt_id);
CREATE INDEX idx_takes_user_id ON takes(user_id);

ALTER TABLE takes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Takes are viewable by authenticated users"
  ON takes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own takes"
  ON takes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own takes"
  ON takes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Auto-set user_id on insert
CREATE OR REPLACE FUNCTION set_take_user_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.user_id := auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_take_user_id_trigger
  BEFORE INSERT ON takes
  FOR EACH ROW
  EXECUTE FUNCTION set_take_user_id();

-- ============================================
-- LIKES
-- ============================================
CREATE TABLE IF NOT EXISTS likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  take_id UUID NOT NULL REFERENCES takes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, take_id)
);

CREATE INDEX idx_likes_take_id ON likes(take_id);
CREATE INDEX idx_likes_user_id ON likes(user_id);

ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Likes are viewable by authenticated users"
  ON likes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own likes"
  ON likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own likes"
  ON likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Trigger: update like_count on takes
CREATE OR REPLACE FUNCTION update_take_like_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE takes SET like_count = like_count + 1 WHERE id = NEW.take_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE takes SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.take_id;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER update_take_like_count_trigger
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW
  EXECUTE FUNCTION update_take_like_count();

-- ============================================
-- REPLIES
-- ============================================
CREATE TABLE IF NOT EXISTS replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  take_id UUID NOT NULL REFERENCES takes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  parent_reply_id UUID REFERENCES replies(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) >= 1 AND char_length(body) <= 300),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_replies_take_id ON replies(take_id);
CREATE INDEX idx_replies_user_id ON replies(user_id);

ALTER TABLE replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Replies are viewable by authenticated users"
  ON replies FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own replies"
  ON replies FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own replies"
  ON replies FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Auto-set user_id on replies insert
CREATE OR REPLACE FUNCTION set_reply_user_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.user_id := auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_reply_user_id_trigger
  BEFORE INSERT ON replies
  FOR EACH ROW
  EXECUTE FUNCTION set_reply_user_id();

-- Trigger: update reply_count on takes
CREATE OR REPLACE FUNCTION update_take_reply_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE takes SET reply_count = reply_count + 1 WHERE id = NEW.take_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE takes SET reply_count = GREATEST(reply_count - 1, 0) WHERE id = OLD.take_id;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER update_take_reply_count_trigger
  AFTER INSERT OR DELETE ON replies
  FOR EACH ROW
  EXECUTE FUNCTION update_take_reply_count();

-- ============================================
-- FRIENDSHIPS
-- ============================================
CREATE TABLE IF NOT EXISTS friendships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  addressee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (requester_id != addressee_id),
  UNIQUE(requester_id, addressee_id)
);

CREATE INDEX idx_friendships_addressee_id ON friendships(addressee_id);
CREATE INDEX idx_friendships_requester_id ON friendships(requester_id);

ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own friendships"
  ON friendships FOR SELECT TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

CREATE POLICY "Users can send friend requests"
  ON friendships FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Addressee can update friendship status"
  ON friendships FOR UPDATE TO authenticated
  USING (auth.uid() = addressee_id);

CREATE POLICY "Either party can delete friendship"
  ON friendships FOR DELETE TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

-- Auto-set requester_id on friendships insert
CREATE OR REPLACE FUNCTION set_friendship_requester_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.requester_id := auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_friendship_requester_id_trigger
  BEFORE INSERT ON friendships
  FOR EACH ROW
  EXECUTE FUNCTION set_friendship_requester_id();

-- ============================================
-- SEED PROMPTS (30 prompts to start)
-- ============================================
INSERT INTO prompts (text, category, scheduled_date) VALUES
  ('What''s a popular opinion you secretly disagree with?', 'hot_take', CURRENT_DATE),
  ('In 5 years, what technology will we all be using daily that barely exists now?', 'prediction', CURRENT_DATE + 1),
  ('If you could eliminate one social norm, which would it be?', 'thought_experiment', CURRENT_DATE + 2),
  ('What''s the most overrated thing in your generation?', 'hot_take', CURRENT_DATE + 3),
  ('Will college degrees be irrelevant by 2035?', 'prediction', CURRENT_DATE + 4),
  ('You can only eat one cuisine for the rest of your life. What is it?', 'thought_experiment', CURRENT_DATE + 5),
  ('What''s a "green flag" that people don''t talk about enough?', 'hot_take', CURRENT_DATE + 6),
  ('Name something that will be considered "vintage" in 20 years.', 'prediction', CURRENT_DATE + 7),
  ('If everyone had to work 4 days a week by law, what would change?', 'thought_experiment', CURRENT_DATE + 8),
  ('What''s one app that could disappear tomorrow and nobody would care?', 'hot_take', CURRENT_DATE + 9),
  ('Will AI replace creative jobs or make them more important?', 'prediction', CURRENT_DATE + 10),
  ('If you could add one subject to every school curriculum, what would it be?', 'thought_experiment', CURRENT_DATE + 11),
  ('What''s a trend that people will be embarrassed about in 10 years?', 'hot_take', CURRENT_DATE + 12),
  ('Which city will be the "next big thing" for young people?', 'prediction', CURRENT_DATE + 13),
  ('If social media didn''t exist, how different would your life be?', 'thought_experiment', CURRENT_DATE + 14),
  ('What''s the worst advice that people keep giving?', 'hot_take', CURRENT_DATE + 15),
  ('Will cash money still exist in 2040?', 'prediction', CURRENT_DATE + 16),
  ('You can live in any fictional world — which one do you pick?', 'thought_experiment', CURRENT_DATE + 17),
  ('What skill is drastically undervalued in today''s world?', 'hot_take', CURRENT_DATE + 18),
  ('Will remote work be the norm or the exception in 10 years?', 'prediction', CURRENT_DATE + 19),
  ('If you had to teach a class on anything, what would it be?', 'thought_experiment', CURRENT_DATE + 20),
  ('What''s something expensive that''s totally worth the money?', 'hot_take', CURRENT_DATE + 21),
  ('What new holiday will exist by 2050?', 'prediction', CURRENT_DATE + 22),
  ('If you could witness any historical event firsthand, which one?', 'thought_experiment', CURRENT_DATE + 23),
  ('What''s the most overpriced thing people buy without thinking?', 'hot_take', CURRENT_DATE + 24),
  ('Will we have a 4-day work week as standard by 2030?', 'prediction', CURRENT_DATE + 25),
  ('If you could swap lives with anyone for a week, who would it be?', 'thought_experiment', CURRENT_DATE + 26),
  ('What''s a "controversial" food take you''ll die on?', 'hot_take', CURRENT_DATE + 27),
  ('What current brand will be the next Blockbuster?', 'prediction', CURRENT_DATE + 28),
  ('If you could uninvent one thing, what would it be and why?', 'thought_experiment', CURRENT_DATE + 29);

-- ============================================
-- REPORTS (content moderation)
-- ============================================
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  take_id UUID REFERENCES takes(id) ON DELETE CASCADE,
  reply_id UUID REFERENCES replies(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (char_length(reason) <= 500),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (take_id IS NOT NULL OR reply_id IS NOT NULL)
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own reports"
  ON reports FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

-- Auto-set reporter_id
CREATE OR REPLACE FUNCTION set_report_reporter_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.reporter_id := auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_report_reporter_id_trigger
  BEFORE INSERT ON reports
  FOR EACH ROW
  EXECUTE FUNCTION set_report_reporter_id();

-- ============================================
-- CRON JOBS (run after deploying Edge Functions)
-- Enable pg_cron and pg_net extensions first in Supabase Dashboard
-- ============================================
-- SELECT cron.schedule(
--   'daily-prompt-scheduler',
--   '0 0 * * *',  -- midnight UTC daily
--   $$SELECT net.http_post(
--     url := '<YOUR_SUPABASE_URL>/functions/v1/daily-prompt-scheduler',
--     headers := '{"Authorization": "Bearer <YOUR_SERVICE_ROLE_KEY>"}'::jsonb
--   );$$
-- );
--
-- SELECT cron.schedule(
--   'send-notifications',
--   '* * * * *',  -- every minute
--   $$SELECT net.http_post(
--     url := '<YOUR_SUPABASE_URL>/functions/v1/send-notifications',
--     headers := '{"Authorization": "Bearer <YOUR_SERVICE_ROLE_KEY>"}'::jsonb
--   );$$
-- );
