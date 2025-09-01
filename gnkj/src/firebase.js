import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBsI2oUJFUzNTEma3uftbGaM15ACNWwG3Q",
  authDomain: "restaurant-menu-ee2e3.firebaseapp.com",
  projectId: "restaurant-menu-ee2e3",
  storageBucket: "restaurant-menu-ee2e3.firebasestorage.app",
  messagingSenderId: "1072119797204",
  appId: "1:1072119797204:web:f597598a1c7f19faf23241"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
