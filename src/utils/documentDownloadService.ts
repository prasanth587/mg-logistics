/**
 * Universal Document Download Service
 * Provides robust download functionality for all document formats
 */

import { toast } from "sonner@2.0.3";

export interface DownloadOptions {
  showProgress?: boolean;
  customFileName?: string;
  successMessage?: string;
  errorMessage?: string;
}

export class DocumentDownloadService {
  
  /**
   * Enhanced universal document view/download function
   * Opens documents in browser viewer with print/download options
   */
  static async downloadDocument(
    documentUrl: string, 
    documentName: string, 
    options: DownloadOptions = {}
  ): Promise<boolean> {
    const {
      showProgress = true,
      customFileName,
      successMessage,
      errorMessage
    } = options;

    try {
      // Validate URL
      if (!documentUrl || (!documentUrl.startsWith('http') && 
                          !documentUrl.startsWith('blob:') && 
                          !documentUrl.startsWith('data:'))) {
        if (showProgress) {
          toast.warning(`⚠️ ${documentName} is not available for viewing`);
        }
        return false;
      }

      // Show loading toast if progress enabled
      let loadingToast: string | number | undefined;
      if (showProgress) {
        loadingToast = toast.loading(`📄 Opening document: ${documentName}...`, {
          description: 'Preparing document viewer'
        });
      }

      try {
        // First, try to open the document in a new tab/window
        const newWindow = window.open(documentUrl, '_blank', 'noopener,noreferrer');
        
        if (newWindow) {
          // Successfully opened in new window
          if (showProgress && loadingToast) {
            toast.dismiss(loadingToast);
            toast.success(successMessage || `📄 Document opened: ${documentName}`, {
              description: 'You can now view, print, or download the document from the browser viewer',
              duration: 5000
            });
          }
          return true;
        } else {
          // Pop-up blocked, try alternative method
          throw new Error('Pop-up blocked');
        }
        
      } catch (windowError) {
        console.warn('Window.open failed, trying alternative method:', windowError);
        
        // Alternative method: Create a link that opens in new tab
        const link = window.document.createElement('a');
        link.href = documentUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.style.display = 'none';
        
        // Add to DOM, click, and remove
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
        
        // Dismiss loading toast and show success
        if (showProgress && loadingToast) {
          toast.dismiss(loadingToast);
          toast.success(successMessage || `📄 Document opened: ${documentName}`, {
            description: 'Document opened in new tab with viewer options',
            duration: 4000
          });
        }
        
        return true;
      }
      
    } catch (error: any) {
      console.error('Error opening document:', error);
      
      if (showProgress) {
        const { message, description } = this.getErrorMessage(error, documentName);
        toast.error(errorMessage || message.replace('download', 'open'), {
          description: description.replace('download', 'view'),
          duration: 6000
        });
      }
      
      return false;
    }
  }

  /**
   * Enhanced universal document download function (for actual downloads)
   * Downloads documents directly to user's device
   */
  static async downloadDocumentDirect(
    documentUrl: string, 
    documentName: string, 
    options: DownloadOptions = {}
  ): Promise<boolean> {
    const {
      showProgress = true,
      customFileName,
      successMessage,
      errorMessage
    } = options;

    try {
      // Validate URL
      if (!documentUrl || (!documentUrl.startsWith('http') && 
                          !documentUrl.startsWith('blob:') && 
                          !documentUrl.startsWith('data:'))) {
        if (showProgress) {
          toast.warning(`⚠️ ${documentName} is not available for download`);
        }
        return false;
      }

      // Show loading toast if progress enabled
      let loadingToast: string | number | undefined;
      if (showProgress) {
        loadingToast = toast.loading(`⬇️ Preparing download: ${documentName}...`, {
          description: 'Processing file for download'
        });
      }

      try {
        // Enhanced download method with better format support
        const response = await fetch(documentUrl, {
          method: 'GET',
          headers: {
            'Accept': '*/*',
          },
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const blob = await response.blob();
        
        // Extract file extension and create proper filename
        const finalFileName = this.generateFileName(documentUrl, documentName, customFileName, blob);
        
        // Create blob URL for download
        const blobUrl = window.URL.createObjectURL(blob);
        
        // Create download link
        const link = window.document.createElement('a');
        link.href = blobUrl;
        link.download = finalFileName;
        link.style.display = 'none';
        link.rel = 'noopener noreferrer';
        
        // Add to DOM, click, and remove
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
        
        // Clean up blob URL after a delay
        setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
        }, 1000);
        
        // Dismiss loading toast and show success
        if (showProgress && loadingToast) {
          toast.dismiss(loadingToast);
          
          const fileSize = this.formatFileSize(blob.size);
          const extension = this.getFileExtension(documentUrl, finalFileName, blob);
          
          toast.success(successMessage || `✅ Download completed: ${finalFileName}`, {
            description: `File size: ${fileSize} | Format: ${extension.toUpperCase()}`,
            duration: 4000
          });
        }
        
        return true;
        
      } catch (fetchError) {
        console.warn('Fetch method failed, trying direct download:', fetchError);
        
        // Fallback to direct download method
        const finalFileName = customFileName || documentName;
        const link = window.document.createElement('a');
        link.href = documentUrl;
        link.download = finalFileName;
        link.style.display = 'none';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
        
        // Dismiss loading toast and show success
        if (showProgress && loadingToast) {
          toast.dismiss(loadingToast);
          toast.success(successMessage || `⬇️ Download started: ${finalFileName}`, {
            description: 'Using direct download method',
            duration: 3000
          });
        }
        
        return true;
      }
      
    } catch (error: any) {
      console.error('Error downloading document:', error);
      
      if (showProgress) {
        const { message, description } = this.getErrorMessage(error, documentName);
        toast.error(errorMessage || message, {
          description,
          duration: 6000
        });
      }
      
      return false;
    }
  }

  /**
   * Batch download multiple documents
   */
  static async downloadMultipleDocuments(
    documents: Array<{ url: string; name: string }>,
    options: DownloadOptions = {}
  ): Promise<number> {
    const { showProgress = true } = options;
    
    let successCount = 0;
    let batchToast: string | number | undefined;
    
    if (showProgress) {
      batchToast = toast.loading(`📄 Preparing ${documents.length} documents for download...`, {
        description: 'This may take a moment'
      });
    }
    
    for (let i = 0; i < documents.length; i++) {
      const doc = documents[i];
      
      if (showProgress && batchToast) {
        toast.loading(`📄 Downloading ${i + 1}/${documents.length}: ${doc.name}...`, {
          id: batchToast
        });
      }
      
      const success = await this.downloadDocument(doc.url, doc.name, {
        ...options,
        showProgress: false // Disable individual progress for batch
      });
      
      if (success) {
        successCount++;
      }
      
      // Small delay between downloads to prevent overwhelming the browser
      if (i < documents.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    
    if (showProgress && batchToast) {
      toast.dismiss(batchToast);
      
      if (successCount === documents.length) {
        toast.success(`✅ All ${documents.length} documents downloaded successfully!`, {
          duration: 4000
        });
      } else if (successCount > 0) {
        toast.warning(`⚠️ ${successCount}/${documents.length} documents downloaded`, {
          description: `${documents.length - successCount} downloads failed`,
          duration: 5000
        });
      } else {
        toast.error('❌ All downloads failed', {
          description: 'Please check your internet connection and try again',
          duration: 6000
        });
      }
    }
    
    return successCount;
  }

  /**
   * Generate proper filename with extension
   */
  private static generateFileName(
    url: string, 
    originalName: string, 
    customName?: string, 
    blob?: Blob
  ): string {
    const baseName = customName || originalName;
    const extension = this.getFileExtension(url, baseName, blob);
    
    // If filename already has correct extension, return as-is
    if (baseName.toLowerCase().endsWith(`.${extension.toLowerCase()}`)) {
      return baseName;
    }
    
    // Remove any existing extension and add the correct one
    const nameWithoutExt = baseName.replace(/\.[^/.]+$/, "");
    return `${nameWithoutExt}.${extension}`;
  }

  /**
   * Extract file extension from URL, filename, or blob type
   */
  private static getFileExtension(url: string, fileName: string, blob?: Blob): string {
    // Try to get extension from filename first
    const nameExtension = fileName.split('.').pop()?.toLowerCase();
    if (nameExtension && nameExtension.length <= 5 && nameExtension.match(/^[a-z0-9]+$/)) {
      return nameExtension;
    }
    
    // Try to get extension from URL
    const urlExtension = url.split('.').pop()?.split('?')[0]?.toLowerCase();
    if (urlExtension && urlExtension.length <= 5 && urlExtension.match(/^[a-z0-9]+$/)) {
      return urlExtension;
    }
    
    // Fallback to blob type if available
    if (blob) {
      const mimeToExtension: Record<string, string> = {
        // Images
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg', 
        'image/png': 'png',
        'image/gif': 'gif',
        'image/webp': 'webp',
        'image/bmp': 'bmp',
        'image/tiff': 'tiff',
        'image/svg+xml': 'svg',
        
        // Documents
        'application/pdf': 'pdf',
        'application/msword': 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
        'application/vnd.ms-excel': 'xls',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
        'application/vnd.ms-powerpoint': 'ppt',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
        
        // Text
        'text/plain': 'txt',
        'text/csv': 'csv',
        'text/html': 'html',
        'text/xml': 'xml',
        'application/json': 'json',
        
        // Archives
        'application/zip': 'zip',
        'application/x-rar-compressed': 'rar',
        'application/x-7z-compressed': '7z',
        'application/gzip': 'gz',
        
        // Audio/Video
        'audio/mpeg': 'mp3',
        'audio/wav': 'wav',
        'video/mp4': 'mp4',
        'video/avi': 'avi',
        'video/mov': 'mov'
      };
      
      const extension = mimeToExtension[blob.type];
      if (extension) {
        return extension;
      }
    }
    
    // Ultimate fallback
    return 'download';
  }

  /**
   * Format file size for display
   */
  private static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Generate appropriate error message based on error type
   */
  private static getErrorMessage(error: any, documentName: string): { message: string; description: string } {
    let message = `Failed to download ${documentName}`;
    let description = 'Please try again or contact support';
    
    if (error.message?.includes('HTTP error')) {
      const status = error.message.match(/status: (\d+)/)?.[1];
      if (status === '404') {
        message = 'Document not found';
        description = 'The document may have been moved or deleted.';
      } else if (status === '403') {
        message = 'Access denied';
        description = 'You do not have permission to download this document.';
      } else if (status === '500') {
        message = 'Server error';
        description = 'The server is temporarily unavailable. Please try again later.';
      } else {
        message = 'Document not accessible';
        description = 'The document link may have expired. Please refresh and try again.';
      }
    } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
      message = 'Network error during download';
      description = 'Please check your internet connection and try again.';
    } else if (error.message?.includes('CORS')) {
      message = 'Download blocked by security policy';
      description = 'Please try opening the document in a new tab first.';
    } else if (error.message?.includes('timeout')) {
      message = 'Download timeout';
      description = 'The download took too long. Please try again.';
    }
    
    return { message, description };
  }

  /**
   * Check if a URL is downloadable
   */
  static isDownloadableUrl(url: string): boolean {
    return !!(url && (
      url.startsWith('http') || 
      url.startsWith('blob:') || 
      url.startsWith('data:')
    ));
  }

  /**
   * Get file info without downloading
   */
  static async getFileInfo(url: string): Promise<{
    size: number;
    type: string;
    extension: string;
    sizeFormatted: string;
  } | null> {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      if (!response.ok) return null;
      
      const size = parseInt(response.headers.get('content-length') || '0');
      const type = response.headers.get('content-type') || 'application/octet-stream';
      const extension = this.getFileExtension(url, '', { type, size } as Blob);
      
      return {
        size,
        type,
        extension,
        sizeFormatted: this.formatFileSize(size)
      };
    } catch {
      return null;
    }
  }
}

// Export convenience functions
export const downloadDocument = DocumentDownloadService.downloadDocument.bind(DocumentDownloadService);
export const downloadDocumentDirect = DocumentDownloadService.downloadDocumentDirect.bind(DocumentDownloadService);
export const downloadMultipleDocuments = DocumentDownloadService.downloadMultipleDocuments.bind(DocumentDownloadService);
export const isDownloadableUrl = DocumentDownloadService.isDownloadableUrl.bind(DocumentDownloadService);
export const getFileInfo = DocumentDownloadService.getFileInfo.bind(DocumentDownloadService);

export default DocumentDownloadService;