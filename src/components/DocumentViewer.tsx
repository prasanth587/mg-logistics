import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import {
  Download,
  Printer,
  ArrowLeft,
  ExternalLink,
  FileText,
  Image,
  File,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Eye,
  Maximize2,
  Home
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface DocumentViewerProps {
  documentUrl?: string;
  documentName?: string;
  documentType?: string;
  vendorName?: string;
  documentCategory?: string;
  fileSize?: number;
  uploadedAt?: string;
  onClose?: () => void;
}

export function DocumentViewer({
  documentUrl,
  documentName = 'Document',
  documentType = 'Document',
  vendorName,
  documentCategory,
  fileSize,
  uploadedAt,
  onClose
}: DocumentViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Get URL parameters if not passed as props
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (!documentUrl && urlParams.get('url')) {
      // This would be used when opening in a new tab
      console.log('Document URL from params:', urlParams.get('url'));
    }
  }, [documentUrl]);

  const handleDownload = async () => {
    if (!documentUrl) {
      toast.error('No document URL available');
      return;
    }

    try {
      // Show loading toast
      const loadingToast = toast.loading(`⬇️ Preparing download: ${documentName}...`, {
        description: 'Processing document for download'
      });

      const response = await fetch(documentUrl);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      
      // Get file extension
      const getFileExtension = (url: string, name: string) => {
        const nameExtension = name.split('.').pop()?.toLowerCase();
        if (nameExtension && nameExtension.length <= 5) {
          return nameExtension;
        }
        
        const urlExtension = url.split('.').pop()?.split('?')[0]?.toLowerCase();
        if (urlExtension && urlExtension.length <= 5) {
          return urlExtension;
        }
        
        const mimeType = blob.type;
        const mimeToExtension = {
          'application/pdf': 'pdf',
          'image/jpeg': 'jpg',
          'image/jpg': 'jpg', 
          'image/png': 'png',
          'image/gif': 'gif',
          'image/webp': 'webp',
          'application/msword': 'doc',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
          'text/plain': 'txt'
        };
        
        return mimeToExtension[mimeType] || 'pdf';
      };

      const extension = getFileExtension(documentUrl, documentName);
      const sanitizedName = documentName.replace(/[^a-zA-Z0-9.-]/g, '_');
      const finalFileName = sanitizedName.includes('.') ? sanitizedName : `${sanitizedName}.${extension}`;
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = finalFileName;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      
      // Dismiss loading toast and show success
      toast.dismiss(loadingToast);
      toast.success(`✅ Download completed: ${finalFileName}`, {
        description: 'Document has been saved to your Downloads folder',
        duration: 3000
      });

    } catch (error) {
      console.error('Download error:', error);
      toast.error('Download failed', {
        description: 'Please try again or contact support if the issue persists'
      });
    }
  };

  const handlePrint = () => {
    if (!documentUrl) {
      toast.error('No document URL available for printing');
      return;
    }

    try {
      // Open document in new window for printing
      const printWindow = window.open(documentUrl, '_blank');
      
      if (printWindow) {
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
          }, 1000);
        };
        toast.success('Print dialog opened in new window');
      } else {
        // Fallback: try to print current page
        window.print();
        toast.info('Print dialog opened');
      }
    } catch (error) {
      console.error('Print error:', error);
      toast.error('Failed to open print dialog');
    }
  };

  const handleViewInNewTab = () => {
    if (documentUrl) {
      window.open(documentUrl, '_blank');
      toast.success('Document opened in new tab');
    }
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    setRetryCount(prev => prev + 1);
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size';
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getDocumentIcon = (name: string) => {
    const extension = name.split('.').pop()?.toLowerCase();
    
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension || '')) {
      return Image;
    }
    if (['pdf', 'doc', 'docx', 'txt'].includes(extension || '')) {
      return FileText;
    }
    return File;
  };

  const DocumentIcon = getDocumentIcon(documentName);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left side - Back button and title */}
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (onClose) {
                    onClose();
                  } else {
                    window.close();
                    // Fallback if window.close() doesn't work
                    setTimeout(() => {
                      window.history.back();
                    }, 100);
                  }
                }}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <DocumentIcon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">Document Viewer</h1>
                  <p className="text-sm text-gray-500">{documentName}</p>
                </div>
              </div>
            </div>

            {/* Right side - Action buttons */}
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleViewInNewTab}
                className="flex items-center gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                New Tab
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="flex items-center gap-2"
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button
                onClick={handleDownload}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Document Preview */}
          <div className="lg:col-span-3">
            <Card className="glass-card border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Document Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                {documentUrl ? (
                  <div className="relative">
                    <div className="border rounded-lg overflow-hidden bg-white" style={{ minHeight: '600px' }}>
                      <iframe
                        src={documentUrl}
                        className="w-full h-full min-h-[600px]"
                        title={documentName}
                        onLoad={() => setIsLoading(false)}
                        onError={() => {
                          setIsLoading(false);
                          setError('Failed to load document preview');
                        }}
                      />
                    </div>
                    
                    {isLoading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 rounded-lg">
                        <div className="text-center">
                          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
                          <p className="text-gray-600">Loading document preview...</p>
                        </div>
                      </div>
                    )}

                    {error && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-90 rounded-lg">
                        <div className="text-center space-y-4">
                          <AlertCircle className="h-12 w-12 mx-auto text-red-500" />
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Preview Not Available</h3>
                            <p className="text-gray-600 mb-4">{error}</p>
                            <div className="flex gap-3 justify-center">
                              <Button
                                variant="outline"
                                onClick={handleRetry}
                                className="flex items-center gap-2"
                              >
                                <RefreshCw className="h-4 w-4" />
                                Retry
                              </Button>
                              <Button
                                onClick={handleViewInNewTab}
                                className="flex items-center gap-2"
                              >
                                <ExternalLink className="h-4 w-4" />
                                Open in New Tab
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center py-16 text-gray-500">
                    <div className="text-center">
                      <File className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                      <p>No document URL provided</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Document Information */}
          <div className="lg:col-span-1 space-y-6">
            {/* Document Details */}
            <Card className="glass-card border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="h-5 w-5" />
                  Document Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Document Name</label>
                  <p className="text-sm text-gray-900 break-words">{documentName}</p>
                </div>

                {documentType && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Document Type</label>
                    <p className="text-sm text-gray-900">{documentType}</p>
                  </div>
                )}

                {vendorName && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Vendor</label>
                    <p className="text-sm text-gray-900">{vendorName}</p>
                  </div>
                )}

                {documentCategory && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Category</label>
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                      {documentCategory}
                    </Badge>
                  </div>
                )}

                {fileSize && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">File Size</label>
                    <p className="text-sm text-gray-900">{formatFileSize(fileSize)}</p>
                  </div>
                )}

                {uploadedAt && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Uploaded</label>
                    <p className="text-sm text-gray-900">{new Date(uploadedAt).toLocaleDateString()}</p>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="flex items-center gap-2 mt-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-700">Available for viewing</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="glass-card border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={handleDownload}
                  className="w-full flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <Download className="h-4 w-4" />
                  Download Document
                </Button>

                <Button
                  variant="outline"
                  onClick={handlePrint}
                  className="w-full flex items-center gap-2"
                >
                  <Printer className="h-4 w-4" />
                  Print Document
                </Button>

                <Button
                  variant="outline"
                  onClick={handleViewInNewTab}
                  className="w-full flex items-center gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open in New Tab
                </Button>

                <Separator />

                <Button
                  variant="outline"
                  onClick={() => {
                    if (onClose) {
                      onClose();
                    } else {
                      window.close();
                      setTimeout(() => {
                        window.history.back();
                      }, 100);
                    }
                  }}
                  className="w-full flex items-center gap-2"
                >
                  <Home className="h-4 w-4" />
                  Return to Dashboard
                </Button>
              </CardContent>
            </Card>

            {/* Help Section */}
            <Card className="glass-card border-0 shadow-xl">
              <CardContent className="p-4">
                <div className="text-center text-sm text-gray-600">
                  <p className="font-medium mb-2">Need Help?</p>
                  <p className="text-xs">
                    If the document doesn't load properly, try opening it in a new tab or downloading it directly.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// Function to open document in viewer page (for new tab usage)
export const openDocumentViewer = (params: {
  documentUrl: string;
  documentName?: string;
  documentType?: string;
  vendorName?: string;
  documentCategory?: string;
  fileSize?: number;
  uploadedAt?: string;
}) => {
  const queryParams = new URLSearchParams({
    url: params.documentUrl,
    ...(params.documentName && { name: params.documentName }),
    ...(params.documentType && { type: params.documentType }),
    ...(params.vendorName && { vendor: params.vendorName }),
    ...(params.documentCategory && { category: params.documentCategory }),
    ...(params.fileSize && { size: params.fileSize.toString() }),
    ...(params.uploadedAt && { uploaded: params.uploadedAt }),
  });

  const viewerUrl = `/document-viewer?${queryParams.toString()}`;
  window.open(viewerUrl, '_blank');
};