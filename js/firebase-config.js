import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getFunctions } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-functions.js";

const firebaseConfig = {
  apiKey: "AIzaSyBSH_5LoQAVzuQ14KieBkuBRPD2lHdYCKw",
  authDomain: "cassa-6f17b.firebaseapp.com",
  projectId: "cassa-6f17b",
  storageBucket: "cassa-6f17b.firebasestorage.app",
  messagingSenderId: "12104075654",
  appId: "1:12104075654:web:35bf568fe5e0402de74407"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);

export const LOGIN_DOMAIN = "kassa.local";
