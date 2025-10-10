import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  CheckCircle, 
  AlertCircle, 
  Info, 
  Copy,
  ExternalLink,
  Settings,
  Shield,
  Database
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function FirebaseSetupHelper() {
  const [setupSteps, setSetupSteps] = useState([
    { id: 'config', title: 'Firebase Configuration', status: 'completed', description: 'Firebase config file is present' },
    { id: 'auth', title: 'Authentication Setup', status: 'pending', description: 'Enable Email/Password authentication' },
    { id: 'firestore', title: 'Firestore Database', status: 'pending', description: 'Configure Firestore security rules' },
    { id: 'admin', title: 'Admin Account', status: 'pending', description: 'Create your first admin user' }
  ]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const firestoreRules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to authenticated users
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // Allow read access to specific collections for unauthenticated users (optional)
    match /loadPoints/{document} {
      allow read: if true;
    }
  }
}`;

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Info className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-800">Error</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Firebase Setup Helper</h1>
        <p className="text-sm text-muted-foreground">
          Complete these steps to fix your Firebase integration
        </p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Issue:</strong> Data is not being saved to Firebase. This is typically caused by authentication or security rule issues.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="setup" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="setup">Setup Steps</TabsTrigger>
          <TabsTrigger value="rules">Firestore Rules</TabsTrigger>
          <TabsTrigger value="troubleshoot">Troubleshoot</TabsTrigger>
        </TabsList>

        <TabsContent value="setup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Firebase Setup Checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {setupSteps.map((step, index) => (
                <div key={step.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-medium">{step.title}</h3>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(step.status)}
                    {getStatusBadge(step.status)}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 1: Enable Authentication</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Go to the <strong>Firebase Console</strong> for your project</li>
                <li>Navigate to <strong>Authentication</strong> → <strong>Sign-in method</strong></li>
                <li>Enable <strong>Email/Password</strong> authentication</li>
                <li>Click <strong>Save</strong></li>
              </ol>
              
              <Button 
                onClick={() => window.open('https://console.firebase.google.com/project/mg-logistics-be6f1/authentication/providers', '_blank')}
                className="w-full"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Firebase Authentication Setup
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 2: Create Admin Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                After enabling authentication, create your first admin account using the MG Logistics login page.
              </p>
              
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Default Admin Credentials:</strong><br />
                  Email: admin@mglogistics.com<br />
                  Password: mglogistics2024<br />
                  <em>(You can change these after first login)</em>
                </AlertDescription>
              </Alert>

              <Button 
                onClick={() => {
                  // Navigate to login page or show instructions
                  toast.info('Please use the MG Logistics login page to create your admin account');
                }}
                variant="outline"
                className="w-full"
              >
                Go to Login Page
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Firestore Security Rules
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Update your Firestore security rules to allow authenticated users to read and write data.
              </p>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Step 1: Open Firestore Rules</h4>
                  <Button 
                    onClick={() => window.open('https://console.firebase.google.com/project/mg-logistics-be6f1/firestore/rules', '_blank')}
                    variant="outline"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open Firestore Rules
                  </Button>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Step 2: Copy These Rules</h4>
                  <div className="relative">
                    <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
                      <code>{firestoreRules}</code>
                    </pre>
                    <Button 
                      onClick={() => copyToClipboard(firestoreRules)}
                      className="absolute top-2 right-2"
                      size="sm"
                      variant="outline"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Step 3: Apply Rules</h4>
                  <ol className="list-decimal list-inside space-y-1 text-sm">
                    <li>Replace the existing rules with the code above</li>
                    <li>Click <strong>Publish</strong></li>
                    <li>Confirm the changes</li>
                  </ol>
                </div>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Important:</strong> These rules allow authenticated users full access to your database. 
                  For production use, consider more restrictive rules based on user roles.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="troubleshoot" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Common Issues & Solutions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-2">Issue: Data not saving to Firebase</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>User is not authenticated</li>
                    <li>Firestore security rules deny write access</li>
                    <li>Network connectivity issues</li>
                    <li>Incorrect Firebase configuration</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Issue: Permission denied errors</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>User is not logged in</li>
                    <li>Security rules are too restrictive</li>
                    <li>Authentication token has expired</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Issue: Authentication not working</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Email/Password authentication not enabled in Firebase</li>
                    <li>Incorrect Firebase configuration</li>
                    <li>Email already exists (for new accounts)</li>
                  </ul>
                </div>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Quick Fix:</strong> Most data saving issues are resolved by:
                  <ol className="mt-2 list-decimal list-inside">
                    <li>Logging in to the application</li>
                    <li>Updating Firestore security rules</li>
                    <li>Ensuring internet connectivity</li>
                  </ol>
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}