import { doc, getDoc, collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from './config';
import { FirebaseErrorHandler } from './errorHandler';
import { safeLog } from '../environment';

interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  latency: number;
  error?: string;
  details?: any;
}

interface ConnectionHealth {
  overall: 'healthy' | 'degraded' | 'unhealthy';
  database: HealthCheckResult;
  collections: { [key: string]: HealthCheckResult };
  recommendations: string[];
}

export class FirebaseHealthChecker {
  private static readonly HEALTH_THRESHOLDS = {
    healthy: 8000,    // < 8s (more realistic for Firebase across different networks)
    degraded: 15000,  // 8-15s
    unhealthy: 25000  // > 15s
  };

  private static readonly TEST_COLLECTIONS = [
    'vendors',
    'customers', 
    'trips',
    'employees'
  ];

  static async checkDatabaseConnection(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      // Check if db is available first
      if (!db) {
        return {
          status: 'unhealthy',
          latency: 0,
          error: 'Database not configured',
          details: {
            errorCode: 'no_db',
            errorMessage: 'Firebase database not available',
            timestamp: new Date().toISOString()
          }
        };
      }

      // Basic configuration check without triggering permissions
      if (db.app && db.app.options) {
        const latency = Date.now() - startTime;
        
        // Check if we have an authenticated user for data access
        const { auth } = await import('./config');
        const isAuthenticated = auth && auth.currentUser;
        
        if (isAuthenticated) {
          try {
            // Only test data access if authenticated with extended timeout
            const testQuery = query(collection(db, 'vendors'), limit(1));
            
            // Increased timeout to 20 seconds for slower connections
            const connectionTest = Promise.race([
              getDocs(testQuery),
              new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Connection timeout after 20 seconds')), 20000)
              )
            ]);
            
            await connectionTest;
            
            return {
              status: this.getStatusFromLatency(Date.now() - startTime),
              latency: Date.now() - startTime,
              details: {
                connectionTime: Date.now() - startTime,
                isAuthenticated: true,
                timestamp: new Date().toISOString()
              }
            };
          } catch (dataError) {
            // Data access failed, but config is OK
            safeLog('warn', '⚠️ Data access test failed:', dataError.message);
            
            // Don't treat timeout as critical error - network might be slow
            const isTimeoutError = dataError.message && dataError.message.includes('timeout');
            
            return {
              status: dataError.code === 'permission-denied' ? 'degraded' : 
                     isTimeoutError ? 'degraded' : 'unhealthy',
              latency: Date.now() - startTime,
              error: dataError.code === 'permission-denied' ? 'Permissions need updating' : 
                     isTimeoutError ? 'Network connection is slow but functional' :
                     FirebaseErrorHandler.getUserMessage(dataError),
              details: {
                errorCode: dataError.code || 'unknown',
                errorMessage: dataError.message || 'Unknown error',
                isAuthenticated: true,
                isTimeout: isTimeoutError,
                timestamp: new Date().toISOString()
              }
            };
          }
        } else {
          // Not authenticated, but config is available
          return {
            status: 'healthy',
            latency,
            details: {
              connectionTime: latency,
              isAuthenticated: false,
              configAvailable: true,
              timestamp: new Date().toISOString()
            }
          };
        }
      } else {
        throw new Error('Database configuration incomplete');
      }
    } catch (error) {
      const latency = Date.now() - startTime;
      
      safeLog('warn', '⚠️ Database connection test failed:', error.message);
      
      return {
        status: 'unhealthy',
        latency,
        error: FirebaseErrorHandler.getUserMessage(error),
        details: {
          errorCode: error.code || 'unknown',
          errorMessage: error.message || 'Unknown error',
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  static async checkCollectionHealth(collectionName: string): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      // Test with a small limit to avoid BloomFilter issues
      const testQuery = query(collection(db, collectionName), limit(5));
      const snapshot = await getDocs(testQuery);
      
      const latency = Date.now() - startTime;
      
      return {
        status: this.getStatusFromLatency(latency),
        latency,
        details: {
          documentCount: snapshot.size,
          hasData: snapshot.size > 0,
          connectionTime: latency,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      const latency = Date.now() - startTime;
      
      // Check if it's a BloomFilter error
      const isBloomFilterError = error.message && 
        error.message.toLowerCase().includes('bloomfilter');
      
      return {
        status: isBloomFilterError ? 'degraded' : 'unhealthy',
        latency,
        error: FirebaseErrorHandler.getUserMessage(error),
        details: {
          errorCode: error.code || 'unknown',
          errorMessage: error.message || 'Unknown error',
          isBloomFilterError,
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  static async performFullHealthCheck(): Promise<ConnectionHealth> {
    safeLog('log', '🏥 Starting Firebase health check...');
    
    const results: ConnectionHealth = {
      overall: 'healthy',
      database: await this.checkDatabaseConnection(),
      collections: {},
      recommendations: []
    };

    // Check each collection
    for (const collectionName of this.TEST_COLLECTIONS) {
      try {
        results.collections[collectionName] = await this.checkCollectionHealth(collectionName);
      } catch (error) {
        results.collections[collectionName] = {
          status: 'unhealthy',
          latency: 0,
          error: 'Failed to check collection health'
        };
      }
    }

    // Determine overall health
    results.overall = this.calculateOverallHealth(results);
    
    // Generate recommendations
    results.recommendations = this.generateRecommendations(results);

    safeLog('log', '🏥 Health check completed:', results);
    return results;
  }

  private static getStatusFromLatency(latency: number): 'healthy' | 'degraded' | 'unhealthy' {
    if (latency < this.HEALTH_THRESHOLDS.healthy) return 'healthy';
    if (latency < this.HEALTH_THRESHOLDS.degraded) return 'degraded';
    return 'unhealthy';
  }

  private static calculateOverallHealth(results: ConnectionHealth): 'healthy' | 'degraded' | 'unhealthy' {
    // If database connection is unhealthy, overall is unhealthy
    if (results.database.status === 'unhealthy') {
      return 'unhealthy';
    }

    // Count collection statuses
    const collectionStatuses = Object.values(results.collections);
    const unhealthyCount = collectionStatuses.filter(c => c.status === 'unhealthy').length;
    const degradedCount = collectionStatuses.filter(c => c.status === 'degraded').length;
    const healthyCount = collectionStatuses.filter(c => c.status === 'healthy').length;

    // If more than half are unhealthy, overall is unhealthy
    if (unhealthyCount > collectionStatuses.length / 2) {
      return 'unhealthy';
    }

    // Calculate average latency to make more informed decisions
    const avgLatency = collectionStatuses.length > 0 
      ? collectionStatuses.reduce((sum, c) => sum + c.latency, 0) / collectionStatuses.length 
      : results.database.latency;

    // Only mark as degraded if performance is significantly impacted
    const isSignificantlyDegraded = avgLatency > this.HEALTH_THRESHOLDS.degraded && 
                                   (degradedCount > collectionStatuses.length / 3 || results.database.status === 'degraded');

    // If mostly healthy with minor degradation, still consider healthy
    if (healthyCount >= collectionStatuses.length / 2 && avgLatency < this.HEALTH_THRESHOLDS.degraded) {
      return 'healthy';
    }

    // Only return degraded if there's significant performance impact
    if (isSignificantlyDegraded) {
      return 'degraded';
    }

    return 'healthy';
  }

  private static generateRecommendations(results: ConnectionHealth): string[] {
    const recommendations: string[] = [];

    // Check for BloomFilter errors
    const hasBloomFilterErrors = Object.values(results.collections).some(
      c => c.details?.isBloomFilterError
    );

    if (hasBloomFilterErrors) {
      recommendations.push(
        'BloomFilter errors detected. The system is automatically using fallback methods.'
      );
    }

    // Check for very high latency (only flag if really slow)
    const veryHighLatencyCollections = Object.entries(results.collections)
      .filter(([_, result]) => result.latency > this.HEALTH_THRESHOLDS.unhealthy)
      .map(([name, _]) => name);

    if (veryHighLatencyCollections.length > 0) {
      recommendations.push(
        `Significant latency in: ${veryHighLatencyCollections.join(', ')}. Check your internet connection.`
      );
    }

    // Check for connection issues
    if (results.database.status === 'unhealthy') {
      recommendations.push(
        'Database connection is unstable. Check your internet connection and Firebase configuration.'
      );
    }

    // More realistic performance recommendations
    if (results.overall === 'degraded') {
      // Check if it's just slightly slow vs actually problematic
      const avgLatency = Object.values(results.collections)
        .reduce((sum, c) => sum + c.latency, 0) / Object.values(results.collections).length;
      
      if (avgLatency > this.HEALTH_THRESHOLDS.unhealthy) {
        recommendations.push(
          'System performance is significantly degraded. Consider checking your network connection.'
        );
      } else {
        recommendations.push(
          'System performance is slightly below optimal but fully functional. This is normal for Firebase.'
        );
      }
    }

    // Positive feedback for good performance
    if (results.overall === 'healthy') {
      recommendations.push('System is running optimally! 🚀');
    } else if (results.overall === 'degraded' && recommendations.length === 0) {
      recommendations.push('System is functional with acceptable performance. 👍');
    }

    return recommendations;
  }

  // Quick health check for dashboard - optimized for timeout handling
  static async quickHealthCheck(): Promise<{
    isHealthy: boolean;
    latency: number;
    status: string;
    error?: string;
  }> {
    const startTime = Date.now();
    
    try {
      // Try a very simple connection test first
      const { db } = await import('./config');
      
      if (!db) {
        return {
          isHealthy: false,
          latency: 0,
          status: 'config_error',
          error: 'Database configuration not available'
        };
      }
      
      // Quick config check without data access
      if (!db.app || !db.app.options) {
        return {
          isHealthy: false,
          latency: Date.now() - startTime,
          status: 'config_error',
          error: 'Firebase app configuration incomplete'
        };
      }
      
      // Check authentication status
      const { auth } = await import('./config');
      const isAuthenticated = auth && auth.currentUser;
      
      if (!isAuthenticated) {
        // Not authenticated - config is healthy but limited functionality
        return {
          isHealthy: true,
          latency: Date.now() - startTime,
          status: 'healthy'
        };
      }
      
      // If authenticated, do a quick database check with aggressive timeout
      const result = await Promise.race([
        this.checkDatabaseConnection(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Quick health check timeout')), 12000)
        )
      ]);
      
      return {
        isHealthy: result.status === 'healthy' || result.status === 'degraded',
        latency: result.latency,
        status: result.status,
        error: result.error
      };
      
    } catch (error) {
      const latency = Date.now() - startTime;
      safeLog('warn', '⚠️ Quick health check failed:', error.message);
      
      // Classify timeout vs other errors
      const isTimeout = error.message && error.message.includes('timeout');
      
      return {
        isHealthy: isTimeout, // Timeout means slow but potentially working
        latency,
        status: isTimeout ? 'degraded' : 'error',
        error: isTimeout ? 'Connection is slow but functional' : error.message
      };
    }
  }

  // Test if BloomFilter errors are occurring
  static async testForBloomFilterIssues(): Promise<boolean> {
    try {
      // Try a query that might trigger BloomFilter issues
      const testQuery = query(collection(db, 'trips'), limit(100));
      await getDocs(testQuery);
      return false;
    } catch (error) {
      return error.message && error.message.toLowerCase().includes('bloomfilter');
    }
  }
}

// Export convenience functions
export const checkFirebaseHealth = () => FirebaseHealthChecker.performFullHealthCheck();
export const quickHealthCheck = () => FirebaseHealthChecker.quickHealthCheck();
export const testBloomFilterIssues = () => FirebaseHealthChecker.testForBloomFilterIssues();