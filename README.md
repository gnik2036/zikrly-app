# Zikrly (ذِكْرلي)

An Arabic-first azkar app: daily remembrances with a tasbih counter, a weekly statistics screen and scheduled reminders. Built with Expo and React Native, runs on iOS, Android and web.

## What is in it

- **Azkar** - 41 built-in azkar across 12 categories (morning, evening, after prayer, general, sustenance, peace, health, sleep, anxiety, travel, istighfar, repentance). Each one has a target count, the Arabic text, an English translation and transliteration. Favourites, search and user-added azkar are supported.
- **Counter** - tap to count, with haptics and a circular progress ring, opened as a modal from any zikr.
- **Stats** - today's count against a daily goal, a seven-day bar chart, lifetime total and completed sessions.
- **Reminders** - repeating local notifications at a chosen time, including the permission flow.
- **Settings** - theme, text size, Arabic or English, the legal pages, and the support contacts.
- **Onboarding** on first launch.

Everything is stored on the device with AsyncStorage. There is no account and no backend, so the app works offline.

## Stack

Expo SDK 54, React Native 0.81, React 19, TypeScript in strict mode, expo-router (file-based routes, native iOS tab bar with a custom tab bar fallback), react-query provider, AsyncStorage, expo-notifications, expo-haptics, expo-blur and glass effects, Cairo font.

## Running it

```
npm install
npx expo start
```

- Type check: `npx tsc -p tsconfig.json --noEmit` - clean.
- Static build: `npx expo export`.
- `npm run build` and `npm run serve` are the Replit preview pipeline (they expect pnpm and a workspace root). They are not needed to run the app.

This repository started life as a Replit workspace, so `package.json` and `tsconfig.json` used workspace-only references: `catalog:` and `workspace:*` versions, and a `../../lib/api-client-react` project reference. Those are pinned to real versions now, so a plain `npm install` works outside Replit.

## Layout

```
app/            expo-router routes: the five tabs (azkar, counter, stats, reminders, settings),
                the counter modal, onboarding, not-found
components/     ZikrCard, CircularProgress, ErrorBoundary/ErrorFallback, CustomSplash, ...
context/        AppContext (settings, theme, language), ZikrContext (azkar, sessions, daily records)
hooks/          colours, typography, text size, translation
constants/      azkar data, i18n strings, colours, legal page URLs
server/         landing page and privacy/terms HTML, plus a zero-dependency static server
```

## State of the code

One commit, no tests and no linter yet. The first tests belong on the counter and statistics logic in `context/ZikrContext.tsx` - sessions, daily records and the weekly aggregation - because that is plain state logic with no UI around it, and it is the part a user would notice going wrong.
