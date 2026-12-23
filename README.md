# DoHabit | Privacy-First Habit Tracker ⚡

![DoHabit app preview](https://github.com/iNikAnn/DoHabit/blob/main/public/assets/img/Repo-Card-Template.jpg)

**DoHabit** is a lightweight, local-first habit tracker designed to respect your privacy. No registration, no ads, no cloud tracking — just open it and start building your routine instantly.

[🎯 Launch App](https://dohabit.app/)

## 🔥 Why DoHabit?

Unlike bloated, subscription-based trackers, DoHabit focuses strictly on privacy and speed:

*   **🔒 100% Private:** Built on a local-first architecture. Your data never leaves your device.
*   **⚡ Zero Friction:** No sign-ups, no emails, no passwords. Ready to use in exactly 1 second.
*   **✈️ True Offline:** Works flawlessly without internet — perfect for flights or subways.
*   **✨ Premium Feel:** A distraction-free minimalist interface powered by smooth animations.

## 🗃️ Core Features

*   **Habit & Streak Tracking:** Log your daily progress in a single tap and visualize your streaks.
*   **Contextual Journals:** Keep daily notes inside each habit.
*   **Analytics:** Clean, readable progress charts without bloated tables.
*   **Achievements:** Unlock unique badges for streaks, consistency, and hidden milestones.
*   **Backup & Restore:** Export your data to an encrypted backup file and import it on another device.

> **Important:** DoHabit stores data only on this device. Clearing browser storage, uninstalling the app, or losing your device will erase your progress unless you have a backup.

## 🛠️ Tech Stack

*   **Core:** React 19 + TypeScript 6 + Vite 8
*   **State:** Zustand (lightweight and reactive)
*   **Animation:** Framer Motion (smooth layout transitions)
*   **Storage:** IndexedDB (reliable local database)
*   **Localization:** react-i18next
*   **PWA:** `vite-plugin-pwa`

## 📲 Install as an App

DoHabit is a Progressive Web App (PWA). Follow the instructions for your device:

### Android / Desktop (Chrome required)

1. Open [DoHabit](https://dohabit.app/) in **Google Chrome**.
2. Tap or click the **"Install"** icon in the address bar.
3. *Alternative:* Open Chrome menu (three dots) → **"Save and share"** → **"Install app"**.

### iOS / iPadOS (Safari required)

1. Open [DoHabit](https://dohabit.app/) in **Safari**.
2. Tap the **"Share"** button at the bottom of the screen.
3. Scroll down and select **"Add to Home Screen"**.

## 💻 Local Development

Tested with Node.js 24 and npm.

```bash
npm install
npm run dev
```

Contributor guidelines and project conventions are documented in [CONTRIBUTING.md](./CONTRIBUTING.md).

## 🗂️ Project Structure

The source follows a [Feature-Sliced Design](https://fsd.how/) layout:

*   `src/app` — application shell, providers, router, and global styles.
*   `src/pages` — route-level pages.
*   `src/widgets` — composite UI blocks.
*   `src/features` — user actions and use cases.
*   `src/entities` — domain models and their UI.
*   `src/shared` — reusable UI, utilities, and constants.
*   `docs` — contributor guides.
*   `public` — static assets and PWA files.
