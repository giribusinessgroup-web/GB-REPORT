// Paste the values from Firebase console > Project settings > Your apps > Web app.
// This config is not secret: access is protected by sign-in and firestore.rules.
export const firebaseConfig = {
  apiKey: "REPLACE_ME",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};
// Login IDs become <id>@LOGIN_DOMAIN inside Firebase. No email is ever sent there.
// Must match the domain in firestore.rules.
export const LOGIN_DOMAIN = "gb-report.example.com";
