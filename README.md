# YAKKIT

Short videos and live rooms in one app. Built with Expo (React Native), so the same code runs on iPhone, Android and the web.

## What's in this first version

- **Feed**: full-screen vertical clips, swipe to the next one, like (or double-tap), comment, share, follow. For you and Following tabs.
- **Profiles**: your profile (edit name, username, bio; posts and liked clips) and creator profiles with follow.
- **Post**: pick a video from your phone, add a caption and hashtags.
- **Live**: rooms list by topic, live room with chat, viewer count, room heat, and virtual gifts paid with coins.

Sample creators, chat messages and coins are demo data (`src/data/seed.ts`). Your likes, follows, posts and coins are saved on the device (`src/store.ts`).

## Try it on your phone

1. Install **Node.js** (LTS) on your computer and **Expo Go** on your phone.
2. In this folder run:
   ```bash
   npm install
   npx expo start
   ```
3. Scan the QR code with your phone's camera (iPhone) or the Expo Go app (Android).

Press `w` in that terminal to open the web version in your browser.

## Project layout

```
src/app/            screens (Expo Router: every file is a route)
  (tabs)/index.tsx    video feed
  (tabs)/live.tsx     live rooms list
  (tabs)/create.tsx   new post
  (tabs)/me.tsx       your profile
  live/[id].tsx       live room with chat and gifts
  user/[id].tsx       creator profile
src/components/     shared pieces (feed item, sheets, icons, animated scenes)
src/data/seed.ts    demo content
src/store.ts        app state (saved on device)
src/theme.ts        colours, fonts, sizes
```

## Design

Coral `#FF4F2E`, sun `#FFC53D`, mint `#2EC4A0`. Video screens are dark; browsing screens use warm paper `#FFF8F3`. Font: Outfit.

## Next steps

1. **Backend (Supabase)**: accounts, a shared database for posts, comments, follows, and video storage. Replaces `src/store.ts` actions.
2. **Real live streaming** (e.g. LiveKit or Mux): go live from the camera; real-time chat.
3. **Coins**: in-app purchases through the App Store and Google Play.
4. **App store builds** with EAS (`npx eas-cli@latest build`).
