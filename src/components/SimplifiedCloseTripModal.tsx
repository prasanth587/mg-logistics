import { useState, useEffect } from "react";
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
  CheckCircle,
  MapPin,
  User,
  Truck,
  Package,
  Camera,
  Upload,
  X,
  CheckCircle2,
  Loader2,
  Phone,
  DollarSign,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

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

interface SimplifiedCloseTripModalProps {
  trip: ActiveTrip;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (tripId: string, closureData: any) => void;
}

export function SimplifiedCloseTripModal({ trip, isOpen, onClose, onSubmit }: SimplifiedCloseTripModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{name: string, type: string, size: number}[]>([]);
  
  // Simplified closure data - only essentials
  const [closureData, setClosureData] = useState({
    // Basic required fields
    closureType: 'COMPLETED' as 'COMPLETED' | 'CANCELLED' | 'INTRANSIT' | 'DELIVERED' | 'LOADED',
    deliveryStatus: 'delivered',
    actualDeliveryTime: new Date().toISOString().slice(0, 16),
    
    // Documents/Proof (most important)
    proofOfDelivery: [] as string[],
    documentsUploaded: false,
    
    // Optional basic info
    customerFeedback: '',
    driverNotes: '',
    issues: '',
    
    // Financial (simple)
    finalAmount: trip.totalAmount || trip.billingHire || '',
    
    // Administrative
    closedBy: 'System Administrator',
  });

  // Essential verification checklist - only critical items
  const [essentialChecks, setEssentialChecks] = useState({
    cargoDelivered: false,
    customerConfirmed: false,
    documentsReceived: false,
    noMajorIssues: false,
  });

  // Input change handlers
  const handleInputChange = (field: string, value: string | boolean) => {
    setClosureData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleChecklistChange = (item: string, checked: boolean) => {
    setEssentialChecks(prev => ({
      ...prev,
      [item]: checked
    }));
  };

  // File upload handler - simplified
  const handleFileUpload = (files: FileList | null) => {
    if (files) {
      const newFiles = Array.from(files).map(file => ({
        name: file.name,
        type: file.type,
        size: file.size
      }));
      
      setUploadedFiles(prev => [...prev, ...newFiles]);
      handleInputChange("documentsUploaded", true);
      handleInputChange("proofOfDelivery", [...closureData.proofOfDelivery, ...newFiles.map(f => f.name)]);
      
      toast.success(`${newFiles.length} document(s) uploaded successfully`);
    }
  };

  // Remove uploaded file
  const removeFile = (fileName: string) => {
    setUploadedFiles(prev => prev.filter(f => f.name !== fileName));
    handleInputChange("proofOfDelivery", closureData.proofOfDelivery.filter(f => f !== fileName));
    
    if (uploadedFiles.length <= 1) {
      handleInputChange("documentsUploaded", false);
    }
  };

  // Validation - simplified
  const validateClosure = () => {
    const requiredChecks = [
      essentialChecks.cargoDelivered,
      essentialChecks.customerConfirmed,
      essentialChecks.documentsReceived,
      essentialChecks.noMajorIssues
    ];
    
    const hasRequiredDocs = uploadedFiles.length > 0;
    const hasBasicInfo = closureData.actualDeliveryTime && closureData.deliveryStatus;
    const allChecksComplete = requiredChecks.every(check => check === true);
    
    return hasRequiredDocs && hasBasicInfo && allChecksComplete;
  };

  // Handle trip closure submission - simplified
  const handleCloseTrip = async () => {
    try {
      if (!validateClosure()) {
        toast.error('Please complete all required fields and upload delivery documents');
        return;
      }

      setIsSubmitting(true);

      // Simplified closure data for Firebase
      const simplifiedClosure = {
        // Basic Information
        closureType: closureData.closureType,
        closureReason: `Trip ${closureData.closureType.toLowerCase()} - ${closureData.deliveryStatus}`,
        actualDeliveryTime: closureData.actualDeliveryTime,
        
        // Essential Financial Data
        totalCost: 0, // No detailed cost tracking in simplified version
        finalKmReading: 0,
        fuelConsumed: 0,
        tollCharges: 0,
        otherExpenses: 0,
        
        // Customer & Driver Info
        customerFeedback: closureData.customerFeedback,
        driverComments: closureData.driverNotes,
        
        // Documentation
        proofOfDelivery: closureData.proofOfDelivery,
        documentsVerified: true,
        
        // Administrative
        closedBy: closureData.closedBy,
        closedAt: new Date(),
        status: 'APPROVED' as const,
        
        // Essential verification
        essentialChecks: essentialChecks,
        uploadedFiles: uploadedFiles,
        
        // Additional
        deliveryStatus: closureData.deliveryStatus,
        issues: closureData.issues,
        
        // Timestamps
        closureTimestamp: new Date().toISOString(),
      };

      console.log('🚀 Submitting simplified trip closure:', {
        tripId: trip.id,
        closureData: simplifiedClosure
      });

      await onSubmit(trip.id, simplifiedClosure);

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

  const allChecksComplete = Object.values(essentialChecks).every(check => check === true);
  const hasDocuments = uploadedFiles.length > 0;
  const canSubmit = allChecksComplete && hasDocuments && !isSubmitting;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="form-main-container max-w-4xl">
        <DialogHeader className="form-header">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="form-title flex items-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
                Close Trip - {trip.tripCode || trip.tripId}
              </DialogTitle>
              <p className="form-subtitle">
                Complete essential trip closure with delivery confirmation
              </p>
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

        <div className="form-content space-y-6">
          {/* Trip Summary - Compact */}
          <Card className="form-section">
            <CardHeader className="pb-3">
              <CardTitle className="form-section-title flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Trip Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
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
            {/* Essential Details */}
            <Card className="form-section">
              <CardHeader className="pb-3">
                <CardTitle className="form-section-title flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Delivery Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="form-field">
                  <Label className="form-label form-label-required">Delivery Status</Label>
                  <Select
                    value={closureData.deliveryStatus}
                    onValueChange={(value) => handleInputChange("deliveryStatus", value)}
                  >
                    <SelectTrigger className="form-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="delivered">Delivered Successfully</SelectItem>
                      <SelectItem value="partial">Partial Delivery</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="form-field">
                  <Label className="form-label form-label-required">Delivery Time</Label>
                  <Input
                    type="datetime-local"
                    value={closureData.actualDeliveryTime}
                    onChange={(e) => handleInputChange("actualDeliveryTime", e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-field">
                  <Label className="form-label">Customer Feedback</Label>
                  <Textarea
                    value={closureData.customerFeedback}
                    onChange={(e) => handleInputChange("customerFeedback", e.target.value)}
                    placeholder="Any feedback from customer..."
                    className="form-textarea"
                    rows={2}
                  />
                </div>

                <div className="form-field">
                  <Label className="form-label">Driver Notes</Label>
                  <Textarea
                    value={closureData.driverNotes}
                    onChange={(e) => handleInputChange("driverNotes", e.target.value)}
                    placeholder="Any additional notes or observations..."
                    className="form-textarea"
                    rows={2}
                  />
                </div>

                {closureData.deliveryStatus !== 'delivered' && (
                  <div className="form-field">
                    <Label className="form-label">Issues/Reason</Label>
                    <Textarea
                      value={closureData.issues}
                      onChange={(e) => handleInputChange("issues", e.target.value)}
                      placeholder="Describe any issues or reasons for partial/cancelled delivery..."
                      className="form-textarea"
                      rows={2}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Document Upload & Verification */}
            <Card className="form-section">
              <CardHeader className="pb-3">
                <CardTitle className="form-section-title flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Required Documents
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* File Upload Area */}
                <div className="form-field">
                  <Label className="form-label form-label-required">Proof of Delivery</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                    <input
                      type="file"
                      multiple
                      accept="image/*,.pdf,.doc,.docx"
                      onChange={(e) => handleFileUpload(e.target.files)}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <div className="text-sm font-medium text-gray-700 mb-1">
                        Upload Delivery Documents
                      </div>
                      <div className="text-xs text-gray-500">
                        Photos, receipts, signed documents (JPG, PNG, PDF)
                      </div>
                    </label>
                  </div>
                </div>

                {/* Uploaded Files */}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-green-600">
                      Uploaded Documents ({uploadedFiles.length})
                    </Label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-green-50 border border-green-200 rounded p-2">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-green-600" />
                            <span className="text-sm font-medium text-green-700 truncate">
                              {file.name}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(file.name)}
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Essential Verification Checklist */}
                <div className="space-y-3 pt-4 border-t">
                  <Label className="form-label form-label-required">Essential Verification</Label>
                  
                  <div className="space-y-3">
                    {[
                      { key: 'cargoDelivered', label: 'Cargo delivered to destination', icon: Package },
                      { key: 'customerConfirmed', label: 'Customer confirmed receipt', icon: User },
                      { key: 'documentsReceived', label: 'All required documents received', icon: FileText },
                      { key: 'noMajorIssues', label: 'No major issues during delivery', icon: CheckCircle },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center gap-3 p-2 rounded border hover:bg-gray-50">
                        <input
                          type="checkbox"
                          id={item.key}
                          checked={essentialChecks[item.key]}
                          onChange={(e) => handleChecklistChange(item.key, e.target.checked)}
                          className="form-checkbox"
                        />
                        <item.icon className="h-4 w-4 text-gray-500" />
                        <label htmlFor={item.key} className="text-sm font-medium cursor-pointer flex-1">
                          {item.label}
                        </label>
                        {essentialChecks[item.key] && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Summary */}
          <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="font-medium text-gray-800">Trip Closure Status</div>
                  <div className="text-sm text-gray-600">
                    {allChecksComplete && hasDocuments 
                      ? "✅ Ready to close trip" 
                      : "⏳ Complete verification and upload documents"}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className={`flex items-center gap-1 ${allChecksComplete ? 'text-green-600' : 'text-gray-500'}`}>
                    <CheckCircle className="h-4 w-4" />
                    Verification: {Object.values(essentialChecks).filter(Boolean).length}/4
                  </div>
                  <div className={`flex items-center gap-1 ${hasDocuments ? 'text-green-600' : 'text-gray-500'}`}>
                    <FileText className="h-4 w-4" />
                    Documents: {uploadedFiles.length}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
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