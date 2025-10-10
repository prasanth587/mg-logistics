import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile
} from 'firebase/auth';
import firebaseConfig from './config';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// User interface for the application
export interface MGUser {
  uid: string;
  email: string;
  name: string;
  role: string;
}

// Firebase Authentication Service
export class FirebaseAuthService {
  // Sign in with email and password
  static async signIn(email: string, password: string): Promise<MGUser> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      return {
        uid: user.uid,
        email: user.email || '',
        name: user.displayName || 'User',
        role: 'Admin' // Default role - you can customize this
      };
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  }

  // Create new user account
  static async signUp(email: string, password: string, name: string): Promise<MGUser> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Update user profile with name
      await updateProfile(user, {
        displayName: name
      });
      
      return {
        uid: user.uid,
        email: user.email || '',
        name: name,
        role: 'Admin'
      };
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    }
  }

  // Sign out
  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  // Listen to authentication state changes
  static onAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, callback);
  }

  // Convert Firebase user to MG user
  static async convertToMGUser(firebaseUser: FirebaseUser): Promise<MGUser> {
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      name: firebaseUser.displayName || 'User',
      role: 'Admin' // You can customize role assignment logic here
    };
  }

  // Get current user
  static getCurrentUser(): FirebaseUser | null {
    return auth.currentUser;
  }
}

export default FirebaseAuthService;