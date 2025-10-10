import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Settings,
  Clock,
  Truck,
  DollarSign,
  FileText,
  MapPin,
  Navigation,
  Fuel,
  Star,
  MessageSquare,
  Shield,
  Calendar,
  Eye,
  X,
  Download,
} from "lucide-react";
import { UserInfo } from "./UserSelector";
import { toast } from "sonner@2.0.3";
import { downloadDocument, downloadDocumentDirect } from "../utils/documentDownloadService";

interface TripClosure {
  id: string;
  tripId: string;
  tripCode: string;
  closureType: 'COMPLETED' | 'CANCELLED' | 'DELAYED';
  closureReason?: string;
  actualDeliveryTime?: string;
  finalKmReading?: number;
  fuelConsumed?: number;
  tollCharges?: number;
  otherExpenses?: number;
  totalCost?: number;
  customerFeedback?: string;
  customerRating?: number;
  driverComments?: string;
  proofOfDelivery?: string[];
  damageReport?: string;
  closedBy: string;
  closedAt: any;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  vehicleCondition?: string;
  paymentReceived?: boolean;
  paymentMethod?: string;
  paymentReference?: string;
  actualDistance?: string;
  delayMinutes?: number;
  verificationTimestamp?: string;
}

interface TripClosureDetailsModalProps {
  closure: TripClosure;
  isOpen: boolean;
  onClose: () => void;
}

export function TripClosureDetailsModal({ 
  closure, 
  isOpen, 
  onClose 
}: TripClosureDetailsModalProps) {

  const getClosureTypeColor = (type: string) => {
    switch (type) {
      case "COMPLETED":
        return "bg-green-100 text-green-700 border-green-200";
      case "CANCELLED":
        return "bg-red-100 text-red-700 border-red-200";
      case "DELAYED":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getClosureTypeIcon = (type: string) => {
    switch (type) {
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "CANCELLED":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "DELAYED":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-100 text-green-700 border-green-200";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "REJECTED":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const formatDate = (date: any) => {
    if (!date) return "N/A";
    
    try {
      const dateObj = date.seconds ? new Date(date.seconds * 1000) : new Date(date);
      return dateObj.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return "Invalid Date";
    }
  };

  const renderStarRating = (rating?: number) => {
    if (!rating) return <span className="text-gray-400 text-sm">Not rated</span>;
    
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            className={`h-4 w-4 ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
          />
        ))}
        <span className="ml-2 text-sm text-gray-600">({rating}/5)</span>
      </div>
    );
  };

  const handleViewDocument = (documentUrl: string, documentName: string) => {
    try {
      console.log('📄 Opening POD document:', documentName, 'URL:', documentUrl);
      
      // Direct approach - open in new tab
      const newWindow = window.open(documentUrl, '_blank', 'noopener,noreferrer');
      
      if (newWindow) {
        toast.success(`📄 POD document opened: ${documentName}`, {
          description: 'You can now view, print, or download from the browser viewer',
          duration: 4000
        });
      } else {
        // Fallback if popup blocked
        const link = document.createElement('a');
        link.href = documentUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success(`📄 POD document opened: ${documentName}`, {
          description: 'Document opened in new tab',
          duration: 4000
        });
      }
    } catch (error) {
      console.error('Error opening POD document:', error);
      toast.error(`Failed to open POD document: ${documentName}`, {
        description: 'Please try again or check if pop-ups are blocked',
        duration: 5000
      });
    }
  };

  const handleDownloadDocument = async (documentUrl: string, documentName: string) => {
    try {
      console.log('⬇️ Downloading POD document:', documentName, 'URL:', documentUrl);
      
      const response = await fetch(documentUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = documentName;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);
      
      toast.success(`⬇️ POD document downloaded: ${documentName}`, {
        description: 'File saved to your Downloads folder',
        duration: 4000
      });
    } catch (error) {
      console.error('Error downloading POD document:', error);
      toast.error(`Failed to download POD document: ${documentName}`, {
        description: error.message || 'Please try again',
        duration: 5000
      });
    }
  };

  const handleExportClosureDetails = () => {
    try {
      // Create a comprehensive text export of the closure details
      const exportData = {
        tripCode: closure.tripCode,
        closureType: closure.closureType,
        closureReason: closure.closureReason || 'N/A',
        actualDeliveryTime: closure.actualDeliveryTime ? formatDate(closure.actualDeliveryTime) : 'N/A',
        status: closure.status,
        closedBy: closure.closedBy,
        closedAt: formatDate(closure.closedAt),
        financialDetails: {
          totalCost: closure.totalCost ? `₹${closure.totalCost.toLocaleString('en-IN')}` : 'N/A',
          tollCharges: closure.tollCharges ? `₹${closure.tollCharges.toLocaleString('en-IN')}` : 'N/A',
          otherExpenses: closure.otherExpenses ? `₹${closure.otherExpenses.toLocaleString('en-IN')}` : 'N/A',
          paymentReceived: closure.paymentReceived !== undefined ? (closure.paymentReceived ? 'Yes' : 'No') : 'N/A',
          paymentMethod: closure.paymentMethod || 'N/A',
          paymentReference: closure.paymentReference || 'N/A'
        },
        vehicleDetails: {
          finalKmReading: closure.finalKmReading ? `${closure.finalKmReading.toLocaleString('en-IN')} km` : 'N/A',
          fuelConsumed: closure.fuelConsumed ? `${closure.fuelConsumed} L` : 'N/A',
          actualDistance: closure.actualDistance || 'N/A',
          vehicleCondition: closure.vehicleCondition || 'N/A',
          delayMinutes: closure.delayMinutes && closure.delayMinutes > 0 ? `${closure.delayMinutes} minutes` : 'No delay'
        },
        feedback: {
          customerFeedback: closure.customerFeedback || 'No feedback provided',
          customerRating: closure.customerRating ? `${closure.customerRating}/5 stars` : 'Not rated',
          driverComments: closure.driverComments || 'No comments provided'
        },
        damageReport: closure.damageReport || 'No damage reported',
        proofOfDelivery: closure.proofOfDelivery ? `${closure.proofOfDelivery.length} document(s) uploaded` : 'No documents uploaded',
        verificationTimestamp: closure.verificationTimestamp ? formatDate(closure.verificationTimestamp) : 'N/A'
      };

      // Create formatted text content
      const textContent = `
MG LOGISTICS - TRIP CLOSURE DETAILS EXPORT
==========================================

TRIP INFORMATION:
-----------------
Trip Code: ${exportData.tripCode}
Closure Type: ${exportData.closureType}
Closure Reason: ${exportData.closureReason}
Actual Delivery Time: ${exportData.actualDeliveryTime}
Status: ${exportData.status}
Closed By: ${exportData.closedBy}
Closed At: ${exportData.closedAt}

FINANCIAL DETAILS:
------------------
Total Cost: ${exportData.financialDetails.totalCost}
Toll Charges: ${exportData.financialDetails.tollCharges}
Other Expenses: ${exportData.financialDetails.otherExpenses}
Payment Received: ${exportData.financialDetails.paymentReceived}
Payment Method: ${exportData.financialDetails.paymentMethod}
Payment Reference: ${exportData.financialDetails.paymentReference}

VEHICLE & DISTANCE:
-------------------
Final KM Reading: ${exportData.vehicleDetails.finalKmReading}
Fuel Consumed: ${exportData.vehicleDetails.fuelConsumed}
Actual Distance: ${exportData.vehicleDetails.actualDistance}
Vehicle Condition: ${exportData.vehicleDetails.vehicleCondition}
Delay: ${exportData.vehicleDetails.delayMinutes}

FEEDBACK & COMMENTS:
--------------------
Customer Feedback: ${exportData.feedback.customerFeedback}
Customer Rating: ${exportData.feedback.customerRating}
Driver Comments: ${exportData.feedback.driverComments}

ADDITIONAL INFORMATION:
-----------------------
Damage Report: ${exportData.damageReport}
Proof of Delivery: ${exportData.proofOfDelivery}
Verification Timestamp: ${exportData.verificationTimestamp}

Export Generated: ${new Date().toLocaleString('en-IN')}
System: MG Logistics Transport Management System
      `;

      // Create and download the file
      const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = `Trip_Closure_Details_${closure.tripCode}_${new Date().toISOString().split('T')[0]}.txt`;
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(`📄 Trip closure details exported successfully`);
    } catch (error) {
      console.error('Error exporting closure details:', error);
      toast.error(`Failed to export closure details: ${error.message}`);
    }
  };







  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="trip-closure-details-modal-wide max-w-[95vw] w-[95vw] max-h-[95vh] overflow-y-auto">
        <div className="trip-closure-details-header">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold flex items-center gap-3 gradient-text">
                <Eye className="h-6 w-6" />
                Trip Closure Details - {closure.tripCode}
              </DialogTitle>
              <DialogDescription className="text-base text-muted-foreground mt-2">
                Comprehensive information recorded when the trip was closed
              </DialogDescription>
            </div>
            <div className="flex items-center gap-3">
              {getClosureTypeIcon(closure.closureType)}
              <Badge className={`${getClosureTypeColor(closure.closureType)} text-sm px-4 py-2`}>
                {closure.closureType}
              </Badge>
              <Badge className={`${getStatusColor(closure.status)} text-sm px-4 py-2`}>
                {closure.status}
              </Badge>

            </div>
          </div>
        </div>

        <div className="trip-closure-details-content">
          <div className="space-y-8">
            {/* Closure Summary - Enhanced Wide Layout */}
            <div className="trip-closure-card-wide border-l-4 border-l-blue-500">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-blue-600" />
                Closure Summary
              </h3>
              <div className="trip-closure-data-grid">
                <div className="trip-closure-data-item">
                  <span className="trip-closure-data-label">Trip Code</span>
                  <span className="trip-closure-data-value large text-blue-600">{closure.tripCode}</span>
                </div>
                <div className="trip-closure-data-item">
                  <span className="trip-closure-data-label">Closure Type</span>
                  <div className="flex items-center gap-2 mt-1">
                    {getClosureTypeIcon(closure.closureType)}
                    <Badge className={`${getClosureTypeColor(closure.closureType)} text-sm px-3 py-1`}>
                      {closure.closureType}
                    </Badge>
                  </div>
                </div>
                {closure.closureReason && (
                  <div className="trip-closure-data-item">
                    <span className="trip-closure-data-label">Closure Reason</span>
                    <span className="trip-closure-data-value">{closure.closureReason}</span>
                  </div>
                )}
                {closure.actualDeliveryTime && (
                  <div className="trip-closure-data-item">
                    <span className="trip-closure-data-label">Actual Delivery Time</span>
                    <span className="trip-closure-data-value">
                      {formatDate(closure.actualDeliveryTime)}
                    </span>
                  </div>
                )}
                {closure.status && (
                  <div className="trip-closure-data-item">
                    <span className="trip-closure-data-label">Closure Status</span>
                    <Badge className={`${getStatusColor(closure.status)} text-sm px-3 py-1`}>
                      {closure.status}
                    </Badge>
                  </div>
                )}
                {closure.closedBy && (
                  <div className="trip-closure-data-item">
                    <span className="trip-closure-data-label">Closed By</span>
                    <span className="trip-closure-data-value">{closure.closedBy}</span>
                  </div>
                )}
              </div>
            </div>

          {/* Financial & Operational Details - Enhanced Wide Layout */}
          {(closure.totalCost || closure.tollCharges || closure.otherExpenses || closure.paymentReceived !== undefined || closure.finalKmReading || closure.fuelConsumed || closure.actualDistance || closure.vehicleCondition || (closure.delayMinutes && closure.delayMinutes > 0)) && (
            <div className="trip-closure-grid-wide cols-2">
              {/* Financial Information */}
              {(closure.totalCost || closure.tollCharges || closure.otherExpenses || closure.paymentReceived !== undefined) && (
                <div className="trip-closure-card-wide border-l-4 border-l-green-500">
                  <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-3">
                    <DollarSign className="h-6 w-6 text-green-600" />
                    Financial Details
                  </h3>
                  <div className="trip-closure-data-grid">
                    {closure.totalCost && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Total Cost</span>
                        <span className="trip-closure-data-value large currency">
                          ₹{closure.totalCost.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    {closure.tollCharges && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Toll Charges</span>
                        <span className="trip-closure-data-value currency">
                          ₹{closure.tollCharges.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    {closure.otherExpenses && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Other Expenses</span>
                        <span className="trip-closure-data-value currency">
                          ₹{closure.otherExpenses.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    {closure.paymentReceived !== undefined && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Payment Status</span>
                        <Badge className={`${closure.paymentReceived ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} text-sm px-3 py-1`}>
                          {closure.paymentReceived ? 'Received' : 'Pending'}
                        </Badge>
                      </div>
                    )}
                    {closure.paymentMethod && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Payment Method</span>
                        <span className="trip-closure-data-value">{closure.paymentMethod}</span>
                      </div>
                    )}
                    {closure.paymentReference && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Payment Reference</span>
                        <span className="trip-closure-data-value">{closure.paymentReference}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Vehicle & Distance Information */}
              {(closure.finalKmReading || closure.fuelConsumed || closure.actualDistance || closure.vehicleCondition || (closure.delayMinutes && closure.delayMinutes > 0)) && (
                <div className="trip-closure-card-wide border-l-4 border-l-blue-500">
                  <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-3">
                    <Truck className="h-6 w-6 text-blue-600" />
                    Vehicle & Distance
                  </h3>
                  <div className="trip-closure-data-grid">
                    {closure.finalKmReading && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Final KM Reading</span>
                        <span className="trip-closure-data-value large">
                          {closure.finalKmReading.toLocaleString('en-IN')} km
                        </span>
                      </div>
                    )}
                    {closure.fuelConsumed && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Fuel Consumed</span>
                        <span className="trip-closure-data-value">
                          {closure.fuelConsumed} L
                        </span>
                      </div>
                    )}
                    {closure.actualDistance && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Actual Distance</span>
                        <span className="trip-closure-data-value">{closure.actualDistance}</span>
                      </div>
                    )}
                    {closure.vehicleCondition && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Vehicle Condition</span>
                        <Badge className={`${
                          closure.vehicleCondition === 'good' ? 'bg-green-100 text-green-700' : 
                          closure.vehicleCondition === 'damaged' ? 'bg-red-100 text-red-700' : 
                          'bg-yellow-100 text-yellow-700'
                        } text-sm px-3 py-1`}>
                          {closure.vehicleCondition.charAt(0).toUpperCase() + closure.vehicleCondition.slice(1)}
                        </Badge>
                      </div>
                    )}
                    {closure.delayMinutes && closure.delayMinutes > 0 && (
                      <div className="trip-closure-data-item">
                        <span className="trip-closure-data-label">Delay</span>
                        <span className="trip-closure-data-value warning">
                          {closure.delayMinutes} minutes
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Feedback & Comments - Enhanced Wide Layout */}
          {(closure.customerFeedback || closure.driverComments || closure.customerRating) && (
            <div className="trip-closure-card-wide border-l-4 border-l-purple-500">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-3">
                <MessageSquare className="h-6 w-6 text-purple-600" />
                Feedback & Comments
              </h3>
              <div className="space-y-6">
                {closure.customerFeedback && (
                  <div>
                    <span className="trip-closure-data-label">Customer Feedback</span>
                    <div className="feedback-section mt-3">
                      <p className="feedback-text">{closure.customerFeedback}</p>
                    </div>
                  </div>
                )}
                {closure.customerRating && (
                  <div>
                    <span className="trip-closure-data-label">Customer Rating</span>
                    <div className="star-rating-large mt-3">
                      {renderStarRating(closure.customerRating)}
                    </div>
                  </div>
                )}
                {closure.driverComments && (
                  <div>
                    <span className="trip-closure-data-label">Driver Comments</span>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-3">
                      <p className="text-base text-green-800 italic">{closure.driverComments}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Damage Report - Enhanced Wide Layout */}
          {closure.damageReport && (
            <div className="trip-closure-card-wide border-l-4 border-l-red-500">
              <h3 className="text-xl font-semibold text-red-800 flex items-center gap-3">
                <AlertCircle className="h-6 w-6 text-red-600" />
                ⚠️ Damage Report
              </h3>
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 mt-4">
                <p className="text-lg text-red-800 font-medium leading-relaxed">{closure.damageReport}</p>
              </div>
            </div>
          )}

          {/* Proof of Delivery - Enhanced Wide Layout */}
          {closure.proofOfDelivery && closure.proofOfDelivery.length > 0 && (
            <div className="trip-closure-card-wide border-l-4 border-l-indigo-500">
              <div className="pod-section-header">
                <div className="pod-header-content">
                  <div className="pod-header-icon">
                    <FileText className="h-6 w-6 text-white" />
                  </div>
                  <div className="pod-header-text">
                    <h3 className="pod-header-title">
                      Proof of Delivery
                    </h3>
                    <p className="pod-header-subtitle">
                      Documents uploaded as proof of successful delivery
                    </p>
                  </div>
                </div>
                <div className="pod-header-badge">
                  <span className="pod-count-badge">
                    {closure.proofOfDelivery.length} document{closure.proofOfDelivery.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
              <div className="pod-documents-grid">
                {closure.proofOfDelivery.map((proof, index) => {
                  const documentUrl = typeof proof === 'string' ? proof : proof.url || proof.downloadURL || '';
                  const documentName = typeof proof === 'string' 
                    ? (proof.includes('/') ? proof.substring(proof.lastIndexOf('/') + 1) : proof) || `Document_${index + 1}`
                    : proof.name || proof.fileName || `Document_${index + 1}`;
                  
                  const isValidUrl = documentUrl && (documentUrl.startsWith('http') || documentUrl.startsWith('blob:'));
                  
                  return (
                    <div key={index} className="pod-document-item-perfect">
                      <div className="pod-document-content">
                        <div className="pod-document-icon">
                          <div className="pod-icon-container">
                            <FileText className="h-5 w-5 text-white" />
                          </div>
                        </div>
                        <div className="pod-document-info">
                          <h4 className="pod-document-title">
                            {documentName}
                          </h4>
                          <div className="pod-document-status">
                            <span className={`pod-status-badge ${isValidUrl ? 'available' : 'unavailable'}`}>
                              {isValidUrl ? '✅ Available' : '❌ Not available'}
                            </span>
                            {isValidUrl && (
                              <span className="pod-hint-text">
                                Click to view document
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="pod-document-action">
                        {isValidUrl ? (
                          <div className="flex gap-2">
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleViewDocument(documentUrl, documentName)}
                              className="pod-view-button"
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDownloadDocument(documentUrl, documentName)}
                              className="pod-download-button border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </Button>
                          </div>
                        ) : (
                          <div className="pod-unavailable-button">
                            Document Unavailable
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Closure Information - Enhanced Wide Layout */}
          <div className="trip-closure-card-wide border-l-4 border-l-green-500">
            <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-3">
              <Shield className="h-6 w-6 text-green-600" />
              🔒 Closure Information & Verification
            </h3>
            <div className="trip-closure-data-grid">
              <div className="trip-closure-data-item">
                <span className="trip-closure-data-label">Closed By</span>
                <div className="mt-2">
                  <UserInfo 
                    closedBy={closure.closedBy} 
                    closedAt={closure.closedAt}
                  />
                </div>
              </div>
              <div className="trip-closure-data-item">
                <span className="trip-closure-data-label">Closure Status</span>
                <div className="mt-2">
                  <Badge className={`${getStatusColor(closure.status)} text-sm px-4 py-2 text-base`}>
                    {closure.status}
                  </Badge>
                </div>
              </div>
              <div className="trip-closure-data-item">
                <span className="trip-closure-data-label">Closed At</span>
                <span className="trip-closure-data-value flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-gray-500" />
                  {formatDate(closure.closedAt)}
                </span>
              </div>
              {closure.verificationTimestamp && (
                <div className="trip-closure-data-item">
                  <span className="trip-closure-data-label">Verification Timestamp</span>
                  <span className="trip-closure-data-value flex items-center gap-2">
                    <Clock className="h-5 w-5 text-gray-500" />
                    {formatDate(closure.verificationTimestamp)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons - Enhanced for Wide Layout */}
          <div className="flex justify-between items-center pt-6 border-t-2 border-gray-200 mt-8">
            <div className="text-sm text-gray-500">
              Last updated: {formatDate(closure.closedAt)}
            </div>
            <div className="flex gap-4">
              <Button variant="outline" onClick={onClose} className="px-6 py-3">
                <X className="h-5 w-5 mr-2" />
                Close
              </Button>
              <Button 
                onClick={() => handleExportClosureDetails()}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                <Download className="h-5 w-5 mr-2" />
                Export Details
              </Button>
            </div>
          </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}