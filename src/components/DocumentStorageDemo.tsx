import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  FileText, 
  Upload, 
  Download, 
  Trash2, 
  Eye,
  Folder,
  File,
  Image,
  FileVideo,
  Archive,
  Loader2,
  CloudUpload,
  HardDrive
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { StorageService } from "../utils/firebase/storage";

interface DocumentFile {
  name: string;
  path: string;
  url: string;
  size?: number;
  type?: string;
  uploadedAt?: string;
}

export function DocumentStorageDemo() {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState<DocumentFile[]>([]);

  // Simulate document structure that will be created in Firebase Storage
  const sampleDocuments: DocumentFile[] = [
    {
      name: "vendor_MGV001_pan_card.pdf",
      path: "vendor-documents/MGV001/pan-card/pancard_1703123456789_pan_card.pdf",
      url: "https://firebasestorage.googleapis.com/...",
      size: 245760,
      type: "application/pdf",
      uploadedAt: "2024-01-15T10:30:00Z"
    },
    {
      name: "rc_document_TN01AB1234.pdf",
      path: "vendor-documents/MGV001/vehicles/vehicle_001/rcDocument_1703123456790_rc_document.pdf",
      url: "https://firebasestorage.googleapis.com/...",
      size: 1536000,
      type: "application/pdf",
      uploadedAt: "2024-01-15T10:35:00Z"
    },
    {
      name: "insurance_certificate.jpg",
      path: "vendor-documents/MGV001/vehicles/vehicle_001/insurance_1703123456791_insurance.jpg",
      url: "https://firebasestorage.googleapis.com/...",
      size: 892160,
      type: "image/jpeg",
      uploadedAt: "2024-01-15T10:40:00Z"
    },
    {
      name: "pucc_certificate.pdf",
      path: "vendor-documents/MGV001/vehicles/vehicle_001/pucc_1703123456792_pucc.pdf",
      url: "https://firebasestorage.googleapis.com/...",
      size: 512000,
      type: "application/pdf",
      uploadedAt: "2024-01-15T10:45:00Z"
    }
  ];

  useEffect(() => {
    // Initialize with sample documents to show the structure
    setDocuments(sampleDocuments);
  }, []);

  // Get file type icon
  const getFileIcon = (fileName: string, type?: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    if (type?.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
      return <Image className="h-5 w-5 text-blue-600" />;
    }
    
    if (type?.startsWith('video/') || ['mp4', 'avi', 'mov', 'wmv'].includes(extension || '')) {
      return <FileVideo className="h-5 w-5 text-purple-600" />;
    }
    
    if (['zip', 'rar', '7z', 'tar'].includes(extension || '')) {
      return <Archive className="h-5 w-5 text-orange-600" />;
    }
    
    return <FileText className="h-5 w-5 text-green-600" />;
  };

  // Format file size
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size';
    return StorageService.formatFileSize(bytes);
  };

  // Get document category from path
  const getDocumentCategory = (path: string) => {
    if (path.includes('/pan-card/')) return 'PAN Card';
    if (path.includes('/vehicles/')) {
      if (path.includes('rcDocument')) return 'RC Document';
      if (path.includes('insurance')) return 'Insurance';
      if (path.includes('pucc')) return 'PUCC';
      if (path.includes('npDocument')) return 'NP Document';
      if (path.includes('fitness')) return 'Fitness';
      if (path.includes('tax')) return 'Tax';
      if (path.includes('mpDocument')) return 'MP Document';
      return 'Vehicle Document';
    }
    if (path.includes('/bank/')) return 'Bank Document';
    return 'General Document';
  };

  // Handle file upload demonstration
  const handleFileUploadDemo = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.jpg,.jpeg,.png,.doc,.docx';
    input.multiple = true;
    
    input.onchange = async (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length === 0) return;

      setUploading(true);
      
      try {
        for (const file of files) {
          // Simulate upload process
          const uploadingToast = toast.loading(`Uploading ${file.name}...`);
          
          // Generate demo storage path
          const timestamp = Date.now();
          const vendorCode = 'MGV001'; // Demo vendor code
          const storagePath = `vendor-documents/${vendorCode}/demo/${timestamp}_${file.name}`;
          
          // In real scenario, this would upload to Firebase Storage
          // const downloadURL = await StorageService.uploadFile(file, storagePath);
          
          // For demo, we'll simulate success after a delay
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          const newDocument: DocumentFile = {
            name: file.name,
            path: storagePath,
            url: `https://firebasestorage.googleapis.com/demo/${timestamp}_${file.name}`,
            size: file.size,
            type: file.type,
            uploadedAt: new Date().toISOString()
          };
          
          setDocuments(prev => [...prev, newDocument]);
          
          toast.dismiss(uploadingToast);
          toast.success(`${file.name} uploaded successfully!`, {
            description: `File stored at: ${storagePath}`
          });
        }
        
      } catch (error) {
        console.error('Upload error:', error);
        toast.error('Upload failed', {
          description: 'Please try again'
        });
      } finally {
        setUploading(false);
      }
    };
    
    input.click();
  };

  // Storage structure explanation
  const storageStructure = [
    {
      path: "vendor-documents/",
      description: "Root folder for all vendor documents",
      icon: <Folder className="h-4 w-4 text-blue-600" />
    },
    {
      path: "vendor-documents/{vendor-code}/",
      description: "Individual vendor folder (e.g., MGV001, MGV002)",
      icon: <Folder className="h-4 w-4 text-green-600" />
    },
    {
      path: "vendor-documents/{vendor-code}/pan-card/",
      description: "PAN card documents",
      icon: <Folder className="h-4 w-4 text-purple-600" />
    },
    {
      path: "vendor-documents/{vendor-code}/vehicles/{vehicle-id}/",
      description: "Vehicle-specific documents (RC, Insurance, PUCC, etc.)",
      icon: <Folder className="h-4 w-4 text-orange-600" />
    },
    {
      path: "vendor-documents/{vendor-code}/bank/",
      description: "Bank and financial documents",
      icon: <Folder className="h-4 w-4 text-indigo-600" />
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Document Storage System</h1>
        <p className="text-sm text-muted-foreground">
          Firebase Storage integration for vendor document management
        </p>
      </div>

      {/* Storage Structure Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Firebase Storage Structure
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {storageStructure.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                {item.icon}
                <div className="flex-1">
                  <code className="text-sm font-mono bg-white px-2 py-1 rounded border">
                    {item.path}
                  </code>
                  <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">File Naming Convention:</h4>
            <code className="text-sm text-blue-800">
              {`{document-type}_{timestamp}_{original-filename}`}
            </code>
            <p className="text-xs text-blue-700 mt-1">
              Example: <code>pancard_1703123456789_company_pan_card.pdf</code>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Upload Demo */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CloudUpload className="h-5 w-5" />
            Document Upload Demo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Button 
              onClick={handleFileUploadDemo}
              disabled={uploading}
              className="flex items-center gap-2"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {uploading ? 'Uploading...' : 'Upload Documents'}
            </Button>
            
            <div className="text-sm text-gray-600">
              Supported formats: PDF, JPG, PNG, DOC, DOCX (Max 300MB)
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Document List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Stored Documents ({documents.length})
            </span>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              Firebase Storage
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No documents uploaded yet</p>
              <p className="text-sm">Upload some files to see them here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((doc, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3 flex-1">
                    {getFileIcon(doc.name, doc.type)}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{doc.name}</h4>
                      <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                        <span>Category: {getDocumentCategory(doc.path)}</span>
                        <span>Size: {formatFileSize(doc.size)}</span>
                        <span>Uploaded: {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : 'Unknown'}</span>
                      </div>
                      <code className="text-xs text-gray-400 block mt-1 truncate">
                        {doc.path}
                      </code>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Storage Benefits */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">Firebase Storage Benefits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium text-blue-800">✅ Secure & Reliable</h4>
              <p className="text-sm text-blue-700">Enterprise-grade security with automatic backups</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-blue-800">🚀 Scalable Storage</h4>
              <p className="text-sm text-blue-700">Handles any file size up to 300MB per file</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-blue-800">🔗 Direct URLs</h4>
              <p className="text-sm text-blue-700">Each file gets a unique downloadable URL</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-blue-800">📊 Usage Analytics</h4>
              <p className="text-sm text-blue-700">Track storage usage and access patterns</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}