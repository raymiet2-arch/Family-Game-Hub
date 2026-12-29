// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, set, get, update, onValue, push, remove } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

export const firebaseConfig = {
  apiKey: "AIzaSyArRD8XEcX1cltNasPB3jrpllKWvbqLDoQ",
  authDomain: "family-game-hub-76d7c.firebaseapp.com",
  databaseURL: "https://family-game-hub-76d7c-default-rtdb.firebaseio.com",
  projectId: "family-game-hub-76d7c",
  storageBucket: "family-game-hub-76d7c.firebasestorage.app",
  messagingSenderId: "295287399053",
  appId: "1:295287399053:web:3ba4fb4c5da394f6dcf8c4"
};

export const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith("PASTE_");

let db = null;
if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);
}

export { db, ref, set, get, update, onValue, push, remove };

export function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function getRoomCodeFromURL() {
  return new URLSearchParams(window.location.search).get("room") || "";
}
