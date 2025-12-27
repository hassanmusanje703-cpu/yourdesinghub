// firebase-config.example.js
// Copy this file to `firebase-config.js` and fill the values from your Firebase project settings.
// Place the new file at the project root and do NOT commit secrets to source control.

window.FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID"
};

// Setup notes:
// - Create a Firebase project at https://console.firebase.google.com/
// - Enable Authentication providers (Google, Facebook, Apple, Email/Password) in Authentication -> Sign-in method
// - For Facebook and Apple you must provide valid OAuth redirect domains (add your site URL to Authorized domains)
// - For local testing, add 'http://localhost' or your dev URL in Firebase console Authorized domains
