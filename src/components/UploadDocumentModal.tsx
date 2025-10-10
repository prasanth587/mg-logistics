import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Upload,
  FileText,
  Image,
  Archive,
  File,
  X,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface UploadDocumentModalProps {
  onUpload: (data: any) => void;
  onClose: () => void;
}

export function UploadDocumentModal({ onUpload, onClose }: UploadDocumentModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    relatedTrip: "",
    category: "general",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file size (300MB limit)
      const maxSize = 300 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error('File size too large', {
          description: `File size must be less than 300MB. Your file is ${formatFileSize(file.size)}.`
        });
        event.target.value = ''; // Clear the input
        return;
      }

      setSelectedFile(file);
      if (!formData.name) {
        setFormData(prev => ({
          ...prev,
          name: file.name.replace(/\.[^/.]+$/, "")
        }));
      }
    }
  };

  const handleSubmit = async () => {
    console.log('🔄 Upload started - Form Data:', formData);
    console.log('🔄 Upload started - Selected File:', selectedFile);
    
    // Validate required fields
    const errors = [];
    
    if (!formData.name.trim()) {
      errors.push('Please enter a document name');
    }
    
    if (!selectedFile) {
      errors.push('Please select a file to upload');
    }
    
    if (!formData.category) {
      errors.push('Please select a document category');
    }
    
    if (errors.length > 0) {
      const errorMessage = 'Please fix the following errors:';
      const errorDetails = errors.join(', ');
      toast.error(errorMessage, {
        description: errorDetails
      });
      console.error('❌ Validation errors:', errors);
      return;
    }

    const documentData = {
      ...formData,
      file: selectedFile,
      type: selectedFile.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
      size: formatFileSize(selectedFile.size),
    };

    console.log('📄 Submitting document data:', documentData);
    console.log('📄 Document name:', documentData.name);
    console.log('📄 File details:', {
      name: documentData.file.name,
      size: documentData.file.size,
      type: documentData.file.type
    });
    
    try {
      setIsUploading(true);
      console.log('🚀 Calling onUpload function...');
      
      // Call the upload function and wait for it to complete
      const result = await onUpload(documentData);
      console.log('✅ Upload completed successfully:', result);
      
    } catch (error) {
      console.error('❌ Upload error in modal:', error);
      toast.error('Upload failed', {
        description: error.message || 'Unknown error occurred. Check console for details.'
      });
    } finally {
      setIsUploading(false);
      console.log('🔄 Upload process finished, loading state cleared');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return <FileText className="h-8 w-8 text-red-600" />;
      case 'doc':
      case 'docx':
        return <FileText className="h-8 w-8 text-blue-600" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <Image className="h-8 w-8 text-green-600" />;
      case 'zip':
      case 'rar':
        return <Archive className="h-8 w-8 text-purple-600" />;
      default:
        return <File className="h-8 w-8 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-2">Upload Document</h2>
        <p className="text-sm text-muted-foreground">
          Add a new document to your document library
        </p>
      </div>

      {/* File Upload Section */}
      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium">Document File *</Label>
          <div className="mt-2">
            {!selectedFile ? (
              <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    PDF, DOC, DOCX, JPG, PNG, ZIP (Max 300MB)
                  </p>
                </div>
                <input
                  type="file"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={handleFileSelect}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip,.rar"
                />
              </div>
            ) : (
              <div className="border border-gray-300 rounded-lg p-4">
                <div className="flex items-center gap-4">
                  {getFileIcon(selectedFile.name)}
                  <div className="flex-1">
                    <p className="font-medium text-sm">{selectedFile.name}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Document Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-gray-700">Document Information</h3>
        
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Document Name *</Label>
            <Input
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="Enter document name"
              className="text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Category</Label>
            <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Select document category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General Documents</SelectItem>
                <SelectItem value="contracts">Contracts & Agreements</SelectItem>
                <SelectItem value="invoices">Invoices & Billing</SelectItem>
                <SelectItem value="permits">Permits & Licenses</SelectItem>
                <SelectItem value="insurance">Insurance Documents</SelectItem>
                <SelectItem value="maintenance">Vehicle Maintenance</SelectItem>
                <SelectItem value="compliance">Compliance & Legal</SelectItem>
                <SelectItem value="receipts">Receipts & Expenses</SelectItem>
                <SelectItem value="reports">Reports & Analytics</SelectItem>
                <SelectItem value="photos">Photos & Images</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Brief description of the document..."
              className="text-sm min-h-[80px]"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Related Trip (Optional)</Label>
            <Input
              value={formData.relatedTrip}
              onChange={(e) => handleInputChange("relatedTrip", e.target.value)}
              placeholder="Enter related trip ID or reference"
              className="text-sm"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onClose} disabled={isUploading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isUploading}>
          {isUploading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Upload Document
            </>
          )}
        </Button>
      </div>
    </div>
  );
}