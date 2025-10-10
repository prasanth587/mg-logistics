import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Checkbox } from "./ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { StorageService } from "../utils/firebase/storage";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  CheckCircle,
  Clock,
  MapPin,
  User,
  Truck,
  Package,
  FileText,
  Camera,
  Star,
  DollarSign,
  AlertTriangle,
  Upload,
  X,
  CheckCircle2,
  Loader2,
  Phone,
  Calendar,
  Navigation,
  Shield,
  Award,
  Receipt,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { getUserDisplayName } from "../utils/rolePermissions";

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
  expectedLoadingDate?: string;
  expectedUnloadingDate?: string;
  actualLoadingDate?: string;
  actualUnloadingDate?: string;
  status: string;
  cargo?: string;
  weight?: string;
  weightQuantity?: string;
  value?: string;
  totalAmount?: string;
  billingHire?: string;
  branch?: string;
  remarks?: string;
  priority?: string;
  route?: string;
  distance?: string;
  estimatedCost?: string;
  currentLocation?: string;
  progress?: number;
  delayMinutes?: number;
  lastUpdate?: string;
  startDate?: string;
  endDate?: string;
  createdAt?: any;
  updatedAt?: any;
}

interface CloseTripModalProps {
  trip: ActiveTrip;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (tripId: string, closureData: any) => void;
  currentUser?: any;
}

export function CloseTripModal({ trip, isOpen, onClose, onSubmit, currentUser }: CloseTripModalProps) {
  const [currentTab, setCurrentTab] = useState("trip-summary");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Comprehensive closure data with all required fields
  const [closureData, setClosureData] = useState({
    // Basic Closure Information
    closureType: 'COMPLETED' as 'COMPLETED' | 'CANCELLED' | 'DELAYED' | 'INTRANSIT' | 'DELIVERED' | 'LOADED',
    closureReason: '',
    actualDeliveryTime: new Date().toISOString().slice(0, 16),
    actualEndTime: new Date().toISOString().slice(0, 16),
    finalLocation: trip.unloadingPoint || trip.unloadPoint || '',
    
    // Trip Details
    actualDistance: '',
    odometerStart: '',
    odometerEnd: '',
    deliveryStatus: 'completed',
    
    // Financial Details
    finalKmReading: 0,
    fuelConsumed: 0,
    tollCharges: 0,
    parkingCharges: 0,
    otherExpenses: 0,
    totalCost: 0,
    
    // Customer Information
    customerRating: '5',
    customerFeedback: '',
    customerSignatureObtained: false,
    
    // Driver Information  
    driverComments: '',
    driverNotes: '',
    
    // Vehicle Condition
    vehicleCondition: 'good',
    damageReport: '',
    damageReported: false,
    
    // Documentation
    proofOfDelivery: [] as string[],
    documentsVerified: false,
    photosUploaded: false,
    
    // Payment Details
    paymentReceived: false,
    paymentMethod: '',
    paymentReference: '',
    paymentAmount: '',
    
    // Delay Information
    delayMinutes: trip.delayMinutes || 0,
    delayReason: '',
    
    // Administrative
    closedBy: currentUser?.email ? getUserDisplayName(currentUser.email) : 'System Administrator',
    closureNotes: '',
    verificationComplete: false,
  });

  // Verification checklist - all items must be completed for trip closure
  const [verificationChecklist, setVerificationChecklist] = useState({
    // Delivery Verification
    cargoDelivered: false,
    deliveryLocationConfirmed: false,
    customerSignatureReceived: false,
    proofOfDeliveryUploaded: false,
    
    // Documentation Verification
    allDocumentsSubmitted: false,
    invoiceGenerated: false,
    paymentDocumented: false,
    
    // Vehicle Verification
    vehicleInspectionComplete: false,
    fuelLevelRecorded: false,
    odometerReadingTaken: false,
    
    // Final Verification
    noIssuesReported: false,
    customerSatisfactionConfirmed: false,
    allRequiredPhotosUploaded: false,
    
    // System Verification
    dataAccuracyVerified: false,
    closureApproved: false,
  });

  // File upload management - Enhanced for Firebase Storage
  const [uploadedFiles, setUploadedFiles] = useState<{
    name: string;
    type: string;
    size: number;
    downloadURL?: string;
    firebasePath?: string;
    uploadStatus: 'uploading' | 'completed' | 'failed';
  }[]>([]);
  
  const [isUploading, setIsUploading] = useState(false);

  // Calculate total expenses using useMemo to avoid infinite loops
  const totalCost = useMemo(() => {
    const total = 
      (parseFloat(closureData.tollCharges.toString()) || 0) +
      (parseFloat(closureData.parkingCharges.toString()) || 0) +
      (parseFloat(closureData.otherExpenses.toString()) || 0) +
      ((parseFloat(closureData.fuelConsumed.toString()) || 0) * 100); // Assuming ₹100 per liter
    
    return total;
  }, [closureData.tollCharges, closureData.parkingCharges, closureData.otherExpenses, closureData.fuelConsumed]);

  // Input change handlers
  const handleInputChange = (field: string, value: string | boolean | number) => {
    setClosureData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleChecklistChange = (item: string, checked: boolean) => {
    setVerificationChecklist(prev => ({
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
      toast.info(`Starting upload of ${fileArray.length} POD file(s)...`);

      // Process files one by one
      for (const file of fileArray) {
        // Validate file
        if (file.size > 50 * 1024 * 1024) { // 50MB limit for POD documents
          toast.error(`File ${file.name} is too large. Maximum size is 50MB.`);
          continue;
        }

        // Generate unique file path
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
          handleInputChange("photosUploaded", true);
          handleInputChange("documentsVerified", true);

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
      const successfulUploads = fileArray.length;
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
        handleInputChange("photosUploaded", false);
        handleInputChange("documentsVerified", false);
      }

      toast.success(`Removed ${fileName} successfully`);
      
    } catch (error) {
      console.error('❌ Error removing file:', error);
      toast.error(`Failed to remove ${fileName}`);
    }
  };

  // Validation functions
  const validateTripSummary = () => {
    return true; // Trip summary is read-only, no validation needed
  };

  const validateClosureDetails = () => {
    const required = [
      closureData.actualDeliveryTime,
      closureData.finalLocation,
      closureData.deliveryStatus,
      closureData.closureType
    ];
    
    const requiredFieldsValid = required.every(field => field && field.toString().trim() !== '');
    
    // Check if POD documents are uploaded for COMPLETED trips
    const podRequired = closureData.closureType === 'COMPLETED';
    const podUploaded = uploadedFiles.length > 0 && uploadedFiles.some(file => file.uploadStatus === 'completed');
    
    if (podRequired && !podUploaded) {
      console.warn('POD documents required for completed trips');
      return false;
    }
    
    return requiredFieldsValid;
  };

  const validateVerification = () => {
    const criticalChecks = [
      verificationChecklist.cargoDelivered,
      verificationChecklist.deliveryLocationConfirmed,
      verificationChecklist.vehicleInspectionComplete,
      verificationChecklist.dataAccuracyVerified
    ];
    
    return criticalChecks.every(check => check === true);
  };

  const validateFinalization = () => {
    const allChecksComplete = Object.values(verificationChecklist).every(check => check === true);
    const basicDataComplete = validateClosureDetails();
    const hasDocumentation = uploadedFiles.length > 0 || closureData.documentsVerified;
    
    return allChecksComplete && basicDataComplete && hasDocumentation;
  };

  // Handle trip closure submission
  const handleCloseTrip = async () => {
    try {
      // Final validation
      if (!validateFinalization()) {
        toast.error('Please complete all required fields and verification checklist items');
        return;
      }

      setIsSubmitting(true);

      // Prepare comprehensive closure data for Firebase
      const completeClosure = {
        // Basic Information
        closureType: closureData.closureType,
        closureReason: closureData.closureReason || `Trip ${closureData.closureType.toLowerCase()} successfully`,
        actualDeliveryTime: closureData.actualDeliveryTime,
        
        // Financial Data
        finalKmReading: parseFloat(closureData.odometerEnd.toString()) || 0,
        fuelConsumed: parseFloat(closureData.fuelConsumed.toString()) || 0,
        tollCharges: parseFloat(closureData.tollCharges.toString()) || 0,
        otherExpenses: 
          (parseFloat(closureData.parkingCharges.toString()) || 0) + 
          (parseFloat(closureData.otherExpenses.toString()) || 0),
        totalCost: totalCost,
        
        // Customer Data
        customerFeedback: closureData.customerFeedback,
        customerRating: parseInt(closureData.customerRating),
        
        // Driver Data
        driverComments: closureData.driverNotes || closureData.driverComments,
        
        // Documentation
        proofOfDelivery: closureData.proofOfDelivery,
        damageReport: closureData.damageReport,
        
        // Administrative
        closedBy: closureData.closedBy,
        closedAt: new Date(),
        status: 'APPROVED' as const,
        
        // Verification Data
        verificationChecklist: verificationChecklist,
        uploadedFiles: uploadedFiles,
        
        // Additional Details
        vehicleCondition: closureData.vehicleCondition,
        paymentReceived: closureData.paymentReceived,
        paymentMethod: closureData.paymentMethod,
        paymentReference: closureData.paymentReference,
        actualDistance: closureData.actualDistance,
        delayMinutes: closureData.delayMinutes,
        
        // Timestamps
        closureTimestamp: new Date().toISOString(),
        verificationTimestamp: new Date().toISOString(),
      };

      console.log('🔄 Submitting trip closure:', {
        tripId: trip.id,
        closureData: completeClosure
      });

      // Submit to parent component
      await onSubmit(trip.id, completeClosure);

      toast.success('✅ Trip closed successfully with all verification complete!');
      
      // Reset form and close modal
      setCurrentTab("trip-summary");
      onClose();

    } catch (error) {
      console.error('❌ Error closing trip:', error);
      toast.error('Failed to close trip. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Tab navigation with validation
  const handleTabChange = (newTab: string) => {
    let canProceed = true;
    
    if (currentTab === "closure-details" && newTab !== "trip-summary") {
      canProceed = validateClosureDetails();
      if (!canProceed) {
        toast.error('Please complete all required closure details before proceeding');
        return;
      }
    }
    
    if (currentTab === "verification" && newTab === "finalization") {
      canProceed = validateVerification();
      if (!canProceed) {
        toast.error('Please complete all verification checks before proceeding to finalization');
        return;
      }
    }
    
    setCurrentTab(newTab);
  };

  // Helper functions for UI
  const getStatusColor = (status: string) => {
    const colors = {
      'In Transit': 'bg-blue-100 text-blue-700 border-blue-200',
      'INTRANSIT': 'bg-blue-100 text-blue-700 border-blue-200',
      'Near Destination': 'bg-green-100 text-green-700 border-green-200',
      'DELIVERED': 'bg-green-100 text-green-700 border-green-200',
      'COMPLETED': 'bg-green-100 text-green-700 border-green-200',
      'CANCELLED': 'bg-red-100 text-red-700 border-red-200',
      'Delayed': 'bg-red-100 text-red-700 border-red-200',
      'LOADED': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'CREATE': 'bg-gray-100 text-gray-700 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      'CRITICAL': 'bg-red-100 text-red-700 border-red-200',
      'HIGH': 'bg-orange-100 text-orange-700 border-orange-200',
      'MEDIUM': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'LOW': 'bg-green-100 text-green-700 border-green-200'
    };
    return colors[priority] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getVerificationProgress = () => {
    const total = Object.keys(verificationChecklist).length;
    const completed = Object.values(verificationChecklist).filter(Boolean).length;
    return Math.round((completed / total) * 100);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="form-main-container" aria-describedby="close-trip-description">
        <DialogHeader className="form-header">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="form-title flex items-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
                Close Trip - {trip.tripCode || trip.tripId}
              </DialogTitle>
              <DialogDescription id="close-trip-description" className="form-subtitle">
                Complete comprehensive trip closure with verification and documentation
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getStatusColor(trip.status)}>
                {trip.status}
              </Badge>
              {trip.priority && (
                <Badge className={getPriorityColor(trip.priority)}>
                  {trip.priority}
                </Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="form-content">
          <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="trip-summary" className="text-sm font-medium">
                <FileText className="h-4 w-4 mr-2" />
                TRIP SUMMARY
              </TabsTrigger>
              <TabsTrigger value="closure-details" className="text-sm font-medium">
                <Package className="h-4 w-4 mr-2" />
                CLOSURE DETAILS
              </TabsTrigger>
              <TabsTrigger value="verification" className="text-sm font-medium">
                <Shield className="h-4 w-4 mr-2" />
                VERIFICATION ({getVerificationProgress()}%)
              </TabsTrigger>
              <TabsTrigger value="finalization" className="text-sm font-medium">
                <Award className="h-4 w-4 mr-2" />
                FINALIZATION
              </TabsTrigger>
            </TabsList>

            {/* TRIP SUMMARY TAB */}
            <TabsContent value="trip-summary" className="space-y-6">
              <div className="form-grid form-grid-2 gap-6">
                {/* Trip Information Card */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Trip Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="form-grid form-grid-2">
                      <div>
                        <Label className="form-label">Trip Code</Label>
                        <div className="text-sm font-medium text-blue-600">{trip.tripCode || trip.tripId}</div>
                      </div>
                      <div>
                        <Label className="form-label">Customer</Label>
                        <div className="text-sm font-medium">{trip.customerName}</div>
                      </div>
                      <div>
                        <Label className="form-label">Vendor</Label>
                        <div className="text-sm">{trip.vendorName || 'N/A'}</div>
                      </div>
                      <div>
                        <Label className="form-label">Freight Type</Label>
                        <div className="text-sm">{trip.cargo || 'N/A'}</div>
                      </div>
                      <div>
                        <Label className="form-label">Weight</Label>
                        <div className="text-sm">{trip.weight || trip.weightQuantity || 'N/A'}</div>
                      </div>
                      <div>
                        <Label className="form-label">Total Amount</Label>
                        <div className="text-sm font-medium text-green-600">
                          {trip.totalAmount || trip.billingHire || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Route & Vehicle Information */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title flex items-center gap-2">
                      <Navigation className="h-5 w-5" />
                      Route & Vehicle Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="form-label">Route</Label>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-medium">From: {trip.loadingPoint || trip.loadPoint || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-red-600" />
                          <span className="text-sm font-medium">To: {trip.unloadingPoint || trip.unloadPoint || 'N/A'}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">Distance: {trip.distance || 'N/A'}</div>
                      </div>
                    </div>
                    
                    <div className="form-grid form-grid-2">
                      <div>
                        <Label className="form-label">Driver</Label>
                        <div className="text-sm font-medium">{trip.driverName}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {trip.driverPhone}
                        </div>
                      </div>
                      <div>
                        <Label className="form-label">Vehicle</Label>
                        <div className="text-sm font-medium">{trip.vehicleNumber}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>


              </div>
            </TabsContent>

            {/* CLOSURE DETAILS TAB */}
            <TabsContent value="closure-details" className="space-y-6">
              <div className="form-grid form-grid-2 gap-6">
                {/* Basic Closure Information */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title">Basic Closure Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="form-grid form-grid-2">
                      <div className="form-field">
                        <Label className="form-label form-label-required">Closure Type</Label>
                        <Select
                          value={closureData.closureType}
                          onValueChange={(value) => handleInputChange("closureType", value)}
                        >
                          <SelectTrigger className="form-select">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="COMPLETED">Completed Successfully</SelectItem>
                            <SelectItem value="CANCELLED">Cancelled</SelectItem>
                            <SelectItem value="DELAYED">Delayed/Partial</SelectItem>
                            <SelectItem value="INTRANSIT">In Transit</SelectItem>
                            <SelectItem value="DELIVERED">Delivered</SelectItem>
                            <SelectItem value="LOADED">Loaded</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="form-field">
                        <Label className="form-label form-label-required">Actual Delivery Time</Label>
                        <Input
                          type="datetime-local"
                          value={closureData.actualDeliveryTime}
                          onChange={(e) => handleInputChange("actualDeliveryTime", e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <Label className="form-label form-label-required">Final Delivery Location</Label>
                      <Input
                        value={closureData.finalLocation}
                        onChange={(e) => handleInputChange("finalLocation", e.target.value)}
                        placeholder="Confirm final delivery address"
                        className="form-input"
                      />
                    </div>

                    <div className="form-field">
                      <Label className="form-label">Closure Reason/Notes</Label>
                      <Textarea
                        value={closureData.closureReason}
                        onChange={(e) => handleInputChange("closureReason", e.target.value)}
                        placeholder="Brief description of trip completion or reason for closure..."
                        className="form-textarea"
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Distance & Vehicle Details */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title">Distance & Vehicle Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="form-grid form-grid-2">
                      <div className="form-field">
                        <Label className="form-label">Actual Distance (KM)</Label>
                        <Input
                          value={closureData.actualDistance}
                          onChange={(e) => handleInputChange("actualDistance", e.target.value)}
                          placeholder="e.g., 347"
                          className="form-input"
                        />
                      </div>
                      
                      <div className="form-field">
                        <Label className="form-label">Vehicle Condition</Label>
                        <Select
                          value={closureData.vehicleCondition}
                          onValueChange={(value) => handleInputChange("vehicleCondition", value)}
                        >
                          <SelectTrigger className="form-select">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="excellent">Excellent</SelectItem>
                            <SelectItem value="good">Good</SelectItem>
                            <SelectItem value="fair">Fair</SelectItem>
                            <SelectItem value="needs-attention">Needs Attention</SelectItem>
                            <SelectItem value="damaged">Damaged</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="form-grid form-grid-2">
                      <div className="form-field">
                        <Label className="form-label">Odometer Start</Label>
                        <Input
                          value={closureData.odometerStart}
                          onChange={(e) => handleInputChange("odometerStart", e.target.value)}
                          placeholder="Starting km reading"
                          className="form-input"
                        />
                      </div>
                      
                      <div className="form-field">
                        <Label className="form-label">Odometer End</Label>
                        <Input
                          value={closureData.odometerEnd}
                          onChange={(e) => handleInputChange("odometerEnd", e.target.value)}
                          placeholder="Ending km reading"
                          className="form-input"
                        />
                      </div>
                    </div>

                    {closureData.damageReported && (
                      <div className="form-field">
                        <Label className="form-label">Damage Report</Label>
                        <Textarea
                          value={closureData.damageReport}
                          onChange={(e) => handleInputChange("damageReport", e.target.value)}
                          placeholder="Describe any damage or issues encountered..."
                          className="form-textarea"
                          rows={3}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Financial Details */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Financial Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="form-grid form-grid-2">
                      <div className="form-field">
                        <Label className="form-label">Fuel Consumed (Liters)</Label>
                        <Input
                          type="number"
                          value={closureData.fuelConsumed}
                          onChange={(e) => handleInputChange("fuelConsumed", parseFloat(e.target.value) || 0)}
                          placeholder="e.g., 45"
                          className="form-input"
                        />
                      </div>
                      
                      <div className="form-field">
                        <Label className="form-label">Toll Charges (₹)</Label>
                        <Input
                          type="number"
                          value={closureData.tollCharges}
                          onChange={(e) => handleInputChange("tollCharges", parseFloat(e.target.value) || 0)}
                          placeholder="Amount in ₹"
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-grid form-grid-2">
                      <div className="form-field">
                        <Label className="form-label">Parking Charges (₹)</Label>
                        <Input
                          type="number"
                          value={closureData.parkingCharges}
                          onChange={(e) => handleInputChange("parkingCharges", parseFloat(e.target.value) || 0)}
                          placeholder="Amount in ₹"
                          className="form-input"
                        />
                      </div>
                      
                      <div className="form-field">
                        <Label className="form-label">Other Expenses (��)</Label>
                        <Input
                          type="number"
                          value={closureData.otherExpenses}
                          onChange={(e) => handleInputChange("otherExpenses", parseFloat(e.target.value) || 0)}
                          placeholder="Amount in ₹"
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-blue-800">Total Additional Costs:</span>
                        <span className="text-sm font-bold text-blue-800">
                          ₹{totalCost.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* POD Upload Section - Made Prominent */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title flex items-center gap-2">
                      <Camera className="h-5 w-5" />
                      📋 Proof of Delivery (POD) Upload
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Upload Area */}
                    <div className="form-file-upload" onClick={() => document.getElementById('pod-file-upload')?.click()}>
                      <input
                        type="file"
                        multiple
                        accept="image/*,.pdf,.doc,.docx"
                        onChange={(e) => handleFileUpload(e.target.files)}
                        className="form-file-input"
                        id="pod-file-upload"
                        disabled={isUploading}
                      />
                      <div className="form-file-content">
                        {isUploading ? (
                          <Loader2 className="form-file-icon animate-spin" />
                        ) : (
                          <Camera className="form-file-icon" />
                        )}
                        <div className="form-file-text">
                          {isUploading ? 'Uploading POD documents...' : 'Upload POD Documents & Photos'}
                        </div>
                        <div className="form-file-subtext">
                          Delivery receipts, customer signatures, vehicle photos (Max 50MB each)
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

                    {/* Uploaded Files Display */}
                    {uploadedFiles.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <Label className="form-label text-green-800">
                            POD Documents Uploaded ({uploadedFiles.length} files)
                          </Label>
                        </div>
                        <div className="space-y-2 max-h-32 overflow-y-auto">
                          {uploadedFiles.map((file, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                              <div className="flex items-center gap-3">
                                {file.uploadStatus === 'uploading' ? (
                                  <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                                ) : file.uploadStatus === 'completed' ? (
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                ) : (
                                  <XCircle className="h-4 w-4 text-red-600" />
                                )}
                                <div>
                                  <span className="text-sm font-medium text-gray-800">{file.name}</span>
                                  <div className="text-xs text-gray-600">
                                    {(file.size / 1024).toFixed(1)} KB • 
                                    {file.uploadStatus === 'completed' && ' ✅ Uploaded to Firebase'}
                                    {file.uploadStatus === 'uploading' && ' 🔄 Uploading...'}
                                    {file.uploadStatus === 'failed' && ' ❌ Upload failed'}
                                  </div>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeFile(file.name)}
                                disabled={isUploading}
                                className="text-red-600 hover:text-red-800"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* POD Upload Instructions */}
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="text-sm text-blue-800">
                        <strong>Required POD Documents:</strong>
                        <ul className="list-disc list-inside mt-1 space-y-1">
                          <li>Customer signature on delivery receipt</li>
                          <li>Photos of delivered goods</li>
                          <li>Vehicle condition photos (before/after)</li>
                          <li>Any damage reports or exceptions</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Customer & Driver Feedback */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title flex items-center gap-2">
                      <Star className="h-5 w-5" />
                      Customer & Driver Feedback
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="form-field">
                      <Label className="form-label">Customer Rating</Label>
                      <Select
                        value={closureData.customerRating}
                        onValueChange={(value) => handleInputChange("customerRating", value)}
                      >
                        <SelectTrigger className="form-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">⭐⭐⭐⭐⭐ Excellent (5)</SelectItem>
                          <SelectItem value="4">⭐⭐⭐⭐ Good (4)</SelectItem>
                          <SelectItem value="3">⭐⭐⭐ Average (3)</SelectItem>
                          <SelectItem value="2">⭐⭐ Poor (2)</SelectItem>
                          <SelectItem value="1">⭐ Very Poor (1)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="form-field">
                      <Label className="form-label">Customer Feedback</Label>
                      <Textarea
                        value={closureData.customerFeedback}
                        onChange={(e) => handleInputChange("customerFeedback", e.target.value)}
                        placeholder="Customer comments and feedback..."
                        className="form-textarea"
                        rows={3}
                      />
                    </div>

                    <div className="form-field">
                      <Label className="form-label">Driver Notes</Label>
                      <Textarea
                        value={closureData.driverNotes}
                        onChange={(e) => handleInputChange("driverNotes", e.target.value)}
                        placeholder="Driver's observations, challenges, and notes..."
                        className="form-textarea"
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* VERIFICATION TAB */}
            <TabsContent value="verification" className="space-y-6">
              <div className="space-y-6">
                {/* Verification Progress */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Verification Progress ({getVerificationProgress()}%)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-green-500 h-3 rounded-full transition-all duration-300" 
                        style={{ width: `${getVerificationProgress()}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Complete all verification items before proceeding to finalization
                    </p>
                  </CardContent>
                </Card>

                <div className="form-grid form-grid-2 gap-6">
                  {/* Delivery Verification */}
                  <Card className="form-section">
                    <CardHeader>
                      <CardTitle className="form-section-title">Delivery Verification</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {[
                        { key: 'cargoDelivered', label: 'Cargo delivered successfully', critical: true },
                        { key: 'deliveryLocationConfirmed', label: 'Delivery location confirmed', critical: true },
                        { key: 'customerSignatureReceived', label: 'Customer signature received', critical: false },
                        { key: 'proofOfDeliveryUploaded', label: 'Proof of delivery uploaded', critical: false },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center space-x-3">
                          <Checkbox
                            id={item.key}
                            checked={verificationChecklist[item.key]}
                            onCheckedChange={(checked) => handleChecklistChange(item.key, checked as boolean)}
                          />
                          <Label htmlFor={item.key} className="text-sm flex items-center gap-2">
                            {item.label}
                            {item.critical && <span className="text-red-500 text-xs">*Required</span>}
                          </Label>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Documentation Verification */}
                  <Card className="form-section">
                    <CardHeader>
                      <CardTitle className="form-section-title">Documentation Verification</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {[
                        { key: 'allDocumentsSubmitted', label: 'All required documents submitted', critical: false },
                        { key: 'invoiceGenerated', label: 'Invoice generated and sent', critical: false },
                        { key: 'paymentDocumented', label: 'Payment status documented', critical: false },
                        { key: 'allRequiredPhotosUploaded', label: 'All required photos uploaded', critical: false },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center space-x-3">
                          <Checkbox
                            id={item.key}
                            checked={verificationChecklist[item.key]}
                            onCheckedChange={(checked) => handleChecklistChange(item.key, checked as boolean)}
                          />
                          <Label htmlFor={item.key} className="text-sm flex items-center gap-2">
                            {item.label}
                            {item.critical && <span className="text-red-500 text-xs">*Required</span>}
                          </Label>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Vehicle Verification */}
                  <Card className="form-section">
                    <CardHeader>
                      <CardTitle className="form-section-title">Vehicle Verification</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {[
                        { key: 'vehicleInspectionComplete', label: 'Vehicle inspection completed', critical: true },
                        { key: 'fuelLevelRecorded', label: 'Fuel level recorded', critical: false },
                        { key: 'odometerReadingTaken', label: 'Odometer reading taken', critical: false },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center space-x-3">
                          <Checkbox
                            id={item.key}
                            checked={verificationChecklist[item.key]}
                            onCheckedChange={(checked) => handleChecklistChange(item.key, checked as boolean)}
                          />
                          <Label htmlFor={item.key} className="text-sm flex items-center gap-2">
                            {item.label}
                            {item.critical && <span className="text-red-500 text-xs">*Required</span>}
                          </Label>
                        </div>
                      ))}

                      <div className="flex items-center space-x-3">
                        <Checkbox
                          id="damageReported"
                          checked={closureData.damageReported}
                          onCheckedChange={(checked) => handleInputChange("damageReported", checked as boolean)}
                        />
                        <Label htmlFor="damageReported" className="text-sm">
                          Damage or issues reported
                        </Label>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Final Verification */}
                  <Card className="form-section">
                    <CardHeader>
                      <CardTitle className="form-section-title">Final Verification</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {[
                        { key: 'noIssuesReported', label: 'No unresolved issues reported', critical: false },
                        { key: 'customerSatisfactionConfirmed', label: 'Customer satisfaction confirmed', critical: false },
                        { key: 'dataAccuracyVerified', label: 'All data accuracy verified', critical: true },
                        { key: 'closureApproved', label: 'Closure approved by supervisor', critical: false },
                      ].map((item) => (
                        <div key={item.key} className="flex items-center space-x-3">
                          <Checkbox
                            id={item.key}
                            checked={verificationChecklist[item.key]}
                            onCheckedChange={(checked) => handleChecklistChange(item.key, checked as boolean)}
                          />
                          <Label htmlFor={item.key} className="text-sm flex items-center gap-2">
                            {item.label}
                            {item.critical && <span className="text-red-500 text-xs">*Required</span>}
                          </Label>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>


              </div>
            </TabsContent>

            {/* FINALIZATION TAB */}
            <TabsContent value="finalization" className="space-y-6">
              <div className="space-y-6">
                {/* Final Summary */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title flex items-center gap-2">
                      <Award className="h-5 w-5" />
                      Trip Closure Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="text-sm font-medium text-blue-800">Trip Details</div>
                        <div className="text-xs text-blue-600 mt-1">
                          {closureData.closureType} • {closureData.deliveryStatus}
                        </div>
                      </div>
                      
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="text-sm font-medium text-green-800">Verification</div>
                        <div className="text-xs text-green-600 mt-1">
                          {getVerificationProgress()}% Complete
                        </div>
                      </div>
                      
                      <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                        <div className="text-sm font-medium text-purple-800">POD Documentation</div>
                        <div className="text-xs text-purple-600 mt-1">
                          {uploadedFiles.length} POD files uploaded
                          {uploadedFiles.length > 0 && (
                            <div className="flex items-center gap-1 mt-1">
                              <CheckCircle className="h-3 w-3 text-green-600" />
                              <span className="text-green-700">Ready for Firebase Storage</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="text-sm font-medium text-gray-800 mb-2">Financial Summary</div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="text-gray-600">Toll Charges:</span>
                          <div className="font-medium">₹{closureData.tollCharges.toLocaleString('en-IN')}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Parking:</span>
                          <div className="font-medium">₹{closureData.parkingCharges.toLocaleString('en-IN')}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Other Expenses:</span>
                          <div className="font-medium">₹{closureData.otherExpenses.toLocaleString('en-IN')}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Total Additional:</span>
                          <div className="font-medium text-green-600">₹{totalCost.toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Information */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title flex items-center gap-2">
                      <Receipt className="h-5 w-5" />
                      Payment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        id="paymentReceived"
                        checked={closureData.paymentReceived}
                        onCheckedChange={(checked) => handleInputChange("paymentReceived", checked as boolean)}
                      />
                      <Label htmlFor="paymentReceived" className="form-label">
                        Payment received from customer
                      </Label>
                    </div>

                    {closureData.paymentReceived && (
                      <div className="form-grid form-grid-3 gap-4">
                        <div className="form-field">
                          <Label className="form-label">Payment Method</Label>
                          <Select
                            value={closureData.paymentMethod}
                            onValueChange={(value) => handleInputChange("paymentMethod", value)}
                          >
                            <SelectTrigger className="form-select">
                              <SelectValue placeholder="Select method" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cash">Cash</SelectItem>
                              <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                              <SelectItem value="cheque">Cheque</SelectItem>
                              <SelectItem value="credit-card">Credit Card</SelectItem>
                              <SelectItem value="online">Online Payment</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="form-field">
                          <Label className="form-label">Payment Amount (₹)</Label>
                          <Input
                            value={closureData.paymentAmount}
                            onChange={(e) => handleInputChange("paymentAmount", e.target.value)}
                            placeholder="Amount received"
                            className="form-input"
                          />
                        </div>
                        
                        <div className="form-field">
                          <Label className="form-label">Payment Reference</Label>
                          <Input
                            value={closureData.paymentReference}
                            onChange={(e) => handleInputChange("paymentReference", e.target.value)}
                            placeholder="Transaction ID or Reference"
                            className="form-input"
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Final Notes */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title">Final Closure Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="form-field">
                      <Label className="form-label">Additional Closure Notes</Label>
                      <Textarea
                        value={closureData.closureNotes}
                        onChange={(e) => handleInputChange("closureNotes", e.target.value)}
                        placeholder="Any additional notes or comments for this trip closure..."
                        className="form-textarea"
                        rows={4}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Final Validation Status */}
                <Card className="form-section">
                  <CardHeader>
                    <CardTitle className="form-section-title">Validation Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm">Closure Details</span>
                        <Badge className={validateClosureDetails() ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}>
                          {validateClosureDetails() ? "✓ Complete" : "✗ Incomplete"}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm">Verification Checklist</span>
                        <Badge className={validateVerification() ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}>
                          {validateVerification() ? "✓ Complete" : "✗ Incomplete"}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm">POD Documentation</span>
                        <Badge className={uploadedFiles.length > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}>
                          {uploadedFiles.length > 0 ? `✓ ${uploadedFiles.length} POD Files` : "❌ POD Required"}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm">Firebase Storage</span>
                        <Badge className={uploadedFiles.some(f => f.uploadStatus === 'completed') ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}>
                          {uploadedFiles.some(f => f.uploadStatus === 'completed') ? "✓ Uploaded" : "⚠ Pending"}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm font-medium">Ready for Closure</span>
                        <Badge className={validateFinalization() ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}>
                          {validateFinalization() ? "✓ Ready" : "✗ Not Ready"}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer with Actions */}
        <div className="form-footer">
          <div className="form-actions form-actions-between">
            <div className="flex items-center gap-2">
              <div className="text-sm text-muted-foreground">
                Tab: {currentTab.replace('-', ' ').toUpperCase()}
              </div>
              {currentTab === "verification" && (
                <Badge className="bg-blue-100 text-blue-700">
                  {getVerificationProgress()}% Complete
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="form-button form-button-secondary"
              >
                Cancel
              </Button>
              
              {currentTab === "finalization" ? (
                <Button
                  onClick={handleCloseTrip}
                  disabled={!validateFinalization() || isSubmitting}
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
              ) : (
                <Button
                  onClick={() => {
                    const tabs = ["trip-summary", "closure-details", "verification", "finalization"];
                    const currentIndex = tabs.indexOf(currentTab);
                    if (currentIndex < tabs.length - 1) {
                      handleTabChange(tabs[currentIndex + 1]);
                    }
                  }}
                  className="form-button form-button-primary"
                  disabled={currentTab === "closure-details" && !validateClosureDetails()}
                >
                  Next Step
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}