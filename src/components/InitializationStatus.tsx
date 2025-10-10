import React, { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { CheckCircle, AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface InitializationStatusProps {
  onRetry?: () => void;
}

export function InitializationStatus({ onRetry }: InitializationStatusProps) {
  const [status, setStatus] = useState<'initializing' | 'success' | 'warning' | 'error'>('initializing');
  const [message, setMessage] = useState('Initializing Firebase...');
  const [details, setDetails] = useState<string[]>([]);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    checkInitializationStatus();
  }, []);

  const checkInitializationStatus = async () => {
    try {
      const { getFirebaseStatus } = await import('../utils/firebase/initialization');
      const initStatus = getFirebaseStatus();
      
      if (initStatus) {
        if (initStatus.success) {
          setStatus('success');
          setMessage('Firebase initialized successfully');
          setDetails([]);
        } else {
          // Check if errors are just degraded performance warnings
          const hasRealErrors = initStatus.errors && initStatus.errors.some(error => 
            !error.includes('degraded') && !error.includes('performance')
          );
          
          if (hasRealErrors) {
            setStatus('error');
            setMessage(initStatus.message);
            setDetails(initStatus.errors || []);
          } else {
            // Only degraded performance, treat as warning but functional
            setStatus('warning');
            setMessage('Firebase is functional with slightly reduced performance');
            setDetails(['Performance is within acceptable range for normal operations']);
          }
        }
      } else {
        setStatus('initializing');
        setMessage('Firebase initialization in progress...');
        setDetails([]);
      }
    } catch (error) {
      setStatus('error');
      setMessage('Failed to check initialization status');
      setDetails([error.message || 'Unknown error']);
    }
  };

  const handleRetry = async () => {
    if (isRetrying) return;
    
    setIsRetrying(true);
    try {
      const { initializeFirebase } = await import('../utils/firebase/initialization');
      toast.info('Retrying Firebase initialization...');
      
      const result = await initializeFirebase(true); // Force reinitialize
      
      if (result.success) {
        setStatus('success');
        setMessage('Firebase initialized successfully');
        setDetails([]);
        toast.success('Firebase initialization successful!');
        if (onRetry) onRetry();
      } else {
        setStatus('warning');
        setMessage(result.message);
        setDetails(result.errors || []);
        toast.warning('Firebase initialization completed with warnings');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Retry failed');
      setDetails([error.message || 'Unknown error']);
      toast.error('Failed to retry initialization');
    } finally {
      setIsRetrying(false);
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />;
    }
  };

  const getStatusBadge = () => {
    const variants = {
      success: "bg-green-100 text-green-700 border-green-200",
      warning: "bg-yellow-100 text-yellow-700 border-yellow-200",
      error: "bg-red-100 text-red-700 border-red-200",
      initializing: "bg-blue-100 text-blue-700 border-blue-200"
    };
    
    return variants[status];
  };

  if (status === 'success' || (status === 'warning' && details[0]?.includes('acceptable range'))) {
    return null; // Don't show anything if everything is working or performance is acceptable
  }

  return (
    <Card className="glass-card border-0 shadow-xl mb-6">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getStatusIcon()}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-800">Firebase Status</span>
                <Badge className={getStatusBadge()}>
                  {status.toUpperCase()}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mt-1">{message}</p>
            </div>
          </div>
          
          {status !== 'initializing' && (
            <button
              onClick={handleRetry}
              disabled={isRetrying}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${isRetrying ? 'animate-spin' : ''}`} />
              {isRetrying ? 'Retrying...' : 'Retry'}
            </button>
          )}
        </div>
        
        {details.length > 0 && (
          <details className="mt-3">
            <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">
              View Details ({details.length} issues)
            </summary>
            <div className="mt-2 p-2 bg-gray-50 rounded-md">
              <ul className="text-xs text-gray-600 space-y-1">
                {details.map((detail, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-gray-400 mt-0.5">•</span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        )}
      </CardContent>
    </Card>
  );
}