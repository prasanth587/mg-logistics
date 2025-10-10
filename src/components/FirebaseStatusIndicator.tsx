import React, { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { AlertCircle, CheckCircle, Wifi, WifiOff } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { auth, db } from '../utils/firebase/config';
import { collection, getDocs } from 'firebase/firestore';

export function FirebaseStatusIndicator() {
  const [status, setStatus] = useState('checking');
  const [authStatus, setAuthStatus] = useState('checking');

  const checkFirebaseStatus = async () => {
    try {
      // Check Firestore connectivity
      const testCollection = collection(db, 'test');
      await getDocs(testCollection);
      setStatus('connected');
    } catch (error) {
      console.error('Firebase connection failed:', error);
      setStatus('disconnected');
    }
  };

  const checkAuthStatus = () => {
    const user = auth.currentUser;
    setAuthStatus(user ? 'authenticated' : 'not_authenticated');
  };

  useEffect(() => {
    checkFirebaseStatus();
    checkAuthStatus();

    // Listen for auth changes
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setAuthStatus(user ? 'authenticated' : 'not_authenticated');
    });

    return () => unsubscribe();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
      case 'authenticated':
        return 'bg-green-100 text-green-800';
      case 'disconnected':
      case 'not_authenticated':
        return 'bg-red-100 text-red-800';
      case 'checking':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected':
      case 'authenticated':
        return <CheckCircle className="h-3 w-3" />;
      case 'disconnected':
      case 'not_authenticated':
        return <AlertCircle className="h-3 w-3" />;
      case 'checking':
        return <Wifi className="h-3 w-3 animate-pulse" />;
      default:
        return <WifiOff className="h-3 w-3" />;
    }
  };

  const handleQuickFix = () => {
    if (authStatus === 'not_authenticated') {
      toast.error('Please login to save data to Firebase');
    } else if (status === 'disconnected') {
      toast.error('Firebase connection failed - Check internet or Firestore rules');
    } else {
      toast.info('Firebase status looks good! If still having issues, check the debug tools.');
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        <Badge className={`${getStatusColor(status)} text-xs`}>
          {getStatusIcon(status)}
          {status === 'connected' ? 'DB' : status === 'disconnected' ? 'DB ERR' : 'DB...'}
        </Badge>
        
        <Badge className={`${getStatusColor(authStatus)} text-xs`}>
          {getStatusIcon(authStatus)}
          {authStatus === 'authenticated' ? 'AUTH' : authStatus === 'not_authenticated' ? 'NO AUTH' : 'AUTH...'}
        </Badge>
      </div>

      {(status === 'disconnected' || authStatus === 'not_authenticated') && (
        <Button
          onClick={handleQuickFix}
          size="sm"
          variant="outline"
          className="h-6 px-2 text-xs"
        >
          Fix
        </Button>
      )}
    </div>
  );
}