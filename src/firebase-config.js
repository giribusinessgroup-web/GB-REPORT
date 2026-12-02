// Paste the values from Firebase console > Project settings > Your apps > Web app.
// This config is not secret: access is protected by sign-in and firestore.rules.
export const firebaseConfig = {
  apiKey: "AIzaSyAPYAdqLFsd6pzr6lzCMizx76dIDrAG9j8",
  authDomain: "gb-report-app.firebaseapp.com",
  projectId: "gb-report-app",
  storageBucket: "gb-report-app.firebasestorage.app",
  messagingSenderId: "558228959132",
  appId: "1:558228959132:web:ec09f4acc6520b460e6259"
};
// Login IDs become <id>@LOGIN_DOMAIN inside Firebase. No email is ever sent there.
// Must match the domain in firestore.rules.
export const LOGIN_DOMAIN = "gb-report.example.com";
