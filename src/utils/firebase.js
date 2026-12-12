
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Keep your existing Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCw-yJI_WSqhceEyAjgXPsYyvBDWqorIbM",
  authDomain: "print-929c4.firebaseapp.com",
  projectId: "print-929c4",
  storageBucket: "print-929c4.firebasestorage.app",
  messagingSenderId: "951755094677",
  appId: "1:951755094677:web:6772767d556d89650eb99c",
  measurementId: "G-GS6W2628WL"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
