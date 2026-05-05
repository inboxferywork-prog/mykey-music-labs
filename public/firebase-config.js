import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBF0emVTQQq6_4pNvmCIyNKCmvc0SoMuI4",
  authDomain: "mykey-music-labs.firebaseapp.com",
  projectId: "mykey-music-labs",
  storageBucket: "mykey-music-labs.firebasestorage.app",
  messagingSenderId: "1075562890793",
  appId: "1:1075562890793:web:54ba7b82aab3ae9d547e38"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);