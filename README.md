# YAKKIT

Short videos and live rooms in one app. Built with Expo (React Native), so the same code runs on iPhone, Android and the web.

## What's in the app (demo data, no backend yet)

Follows the phase 1 screens of the project blueprint (Bhutan-first live streaming):

- **Sign-in**: phone number + one-time code, Google, Apple, or guest; profile setup with birth year and country (demo, no code is sent).
- **Home feed**: full-screen short videos with likes, comments, share, follow.
- **Live**: For you / Bhutan / Popular / Audio / PK / Following, hot hosts, Discover with search and categories.
- **Live rooms**: video rooms with chat, gifts and room heat; **PK battles** with score bar and timer; **audio party rooms** with 8 seats, raise hand, mute.
- **Gifts and wallet**: Rose 10, Heart 50, Diamond Heart 100, Crown 500, Supercar 1000 coins; coin packages in Nu; coin history; separate host earnings (55% illustrative) with withdrawal requests.
- **Host Centre**: application (18+, ID type, agency code), review status, stats, go live as host, rankings. **Agency Centre**: application and dashboard preview.
- **Inbox**: direct messages and activity notifications. **Report and block** on profiles, chats and rooms.
- **Profile**: edit profile, posts and liked clips, settings, sign out.

Demo state lives on the device (`src/store.ts`). In the real app the server decides coins, gift values and earnings (see the blueprint's ledger rules).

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
  welcome.tsx         sign-in and profile setup
  (tabs)/index.tsx    video feed
  (tabs)/live.tsx     live rooms list
  (tabs)/create.tsx   new post
  (tabs)/inbox.tsx    messages and activity
  (tabs)/me.tsx       your profile and menu
  live/[id].tsx       video, PK and audio rooms; live/host = go live as host
  discover.tsx, wallet.tsx, host.tsx, agency.tsx, chat/[id].tsx, user/[id].tsx
src/components/live/ room pieces (chat, gifts, PK, audio seats, host mode)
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
