import { db, auth } from './config';
import { connectFirestoreEmulator, connectAuthEmulator } from 'firebase/firestore';
import { quickHealthCheck } from './healthChecker';
import { FirebaseErrorHandler } from './errorHandler';
import { EnvironmentDetector, safeLog } from '../environment';

interface InitializationResult {
  success: boolean;
  message: string;
  isEmulator: boolean;
  healthStatus?: any;
  errors?: string[];
}

export class FirebaseInitializer {
  private static isInitialized = false;
  private static initializationResult: InitializationResult | null = null;

  static async initialize(forceReinitialize = false): Promise<InitializationResult> {
    if (this.isInitialized && !forceReinitialize && this.initializationResult) {
      return this.initializationResult;
    }

    safeLog('log', '🚀 Initializing Firebase connection...');
    
    const errors: string[] = [];
    let isEmulator = false;

    try {
      // Check if we're in development and should use emulators
      const isDevelopment = EnvironmentDetector.isDevelopment();
      
      if (isDevelopment) {
        try {
          // Try to connect to emulators if in development
          if (auth && auth.app && auth.app.options && auth.app.options.projectId && !auth.app.options.projectId.includes('demo-')) {
            safeLog('log', '🔧 Development mode detected, but not using demo project');
          }
          isEmulator = false; // We're using production Firebase
        } catch (emulatorError) {
          safeLog('log', '⚠️ Emulator connection failed, using production Firebase');
          errors.push('Emulator connection failed');
        }
      }

      // Test basic Firebase connection
      safeLog('log', '🔍 Testing Firebase connection...');
      
      // Quick health check - don't fail initialization if this fails
      let healthResult = null;
      try {
        const { quickHealthCheck } = await import('./healthChecker');
        
        // Run health check with timeout protection
        const healthCheckPromise = quickHealthCheck();
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Health check timeout')), 15000)
        );
        
        healthResult = await Promise.race([healthCheckPromise, timeoutPromise]);
        
        // Only treat truly unhealthy status as an error (not degraded or timeout)
        if (healthResult.status === 'error' || healthResult.status === 'unhealthy') {
          // Check if it's a timeout or network issue - don't fail initialization for those
          const isNetworkIssue = healthResult.error && (
            healthResult.error.includes('timeout') || 
            healthResult.error.includes('connection') ||
            healthResult.error.includes('network')
          );
          
          if (!isNetworkIssue) {
            errors.push(`Firebase health check failed: ${healthResult.status}`);
          } else {
            safeLog('info', '🐌 Firebase connection is slow but functional');
          }
        } else if (healthResult.status === 'degraded') {
          // Log degraded status but don't treat as error
          safeLog('info', '📊 Firebase performance is slightly degraded but functional');
        }
      } catch (healthError) {
        safeLog('warn', '⚠️ Health check failed:', healthError.message);
        
        // Don't treat timeout/network errors as critical
        const isTimeoutError = healthError.message && healthError.message.includes('timeout');
        if (!isTimeoutError) {
          errors.push('Health check unavailable');
        } else {
          safeLog('info', '🐌 Health check timed out - network may be slow but Firebase should still work');
        }
        
        healthResult = { 
          isHealthy: false, 
          latency: 0, 
          status: isTimeoutError ? 'degraded' : 'error',
          error: healthError.message
        };
      }

      // Test authentication state
      try {
        const currentUser = auth.currentUser;
        safeLog('log', '👤 Auth state:', currentUser ? 'Authenticated' : 'Not authenticated');
      } catch (authError) {
        safeLog('error', '❌ Auth state check failed:', authError);
        errors.push('Authentication service unavailable');
      }

      // Test Firestore connection without triggering permission errors
      try {
        const { db } = await import('./config');
        
        if (db && db.app) {
          safeLog('log', '🗄️ Firestore service is available');
          
          // Only test permissions if user is authenticated
          if (auth.currentUser) {
            try {
              const { collection, getDocs, query, limit } = await import('firebase/firestore');
              const testQuery = query(collection(db, 'vendors'), limit(1));
              await getDocs(testQuery);
              safeLog('log', '✅ Firestore permissions verified for authenticated user');
            } catch (permError) {
              safeLog('warn', '⚠️ Authenticated user permission issue:', permError.message);
              if (permError.code === 'permission-denied') {
                errors.push('Database permissions may need updating for full functionality');
              }
            }
          } else {
            safeLog('log', '👤 Skipping permission test - no authenticated user');
          }
        } else {
          throw new Error('Firestore not properly configured');
        }
      } catch (firestoreError) {
        safeLog('warn', '⚠️ Firestore service issue:', firestoreError.message);
        errors.push('Database service configuration issue: ' + firestoreError.message);
      }

      // Consider initialization successful even with some warnings
      // Only fail if there are critical errors (not permission issues)
      const criticalErrors = errors.filter(error => 
        !error.includes('permission denied') && 
        !error.includes('Security rules') &&
        !error.includes('degraded') &&
        !error.includes('Health check')
      );
      
      const isSuccessful = criticalErrors.length === 0;
      
      this.initializationResult = {
        success: isSuccessful,
        message: isSuccessful 
          ? '✅ Firebase initialized successfully'
          : `⚠️ Firebase initialized with ${errors.length} warning(s)`,
        isEmulator,
        healthStatus: healthResult,
        errors: errors.length > 0 ? errors : undefined
      };

      this.isInitialized = true;

      safeLog('log', '🎯 Firebase initialization result:', this.initializationResult);
      
      return this.initializationResult;

    } catch (error) {
      safeLog('error', '❌ Firebase initialization failed:', error);
      
      const errorDetails = FirebaseErrorHandler.handle(error);
      
      this.initializationResult = {
        success: false,
        message: `❌ Firebase initialization failed: ${errorDetails.userMessage}`,
        isEmulator,
        errors: [errorDetails.message, ...errors]
      };

      return this.initializationResult;
    }
  }

  static getInitializationStatus(): InitializationResult | null {
    return this.initializationResult;
  }

  static isFirebaseReady(): boolean {
    return this.isInitialized && this.initializationResult?.success === true;
  }

  static async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
    
    if (!this.initializationResult?.success) {
      throw new Error('Firebase is not properly initialized');
    }
  }

  // Utility to check for common Firebase issues
  static async diagnoseIssues(): Promise<{
    bloomFilterIssues: boolean;
    networkIssues: boolean;
    authIssues: boolean;
    configIssues: boolean;
    recommendations: string[];
  }> {
    const diagnosis = {
      bloomFilterIssues: false,
      networkIssues: false,
      authIssues: false,
      configIssues: false,
      recommendations: [] as string[]
    };

    try {
      // Test for BloomFilter issues
      const { testBloomFilterIssues } = await import('./healthChecker');
      diagnosis.bloomFilterIssues = await testBloomFilterIssues();
      
      if (diagnosis.bloomFilterIssues) {
        diagnosis.recommendations.push('BloomFilter issues detected. Use pagination or reduce query complexity.');
      }

      // Test network connectivity
      const healthResult = await quickHealthCheck();
      diagnosis.networkIssues = !healthResult.isHealthy;
      
      if (diagnosis.networkIssues) {
        diagnosis.recommendations.push('Network connectivity issues. Check internet connection.');
      }

      // Test auth state
      try {
        const user = auth.currentUser;
        diagnosis.authIssues = false;
      } catch (error) {
        diagnosis.authIssues = true;
        diagnosis.recommendations.push('Authentication issues detected. Try logging out and back in.');
      }

      // Test configuration
      try {
        if (!db || !auth) {
          diagnosis.configIssues = true;
          diagnosis.recommendations.push('Firebase configuration issues. Check environment variables.');
        }
      } catch (error) {
        diagnosis.configIssues = true;
        diagnosis.recommendations.push('Firebase configuration issues. Check firebase.config.js.');
      }

      if (diagnosis.recommendations.length === 0) {
        diagnosis.recommendations.push('All systems appear to be functioning normally.');
      }

    } catch (error) {
      safeLog('error', 'Diagnosis failed:', error);
      diagnosis.recommendations.push('Unable to complete system diagnosis.');
    }

    return diagnosis;
  }
}

// Simple fallback initialization that skips all network checks
export const initializeFirebaseSimple = async (): Promise<InitializationResult> => {
  try {
    safeLog('log', '🚀 Running simple Firebase initialization (no network checks)...');
    
    // Basic configuration check - no network calls
    try {
      // Test basic Firebase imports
      const { db, auth } = await import('./config');
      
      if (!db || !auth) {
        throw new Error('Firebase configuration not available');
      }
      
      // Basic config validation without network calls
      if (!db.app || !db.app.options) {
        throw new Error('Firebase app configuration incomplete');
      }
      
      // Quick auth state check (local only)
      const currentUser = auth.currentUser;
      safeLog('log', '👤 Auth state (local):', currentUser ? 'User authenticated' : 'No user');
      
      const result: InitializationResult = {
        success: true,
        message: '✅ Firebase initialized successfully (fast mode - no network validation)',
        isEmulator: false,
        healthStatus: { isHealthy: true, latency: 0, status: 'skipped' },
        errors: undefined
      };
      
      safeLog('log', '🎯 Simple Firebase initialization completed successfully');
      return result;
      
    } catch (configError) {
      safeLog('warn', '⚠️ Configuration check failed:', configError.message);
      
      const result: InitializationResult = {
        success: false,
        message: '❌ Firebase configuration issues detected',
        isEmulator: false,
        errors: ['Connection health check failed: ' + healthError.message]
      };
      
      safeLog('log', '🎯 Simple Firebase initialization result:', result);
      return result;
    }
    
  } catch (error) {
    safeLog('error', '❌ Simple Firebase initialization failed:', error);
    
    return {
      success: false,
      message: '❌ Simple Firebase initialization failed',
      isEmulator: false,
      errors: [error.message || 'Unknown error']
    };
  }
};

// Export convenience functions
export const initializeFirebase = (forceReinitialize = false) => 
  FirebaseInitializer.initialize(forceReinitialize);

export const getFirebaseStatus = () => 
  FirebaseInitializer.getInitializationStatus();

export const isFirebaseReady = () => 
  FirebaseInitializer.isFirebaseReady();

export const ensureFirebaseReady = () => 
  FirebaseInitializer.ensureInitialized();

export const diagnoseFirebaseIssues = () => 
  FirebaseInitializer.diagnoseIssues();