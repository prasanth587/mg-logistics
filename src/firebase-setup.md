# Firebase Setup Guide for MG Logistics

This guide will help you set up Firebase authentication for the MG Logistics application.

## Prerequisites

1. A Google account
2. Node.js installed on your system

## Firebase Project Setup

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `mg-logistics` (or your preferred name)
4. Choose whether to enable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication

1. In your Firebase project console, click "Authentication" in the left sidebar
2. Click "Get started"
3. Go to the "Sign-in method" tab
4. Enable "Email/Password" authentication:
   - Click on "Email/Password"
   - Toggle "Enable" to ON
   - Click "Save"

### 3. Get Firebase Configuration

1. Click the gear icon ⚙️ next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click the web icon `</>` to add a web app
5. Enter app nickname: `mg-logistics-web`
6. Check "Also set up Firebase Hosting" (optional)
7. Click "Register app"
8. Copy the Firebase configuration object

### 4. Environment Variables

Create a `.env` file in your project root and add your Firebase config:

**For Vite-based projects:**
```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

**For Create React App projects:**
```env
REACT_APP_FIREBASE_API_KEY=your_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

The application will automatically detect which environment variable format to use.

### 5. Firestore Database (Optional)

For user profile storage:

1. In Firebase console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" for development
4. Select your preferred location
5. Click "Done"

### 6. Create Admin User

You can create admin users in two ways:

#### Method 1: Firebase Console
1. Go to Authentication > Users
2. Click "Add user"
3. Enter admin email: `admin@mglogistics.com`
4. Enter a secure password
5. Click "Add user"

#### Method 2: Sign Up Flow
1. Use the createUser method in FirebaseAuthService for admin users
2. The app will automatically create the user account in Firebase Auth
3. User profiles are stored in Firestore with role information

## Security Rules (Production)

For production, update your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Admin users can read all user profiles
    match /users/{document} {
      allow read: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'Admin';
    }
  }
}
```

## Authentication Features

### Firebase Authentication

The application now exclusively uses Firebase Authentication:
- Real authentication via Firebase
- Secure user management
- Role-based access control
- Admin account management

### User Roles

- **Admin**: Full access to all features
- **Manager**: Fleet and trip management
- **Operator**: Basic operations
- **User**: Limited access

### Creating Test Users

For testing, create users in Firebase Authentication with these email formats:
- Admin: `admin@mglogistics.com`
- Manager: `manager@mglogistics.com`
- Operator: `operator@mglogistics.com`
- User: `user@mglogistics.com`

Set secure passwords for each account in the Firebase Console.

## Troubleshooting

### Common Issues

1. **"Firebase not configured"**
   - Check your environment variables
   - Ensure all Firebase config values are correct

2. **"Auth domain not authorized"**
   - Add your domain to authorized domains in Firebase Console
   - Go to Authentication > Settings > Authorized domains

3. **"User creation failed"**
   - Check if email/password authentication is enabled
   - Verify password meets minimum requirements

4. **"Access denied"**
   - Check Firestore security rules
   - Ensure user has proper role permissions

### Support

For additional help:
1. Check the [Firebase Documentation](https://firebase.google.com/docs)
2. Review the Firebase Console for error messages
3. Check browser console for detailed error information

## Migration from Supabase

If you're migrating from Supabase:

1. Export user data from Supabase (if any)
2. Update environment variables to use Firebase config
3. Test authentication with demo credentials
4. Import users to Firebase Authentication
5. Update any database queries to use Firestore
6. Remove Supabase dependencies and configuration

The application now uses Firebase as the primary authentication provider with fallback to demo mode for development and testing.