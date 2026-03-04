# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm start` — Start Expo dev server (press `a` for Android, `i` for iOS, `w` for web)
- `npm run android` / `npm run ios` / `npm run web` — Start for a specific platform
- `npm run lint` — Run ESLint via `expo lint`
- `npx expo install <package>` — Install Expo-compatible packages (prefer this over `npm install` for Expo SDK packages)

## Architecture

**DailyTake** — an Expo SDK 54 social app using Expo Router v6, TypeScript, Supabase (Postgres + Auth), TanStack Query, and React Native Reanimated.

### Routing (Expo Router)
- `app/_layout.tsx` — Root: AuthProvider + QueryProvider + conditional auth routing
- `app/(auth)/` — Auth flow: welcome → phone-verify → create-username
- `app/(tabs)/` — 4 tabs: Today (index), Feed, Friends, Profile
- `app/take/[id].tsx` — Take detail with threaded replies
- `app/user/[id].tsx` — Other user's profile
- `app/settings/` — Settings + subscription screens

### Key Directories
- `components/ui/` — Design system primitives (button, input, card, avatar, icon-symbol)
- `components/take/` — Take-related components (take-card, take-input, like-button, reply-thread)
- `components/feed/` — Feed list (FlashList-based)
- `components/friends/` — Friend card, add-friend modal
- `components/profile/` — Streak display with animation
- `components/prompt/` — Prompt card
- `lib/supabase.ts` — Supabase client with AsyncStorage sessions
- `lib/types.ts` — TypeScript types for all database entities
- `lib/api/` — API functions (takes, prompts, likes, replies, friends, profiles)
- `hooks/` — TanStack Query hooks + auth/streak hooks
- `providers/` — AuthProvider, QueryProvider
- `constants/theme.ts` — "Ember Noir" design system (Brand colors, Colors, Spacing, Radius, Typography, Shadows)
- `supabase/migration.sql` — Full database schema with RLS, triggers, indexes, and seed prompts

### Conventions
- **Dark-first design**: Primary bg #0D0D0D, accent orange #FF6B35
- **Unescaped entities**: Always use `{"string with apostrophes"}` in JSX, never bare text with `'`
- **Theming**: Use `useColorScheme()` + `Colors[colorScheme]` pattern for light/dark support
- **State**: TanStack Query for server state, React Context for auth
- **Animations**: react-native-reanimated springs, haptic feedback on interactions
- **API pattern**: lib/api/*.ts exports functions, hooks/*.ts wraps them in useQuery/useMutation

### Setup Required
1. Create Supabase project and add credentials to `.env`
2. Run `supabase/migration.sql` in Supabase SQL Editor
3. Enable Phone Auth in Supabase Dashboard (with Twilio for production)
