/**
 * Timeout Helper Utilities
 * Provides better timeout handling and detection for Firebase operations
 */

export class TimeoutHelper {
  // Create a promise with timeout that provides better error messages
  static withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number,
    operation: string = 'Operation'
  ): Promise<T> {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new Error(`${operation} timed out after ${timeoutMs}ms. This may be due to slow network connection.`));
      }, timeoutMs);
    });

    return Promise.race([promise, timeoutPromise]);
  }

  // Check if error is timeout related
  static isTimeoutError(error: any): boolean {
    if (!error) return false;
    
    const message = error.message || '';
    const code = error.code || '';
    
    return (
      message.includes('timeout') ||
      message.includes('timed out') ||
      message.includes('deadline') ||
      code.includes('timeout') ||
      code.includes('deadline-exceeded')
    );
  }

  // Check if error is network related
  static isNetworkError(error: any): boolean {
    if (!error) return false;
    
    const message = error.message || '';
    const code = error.code || '';
    
    return (
      message.includes('network') ||
      message.includes('connection') ||
      message.includes('connectivity') ||
      message.includes('unreachable') ||
      code.includes('network') ||
      code.includes('unavailable') ||
      this.isTimeoutError(error)
    );
  }

  // Get user-friendly timeout message
  static getTimeoutMessage(operation: string, timeoutMs: number): string {
    const seconds = Math.round(timeoutMs / 1000);
    
    if (seconds < 10) {
      return `${operation} is taking longer than expected. Your network connection may be slow.`;
    } else if (seconds < 30) {
      return `${operation} timed out after ${seconds} seconds. Please check your internet connection.`;
    } else {
      return `${operation} timed out after ${seconds} seconds. This may indicate connection issues or server problems.`;
    }
  }

  // Create a retry function with exponential backoff
  static async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelayMs: number = 1000,
    timeoutMs?: number
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const promise = operation();
        
        if (timeoutMs) {
          return await this.withTimeout(promise, timeoutMs, `Attempt ${attempt + 1}`);
        } else {
          return await promise;
        }
      } catch (error) {
        lastError = error;
        
        console.log(`🔄 Attempt ${attempt + 1} failed:`, error.message);
        
        // Don't retry on final attempt
        if (attempt === maxRetries) {
          break;
        }
        
        // Don't retry certain types of errors
        if (!this.shouldRetry(error)) {
          console.log(`❌ Error is not retryable:`, error.message);
          break;
        }
        
        // Calculate delay with exponential backoff and jitter
        const delay = baseDelayMs * Math.pow(2, attempt) + Math.random() * 1000;
        console.log(`⏳ Retrying in ${Math.round(delay)}ms...`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError;
  }

  // Determine if an error should be retried
  static shouldRetry(error: any): boolean {
    if (!error) return false;
    
    const message = error.message || '';
    const code = error.code || '';
    
    // Retry network and timeout errors
    if (this.isNetworkError(error)) {
      return true;
    }
    
    // Don't retry authentication or permission errors
    if (
      code.includes('permission') ||
      code.includes('auth') ||
      code.includes('unauthorized') ||
      message.includes('permission') ||
      message.includes('unauthorized')
    ) {
      return false;
    }
    
    // Don't retry invalid argument errors
    if (
      code.includes('invalid-argument') ||
      message.includes('invalid')
    ) {
      return false;
    }
    
    // Retry most other errors
    return true;
  }

  // Monitor operation performance
  static async monitor<T>(
    operation: () => Promise<T>,
    operationName: string,
    warnThresholdMs: number = 5000,
    errorThresholdMs: number = 15000
  ): Promise<T> {
    const startTime = Date.now();
    
    try {
      const result = await operation();
      const duration = Date.now() - startTime;
      
      if (duration > errorThresholdMs) {
        console.warn(`🐌 ${operationName} took ${duration}ms (very slow)`);
      } else if (duration > warnThresholdMs) {
        console.log(`⏰ ${operationName} took ${duration}ms (slow)`);
      } else {
        console.log(`✅ ${operationName} completed in ${duration}ms`);
      }
      
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`❌ ${operationName} failed after ${duration}ms:`, error.message);
      throw error;
    }
  }

  // Simple connection test
  static async testConnection(
    testOperation: () => Promise<any>,
    timeoutMs: number = 10000
  ): Promise<{
    success: boolean;
    latency: number;
    error?: string;
  }> {
    const startTime = Date.now();
    
    try {
      await this.withTimeout(testOperation(), timeoutMs, 'Connection test');
      
      return {
        success: true,
        latency: Date.now() - startTime
      };
    } catch (error) {
      return {
        success: false,
        latency: Date.now() - startTime,
        error: error.message
      };
    }
  }
}

// Export utility functions for easy use
export const {
  withTimeout,
  withRetry,
  monitor,
  isTimeoutError,
  isNetworkError,
  getTimeoutMessage,
  shouldRetry,
  testConnection
} = TimeoutHelper;

export default TimeoutHelper;