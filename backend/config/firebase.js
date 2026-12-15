const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");

// Use Render environment variable in production,
// and local serviceAccountKey.json during development.
let serviceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} else {
  serviceAccount = require("./serviceAccountKey.json");
}

// Initialize Firebase Admin
initializeApp({
  credential: cert(serviceAccount),
});

// Initialize services
const db = getFirestore();
const auth = getAuth();

module.exports = { db, auth };