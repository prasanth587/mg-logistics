/**
 * Firebase Storage Upload Debugger
 * Provides detailed debugging and monitoring for document uploads
 */

export class UploadDebugger {
  private static logs: Array<{
    timestamp: string;
    level: 'info' | 'warn' | 'error' | 'success';
    message: string;
    data?: any;
  }> = [];

  // Add log entry
  static log(level: 'info' | 'warn' | 'error' | 'success', message: string, data?: any) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data
    };
    
    this.logs.push(logEntry);
    
    // Console output with colors
    const prefix = {
      info: '📋',
      warn: '⚠️',
      error: '❌',
      success: '✅'
    };
    
    console.log(`${prefix[level]} [Upload Debug] ${message}`, data ? data : '');
    
    // Keep only last 100 logs
    if (this.logs.length > 100) {
      this.logs = this.logs.slice(-100);
    }
  }

  // Get all logs
  static getLogs() {
    return [...this.logs];
  }

  // Clear logs
  static clearLogs() {
    this.logs = [];
  }

  // Get logs as formatted string
  static getLogsAsString(): string {
    return this.logs
      .map(log => `[${log.timestamp}] ${log.level.toUpperCase()}: ${log.message}${log.data ? ' | Data: ' + JSON.stringify(log.data, null, 2) : ''}`)
      .join('\n');
  }

  // Monitor file upload process
  static monitorUpload(fileName: string, fileSize: number) {
    const uploadId = `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    this.log('info', `Starting upload monitoring for: ${fileName}`, {
      uploadId,
      fileName,
      fileSize,
      fileSizeMB: (fileSize / 1024 / 1024).toFixed(2)
    });
    
    return {
      uploadId,
      logProgress: (stage: string, data?: any) => {
        this.log('info', `[${uploadId}] ${stage}`, { fileName, ...data });
      },
      logWarning: (message: string, data?: any) => {
        this.log('warn', `[${uploadId}] ${message}`, { fileName, ...data });
      },
      logError: (message: string, error?: any) => {
        this.log('error', `[${uploadId}] ${message}`, { 
          fileName, 
          error: error?.message || error,
          stack: error?.stack?.substring(0, 200)
        });
      },
      logSuccess: (message: string, data?: any) => {
        this.log('success', `[${uploadId}] ${message}`, { fileName, ...data });
      }
    };
  }

  // Validate upload environment
  static validateEnvironment() {
    this.log('info', 'Starting environment validation...');
    
    const issues: string[] = [];
    const checks = {
      browserSupport: typeof File !== 'undefined' && typeof Blob !== 'undefined',
      firebaseStorage: typeof window !== 'undefined' && window.firebase,
      networkOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      localStorage: typeof localStorage !== 'undefined'
    };
    
    Object.entries(checks).forEach(([check, passed]) => {
      if (passed) {
        this.log('success', `Environment check passed: ${check}`);
      } else {
        this.log('error', `Environment check failed: ${check}`);
        issues.push(check);
      }
    });
    
    const isValid = issues.length === 0;
    this.log(isValid ? 'success' : 'error', `Environment validation ${isValid ? 'passed' : 'failed'}`, { issues });
    
    return { isValid, issues };
  }

  // Diagnose upload failure
  static diagnoseFailure(error: any, fileName: string, fileSize: number) {
    this.log('error', `Diagnosing upload failure for: ${fileName}`, {
      fileName,
      fileSize,
      errorMessage: error?.message,
      errorCode: error?.code,
      errorType: typeof error
    });
    
    const diagnosis: string[] = [];
    
    // Check error type
    if (error?.code === 'storage/unauthorized') {
      diagnosis.push('Authentication issue - user not logged in or missing permissions');
    } else if (error?.code === 'storage/quota-exceeded') {
      diagnosis.push('Storage quota exceeded - contact administrator');
    } else if (error?.message?.includes('timeout')) {
      diagnosis.push('Upload timeout - file too large or slow connection');
    } else if (error?.message?.includes('network')) {
      diagnosis.push('Network connectivity issue');
    } else if (error?.message?.includes('CORS')) {
      diagnosis.push('CORS configuration issue');
    }
    
    // Check file size
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (fileSize > maxSize) {
      diagnosis.push(`File too large: ${(fileSize / 1024 / 1024).toFixed(2)}MB (max: 10MB)`);
    }
    
    // Check file name
    if (fileName.includes('#') || fileName.includes('?') || fileName.includes('%')) {
      diagnosis.push('Invalid characters in filename');
    }
    
    if (diagnosis.length === 0) {
      diagnosis.push('Unknown error - check network connection and try again');
    }
    
    this.log('info', 'Upload failure diagnosis complete', { diagnosis });
    
    return diagnosis;
  }

  // Check storage health
  static async checkStorageHealth() {
    this.log('info', 'Starting storage health check...');
    
    try {
      // Import storage service
      const { StorageService } = await import('./storage');
      
      // Test connection
      const testResult = await StorageService.testConnection();
      
      if (testResult.success) {
        this.log('success', 'Storage health check passed', testResult.details);
        return { healthy: true, message: 'Storage is working correctly' };
      } else {
        this.log('error', 'Storage health check failed', testResult.details);
        return { healthy: false, message: testResult.message, details: testResult.details };
      }
      
    } catch (error: any) {
      this.log('error', 'Storage health check error', { error: error.message });
      return { healthy: false, message: 'Health check failed', error: error.message };
    }
  }

  // Export logs for debugging
  static exportLogs() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `upload-debug-logs-${timestamp}.json`;
    
    const exportData = {
      exportTimestamp: new Date().toISOString(),
      totalLogs: this.logs.length,
      logs: this.logs,
      environment: {
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
        url: typeof window !== 'undefined' ? window.location.href : 'Unknown',
        timestamp: new Date().toISOString()
      }
    };
    
    // Create downloadable file
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    
    URL.revokeObjectURL(url);
    
    this.log('success', `Logs exported to ${filename}`);
  }

  // Get summary of recent uploads
  static getUploadSummary() {
    const recentLogs = this.logs.filter(log => {
      const logTime = new Date(log.timestamp).getTime();
      const oneHourAgo = Date.now() - (60 * 60 * 1000);
      return logTime > oneHourAgo;
    });
    
    const summary = {
      totalUploads: recentLogs.filter(log => log.message.includes('Starting upload monitoring')).length,
      successfulUploads: recentLogs.filter(log => log.level === 'success' && log.message.includes('uploaded successfully')).length,
      failedUploads: recentLogs.filter(log => log.level === 'error' && log.message.includes('upload failure')).length,
      warnings: recentLogs.filter(log => log.level === 'warn').length,
      timeRange: '1 hour',
      lastActivity: recentLogs.length > 0 ? recentLogs[recentLogs.length - 1].timestamp : 'No recent activity'
    };
    
    this.log('info', 'Upload summary generated', summary);
    
    return summary;
  }
}

// Auto-validate environment on import
if (typeof window !== 'undefined') {
  UploadDebugger.validateEnvironment();
}

export default UploadDebugger;