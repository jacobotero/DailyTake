# DailyTake

A mobile app built around one question a day. Each day a new prompt drops at a random time between noon and 6 PM (a hot take, a prediction or a thought experiment). You post your take, then see what your friends said, like and reply to their takes, and keep a daily streak going.

## Features

- **Daily prompt drop** at a random time in a noon–6 PM window, with yesterday's prompt shown while you wait
- **Takes, likes and replies** in a friends feed
- **Friends** with requests and profiles
- **Streaks** (current and longest)
- **Push notifications** when the prompt drops, with in-app notification settings
- **Email one-time-code sign-in**, usernames and profile photos

## Tech stack

| Layer | Technology |
|---|---|
| App | React Native with Expo and Expo Router, TypeScript |
| Data | Supabase (PostgreSQL with row-level security, auth, storage) |
| Server jobs | Supabase Edge Functions: daily prompt scheduler, push notification sender and RevenueCat webhook |
| State | TanStack Query |
| Subscriptions | RevenueCat |

## Running it

```bash
npm install
npx expo start
```

Create a Supabase project, run `supabase/migration.sql` in its SQL editor, then create a `.env` file with:

```env
EXPO_PUBLIC_SUPABASE_URL=your-project-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Premium subscriptions use RevenueCat (`EXPO_PUBLIC_REVENUECAT_APPLE_KEY`, `EXPO_PUBLIC_REVENUECAT_GOOGLE_KEY`) and are optional for local development. Premium status is only ever set server-side: the `revenuecat-webhook` Edge Function updates it, and a database trigger ignores any change to it from the app. Setup steps are at the top of `supabase/functions/revenuecat-webhook/index.ts`.

## Project layout

```
app/                  screens (Expo Router): auth, tabs (today, feed, friends, profile), settings
components/ hooks/ lib/
supabase/
├── migration.sql     tables, indexes and row-level security policies
└── functions/        daily-prompt-scheduler, send-notifications, revenuecat-webhook
```
