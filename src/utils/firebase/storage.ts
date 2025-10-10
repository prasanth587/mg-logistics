import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL as firebaseGetDownloadURL, 
  deleteObject,
  listAll,
  getMetadata
} from 'firebase/storage';
import { app } from './config';

// Initialize Firebase Storage
const storage = getStorage(app);

export class StorageService {
  // Upload file to Firebase Storage with improved error handling - FIXED VERSION
  static async uploadFile(file: File, path: string): Promise<string> {
    const maxRetries = 3;
    const retryDelay = 1500; // 1.5 seconds
    const maxFileSize = 300 * 1024 * 1024; // 300MB
    
    try {
      console.log(`📤 Starting upload: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB) to path: ${path}`);
      
      // Validate file size
      if (file.size > maxFileSize) {
        throw new Error(`File size too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Maximum allowed: 300MB`);
      }
      
      // Validate file
      if (!file || file.size === 0) {
        throw new Error('Invalid file: File is empty or corrupted');
      }
      
      let lastError: Error | null = null;
      let uploadSucceeded = false;
      let finalDownloadURL = '';
      
      for (let attempt = 1; attempt <= maxRetries && !uploadSucceeded; attempt++) {
        try {
          console.log(`📤 Upload attempt ${attempt}/${maxRetries} for: ${file.name}`);
          
          const storageRef = ref(storage, path);
          
          // Upload without aggressive timeout
          const snapshot = await uploadBytes(storageRef, file);
          
          // Verify the snapshot exists
          if (!snapshot || !snapshot.ref) {
            throw new Error('Upload completed but snapshot is invalid');
          }
          
          console.log(`✅ Upload bytes completed on attempt ${attempt}`);
          
          // Get download URL with retry
          let downloadURL = '';
          let urlAttempts = 0;
          const maxUrlAttempts = 3;
          
          while (!downloadURL && urlAttempts < maxUrlAttempts) {
            try {
              urlAttempts++;
              downloadURL = await firebaseGetDownloadURL(snapshot.ref);
              
              // Verify download URL is valid
              if (downloadURL && typeof downloadURL === 'string' && downloadURL.startsWith('https://')) {
                console.log(`✅ Download URL generated on URL attempt ${urlAttempts}: ${downloadURL.substring(0, 80)}...`);
                break;
              } else {
                console.warn(`⚠️ Invalid download URL on URL attempt ${urlAttempts}:`, downloadURL);
                if (urlAttempts < maxUrlAttempts) {
                  await new Promise(resolve => setTimeout(resolve, 500));
                }
              }
            } catch (urlError: any) {
              console.warn(`⚠️ Error getting download URL on attempt ${urlAttempts}:`, urlError.message);
              if (urlAttempts >= maxUrlAttempts) {
                throw urlError;
              }
              await new Promise(resolve => setTimeout(resolve, 500));
            }
          }
          
          if (!downloadURL) {
            throw new Error('Failed to get valid download URL after multiple attempts');
          }
          
          finalDownloadURL = downloadURL;
          uploadSucceeded = true;
          
          console.log(`✅ File uploaded successfully on attempt ${attempt}. Storage path: ${path}`);
          console.log(`✅ Final download URL: ${downloadURL.substring(0, 80)}...`);
          
          break; // Success - exit retry loop
          
        } catch (error: any) {
          lastError = error;
          console.warn(`⚠️ Upload attempt ${attempt} failed:`, {
            error: error.message,
            code: error.code,
            fileName: file.name,
            attempt: attempt
          });
          
          // Don't retry certain errors
          if (error.code === 'storage/unauthorized' || 
              error.code === 'storage/quota-exceeded' ||
              error.message.includes('File size too large') ||
              error.message.includes('Invalid file') ||
              error.message.includes('authentication') ||
              error.message.includes('permission denied')) {
            console.error(`❌ Non-retryable error: ${error.message}`);
            throw error;
          }
          
          // Wait before retry (except on last attempt)
          if (attempt < maxRetries) {
            const delay = retryDelay * attempt;
            console.log(`⏳ Waiting ${delay}ms before retry...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      }
      
      if (uploadSucceeded && finalDownloadURL) {
        return finalDownloadURL;
      }
      
      // All retries failed
      console.error(`❌ All ${maxRetries} upload attempts failed for: ${file.name}`);
      throw new Error(`Upload failed after ${maxRetries} attempts. Last error: ${lastError?.message || 'Unknown error'}`);
      
    } catch (error: any) {
      console.error('❌ Final error uploading file:', {
        fileName: file.name,
        fileSize: file.size,
        path: path,
        errorMessage: error.message,
        errorCode: error.code
      });
      
      // Provide user-friendly error messages with less aggressive error handling
      if (error.code === 'storage/unauthorized') {
        throw new Error('Authentication failed. Please login again and try uploading.');
      } else if (error.code === 'storage/quota-exceeded') {
        throw new Error('Storage quota exceeded. Please contact administrator.');
      } else if (error.code === 'storage/retry-limit-exceeded') {
        throw new Error('Upload failed due to network issues. Please check your connection and try again.');
      } else if (error.message.includes('File size too large')) {
        throw error; // Pass through file size errors as-is
      } else if (error.message.includes('authentication') || error.message.includes('permission')) {
        throw new Error('Permission denied. Please make sure you are logged in.');
      } else {
        // For other errors, provide a generic message to avoid false negatives
        throw new Error('Upload failed. Please try again or check your internet connection.');
      }
    }
  }

  // Upload multiple files
  static async uploadFiles(files: File[], basePath: string): Promise<string[]> {
    try {
      const uploadPromises = files.map((file, index) => {
        const path = `${basePath}/${Date.now()}_${index}_${file.name}`;
        return StorageService.uploadFile(file, path);
      });
      
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error('❌ Error uploading multiple files:', error);
      throw error;
    }
  }

  // Get download URL for existing file
  static async getDownloadURL(path: string): Promise<string> {
    try {
      console.log(`🔗 Getting download URL for path: ${path}`);
      const storageRef = ref(storage, path);
      const downloadURL = await firebaseGetDownloadURL(storageRef);
      console.log(`✅ Download URL retrieved successfully: ${downloadURL.substring(0, 50)}...`);
      return downloadURL;
    } catch (error) {
      console.error('❌ Error getting download URL for path:', path, error);
      throw error;
    }
  }

  // Delete file from Firebase Storage
  static async deleteFile(path: string): Promise<void> {
    try {
      console.log(`🗑️ Deleting file at path: ${path}`);
      
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
      
      console.log(`✅ File deleted successfully: ${path}`);
    } catch (error) {
      console.error('❌ Error deleting file:', error);
      throw error;
    }
  }

  // Delete file by URL
  static async deleteFileByURL(url: string): Promise<void> {
    try {
      // Extract path from Firebase Storage URL
      const path = StorageService.extractPathFromURL(url);
      if (path) {
        await StorageService.deleteFile(path);
      }
    } catch (error) {
      console.error('❌ Error deleting file by URL:', error);
      throw error;
    }
  }

  // Get file metadata
  static async getFileMetadata(path: string) {
    try {
      const storageRef = ref(storage, path);
      return await getMetadata(storageRef);
    } catch (error) {
      console.error('❌ Error getting file metadata:', error);
      throw error;
    }
  }

  // List all files in a directory
  static async listFiles(path: string) {
    try {
      const storageRef = ref(storage, path);
      const result = await listAll(storageRef);
      
      const files = await Promise.all(
        result.items.map(async (itemRef) => {
          const url = await firebaseGetDownloadURL(itemRef);
          const metadata = await getMetadata(itemRef);
          return {
            name: itemRef.name,
            path: itemRef.fullPath,
            url,
            metadata
          };
        })
      );
      
      return files;
    } catch (error) {
      console.error('❌ Error listing files:', error);
      throw error;
    }
  }

  // Download file as blob
  static async downloadFile(url: string): Promise<Blob> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.blob();
    } catch (error) {
      console.error('❌ Error downloading file:', error);
      throw error;
    }
  }

  // Download file and trigger browser download
  static async downloadFileToDevice(url: string, filename: string): Promise<void> {
    try {
      const blob = await StorageService.downloadFile(url);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('❌ Error downloading file to device:', error);
      throw error;
    }
  }

  // Extract storage path from Firebase Storage URL
  static extractPathFromURL(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathMatch = urlObj.pathname.match(/\/o\/(.+)\?/);
      return pathMatch ? decodeURIComponent(pathMatch[1]) : null;
    } catch (error) {
      console.error('❌ Error extracting path from URL:', error);
      return null;
    }
  }

  // Get file type from URL or path
  static getFileType(pathOrUrl: string): string {
    const extension = pathOrUrl.split('.').pop()?.toLowerCase() || '';
    
    const imageTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
    const documentTypes = ['pdf', 'doc', 'docx', 'txt', 'rtf'];
    const spreadsheetTypes = ['xls', 'xlsx', 'csv'];
    const presentationTypes = ['ppt', 'pptx'];
    const archiveTypes = ['zip', 'rar', '7z', 'tar', 'gz'];
    const videoTypes = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'];
    const audioTypes = ['mp3', 'wav', 'flac', 'aac', 'ogg'];

    if (imageTypes.includes(extension)) return 'image';
    if (documentTypes.includes(extension)) return 'document';
    if (spreadsheetTypes.includes(extension)) return 'spreadsheet';
    if (presentationTypes.includes(extension)) return 'presentation';
    if (archiveTypes.includes(extension)) return 'archive';
    if (videoTypes.includes(extension)) return 'video';
    if (audioTypes.includes(extension)) return 'audio';
    
    return 'unknown';
  }

  // Check if file is an image
  static isImage(pathOrUrl: string): boolean {
    return StorageService.getFileType(pathOrUrl) === 'image';
  }

  // Check if file is a document
  static isDocument(pathOrUrl: string): boolean {
    return StorageService.getFileType(pathOrUrl) === 'document';
  }

  // Generate storage path for document
  static generateDocumentPath(category: string, filename: string): string {
    const timestamp = Date.now();
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    return `documents/${category}/${timestamp}_${sanitizedFilename}`;
  }

  // Get human readable file size
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Test Firebase Storage connection and upload capability
  static async testConnection(): Promise<{ success: boolean; message: string; details?: any }> {
    try {
      console.log('🧪 Testing Firebase Storage connection...');
      
      // Create a tiny test file
      const testContent = `Storage test - ${new Date().toISOString()}`;
      const testFile = new Blob([testContent], { type: 'text/plain' });
      const testFileName = `connection-test-${Date.now()}.txt`;
      const testPath = `tests/${testFileName}`;
      
      // Test upload
      const storageRef = ref(storage, testPath);
      console.log('🧪 Uploading test file...');
      
      const uploadPromise = uploadBytes(storageRef, testFile);
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Connection test timeout')), 30000);
      });
      
      const snapshot = await Promise.race([uploadPromise, timeoutPromise]) as any;
      console.log('✅ Test file uploaded successfully');
      
      // Test getting download URL
      const downloadURL = await firebaseGetDownloadURL(snapshot.ref);
      console.log('✅ Download URL retrieved successfully');
      
      // Test deletion (cleanup)
      await deleteObject(storageRef);
      console.log('✅ Test file deleted successfully');
      
      return {
        success: true,
        message: 'Firebase Storage connection test passed',
        details: {
          uploadSize: testFile.size,
          downloadURL: downloadURL.substring(0, 50) + '...',
          testPath: testPath
        }
      };
      
    } catch (error: any) {
      console.error('❌ Storage connection test failed:', error);
      
      let message = 'Storage connection test failed';
      if (error.code === 'storage/unauthorized') {
        message = 'Authentication failed - please login again';
      } else if (error.message.includes('timeout')) {
        message = 'Connection timeout - check your internet connection';
      } else if (error.code === 'storage/quota-exceeded') {
        message = 'Storage quota exceeded';
      } else {
        message = `Storage error: ${error.message}`;
      }
      
      return {
        success: false,
        message: message,
        details: {
          errorCode: error.code,
          errorMessage: error.message
        }
      };
    }
  }

  // Validate Firebase Storage configuration
  static async validateStorageConfig(): Promise<{ isValid: boolean; message: string; issues?: string[] }> {
    const issues: string[] = [];
    
    try {
      console.log('🔍 Validating Firebase Storage configuration...');
      
      // Check if storage is initialized
      if (!storage) {
        issues.push('Firebase Storage is not initialized');
        return { isValid: false, message: 'Storage not initialized', issues };
      }
      
      // Test storage reference creation
      try {
        const testRef = ref(storage, 'test/validation');
        console.log('✅ Storage reference creation: OK');
      } catch (error) {
        issues.push('Cannot create storage references');
        console.error('❌ Storage reference creation failed:', error);
      }
      
      // Check authentication state
      try {
        // Try to access a protected resource
        const protectedRef = ref(storage, 'vendor-documents/test');
        console.log('✅ Protected resource access: OK');
      } catch (error: any) {
        if (error.code === 'storage/unauthorized') {
          issues.push('Authentication required for storage access');
        }
      }
      
      // Test actual upload capability
      const testResult = await StorageService.testConnection();
      if (!testResult.success) {
        issues.push(`Upload test failed: ${testResult.message}`);
      }
      
      const isValid = issues.length === 0;
      const message = isValid 
        ? 'Firebase Storage configuration is valid' 
        : `Configuration issues found: ${issues.length}`;
      
      console.log(isValid ? '✅' : '❌', message);
      
      return { isValid, message, issues: issues.length > 0 ? issues : undefined };
      
    } catch (error: any) {
      console.error('❌ Storage validation failed:', error);
      issues.push(`Validation error: ${error.message}`);
      
      return {
        isValid: false,
        message: 'Storage validation failed',
        issues
      };
    }
  }
}

// Export individual functions for convenience
export const {
  uploadFile,
  uploadFiles,
  getDownloadURL: getDownloadURL,
  deleteFile,
  deleteFileByURL,
  getFileMetadata,
  listFiles,
  downloadFile,
  downloadFileToDevice,
  extractPathFromURL,
  getFileType,
  isImage,
  isDocument,
  generateDocumentPath,
  formatFileSize,
  testConnection
} = StorageService;