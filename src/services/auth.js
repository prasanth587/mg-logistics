import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import firebaseConfig from '../firebase.config.js';

// System role mappings for built-in users
const SYSTEM_ROLE_MAPPINGS = {
  'superadmin@gmail.com': { role: 'Super Administrator', displayName: 'Super Admin' },
  'admin@gmail.com': { role: 'Administrator', displayName: 'Admin User' },
  'admin@gail.com': { role: 'Administrator', displayName: 'Admin User' },
  'supervisor@gmail.com': { role: 'Supervisor', displayName: 'Supervisor' }
};

// Get custom users from localStorage
function getCustomUsers() {
  try {
    const savedUsers = localStorage.getItem('mg-logistics-custom-users');
    return savedUsers ? JSON.parse(savedUsers) : [];
  } catch (error) {
    console.error('Error loading custom users:', error);
    return [];
  }
}

// Get user role and display name from email (supports both system and custom users)
function getUserDetails(email) {
  const userEmail = email.toLowerCase();
  
  // First check system users
  const systemDetails = SYSTEM_ROLE_MAPPINGS[userEmail];
  if (systemDetails) {
    return systemDetails;
  }
  
  // Then check custom users
  const customUsers = getCustomUsers();
  const customUser = customUsers.find(user => user.email.toLowerCase() === userEmail);
  if (customUser) {
    const roleDisplayName = customUser.role === 'superadmin' ? 'Super Administrator' :
                           customUser.role === 'admin' ? 'Administrator' : 'Supervisor';
    return {
      role: roleDisplayName,
      displayName: customUser.fullName
    };
  }
  
  // Default to supervisor role for unknown emails
  return { role: 'Supervisor', displayName: 'User' };
}

// Validate custom user credentials
function validateCustomUser(email, password) {
  const customUsers = getCustomUsers();
  const user = customUsers.find(user => {
    const emailMatch = user.email.toLowerCase() === email.toLowerCase();
    const passwordMatch = user.password === password;
    const isActive = user.isActive;
    
    return emailMatch && passwordMatch && isActive;
  });
  
  return user;
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Authentication service
export const authService = {
  // Sign in with email and password (supports both Firebase and custom users)
  async signIn(email, password) {
    try {
      // First try to validate custom user
      const customUser = validateCustomUser(email, password);
      
      if (customUser) {
        // Create a session for custom user
        const userDetails = getUserDetails(customUser.email);
        
        const userSession = {
          uid: customUser.id,
          email: customUser.email,
          name: customUser.fullName,
          role: userDetails.role,
          isCustomUser: true
        };
        
        // Store session in localStorage for persistence
        localStorage.setItem('mg-logistics-current-user', JSON.stringify(userSession));
        
        return {
          success: true,
          user: userSession
        };
      }
      
      // If not a custom user, try Firebase Auth for system users
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDetails = getUserDetails(userCredential.user.email);
      
      const userSession = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        name: userCredential.user.displayName || userDetails.displayName,
        role: userDetails.role,
        isCustomUser: false
      };
      
      // Store session for consistency
      localStorage.setItem('mg-logistics-current-user', JSON.stringify(userSession));
      
      return {
        success: true,
        user: userSession
      };
    } catch (error) {
      // If Firebase auth fails and no custom user found, show appropriate error
      const customUser = getCustomUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
      if (customUser && !customUser.isActive) {
        return {
          success: false,
          error: 'Your account has been suspended. Please contact an administrator.'
        };
      } else if (customUser && customUser.password !== password) {
        return {
          success: false,
          error: 'Incorrect password.'
        };
      }
      
      return {
        success: false,
        error: this.getErrorMessage(error.code)
      };
    }
  },

  // Create new user (admin registration)
  async signUp(email, password, name) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const userDetails = getUserDetails(userCredential.user.email);
      
      // Update profile with name if needed
      await updateProfile(userCredential.user, {
        displayName: name
      });
      
      return {
        success: true,
        user: {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          name: name,
          role: userDetails.role
        }
      };
    } catch (error) {
      return {
        success: false,
        error: this.getErrorMessage(error.code)
      };
    }
  },

  // Create custom user (for User Management system)
  async createCustomUser(userData) {
    try {
      // This is for local storage only - not Firebase Auth
      // The actual user creation and storage is handled by UserManagement component
      return {
        success: true,
        message: 'Custom user created successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Verify custom user credentials (for testing)
  verifyCustomUser(email, password) {
    return validateCustomUser(email, password);
  },

  // Sign out
  async signOut() {
    try {
      // Clear custom user session
      localStorage.removeItem('mg-logistics-current-user');
      
      // Sign out from Firebase (if applicable)
      await signOut(auth);
      return { success: true };
    } catch (error) {
      // Even if Firebase signout fails, clear local session
      localStorage.removeItem('mg-logistics-current-user');
      return { success: true };
    }
  },

  // Listen to auth state changes (supports both Firebase and custom users)
  onAuthStateChanged(callback) {
    // Check for existing session first
    const checkExistingSession = () => {
      try {
        const savedSession = localStorage.getItem('mg-logistics-current-user');
        if (savedSession) {
          const userSession = JSON.parse(savedSession);
          
          // Verify custom user is still active if it's a custom user
          if (userSession.isCustomUser) {
            const customUsers = getCustomUsers();
            const currentUser = customUsers.find(u => u.id === userSession.uid);
            if (currentUser && currentUser.isActive) {
              callback(userSession);
              return true;
            } else {
              // User no longer exists or is inactive, clear session
              localStorage.removeItem('mg-logistics-current-user');
              callback(null);
              return true;
            }
          } else {
            // Firebase user session exists, verify with Firebase
            const firebaseUser = auth.currentUser;
            if (firebaseUser && firebaseUser.email === userSession.email) {
              callback(userSession);
              return true;
            }
          }
        }
      } catch (error) {
        console.error('Error checking existing session:', error);
        localStorage.removeItem('mg-logistics-current-user');
      }
      return false;
    };
    
    // Check existing session immediately
    if (checkExistingSession()) {
      // Session found and valid, also listen for Firebase changes
      return onAuthStateChanged(auth, (user) => {
        if (!user) {
          // Firebase user signed out, check if we have a custom user session
          const savedSession = localStorage.getItem('mg-logistics-current-user');
          if (savedSession) {
            const userSession = JSON.parse(savedSession);
            if (userSession.isCustomUser) {
              // Keep custom user session
              return;
            }
          }
          // No custom user, clear session
          localStorage.removeItem('mg-logistics-current-user');
          callback(null);
        }
      });
    } else {
      // No existing session, listen for Firebase auth changes
      return onAuthStateChanged(auth, (user) => {
        if (user) {
          const userDetails = getUserDetails(user.email);
          const userSession = {
            uid: user.uid,
            email: user.email,
            name: user.displayName || userDetails.displayName,
            role: userDetails.role,
            isCustomUser: false
          };
          localStorage.setItem('mg-logistics-current-user', JSON.stringify(userSession));
          callback(userSession);
        } else {
          localStorage.removeItem('mg-logistics-current-user');
          callback(null);
        }
      });
    }
  },

  // Get current user (supports both Firebase and custom users)
  getCurrentUser() {
    try {
      // First check for custom user session
      const savedSession = localStorage.getItem('mg-logistics-current-user');
      if (savedSession) {
        const userSession = JSON.parse(savedSession);
        
        // Verify custom user is still active
        if (userSession.isCustomUser) {
          const customUsers = getCustomUsers();
          const currentUser = customUsers.find(u => u.id === userSession.uid);
          if (currentUser && currentUser.isActive) {
            return userSession;
          } else {
            // User no longer exists or is inactive
            localStorage.removeItem('mg-logistics-current-user');
            return null;
          }
        } else {
          // Verify Firebase user
          const firebaseUser = auth.currentUser;
          if (firebaseUser && firebaseUser.email === userSession.email) {
            return userSession;
          }
        }
      }
      
      // Fallback to Firebase current user
      const user = auth.currentUser;
      if (user) {
        const userDetails = getUserDetails(user.email);
        const userSession = {
          uid: user.uid,
          email: user.email,
          name: user.displayName || userDetails.displayName,
          role: userDetails.role,
          isCustomUser: false
        };
        localStorage.setItem('mg-logistics-current-user', JSON.stringify(userSession));
        return userSession;
      }
    } catch (error) {
      console.error('Error getting current user:', error);
      localStorage.removeItem('mg-logistics-current-user');
    }
    
    return null;
  },

  // Convert Firebase error codes to user-friendly messages
  getErrorMessage(errorCode) {
    switch (errorCode) {
      case 'auth/user-not-found':
        return 'No account found with this email address.';
      case 'auth/wrong-password':
        return 'Incorrect password.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/invalid-email':
        return 'Invalid email address.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      default:
        return 'An authentication error occurred. Please try again.';
    }
  }
};

export default authService;