import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  CheckCircle2,
  MapPin,
  User,
  Truck,
  Upload,
  X,
  Loader2,
  DollarSign,
  FileText,
  Camera,
  Package,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { UserSelector } from "./UserSelector";
import { getUserDisplayName } from "../utils/rolePermissions";
import { StorageService } from "../utils/firebase/storage";

interface ActiveTrip {
  id: string;
  tripCode?: string;
  tripId: string;
  customerName: string;
  vendorName?: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  loadingPoint?: string;
  loadPoint?: string;
  unloadingPoint?: string;
  unloadPoint?: string;
  status: string;
  cargo?: string;
  weight?: string;
  totalAmount?: string;
  billingHire?: string;
  priority?: string;
  distance?: string;
}

interface BasicCloseTripModalProps {
  trip: ActiveTrip;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (tripId: string, closureData: any) => void;
  currentUser?: {
    name: string;
    email: string;
  } | null;
}

export function BasicCloseTripModal({ trip, isOpen, onClose, onSubmit, currentUser }: BasicCloseTripModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{
    name: string;
    type: string;
    size: number;
    downloadURL?: string;
    firebasePath?: string;
    uploadStatus: 'uploading' | 'completed' | 'failed';
  }[]>([]);
  
  // Minimal closure data - just the basics
  const [closureData, setClosureData] = useState({
    // Essential fields only
    tripStatus: 'COMPLETED' as 'COMPLETED' | 'CANCELLED' | 'INTRANSIT' | 'DELIVERED' | 'LOADED',
    deliveryTime: new Date().toISOString().slice(0, 16),
    notes: '',
    
    // Document proof (most important)
    documentsUploaded: false,
    proofOfDelivery: [] as string[],
    
    // Administrative
    closedBy: currentUser ? getUserDisplayName(currentUser.email) : 'System User',
  });

  // Minimal validation - just documents + basic info
  const [confirmations, setConfirmations] = useState({
    deliveryCompleted: false,
    documentsReceived: false,
  });

  // Input change handlers
  const handleInputChange = (field: string, value: string | boolean) => {
    setClosureData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleConfirmationChange = (item: string, checked: boolean) => {
    setConfirmations(prev => ({
      ...prev,
      [item]: checked
    }));
  };

  // Enhanced file upload handler with Firebase Storage integration
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const fileArray = Array.from(files);
    
    try {
      // Test Firebase Storage connection first
      console.log('🔍 Testing Firebase Storage connection before POD upload...');
      
      try {
        const connectionTest = await StorageService.testConnection();
        if (!connectionTest.success) {
          throw new Error(`Firebase Storage connection failed: ${connectionTest.message}`);
        }
        console.log('✅ Firebase Storage connection verified');
      } catch (testError) {
        console.error('❌ Firebase Storage connection test failed:', testError);
        toast.error('Firebase Storage connection failed. Please check your internet connection and try again.');
        return;
      }

      // Show initial upload started message
      toast.info(`Starting upload of ${fileArray.length} POD file(s) to Firebase Storage...`);

      // Process files one by one
      for (const file of fileArray) {
        // Validate file
        if (file.size > 50 * 1024 * 1024) { // 50MB limit for POD documents
          toast.error(`File ${file.name} is too large. Maximum size is 50MB.`);
          continue;
        }

        // Generate unique file path for Firebase Storage
        const timestamp = new Date().getTime();
        const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const firebasePath = `trip-documents/${trip.tripCode || trip.id}/pod/${timestamp}_${sanitizedFileName}`;

        // Add file to state with uploading status
        const newFileEntry = {
          name: file.name,
          type: file.type,
          size: file.size,
          firebasePath,
          uploadStatus: 'uploading' as const
        };

        setUploadedFiles(prev => [...prev, newFileEntry]);

        try {
          // Upload to Firebase Storage
          console.log(`📤 Uploading POD document: ${file.name} to Firebase Storage...`);
          console.log(`📁 Firebase path: ${firebasePath}`);
          console.log(`🔍 Trip Code: ${trip.tripCode || trip.id}`);
          
          const downloadURL = await StorageService.uploadFile(file, firebasePath);

          // Update file entry with success status and download URL
          setUploadedFiles(prev => prev.map(f => 
            f.name === file.name && f.uploadStatus === 'uploading'
              ? { ...f, downloadURL, uploadStatus: 'completed' as const }
              : f
          ));

          // Update proofOfDelivery array with download URLs
          const updatedPOD = [...closureData.proofOfDelivery, downloadURL];
          handleInputChange("proofOfDelivery", updatedPOD);
          handleInputChange("documentsUploaded", true);

          console.log(`✅ POD document uploaded successfully: ${file.name}`);
          console.log(`📁 Firebase path: ${firebasePath}`);
          console.log(`🔗 Download URL: ${downloadURL}`);

        } catch (uploadError) {
          console.error(`❌ Failed to upload ${file.name}:`, uploadError);
          console.error(`❌ Error details:`, {
            message: uploadError.message,
            code: uploadError.code,
            stack: uploadError.stack,
            tripCode: trip.tripCode || trip.id,
            firebasePath: firebasePath
          });
          
          // Update file entry with failed status
          setUploadedFiles(prev => prev.map(f => 
            f.name === file.name && f.uploadStatus === 'uploading'
              ? { ...f, uploadStatus: 'failed' as const }
              : f
          ));

          // Provide specific error messages based on error type
          let errorMessage = `Failed to upload ${file.name}`;
          if (uploadError.code === 'storage/unauthorized') {
            errorMessage += ': Authentication failed. Please log in again.';
          } else if (uploadError.code === 'storage/quota-exceeded') {
            errorMessage += ': Storage quota exceeded. Please contact administrator.';
          } else if (uploadError.message) {
            errorMessage += `: ${uploadError.message}`;
          }

          toast.error(errorMessage);
        }
      }

      // Final success message for completed uploads
      const successfulUploads = uploadedFiles.filter(f => f.uploadStatus === 'completed').length;
      if (successfulUploads > 0) {
        toast.success(`✅ ${successfulUploads} POD document(s) uploaded to Firebase Storage successfully!`);
      }

    } catch (error) {
      console.error('❌ File upload process failed:', error);
      toast.error('Failed to process file uploads. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  // Enhanced remove file function with Firebase Storage cleanup
  const removeFile = async (fileName: string) => {
    try {
      // Find the file to remove
      const fileToRemove = uploadedFiles.find(f => f.name === fileName);
      
      if (fileToRemove?.firebasePath && fileToRemove.uploadStatus === 'completed') {
        // Delete from Firebase Storage
        try {
          await StorageService.deleteFile(fileToRemove.firebasePath);
          console.log(`🗑️ Deleted POD document from Firebase Storage: ${fileToRemove.firebasePath}`);
        } catch (deleteError) {
          console.warn(`⚠️ Could not delete file from Firebase Storage: ${deleteError}`);
          // Don't block the removal from UI even if Firebase deletion fails
        }
      }

      // Remove from local state
      setUploadedFiles(prev => prev.filter(f => f.name !== fileName));
      
      // Update proofOfDelivery array - remove both filename and download URL
      const updatedPOD = closureData.proofOfDelivery.filter(item => 
        item !== fileName && 
        (fileToRemove?.downloadURL ? item !== fileToRemove.downloadURL : true)
      );
      handleInputChange("proofOfDelivery", updatedPOD);
      
      // Update flags if no files remain
      if (uploadedFiles.length <= 1) {
        handleInputChange("documentsUploaded", false);
      }

      toast.success(`Removed ${fileName} successfully`);
      
    } catch (error) {
      console.error('❌ Error removing file:', error);
      toast.error(`Failed to remove ${fileName}`);
    }
  };

  // Enhanced validation - minimal requirements with Firebase Storage check
  const isValid = () => {
    const hasBasicInfo = closureData.deliveryTime && closureData.tripStatus;
    const hasDocuments = uploadedFiles.length > 0;
    const hasUploadedDocuments = uploadedFiles.some(file => file.uploadStatus === 'completed');
    const hasConfirmations = confirmations.deliveryCompleted && confirmations.documentsReceived;
    const notCurrentlyUploading = !isUploading;
    
    return hasBasicInfo && hasDocuments && hasUploadedDocuments && hasConfirmations && notCurrentlyUploading;
  };

  // Handle trip closure submission - minimal
  const handleCloseTrip = async () => {
    try {
      if (!isValid()) {
        if (isUploading) {
          toast.error('Please wait for document upload to complete');
        } else if (uploadedFiles.length === 0) {
          toast.error('Please upload POD documents');
        } else if (!uploadedFiles.some(f => f.uploadStatus === 'completed')) {
          toast.error('Please ensure all documents are uploaded successfully to Firebase Storage');
        } else {
          toast.error('Please complete delivery time, upload documents, and confirm completion');
        }
        return;
      }

      setIsSubmitting(true);

      // Minimal closure data
      const basicClosure = {
        // Basic Information
        closureType: closureData.tripStatus,
        closureReason: `Trip ${closureData.tripStatus.toLowerCase()} with documents`,
        actualDeliveryTime: closureData.deliveryTime,
        
        // Minimal Financial Data (zeros for simplified version)
        totalCost: 0,
        finalKmReading: 0,
        fuelConsumed: 0,
        tollCharges: 0,
        otherExpenses: 0,
        
        // Basic Info
        driverComments: closureData.notes,
        customerFeedback: '',
        
        // Documentation
        proofOfDelivery: closureData.proofOfDelivery,
        documentsVerified: true,
        
        // Administrative
        closedBy: closureData.closedBy,
        closedAt: new Date(),
        status: 'APPROVED' as const,
        
        // Basic verification
        confirmations: confirmations,
        uploadedFiles: uploadedFiles,
        
        // Timestamps
        closureTimestamp: new Date().toISOString(),
      };

      console.log('🚀 Submitting basic trip closure:', {
        tripId: trip.id,
        closureData: basicClosure
      });

      await onSubmit(trip.id, basicClosure);

      toast.success('✅ Trip closed successfully!');
      onClose();

    } catch (error) {
      console.error('❌ Error closing trip:', error);
      toast.error('Failed to close trip. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper functions
  const getStatusColor = (status: string) => {
    const colors = {
      'INTRANSIT': 'bg-blue-100 text-blue-700 border-blue-200',
      'DELIVERED': 'bg-green-100 text-green-700 border-green-200',
      'LOADED': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'COMPLETED': 'bg-green-100 text-green-700 border-green-200',
      'CANCELLED': 'bg-red-100 text-red-700 border-red-200',
      'CREATE': 'bg-gray-100 text-gray-700 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const canSubmit = isValid() && !isSubmitting;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="form-main-container max-w-3xl">
        <DialogHeader className="form-header">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="form-title flex items-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
                Close Trip - {trip.tripCode || trip.tripId}
              </DialogTitle>
              <p className="form-subtitle">
                Complete trip closure with basic details and proof of delivery
              </p>
            </div>
            <Badge className={getStatusColor(trip.status)}>
              {trip.status}
            </Badge>
          </div>
        </DialogHeader>

        <div className="form-content space-y-6">
          {/* Trip Summary - Compact */}
          <Card className="form-section">
            <CardContent className="p-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <Label className="text-xs text-gray-600">Customer</Label>
                  <div className="font-medium">{trip.customerName}</div>
                </div>
                <div>
                  <Label className="text-xs text-gray-600">Driver</Label>
                  <div className="font-medium flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {trip.driverName}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-gray-600">Vehicle</Label>
                  <div className="font-medium">{trip.vehicleNumber}</div>
                </div>
                <div>
                  <Label className="text-xs text-gray-600">Amount</Label>
                  <div className="font-medium text-green-600 flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    {trip.totalAmount || trip.billingHire || 'N/A'}
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-3 border-t">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-green-600" />
                    <span className="font-medium">From:</span>
                    <span>{trip.loadingPoint || trip.loadPoint || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-red-600" />
                    <span className="font-medium">To:</span>
                    <span>{trip.unloadingPoint || trip.unloadPoint || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Basic Details */}
            <Card className="form-section">
              <CardHeader className="pb-3">
                <CardTitle className="form-section-title flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Trip Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="form-field">
                  <Label className="form-label form-label-required">Trip Status</Label>
                  <Select
                    value={closureData.tripStatus}
                    onValueChange={(value) => handleInputChange("tripStatus", value)}
                  >
                    <SelectTrigger className="form-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COMPLETED">Completed Successfully</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                      <SelectItem value="INTRANSIT">In Transit</SelectItem>
                      <SelectItem value="DELIVERED">Delivered</SelectItem>
                      <SelectItem value="LOADED">Loaded</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="form-field">
                  <Label className="form-label form-label-required">Delivery Time</Label>
                  <Input
                    type="datetime-local"
                    value={closureData.deliveryTime}
                    onChange={(e) => handleInputChange("deliveryTime", e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-field">
                  <UserSelector
                    value={closureData.closedBy}
                    onValueChange={(value) => handleInputChange("closedBy", value)}
                    currentUser={currentUser}
                    required={true}
                    label="Closed By"
                    className="w-full"
                  />
                </div>

                <div className="form-field">
                  <Label className="form-label">Additional Notes</Label>
                  <Textarea
                    value={closureData.notes}
                    onChange={(e) => handleInputChange("notes", e.target.value)}
                    placeholder="Any additional comments about the delivery..."
                    className="form-textarea"
                    rows={3}
                  />
                </div>

                {/* Simple Confirmations */}
                <div className="space-y-3 pt-4 border-t">
                  <Label className="form-label form-label-required">Delivery Confirmation</Label>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-2 rounded border hover:bg-gray-50">
                      <input
                        type="checkbox"
                        id="deliveryCompleted"
                        checked={confirmations.deliveryCompleted}
                        onChange={(e) => handleConfirmationChange("deliveryCompleted", e.target.checked)}
                        className="form-checkbox"
                      />
                      <Package className="h-4 w-4 text-gray-500" />
                      <label htmlFor="deliveryCompleted" className="text-sm font-medium cursor-pointer flex-1">
                        Delivery completed successfully
                      </label>
                      {confirmations.deliveryCompleted && (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      )}
                    </div>

                    <div className="flex items-center gap-3 p-2 rounded border hover:bg-gray-50">
                      <input
                        type="checkbox"
                        id="documentsReceived"
                        checked={confirmations.documentsReceived}
                        onChange={(e) => handleConfirmationChange("documentsReceived", e.target.checked)}
                        className="form-checkbox"
                      />
                      <FileText className="h-4 w-4 text-gray-500" />
                      <label htmlFor="documentsReceived" className="text-sm font-medium cursor-pointer flex-1">
                        All required documents obtained
                      </label>
                      {confirmations.documentsReceived && (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Document Upload */}
            <Card className="form-section">
              <CardHeader className="pb-3">
                <CardTitle className="form-section-title flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Proof of Delivery
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* File Upload Area */}
                <div className="form-field">
                  <Label className="form-label form-label-required">Upload POD Documents</Label>
                  <div 
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                      isUploading 
                        ? 'border-blue-400 bg-blue-50' 
                        : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                    }`}
                    onClick={() => !isUploading && document.getElementById('file-upload')?.click()}
                  >
                    <input
                      type="file"
                      multiple
                      accept="image/*,.pdf,.doc,.docx"
                      onChange={(e) => handleFileUpload(e.target.files)}
                      className="hidden"
                      id="file-upload"
                      disabled={isUploading}
                    />
                    <div className="cursor-pointer">
                      {isUploading ? (
                        <Loader2 className="h-8 w-8 text-blue-400 mx-auto mb-2 animate-spin" />
                      ) : (
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      )}
                      <div className="text-sm font-medium text-gray-700 mb-1">
                        {isUploading ? 'Uploading to Firebase Storage...' : 'Upload POD Documents'}
                      </div>
                      <div className="text-xs text-gray-500">
                        Delivery receipts, customer signatures, vehicle photos
                        <br />
                        (JPG, PNG, PDF, DOC - Max 50MB each)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Upload Status */}
                {isUploading && (
                  <div className="flex items-center justify-center p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <Loader2 className="h-5 w-5 animate-spin mr-2 text-blue-600" />
                    <span className="text-blue-800 font-medium">Uploading to Firebase Storage...</span>
                  </div>
                )}

                {/* Uploaded Files */}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-green-600">
                      POD Documents ({uploadedFiles.length})
                    </Label>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {uploadedFiles.map((file, index) => (
                        <div 
                          key={index} 
                          className={`flex items-center justify-between rounded p-3 border ${
                            file.uploadStatus === 'completed' 
                              ? 'bg-green-50 border-green-200' 
                              : file.uploadStatus === 'uploading'
                              ? 'bg-blue-50 border-blue-200'
                              : 'bg-red-50 border-red-200'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {file.uploadStatus === 'uploading' ? (
                              <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                            ) : file.uploadStatus === 'completed' ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                            ) : (
                              <X className="h-4 w-4 text-red-600" />
                            )}
                            <div>
                              <span className="text-sm font-medium truncate">
                                {file.name}
                              </span>
                              <div className="text-xs text-gray-600">
                                {(file.size / 1024).toFixed(1)} KB • 
                                {file.uploadStatus === 'completed' && ' ✅ Uploaded to Firebase'}
                                {file.uploadStatus === 'uploading' && ' 🔄 Uploading...'}
                                {file.uploadStatus === 'failed' && ' ❌ Upload failed'}
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(file.name)}
                            disabled={isUploading}
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick Status */}
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Completion Status:</span>
                    <div className="flex items-center gap-4">
                      <div className={`flex items-center gap-1 ${confirmations.deliveryCompleted && confirmations.documentsReceived ? 'text-green-600' : 'text-gray-500'}`}>
                        <CheckCircle2 className="h-4 w-4" />
                        Confirmed: {Object.values(confirmations).filter(Boolean).length}/2
                      </div>
                      <div className={`flex items-center gap-1 ${uploadedFiles.some(f => f.uploadStatus === 'completed') ? 'text-green-600' : 'text-gray-500'}`}>
                        <FileText className="h-4 w-4" />
                        Firebase: {uploadedFiles.filter(f => f.uploadStatus === 'completed').length}/{uploadedFiles.length}
                      </div>
                      {isUploading && (
                        <div className="flex items-center gap-1 text-blue-600">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Uploading...
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="form-footer">
          <div className="form-actions">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="form-button form-button-secondary"
            >
              Cancel
            </Button>

            <Button
              onClick={handleCloseTrip}
              disabled={!canSubmit}
              className="form-button form-button-primary"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Closing Trip...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Close Trip
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}