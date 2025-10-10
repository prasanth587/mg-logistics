/**
 * Environment Detection Utilities
 * Safe environment variable access and detection
 */

export interface EnvironmentInfo {
  isDevelopment: boolean;
  isProduction: boolean;
  isTest: boolean;
  isBrowser: boolean;
  isNode: boolean;
  platform: 'browser' | 'node' | 'unknown';
}

export class EnvironmentDetector {
  private static _cache: EnvironmentInfo | null = null;

  static getEnvironmentInfo(): EnvironmentInfo {
    if (this._cache) {
      return this._cache;
    }

    const info: EnvironmentInfo = {
      isDevelopment: false,
      isProduction: false,
      isTest: false,
      isBrowser: false,
      isNode: false,
      platform: 'unknown'
    };

    try {
      // Detect browser environment
      info.isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
      
      // Detect Node.js environment
      info.isNode = typeof process !== 'undefined' && 
                   process.versions !== null && 
                   process.versions.node !== null;

      // Set platform
      if (info.isBrowser) {
        info.platform = 'browser';
      } else if (info.isNode) {
        info.platform = 'node';
      }

      // Detect development environment
      let nodeEnv = '';
      let viteMode = '';

      // Try to get NODE_ENV from process.env (Node.js)
      if (info.isNode && typeof process.env === 'object' && process.env.NODE_ENV) {
        nodeEnv = process.env.NODE_ENV;
      }

      // Try to get Vite environment variables (Browser)
      if (info.isBrowser) {
        try {
          if (typeof import.meta !== 'undefined' && 
              import.meta.env && 
              typeof import.meta.env === 'object') {
            
            if (import.meta.env.DEV === true) {
              viteMode = 'development';
            } else if (import.meta.env.PROD === true) {
              viteMode = 'production';
            }
            
            if (import.meta.env.MODE) {
              viteMode = import.meta.env.MODE;
            }
          }
        } catch (error) {
          // Silently handle import.meta access errors
        }
      }

      // Determine environment based on available information
      const envString = (nodeEnv || viteMode || '').toLowerCase();
      
      info.isDevelopment = envString === 'development' || 
                          envString === 'dev' || 
                          viteMode === 'development';
      
      info.isProduction = envString === 'production' || 
                         envString === 'prod' || 
                         viteMode === 'production';
      
      info.isTest = envString === 'test' || 
                   envString === 'testing';

      // Default to production if no environment detected
      if (!info.isDevelopment && !info.isTest) {
        info.isProduction = true;
      }

    } catch (error) {
      // If all detection fails, assume production for safety
      info.isProduction = true;
      info.platform = info.isBrowser ? 'browser' : 'node';
    }

    this._cache = info;
    return info;
  }

  static isDevelopment(): boolean {
    return this.getEnvironmentInfo().isDevelopment;
  }

  static isProduction(): boolean {
    return this.getEnvironmentInfo().isProduction;
  }

  static isTest(): boolean {
    return this.getEnvironmentInfo().isTest;
  }

  static isBrowser(): boolean {
    return this.getEnvironmentInfo().isBrowser;
  }

  static isNode(): boolean {
    return this.getEnvironmentInfo().isNode;
  }

  static getPlatform(): 'browser' | 'node' | 'unknown' {
    return this.getEnvironmentInfo().platform;
  }

  // Safe environment variable access
  static getEnvVar(key: string, defaultValue: string = ''): string {
    try {
      // Try Node.js process.env first
      if (typeof process !== 'undefined' && 
          process.env && 
          typeof process.env[key] === 'string') {
        return process.env[key] || defaultValue;
      }

      // Try Vite import.meta.env
      if (typeof import.meta !== 'undefined' && 
          import.meta.env && 
          typeof import.meta.env[key] === 'string') {
        return import.meta.env[key] || defaultValue;
      }

      // Try window environment variables (if exposed by build system)
      if (typeof window !== 'undefined' && 
          (window as any).env && 
          typeof (window as any).env[key] === 'string') {
        return (window as any).env[key] || defaultValue;
      }

    } catch (error) {
      // Silently handle access errors
    }

    return defaultValue;
  }

  // Safe console logging
  static safeLog(level: 'log' | 'warn' | 'error' | 'info', ...args: any[]): void {
    try {
      if (typeof console !== 'undefined' && typeof console[level] === 'function') {
        console[level](...args);
      }
    } catch (error) {
      // Silently handle console access errors
    }
  }

  // Reset cache (useful for testing)
  static resetCache(): void {
    this._cache = null;
  }

  // Debug information
  static getDebugInfo(): any {
    const info = this.getEnvironmentInfo();
    
    return {
      environment: info,
      hasImportMeta: typeof import.meta !== 'undefined',
      hasProcess: typeof process !== 'undefined',
      hasWindow: typeof window !== 'undefined',
      hasDocument: typeof document !== 'undefined',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'N/A',
      nodeVersion: info.isNode && typeof process.version === 'string' ? process.version : 'N/A'
    };
  }
}

// Export convenience functions
export const isDevelopment = () => EnvironmentDetector.isDevelopment();
export const isProduction = () => EnvironmentDetector.isProduction();
export const isTest = () => EnvironmentDetector.isTest();
export const isBrowser = () => EnvironmentDetector.isBrowser();
export const isNode = () => EnvironmentDetector.isNode();
export const getPlatform = () => EnvironmentDetector.getPlatform();
export const getEnvVar = (key: string, defaultValue?: string) => 
  EnvironmentDetector.getEnvVar(key, defaultValue);
export const safeLog = (level: 'log' | 'warn' | 'error' | 'info', ...args: any[]) => 
  EnvironmentDetector.safeLog(level, ...args);

// Export the main class
export default EnvironmentDetector;