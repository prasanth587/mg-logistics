# MG Logistics - Local Hosting Setup Guide

This guide will help you set up the MG Logistics transport management application for local hosting and testing.

## 🚛 Application Overview

MG Logistics is a comprehensive transport management web application featuring:
- **Authentication**: Firebase-based admin login system
- **Management Modules**: Vendors, Customers, Employees, Trips, Branches
- **Real-time Operations**: Trip tracking, document management, analytics
- **Modern UI**: Glassmorphism design with aurora animations and Facenote-style sidebar
- **Tech Stack**: React + TypeScript, Tailwind CSS v4, shadcn/ui, Firebase

## 📋 Prerequisites

Before setting up local hosting, ensure you have:

1. **Node.js** (v16 or higher)
2. **npm** or **yarn** package manager
3. **Firebase project** with authentication and Firestore enabled
4. **Modern web browser** (Chrome, Firefox, Safari, Edge)

## 🔧 Method 1: Export and Setup (Recommended for Production Testing)

### Step 1: Export the Application

1. **Download all project files** from the current environment
2. **Create a new directory** for your project:
   ```bash
   mkdir mg-logistics-app
   cd mg-logistics-app
   ```

### Step 2: Initialize React Project

```bash
# Initialize a new React project with Vite (recommended)
npm create vite@latest . -- --template react-ts

# Or use Create React App
npx create-react-app . --template typescript
```

### Step 3: Install Dependencies

```bash
# Core dependencies
npm install

# UI and styling dependencies
npm install @radix-ui/react-accordion @radix-ui/react-alert-dialog
npm install @radix-ui/react-avatar @radix-ui/react-collapsible
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install @radix-ui/react-hover-card @radix-ui/react-label
npm install @radix-ui/react-menubar @radix-ui/react-navigation-menu
npm install @radix-ui/react-popover @radix-ui/react-progress
npm install @radix-ui/react-radio-group @radix-ui/react-scroll-area
npm install @radix-ui/react-select @radix-ui/react-separator
npm install @radix-ui/react-sheet @radix-ui/react-slider
npm install @radix-ui/react-switch @radix-ui/react-tabs
npm install @radix-ui/react-toast @radix-ui/react-toggle
npm install @radix-ui/react-toggle-group @radix-ui/react-tooltip

# Tailwind CSS v4 (if not already included)
npm install tailwindcss@next @tailwindcss/vite@next

# Icons and utilities
npm install lucide-react
npm install class-variance-authority clsx tailwind-merge
npm install date-fns

# Charts and visualization
npm install recharts

# Firebase
npm install firebase

# Notifications
npm install sonner@2.0.3

# Form handling
npm install react-hook-form@7.55.0

# Date picker
npm install react-day-picker

# Motion/animations
npm install motion

# Additional utilities
npm install react-resizable-panels
npm install cmdk
npm install @hookform/resolvers
npm install zod
```

### Step 4: Configure Firebase

1. **Create Firebase project** at [Firebase Console](https://console.firebase.google.com/)

2. **Enable Authentication**:
   - Go to Authentication → Sign-in method
   - Enable Email/Password authentication
   - Add your local domain (localhost:3000 or localhost:5173) to authorized domains

3. **Enable Firestore Database**:
   - Go to Firestore Database
   - Create database in production mode
   - Set up security rules (start with test mode for development)

4. **Get Firebase configuration**:
   - Go to Project Settings → General
   - Scroll down to "Your apps" and add a web app
   - Copy the Firebase configuration object

5. **Create environment file** (`.env.local`):
   ```env
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

### Step 5: Update Firebase Configuration

Update `/utils/firebase/config.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
```

### Step 6: Copy Application Files

1. **Copy all component files** to `/src/components/`
2. **Copy styles** to `/src/styles/globals.css`
3. **Copy utilities** to `/src/utils/`
4. **Copy services** to `/src/services/`
5. **Replace main App component** with your `App.tsx`

### Step 7: Configure Vite (vite.config.ts)

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    host: true, // Allow external connections
  }
})
```

### Step 8: Update Package.json Scripts

```json
{
  "scripts": {
    "dev": "vite --host",
    "build": "tsc && vite build",
    "preview": "vite preview --host",
    "serve": "vite preview --host --port 3000"
  }
}
```

## 🚀 Method 2: Quick Local Testing (Current Environment)

If you want to test locally within the current environment:

### Step 1: Create a Simple HTTP Server

```bash
# Install a simple HTTP server
npm install -g http-server

# Or use Python (if available)
python -m http.server 3000

# Or use Node.js
npx serve -s . -l 3000
```

### Step 2: Build for Production

```bash
# If using Vite
npm run build

# If using Create React App
npm run build
```

### Step 3: Serve the Built Files

```bash
# Serve the dist or build folder
npx serve -s dist -l 3000
# or
npx serve -s build -l 3000
```

## 🔑 Firebase Setup for Testing

### Create Test Admin User

1. **Enable Firebase Authentication** in your project
2. **Create an admin user**:
   - Go to Firebase Console → Authentication → Users
   - Add user manually with email/password
   - Or use the registration flow in your app

### Sample Admin Credentials for Testing

```
Email: admin@mglogistics.com
Password: MG@dmin123
Role: Super Admin
```

## 🌐 Network Access Configuration

### For Local Network Testing

1. **Find your local IP address**:
   ```bash
   # Windows
   ipconfig
   
   # macOS/Linux
   ifconfig
   ```

2. **Update Firebase authorized domains**:
   - Add your local IP (e.g., `192.168.1.100:3000`)
   - Add `localhost:3000` and `127.0.0.1:3000`

3. **Start the server**:
   ```bash
   npm run dev -- --host 0.0.0.0
   ```

4. **Access from other devices**:
   - Use your local IP: `http://192.168.1.100:3000`

### For Public Testing (Using ngrok)

1. **Install ngrok**:
   ```bash
   npm install -g ngrok
   ```

2. **Start your local server**:
   ```bash
   npm run dev
   ```

3. **Create public tunnel**:
   ```bash
   ngrok http 3000
   ```

4. **Update Firebase authorized domains** with the ngrok URL

## 📱 Mobile Testing

### Responsive Design Testing

The application is fully responsive and optimized for:
- **Desktop**: 1920x1080 and higher
- **Tablet**: 768px - 1024px
- **Mobile**: 320px - 768px

### Mobile Access

1. **Ensure mobile-friendly hosting**
2. **Test on various devices**:
   - iOS Safari
   - Android Chrome
   - Desktop browsers in mobile view

## 🔧 Troubleshooting

### Common Issues

1. **Firebase Connection Issues**:
   - Check environment variables
   - Verify Firebase configuration
   - Ensure authorized domains are updated

2. **CORS Issues**:
   - Add proper CORS headers
   - Update Firebase security rules

3. **Authentication Problems**:
   - Check Firebase Auth configuration
   - Verify user creation process

4. **Performance Issues**:
   - Enable production build
   - Optimize images and assets
   - Use browser caching

### Performance Optimization

```bash
# Build optimized version
npm run build

# Analyze bundle size
npm install -g webpack-bundle-analyzer
npx webpack-bundle-analyzer dist/static/js/*.js
```

## 📊 Features Available for Testing

### Admin Dashboard
- **Real-time Statistics**: Live vendor, customer, employee counts
- **Quick Actions**: Export reports, generate summaries
- **System Status**: Database and authentication monitoring

### Management Modules
- **Vendor Management**: CRUD operations with file uploads
- **Customer Management**: Complete customer lifecycle
- **Employee Management**: Role-based access control
- **Trip Management**: End-to-end trip operations
- **Document Management**: File upload and organization

### Analytics & Reporting
- **Performance Dashboard**: Visual analytics with charts
- **Trip History**: Complete audit trail
- **Export Functions**: CSV/Excel report generation

## 🛡️ Security Considerations

### For Public Testing

1. **Use test data only**
2. **Implement rate limiting**
3. **Set up Firebase security rules**:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

### Production Deployment

1. **Enable HTTPS**
2. **Configure proper CORS**
3. **Set up monitoring and alerts**
4. **Implement backup strategies**

## 📞 Support and Testing

### Test User Accounts

Create these test accounts for comprehensive testing:

```
Super Admin:
- Email: superadmin@mglogistics.com
- Password: MG@SuperAdmin123

Manager:
- Email: manager@mglogistics.com
- Password: MG@Manager123

Operator:
- Email: operator@mglogistics.com
- Password: MG@Operator123
```

### Sample Test Data

The application includes generators for:
- **Sample Vendors**: 10-20 test vendors with complete profiles
- **Sample Customers**: 15-30 customer records
- **Sample Trips**: Various trip statuses and routes
- **Sample Documents**: Test file uploads and management

## 🎯 Next Steps

1. **Export your application files**
2. **Set up Firebase project**
3. **Configure local development environment**
4. **Test all features thoroughly**
5. **Invite testers to access your local/public URL**

## 📈 Monitoring and Analytics

### Built-in Monitoring
- **Real-time Dashboard**: System health and statistics
- **Error Tracking**: Built-in error handling and logging
- **Performance Metrics**: Response times and user interactions

### External Monitoring (Optional)
- **Google Analytics**: User behavior tracking
- **Firebase Analytics**: App usage insights
- **Error Reporting**: Crash and error monitoring

---

## 🚛 Ready to Test!

Your MG Logistics application is now ready for local hosting and testing. The comprehensive transport management system includes all the features needed for real-world logistics operations with a beautiful, modern interface.

**Features Ready for Testing:**
✅ User Authentication & Authorization  
✅ Vendor/Customer/Employee Management  
✅ Trip Creation & Management  
✅ Document Upload & Management  
✅ Real-time Analytics Dashboard  
✅ Export & Reporting Functions  
✅ Responsive Mobile Design  
✅ Glassmorphism UI with Aurora Effects  

**Happy Testing! 🎉**