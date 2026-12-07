// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import.meta.env.VITE_API_KEY
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: "cualquier-cosa-c2074.firebaseapp.com",
  projectId: "cualquier-cosa-c2074",
  storageBucket: "cualquier-cosa-c2074.firebasestorage.app",
  messagingSenderId: "474002372289",
  appId: "1:474002372289:web:1be8bfbef7b99cab470640",
  measurementId: "G-6EYX79F6E9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
export { db };