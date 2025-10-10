import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  ExternalLink, 
  Copy, 
  FileText,
  Terminal,
  Shield,
  Database,
  Settings,
  Zap,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface SetupStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'warning' | 'complete' | 'error';
  action?: () => void;
  code?: string;
  details?: string;
}

export function FirebaseSetupGuide() {
  const [setupSteps, setSetupSteps] = useState<SetupStep[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [currentIssues, setCurrentIssues] = useState<string[]>([]);

  const firestoreRules = `rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Allow all authenticated users to read and write during development
    // TODO: Restrict these rules for production
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // User profile management
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null; // Allow reading other users for admin functions
    }
    
    // Trips collection - all authenticated users can access
    match /trips/{tripId} {
      allow read, write: if request.auth != null;
    }
    
    // Vendors collection - all authenticated users can access
    match /vendors/{vendorId} {
      allow read, write: if request.auth != null;
    }
    
    // Customers collection - all authenticated users can access
    match /customers/{customerId} {
      allow read, write: if request.auth != null;
    }
    
    // Load/Unload Points collection
    match /loadUnloadPoints/{pointId} {
      allow read, write: if request.auth != null;
    }
    
    // Branches collection
    match /branches/{branchId} {
      allow read, write: if request.auth != null;
    }
    
    // Employees collection
    match /employees/{employeeId} {
      allow read, write: if request.auth != null;
    }
    
    // System settings
    match /systemSettings/{settingId} {
      allow read, write: if request.auth != null;
    }
    
    // Notifications
    match /notifications/{notificationId} {
      allow read, write: if request.auth != null;
    }
    
    // Analytics data
    match /analytics/{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // Revenue data
    match /revenue/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`;

  const storageRules = `rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    // Allow all authenticated users to read and write during development
    // TODO: Restrict these rules for production
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
    
    // User-specific folders
    match /users/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null; // Allow reading for admin functions
    }
    
    // Trip documents
    match /trips/{tripId}/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
    
    // Vendor documents
    match /vendors/{vendorId}/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
    
    // Customer documents
    match /customers/{customerId}/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
    
    // System documents
    match /system/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}`;

  const checkFirebaseStatus = async () => {
    setIsChecking(true);
    const issues: string[] = [];
    
    try {
      // Check Firebase configuration
      const { db, auth } = await import('../utils/firebase/config');
      
      const steps: SetupStep[] = [
        {
          id: 'config',
          title: 'Firebase Configuration',
          description: 'Check if Firebase is properly configured',
          status: (db && auth) ? 'complete' : 'error',
          details: (db && auth) ? 'Firebase configuration loaded successfully' : 'Firebase configuration missing or invalid'
        },
        {
          id: 'auth',
          title: 'Authentication Service',
          description: 'Verify Firebase Authentication is working',
          status: 'pending'
        },
        {
          id: 'firestore',
          title: 'Firestore Database Rules',
          description: 'Update Firestore security rules to allow access',
          status: 'warning',
          action: () => copyToClipboard(firestoreRules, 'Firestore Rules'),
          code: firestoreRules,
          details: 'Copy these rules to Firebase Console → Firestore Database → Rules'
        },
        {
          id: 'storage',
          title: 'Storage Security Rules',
          description: 'Update Storage security rules to allow file access',
          status: 'warning',
          action: () => copyToClipboard(storageRules, 'Storage Rules'),
          code: storageRules,
          details: 'Copy these rules to Firebase Console → Storage → Rules'
        },
        {
          id: 'users',
          title: 'Create Test Users',
          description: 'Create initial admin users for testing',
          status: 'pending',
          details: 'Create users: superadmin@gmail.com, admin@gmail.com, supervisor@gmail.com'
        }
      ];

      // Test authentication
      try {
        const currentUser = auth.currentUser;
        steps[1].status = 'complete';
        steps[1].details = currentUser ? `Authenticated as: ${currentUser.email}` : 'Not authenticated (this is normal for new setup)';
      } catch (error) {
        steps[1].status = 'error';
        steps[1].details = 'Authentication service error: ' + error.message;
        issues.push('Authentication service is not working');
      }

      // Test Firestore connection
      try {
        const { quickHealthCheck } = await import('../utils/firebase/healthChecker');
        const healthResult = await quickHealthCheck();
        
        if (healthResult.isHealthy) {
          steps[2].status = 'complete';
          steps[2].details = 'Firestore connection is healthy';
        } else {
          steps[2].status = 'warning';
          steps[2].details = 'Firestore connection issues detected - likely due to security rules';
          issues.push('Firestore permission issues');
        }
      } catch (error) {
        steps[2].status = 'error';
        steps[2].details = 'Firestore connection failed: ' + error.message;
        issues.push('Cannot connect to Firestore');
      }

      setSetupSteps(steps);
      setCurrentIssues(issues);
      
    } catch (error) {
      console.error('Firebase status check failed:', error);
      setCurrentIssues(['Failed to check Firebase status: ' + error.message]);
    } finally {
      setIsChecking(false);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success(`${type} copied to clipboard!`, {
        description: 'Now paste these rules in your Firebase Console'
      });
    }).catch(() => {
      toast.error('Failed to copy to clipboard');
    });
  };

  const openFirebaseConsole = () => {
    window.open('https://console.firebase.google.com', '_blank');
  };

  useEffect(() => {
    checkFirebaseStatus();
  }, []);

  const getStatusIcon = (status: SetupStep['status']) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Settings className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: SetupStep['status']) => {
    switch (status) {
      case 'complete':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Complete</Badge>;
      case 'warning':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Action Required</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Error</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Database className="h-8 w-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">Firebase Setup Guide</h1>
        </div>
        <p className="text-gray-600">
          Fix Firebase permission issues and configure your MG Logistics application
        </p>
      </div>

      {/* Current Issues Alert */}
      {currentIssues.length > 0 && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            <div className="font-semibold mb-2">Issues Detected:</div>
            <ul className="list-disc list-inside space-y-1">
              {currentIssues.map((issue, index) => (
                <li key={index}>{issue}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Quick Actions */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Zap className="h-5 w-5" />
            Quick Fix Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={openFirebaseConsole}
              variant="outline"
              className="flex items-center gap-2 bg-white hover:bg-blue-50"
            >
              <ExternalLink className="h-4 w-4" />
              Open Firebase Console
            </Button>
            <Button
              onClick={checkFirebaseStatus}
              disabled={isChecking}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <RefreshCw className={`h-4 w-4 ${isChecking ? 'animate-spin' : ''}`} />
              Refresh Status
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Setup Steps */}
      <div className="space-y-4">
        {setupSteps.map((step, index) => (
          <Card key={step.id} className="transition-all duration-200 hover:shadow-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-sm font-semibold">
                    {index + 1}
                  </div>
                  {getStatusIcon(step.status)}
                  <div>
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                  </div>
                </div>
                {getStatusBadge(step.status)}
              </div>
            </CardHeader>
            
            {(step.details || step.code || step.action) && (
              <CardContent className="pt-0">
                {step.details && (
                  <p className="text-sm text-gray-700 mb-3">{step.details}</p>
                )}
                
                {step.code && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Security Rules:</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={step.action}
                        className="flex items-center gap-2"
                      >
                        <Copy className="h-4 w-4" />
                        Copy Rules
                      </Button>
                    </div>
                    <pre className="bg-gray-100 p-3 rounded-md text-xs overflow-x-auto max-h-40">
                      {step.code.slice(0, 300)}...
                    </pre>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Instructions */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Shield className="h-5 w-5" />
            Step-by-Step Instructions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-green-800">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mt-0.5">1</div>
              <div>
                <h4 className="font-semibold">Open Firebase Console</h4>
                <p className="text-sm">Go to console.firebase.google.com and select your project: mg-logistics-fbe39</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mt-0.5">2</div>
              <div>
                <h4 className="font-semibold">Update Firestore Rules</h4>
                <p className="text-sm">Go to Firestore Database → Rules, then copy and paste the Firestore rules from above</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mt-0.5">3</div>
              <div>
                <h4 className="font-semibold">Update Storage Rules</h4>
                <p className="text-sm">Go to Storage → Rules, then copy and paste the Storage rules from above</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mt-0.5">4</div>
              <div>
                <h4 className="font-semibold">Create Admin Users</h4>
                <p className="text-sm">Go to Authentication → Users and add: superadmin@gmail.com, admin@gmail.com, supervisor@gmail.com</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mt-0.5">5</div>
              <div>
                <h4 className="font-semibold">Test the Application</h4>
                <p className="text-sm">Refresh this page and log in with one of the admin accounts</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Resources */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Additional Resources
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <a 
            href="https://firebase.google.com/docs/rules/get-started" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm"
          >
            <ExternalLink className="h-4 w-4" />
            Firebase Security Rules Documentation
          </a>
          <a 
            href="https://firebase.google.com/docs/auth/web/start" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm"
          >
            <ExternalLink className="h-4 w-4" />
            Firebase Authentication Guide
          </a>
        </CardContent>
      </Card>
    </div>
  );
}