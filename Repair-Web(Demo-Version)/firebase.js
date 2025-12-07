import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDRCEqqRZuxd-e7WQjgxU52cB3nWyPyREc",
  authDomain: "repairwebdemo.firebaseapp.com",
  projectId: "repairwebdemo",
  storageBucket: "repairwebdemo.firebasestorage.app",
  messagingSenderId: "165602024444",
  appId: "1:165602024444:web:d136981ec98bd2d6407079",
  measurementId: "G-VLB26C88FD"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
