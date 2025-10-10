import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { AlertTriangle, RefreshCw, Info, Database } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface Props {
  children: ReactNode;
  fallbackComponent?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  isRetrying: boolean;
  retryCount: number;
}

export class FirebaseErrorBoundary extends Component<Props, State> {
  private retryTimeouts: NodeJS.Timeout[] = [];

  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    isRetrying: false,
    retryCount: 0
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
      errorInfo: null,
      isRetrying: false,
      retryCount: 0
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('🔥 Firebase Error Boundary caught an error:', error, errorInfo);
    
    // Check if it's a BloomFilter error
    const isBloomFilterError = error.message && 
      error.message.toLowerCase().includes('bloomfilter');
    
    if (isBloomFilterError) {
      console.log('🔄 BloomFilter error detected, will attempt automatic retry');
      toast.warning('🔥 BloomFilter error detected. Attempting automatic recovery...');
      this.attemptAutoRetry();
    } else {
      toast.error('An unexpected error occurred in the dashboard.');
    }

    this.setState({
      error,
      errorInfo
    });

    // Call the onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  private attemptAutoRetry = () => {
    if (this.state.retryCount < 3) {
      this.setState({ isRetrying: true });
      
      // Exponential backoff: 2s, 4s, 8s
      const delay = Math.pow(2, this.state.retryCount + 1) * 1000;
      
      const timeout = setTimeout(() => {
        this.setState(prevState => ({
          hasError: false,
          error: null,
          errorInfo: null,
          isRetrying: false,
          retryCount: prevState.retryCount + 1
        }));
        
        console.log(`🔄 Auto-retry attempt ${this.state.retryCount + 1} completed`);
      }, delay);
      
      this.retryTimeouts.push(timeout);
    }
  };

  private handleManualRetry = () => {
    console.log('🔄 Manual retry triggered');
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      isRetrying: false,
      retryCount: 0
    });
  };

  private getErrorType = (error: Error | null): string => {
    if (!error) return 'Unknown';
    
    const message = error.message.toLowerCase();
    
    if (message.includes('bloomfilter')) return 'BloomFilter';
    if (message.includes('permission')) return 'Permission';
    if (message.includes('network')) return 'Network';
    if (message.includes('timeout')) return 'Timeout';
    if (message.includes('quota')) return 'Quota';
    
    return 'Unknown';
  };

  private getErrorSolution = (errorType: string): string => {
    switch (errorType) {
      case 'BloomFilter':
        return 'This is a temporary Firebase issue. The system will automatically retry with fallback methods.';
      case 'Permission':
        return 'Check your Firebase security rules and authentication status.';
      case 'Network':
        return 'Check your internet connection and try again.';
      case 'Timeout':
        return 'The request took too long. Try refreshing or using more specific filters.';
      case 'Quota':
        return 'Firebase quota exceeded. Please try again later.';
      default:
        return 'An unexpected error occurred. Try refreshing the page.';
    }
  };

  public componentWillUnmount() {
    // Clean up any pending timeouts
    this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
  }

  public render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallbackComponent) {
        return this.props.fallbackComponent;
      }

      const errorType = this.getErrorType(this.state.error);
      const solution = this.getErrorSolution(errorType);
      const isBloomFilterError = errorType === 'BloomFilter';

      return (
        <Card className="glass-card border-0 shadow-xl bg-red-50/80">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5" />
              Firebase Connection Error
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-red-600" />
                <span className="font-medium text-red-800">Error Type:</span>
              </div>
              <Badge className={`${
                isBloomFilterError ? 
                'bg-yellow-100 text-yellow-700 border-yellow-200' : 
                'bg-red-100 text-red-700 border-red-200'
              }`}>
                {errorType} Error
              </Badge>
            </div>

            <div className="p-3 bg-white/80 rounded-lg border border-red-200">
              <p className="text-sm text-gray-700 mb-2">
                <strong>What happened:</strong>
              </p>
              <p className="text-sm text-gray-600 mb-3">
                {this.state.error?.message || 'An unknown error occurred'}
              </p>
              
              <p className="text-sm text-gray-700 mb-2">
                <strong>Solution:</strong>
              </p>
              <p className="text-sm text-gray-600">
                {solution}
              </p>
            </div>

            {/* Auto-retry status for BloomFilter errors */}
            {isBloomFilterError && this.state.retryCount < 3 && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <RefreshCw className={`h-4 w-4 text-blue-600 ${this.state.isRetrying ? 'animate-spin' : ''}`} />
                  <span className="text-sm font-medium text-blue-700">
                    Auto-Recovery Status
                  </span>
                </div>
                <p className="text-sm text-blue-600">
                  {this.state.isRetrying ? 
                    `Attempting recovery... (${this.state.retryCount + 1}/3)` :
                    `Ready for retry attempt ${this.state.retryCount + 1}/3`
                  }
                </p>
              </div>
            )}

            {/* Retry button */}
            <div className="flex items-center justify-center">
              <Button
                onClick={this.handleManualRetry}
                disabled={this.state.isRetrying}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${this.state.isRetrying ? 'animate-spin' : ''}`} />
                {this.state.isRetrying ? 'Retrying...' : 'Retry Now'}
              </Button>
            </div>

            {/* Technical details (collapsible) */}
            <details className="text-xs text-gray-500">
              <summary className="cursor-pointer font-medium mb-2">
                Technical Details
              </summary>
              <div className="p-2 bg-gray-100 rounded text-xs font-mono overflow-auto max-h-32">
                <div><strong>Error:</strong> {this.state.error?.name}</div>
                <div><strong>Message:</strong> {this.state.error?.message}</div>
                <div><strong>Stack:</strong> {this.state.error?.stack}</div>
                {this.state.errorInfo && (
                  <div><strong>Component Stack:</strong> {this.state.errorInfo.componentStack}</div>
                )}
              </div>
            </details>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

// Convenience wrapper component for specific Firebase operations
interface FirebaseOperationWrapperProps {
  children: ReactNode;
  operation: string;
  onError?: (error: Error) => void;
}

export function FirebaseOperationWrapper({ 
  children, 
  operation, 
  onError 
}: FirebaseOperationWrapperProps) {
  const handleError = (error: Error, errorInfo: ErrorInfo) => {
    console.error(`🔥 Error in Firebase operation: ${operation}`, error);
    
    if (onError) {
      onError(error);
    }
  };

  return (
    <FirebaseErrorBoundary onError={handleError}>
      {children}
    </FirebaseErrorBoundary>
  );
}