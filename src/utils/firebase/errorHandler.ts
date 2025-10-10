import { FirebaseError } from 'firebase/app';

interface FirebaseErrorDetails {
  code: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  userMessage: string;
  retryable: boolean;
  action?: () => void;
}

export class FirebaseErrorHandler {
  private static errorMap: { [key: string]: FirebaseErrorDetails } = {
    // BloomFilter specific errors
    'firestore/bloom-filter': {
      code: 'firestore/bloom-filter',
      message: 'BloomFilter error - This is usually a temporary Firestore issue',
      severity: 'medium',
      userMessage: 'Data loading temporarily unavailable. Please try refreshing in a moment.',
      retryable: true
    },
    
    // Network and connectivity errors
    'firestore/unavailable': {
      code: 'firestore/unavailable',
      message: 'Firestore service is temporarily unavailable',
      severity: 'high',
      userMessage: 'Service temporarily unavailable. Please try again later.',
      retryable: true
    },
    
    'firestore/deadline-exceeded': {
      code: 'firestore/deadline-exceeded',
      message: 'Request timeout - query took too long',
      severity: 'medium',
      userMessage: 'Request timed out. Please try again with more specific filters.',
      retryable: true
    },
    
    'firestore/resource-exhausted': {
      code: 'firestore/resource-exhausted',
      message: 'Firestore quota exceeded',
      severity: 'high',
      userMessage: 'Service quota exceeded. Please try again later.',
      retryable: false
    },
    
    // Permission errors
    'firestore/permission-denied': {
      code: 'firestore/permission-denied',
      message: 'Insufficient permissions - Security rules need to be updated',
      severity: 'high',
      userMessage: 'Permission denied. Firebase security rules need to be updated. Please check the Firebase Setup Guide.',
      retryable: false
    },
    
    'permission-denied': {
      code: 'permission-denied',
      message: 'Permission denied - Security rules restriction',
      severity: 'high',
      userMessage: 'Permission denied. Please ensure you are logged in and have the correct permissions.',
      retryable: false
    },
    
    // Authentication errors
    'auth/user-not-found': {
      code: 'auth/user-not-found',
      message: 'User not found',
      severity: 'medium',
      userMessage: 'Invalid login credentials. Please check your email and password.',
      retryable: false
    },
    
    'auth/wrong-password': {
      code: 'auth/wrong-password',
      message: 'Incorrect password',
      severity: 'medium',
      userMessage: 'Invalid password. Please try again.',
      retryable: false
    },
    
    'auth/network-request-failed': {
      code: 'auth/network-request-failed',
      message: 'Network error during authentication',
      severity: 'medium',
      userMessage: 'Network error. Please check your connection and try again.',
      retryable: true
    },
    
    // Data validation errors
    'firestore/invalid-argument': {
      code: 'firestore/invalid-argument',
      message: 'Invalid query or data format',
      severity: 'medium',
      userMessage: 'Invalid data format. Please check your input and try again.',
      retryable: false
    },
    
    // Index errors
    'firestore/failed-precondition': {
      code: 'firestore/failed-precondition',
      message: 'Missing database index or precondition failed',
      severity: 'high',
      userMessage: 'Database configuration issue. Please contact system administrator.',
      retryable: false
    }
  };

  static handle(error: any): FirebaseErrorDetails {
    // Safely log errors only if console is available
    if (typeof console !== 'undefined' && console.error) {
      console.error('🔥 Firebase Error:', error);
    }

    // Handle FirebaseError objects
    if (error instanceof FirebaseError) {
      const errorDetails = this.errorMap[error.code];
      if (errorDetails) {
        return errorDetails;
      }
    }

    // Handle generic errors with BloomFilter in message
    if (error.message && error.message.toLowerCase().includes('bloomfilter')) {
      return this.errorMap['firestore/bloom-filter'];
    }

    // Handle errors with specific patterns
    if (error.code) {
      const errorDetails = this.errorMap[error.code];
      if (errorDetails) {
        return errorDetails;
      }
    }

    // Generic error handling
    return {
      code: 'unknown',
      message: error.message || 'An unknown error occurred',
      severity: 'medium',
      userMessage: 'An unexpected error occurred. Please try again.',
      retryable: true
    };
  }

  static shouldRetry(error: any): boolean {
    const errorDetails = this.handle(error);
    return errorDetails.retryable;
  }

  static getUserMessage(error: any): string {
    const errorDetails = this.handle(error);
    return errorDetails.userMessage;
  }

  static getSeverity(error: any): 'low' | 'medium' | 'high' {
    const errorDetails = this.handle(error);
    return errorDetails.severity;
  }

  static shouldRetry(error: any): boolean {
    const errorDetails = this.handle(error);
    return errorDetails.retryable;
  }

  static async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        console.log(`🔄 Attempt ${attempt + 1} failed:`, error.message);
        
        if (attempt === maxRetries || !this.shouldRetry(error)) {
          break;
        }
        
        // Exponential backoff with jitter
        const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000;
        console.log(`⏳ Retrying in ${Math.round(delay)}ms...`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError;
  }

  static async withTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs: number = 45000 // Increased default timeout to 45 seconds
  ): Promise<T> {
    return Promise.race([
      operation(),
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
      )
    ]);
  }

  static logError(error: any, context: string = 'Unknown') {
    const errorDetails = this.handle(error);
    
    console.group(`🔥 Firebase Error in ${context}`);
    console.error('Code:', errorDetails.code);
    console.error('Message:', errorDetails.message);
    console.error('Severity:', errorDetails.severity);
    console.error('User Message:', errorDetails.userMessage);
    console.error('Retryable:', errorDetails.retryable);
    console.error('Original Error:', error);
    console.groupEnd();
  }
}

// Export a utility function for easy error handling
export const handleFirebaseError = (error: any, context?: string) => {
  if (context) {
    FirebaseErrorHandler.logError(error, context);
  }
  
  return FirebaseErrorHandler.handle(error);
};

// Export retry wrapper
export const withRetry = FirebaseErrorHandler.withRetry;

// Export timeout wrapper
export const withTimeout = FirebaseErrorHandler.withTimeout;