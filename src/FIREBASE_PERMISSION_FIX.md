# Firebase Permission Fix Guide

## Problem
You're seeing these errors:
- `Database connection test failed: Missing or insufficient permissions`
- `FirebaseError: [code=permission-denied]: Missing or insufficient permissions`
- `Firebase initialization issues: ["Firebase health check failed: unhealthy"]`

## Root Cause
The Firebase Firestore security rules are too restrictive and are blocking your application from accessing the database.

## Quick Fix

### Step 1: Open Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: `mg-logistics-fbe39`

### Step 2: Update Firestore Rules
1. Click on **"Firestore Database"** in the left sidebar
2. Click on the **"Rules"** tab
3. Replace the existing rules with these temporary development rules:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Allow all authenticated users to read and write during development
    // TODO: Restrict these rules for production
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

4. Click **"Publish"**

### Step 3: Update Storage Rules (if using file uploads)
1. Click on **"Storage"** in the left sidebar
2. Click on the **"Rules"** tab
3. Replace with these rules:

```javascript
rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    // Allow all authenticated users to read and write during development
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

4. Click **"Publish"**

### Step 4: Create Test Users
1. Go to **"Authentication"** → **"Users"** 
2. Click **"Add user"**
3. Create these test accounts:
   - `superadmin@gmail.com` (password: any)
   - `admin@gmail.com` (password: any)
   - `supervisor@gmail.com` (password: any)

### Step 5: Test the Application
1. Refresh your MG Logistics application
2. Try logging in with one of the test accounts
3. The permission errors should be resolved

## Alternative: Use the Built-in Setup Guide
Your MG Logistics application has a built-in setup guide:

1. In the sidebar, go to **Administration** → **Firebase Setup Guide**
2. Follow the interactive setup instructions
3. Copy and paste the provided security rules

## Alternative: Run Diagnostics
Use the built-in diagnostics tool:

1. In the sidebar, go to **Administration** → **Firebase Diagnostics**
2. Run the diagnostic tests to identify specific issues
3. Follow the recommended actions

## Important Security Note
⚠️ **These rules allow all authenticated users to read/write all data**

This is suitable for development but **NOT for production**. Before going live:

1. Implement proper role-based security rules
2. Restrict access based on user roles (superadmin, admin, supervisor)
3. Add field-level validation
4. Implement data sanitization

## Files Created
The following files have been created to help with setup:
- `/firestore.rules` - Development-friendly Firestore rules
- `/storage.rules` - Development-friendly Storage rules
- `/components/FirebaseSetupGuide.tsx` - Interactive setup guide
- `/components/FirebaseDiagnostics.tsx` - Diagnostic tool

## Next Steps
1. Fix the permission issues using the steps above
2. Test all application features
3. When ready for production, implement stricter security rules
4. Set up proper user role management

---

**Need Help?**
- Check the Firebase Setup Guide in your application
- Run the Firebase Diagnostics tool
- Review the browser console for detailed error messages