# STYLO

A dual-interface salon/grooming booking platform — pink customer app, light-pink/blue provider dashboard, dark admin panel. Built with React, Vite, Tailwind CSS, and react-router.

This build was generated from a full product spec (`STYLO_SPEC.md` — keep it in the repo root, it's your source of truth for every screen, color, and copy string).

---

## ⚠️ About the backend (read this first)

The original spec was written against **Base44**, a hosted app platform (auth, database entities with row-level security, backend functions, Stripe checkout, scheduled emails). That's not something that can be generated as portable source code — it only exists inside Base44's hosted infrastructure.

So this build ships with a **mock backend** (`src/api/base44Client.js` and `src/api/entities.js`) that:
- Stores everything (users, providers, bookings, favorites) in your browser's `localStorage`.
- Simulates the OTP email flow — **the OTP code is always `123456`** during registration.
- Simulates Google sign-in (creates a demo Google account, no real OAuth).
- Simulates Stripe checkout — clicking "Pay" always succeeds.

This means **the app is fully clickable and demoable right now**, but data won't sync across devices/browsers and there's no real payment processing. For the real production path, this repo now also supports Supabase-backed auth and profile storage so the app can work across devices and phone builds.

For the phone build flow, keep the following in mind:
1. Add your Supabase URL and anon key to the GitHub Actions secrets and the app environment before building the APK.
2. The Capacitor app will use the same Supabase credentials at runtime once the web bundle is built.
3. For later payments, add Stripe and wire the checkout flow against the Supabase-backed booking records.

---

## Running it locally

You'll need [Node.js 20+](https://nodejs.org).

```bash
cd STYLO
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). On first load you'll see the splash screen → onboarding → role selector → register/login (remember: OTP code is `123456`).

To try both sides of the app, register two separate accounts in two browser profiles (or incognito windows) — one as a customer, one as a provider — since a browser's `localStorage` only holds one account's session at a time. As a provider, go to **Provider Setup** first to create your business profile before bookings will show up.

---

## Pushing to GitHub

```bash
cd STYLO
git init
git add .
git commit -m "Initial commit: STYLO app"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

(Create the empty repo on GitHub first via "New repository" — don't initialize it with a README there, to avoid a merge conflict.)

---

## Getting an APK for testers / Play Store

This project is wired up with [Capacitor](https://capacitorjs.com), which wraps the built web app into a native Android project. There are two ways to get an actual `.apk`:

### Option A — Let GitHub build it for you (no Android Studio needed)

The repo includes `.github/workflows/build-android.yml`. The moment you push to `main`, GitHub Actions will:
1. Install dependencies and run `npm run build`.
2. Add the Android platform (`npx cap add android`) — this only happens once, since it needs internet access that isn't available in the sandbox this app was generated in.
3. Sync Capacitor and run a Gradle debug build.
4. Publish `app-debug.apk` as a downloadable workflow artifact.

After pushing, go to your repo's **Actions** tab, open the latest run, and download `STYLO-debug-apk` from the "Artifacts" section at the bottom. That `.apk` can be installed directly on an Android phone (enable "Install unknown apps" for your file manager/browser) or shared with testers.

> This gives you a **debug** APK — perfect for testers. For the Play Store, see Option B for a **signed release** build, since the Play Store requires a signed AAB/APK.

### Option B — Build it yourself with Android Studio (needed for Play Store release)

1. Install [Android Studio](https://developer.android.com/studio) (includes the SDK).
2. In the project folder:
   ```bash
   npm install
   npm run build
   npx cap add android      # first time only
   npx cap sync android
   npx cap open android
   ```
3. Android Studio opens the native project. To generate a release build for the Play Store:
   - **Build → Generate Signed Bundle / APK**
   - Choose **Android App Bundle** (`.aab` — this is what the Play Store wants now, not a raw APK)
   - Create a new keystore (or use an existing one) — **save this file and its passwords somewhere safe**, you'll need the exact same keystore for every future update of this app.
   - Build the release bundle, then upload the resulting `.aab` file to your app's listing in the [Google Play Console](https://play.google.com/console) (requires a one-time $25 developer account fee).
4. For sending a build to testers without the Play Store: use **Build → Build APK(s)** for a plain signed `.apk` instead, and share the file directly, or distribute it via [Firebase App Distribution](https://firebase.google.com/docs/app-distribution) or the Play Console's internal testing track.

---

## Project structure

```
src/
  api/            mock Base44 client + entity clients (swap these for the real SDK later)
  components/     shared UI (Navbar, BookingModal, AuthLayout, ui/ primitives, etc.)
  contexts/        AuthContext, CurrencyContext
  hooks/           useProvider
  pages/           one file per route
  pages/admin/     admin sub-pages
  lib/             currency, utils, react-query client
```

## Design tokens

All colors/spacing live in `src/index.css` (`:root` CSS variables) and are mapped into Tailwind in `tailwind.config.js`. The customer app uses pink (`--primary`); the provider dashboard uses the `lux*` tokens, which were recolored to light-pink + light-blue per the spec.


