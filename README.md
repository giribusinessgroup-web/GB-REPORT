# GB Report App

Daily sales report (営業日報) for Giri Business Group branches. Installs on Android (Chrome → "Install app") and iPhone (Safari → Share → "Add to Home Screen") as **GB Report App**.

- Branch managers sign in with their login ID (otaru, teine, ishikari, kushiro, batachi, shinhassamu, iwamizawa, surya) and submit their branch's report each day.
- The owner signs in as `owner`: Analytics (Total / AEON/OBC / Non AEON), Reports (monthly PDF for the accountant) and Account (create branch logins).
- AEON/OBC (Otaru, Teine, Ishikari, Kushiro, BATACHI): eat-in + takeout + delivery = total sales; AEON deposit = sales − cashless − delivery.
- Non AEON (Shin-Hassamu, DIYO Iwamizawa, SURYA): eat-in + takeout = total sales; delivery recorded only; register check A+E−C−D−F−G=B.
- Business year runs 1 November to 31 October.

## Staff shakai hoken form (`staff.html`)
- The owner signs in at https://giribusinessgroup-web.github.io/GB-REPORT/staff.html (also linked in Account), makes a staff link and sends it to staff. Each person fills in only their own details on their phone, with no login. "Stop link" closes it.
- A store iPad can use the same page after signing in once with the branch login.
- Only the owner can read, complete, print or delete a form (see `staffforms` and `staffinvites` in `firestore.rules`).
- Do not collect My Number here.

## One-time setup (free: GitHub Pages + Firebase Spark, no card)

### Firebase
1. https://console.firebase.google.com → Create project `gb-report-app` (Analytics off). Stay on the free Spark plan.
2. Build → Authentication → Get started → Email/Password → Enable.
3. Authentication → Users → Add user: email `owner@gb-report.example.com`, choose the owner password.
4. Build → Firestore Database → Create database → `asia-northeast1 (Tokyo)` → production mode.
5. Firestore → Rules: paste `firestore.rules` → Publish.
6. Project settings → Your apps → Web (</>) → register "GB Report App" → copy the config into `src/firebase-config.js`.
7. Authentication → Settings → Authorized domains → add `<github-username>.github.io`.
8. After the owner has created all 8 branch logins in the app (Account tab), switch off Authentication → Settings → User actions → "Enable create (sign-up)" so nobody else can make logins.

### GitHub Pages
Every push to `main` builds the app and publishes it to the `gh-pages` branch, which GitHub Pages serves at https://giribusinessgroup-web.github.io/GB-REPORT/ (Settings → Pages → Deploy from a branch → gh-pages).

## Develop
```
npm install
npm run build     # bundles src/backend.js -> www/backend.js
npx serve www     # open http://localhost:3000
```
Without Firebase config the login screen says setup is not finished.
