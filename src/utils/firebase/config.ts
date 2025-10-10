import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyBfnLdn287AtPEYK_jpMMikqPJH2VZuPa8",
  authDomain: "mg-logistics-fbe39.firebaseapp.com",
  projectId: "mg-logistics-fbe39",
  storageBucket: "mg-logistics-fbe39.firebasestorage.app",
  messagingSenderId: "939681338017",
  appId: "1:939681338017:web:57800d1adc0872c17416e0",
  measurementId: "G-FB5V561ZTN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Export the app instance for Firebase Storage
export { app };

// Export the config for backward compatibility
export { firebaseConfig };
export default firebaseConfig;