/**
 * Upload Status Checker
 * Verifies if document uploads actually succeeded by checking Firebase Storage
 */

import { StorageService } from './firebase/storage';

export class UploadStatusChecker {
  // Check if file exists in Firebase Storage
  static async verifyFileExists(storagePath: string): Promise<{ exists: boolean; downloadURL?: string; error?: string }> {
    try {
      console.log(`🔍 Verifying file exists at path: ${storagePath}`);
      
      const downloadURL = await StorageService.getDownloadURL(storagePath);
      
      if (downloadURL && downloadURL.startsWith('https://')) {
        console.log(`✅ File verified at path: ${storagePath}`);
        return { exists: true, downloadURL };
      } else {
        console.log(`❌ File not found or invalid URL at path: ${storagePath}`);
        return { exists: false, error: 'Invalid download URL' };
      }
    } catch (error: any) {
      console.log(`❌ File verification failed for path: ${storagePath}`, error.message);
      
      if (error.code === 'storage/object-not-found') {
        return { exists: false, error: 'File not found in storage' };
      } else if (error.code === 'storage/unauthorized') {
        return { exists: false, error: 'Access denied to file' };
      } else {
        return { exists: false, error: error.message || 'Verification failed' };
      }
    }
  }

  // Check if URL is accessible
  static async verifyURLAccessible(downloadURL: string): Promise<{ accessible: boolean; error?: string }> {
    try {
      console.log(`🔍 Verifying URL accessibility: ${downloadURL.substring(0, 50)}...`);
      
      const response = await fetch(downloadURL, { 
        method: 'HEAD',
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      
      if (response.ok) {
        console.log(`✅ URL is accessible: ${response.status}`);
        return { accessible: true };
      } else {
        console.log(`❌ URL not accessible: ${response.status} ${response.statusText}`);
        return { accessible: false, error: `HTTP ${response.status}: ${response.statusText}` };
      }
    } catch (error: any) {
      console.log(`❌ URL accessibility check failed:`, error.message);
      return { accessible: false, error: error.message || 'Network error' };
    }
  }

  // Comprehensive upload verification
  static async verifyUpload(storagePath: string, downloadURL?: string): Promise<{
    success: boolean;
    fileExists: boolean;
    urlAccessible: boolean;
    downloadURL?: string;
    errors: string[];
  }> {
    const errors: string[] = [];
    let verifiedDownloadURL = downloadURL;
    
    console.log(`🔍 Starting comprehensive upload verification for: ${storagePath}`);
    
    // Step 1: Check if file exists in storage
    const fileCheck = await this.verifyFileExists(storagePath);
    if (!fileCheck.exists) {
      errors.push(fileCheck.error || 'File not found in storage');
    } else {
      verifiedDownloadURL = fileCheck.downloadURL;
    }
    
    // Step 2: Check if URL is accessible (if we have one)
    let urlAccessible = false;
    if (verifiedDownloadURL) {
      const urlCheck = await this.verifyURLAccessible(verifiedDownloadURL);
      urlAccessible = urlCheck.accessible;
      if (!urlCheck.accessible) {
        errors.push(urlCheck.error || 'Download URL not accessible');
      }
    } else {
      errors.push('No download URL available');
    }
    
    const success = fileCheck.exists && urlAccessible && errors.length === 0;
    
    console.log(`🔍 Upload verification complete:`, {
      success,
      fileExists: fileCheck.exists,
      urlAccessible,
      errorsCount: errors.length
    });
    
    return {
      success,
      fileExists: fileCheck.exists,
      urlAccessible,
      downloadURL: verifiedDownloadURL,
      errors
    };
  }

  // Quick check for multiple uploads
  static async verifyMultipleUploads(uploads: Array<{ storagePath: string; downloadURL?: string }>): Promise<{
    allSuccessful: boolean;
    results: Array<{
      storagePath: string;
      success: boolean;
      errors: string[];
    }>;
    summary: {
      total: number;
      successful: number;
      failed: number;
    };
  }> {
    console.log(`🔍 Verifying ${uploads.length} uploads...`);
    
    const results = await Promise.all(
      uploads.map(async (upload) => {
        const verification = await this.verifyUpload(upload.storagePath, upload.downloadURL);
        return {
          storagePath: upload.storagePath,
          success: verification.success,
          errors: verification.errors
        };
      })
    );
    
    const successful = results.filter(r => r.success).length;
    const failed = results.length - successful;
    const allSuccessful = failed === 0;
    
    console.log(`🔍 Multiple upload verification complete:`, {
      total: results.length,
      successful,
      failed,
      allSuccessful
    });
    
    return {
      allSuccessful,
      results,
      summary: {
        total: results.length,
        successful,
        failed
      }
    };
  }

  // Monitor upload and verify after completion
  static async monitorAndVerifyUpload(
    uploadPromise: Promise<string>,
    storagePath: string,
    options: {
      maxVerificationAttempts?: number;
      verificationDelay?: number;
      onProgress?: (status: string) => void;
    } = {}
  ): Promise<{
    uploadSucceeded: boolean;
    verificationSucceeded: boolean;
    downloadURL?: string;
    errors: string[];
  }> {
    const {
      maxVerificationAttempts = 3,
      verificationDelay = 1000,
      onProgress = () => {}
    } = options;
    
    const errors: string[] = [];
    let downloadURL: string | undefined;
    let uploadSucceeded = false;
    
    onProgress('Starting upload...');
    
    try {
      // Wait for upload to complete
      downloadURL = await uploadPromise;
      uploadSucceeded = true;
      onProgress('Upload completed, verifying...');
      
      // Verify upload with retries
      let verificationSucceeded = false;
      for (let attempt = 1; attempt <= maxVerificationAttempts; attempt++) {
        onProgress(`Verification attempt ${attempt}/${maxVerificationAttempts}...`);
        
        const verification = await this.verifyUpload(storagePath, downloadURL);
        
        if (verification.success) {
          verificationSucceeded = true;
          onProgress('Verification successful!');
          break;
        } else {
          errors.push(...verification.errors);
          if (attempt < maxVerificationAttempts) {
            onProgress(`Verification failed, retrying in ${verificationDelay}ms...`);
            await new Promise(resolve => setTimeout(resolve, verificationDelay));
          }
        }
      }
      
      return {
        uploadSucceeded,
        verificationSucceeded,
        downloadURL,
        errors
      };
      
    } catch (uploadError: any) {
      uploadSucceeded = false;
      errors.push(uploadError.message || 'Upload failed');
      onProgress('Upload failed');
      
      return {
        uploadSucceeded,
        verificationSucceeded: false,
        downloadURL: undefined,
        errors
      };
    }
  }

  // Generate detailed report for troubleshooting
  static async generateUploadReport(storagePath: string, downloadURL?: string): Promise<string> {
    const verification = await this.verifyUpload(storagePath, downloadURL);
    
    const timestamp = new Date().toISOString();
    
    let report = `Upload Verification Report\n`;
    report += `Generated: ${timestamp}\n`;
    report += `Storage Path: ${storagePath}\n`;
    report += `Download URL: ${downloadURL ? downloadURL.substring(0, 80) + '...' : 'Not provided'}\n\n`;
    
    report += `Results:\n`;
    report += `- Overall Success: ${verification.success ? '✅ YES' : '❌ NO'}\n`;
    report += `- File Exists in Storage: ${verification.fileExists ? '✅ YES' : '❌ NO'}\n`;
    report += `- URL Accessible: ${verification.urlAccessible ? '✅ YES' : '❌ NO'}\n\n`;
    
    if (verification.errors.length > 0) {
      report += `Errors Found:\n`;
      verification.errors.forEach((error, index) => {
        report += `${index + 1}. ${error}\n`;
      });
    } else {
      report += `No errors found. Upload verification successful!\n`;
    }
    
    return report;
  }
}

export default UploadStatusChecker;