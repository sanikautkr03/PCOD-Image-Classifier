// src/config/firebase.js
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeFirestore,
  getFirestore,
} from 'firebase/firestore';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getStorage } from 'firebase/storage';

// --- Your Firebase project config ---
const firebaseConfig = {
  apiKey: 'AIzaSyB9TC7OQw1mJt2PdxpXgWDtQd2q_0v5dJk',
  authDomain: 'pcod-health-app.firebaseapp.com',
  projectId: 'pcod-health-app',
  storageBucket: 'pcod-health-app.appspot.com',
  messagingSenderId: '501101189707',
  appId: '1:501101189707:web:8101e46f267904fedecbce',
};

// --- Initialize Firebase app only once ---
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// --- Initialize Firestore safely for Expo Go ---
let db;
try {
  // For Expo Go & React Native, use long polling
  db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
    useFetchStreams: false,
  });
} catch (err) {
  console.log('⚠️ Firestore already initialized, using existing instance.');
  db = getFirestore(app);
}

// --- Initialize Firebase Auth safely with AsyncStorage persistence ---
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (err) {
  console.log('⚠️ Auth already initialized, using existing instance.');
  auth = getAuth(app);
}

// --- Initialize Firebase Storage ---
const storage = getStorage(app);

// ✅ Export all Firebase services
export { app, db, auth, storage };