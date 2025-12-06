import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyD8vZLObwe84t9bZ7-8ucD7tIbKEOtaBTc",
  authDomain: "day-to-command.firebaseapp.com",
  projectId: "day-to-command",
  storageBucket: "day-to-command.firebasestorage.app",
  messagingSenderId: "366801522180",
  appId: "1:366801522180:web:05599bd8b4d206d63a6f51",
  measurementId: "G-9K8JCRQTZJ"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage), // 👈 mantém login salvo
});

export const db = getFirestore(app);

