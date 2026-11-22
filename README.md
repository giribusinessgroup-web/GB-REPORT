# GB Report App

Daily sales report (営業日報) for Giri Business Group branches. Installs on Android (Chrome → "Install app") and iPhone (Safari → Share → "Add to Home Screen") as **GB Report App**.

- Branch managers sign in and submit their branch's report each day.
- The owner sees every branch on the **Owner** tab, live, and adds or removes managers there.
- Expected cash = total sales − cashless − delivery. Food and non-food expenses are recorded only.
- Deposit branches (AEON deposit check): Wing Bay Otaru, Teine, Ishikari, Kushiro, BATACHI Iwamizawa.
  Owner-managed (no deposit check yet): Shin-Hassamu, DIYO Iwamizawa, SURYA Zenibako.

## One-time setup

### 1. Firebase (free "Spark" plan)
1. Go to https://console.firebase.google.com → **Add project** → name it `gb-report-app` (Analytics off).
2. **Build → Authentication → Get started → Email/Password → Enable**.
3. **Authentication → Users → Add user**: add the owner's email and a password.
4. **Build → Firestore Database → Create database** → location `asia-northeast1 (Tokyo)` → production mode.
5. **Firestore → Rules**: paste `firestore.rules` from this repo, replace `REPLACE_WITH_OWNER_EMAIL` with the owner's email, **Publish**.
6. **Project settings (gear) → Your apps → Web (</>)** → register "GB Report App" → copy the `firebaseConfig` values into `src/firebase-config.js`, and put the owner's email in `OWNER_EMAILS`.
7. **Authentication → Settings → Authorized domains → Add**: `<your-github-username>.github.io`.

(The web config is not secret; access is protected by sign-in and the Firestore rules.)

### 2. Hosting (GitHub Pages)
1. Push this repo to GitHub (public repo, or a paid plan for private Pages).
2. Repo **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` deploys to `https://<username>.github.io/gb-report-app/`.

### 3. Add managers
Sign in as the owner → **Owner** tab → **Manage branch managers** → add name, email, password and branch. Give each manager the link and their login.

## Develop
```
npm install
npm run build     # bundles src/backend.js -> www/backend.js
npx serve www     # open http://localhost:3000
```
Without Firebase config the app runs in "this device only" mode for testing.
