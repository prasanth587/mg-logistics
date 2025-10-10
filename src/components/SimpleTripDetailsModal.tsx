import React from "react";
import {
  Dialog,
  DialogContent,
} from "./ui/dialog";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  MapPin,
  Clock,
  Truck,
  Package,
  DollarSign,
  User,
  Phone,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Star,
  Navigation,
  Fuel,
  Route,
  X,
} from "lucide-react";

interface Trip {
  id: string;
  tripCode: string;
  date: string;
  invoiceNumber: string;
  vehicleNumber: string;
  tonnage: string;
  customerName: string;
  customerPhone: string;
  vendorName: string;
  vendorPhone: string;
  loadingPoint: string;
  unloadingPoint: string;
  billingHire: string;
  vendorHire: string;
  vendorTotalAmount: string;
  driverName: string;
  driverContact: string;
  status: string;
  liveLocationTracking: boolean;
  customerId: string;
  vendorId: string;
  loadingPointId: string;
  unloadingPointId: string;
  createdAt?: string;
  updatedAt?: string;
  // Additional fields
  vehicleSize?: string;
  weightQuantity?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  packageCount?: string;
  totalAmount?: string;
  freight?: string;
  containerType?: string;
  priority?: string;
  distance?: string;
  
  // Closure details (available for completed trips)
  closureType?: string;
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
  closedBy?: string;
  closedAt?: any;
  vehicleCondition?: string;
  paymentReceived?: boolean;
  paymentMethod?: string;
  paymentReference?: string;
  actualDistance?: string;
  delayMinutes?: number;
  closureTimestamp?: string;
  verificationTimestamp?: string;
  // Mapped fields
  loadPoint?: string;
  unloadPoint?: string;
  weight?: string;
}

interface SimpleTripDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trip: Trip;
}

export function SimpleTripDetailsModal({ open, onOpenChange, trip }: SimpleTripDetailsModalProps) {
  // Debug: Log the trip object to console to see available data
  React.useEffect(() => {
    if (open && trip) {
      console.log('🔍 SimpleTripDetailsModal - Trip Data:', trip);
      console.log('🔍 Available keys:', Object.keys(trip));
      console.log('🔍 Trip ID:', trip.id);
      console.log('🔍 Trip Status:', trip.status);
      console.log('🔍 Trip Date fields:', {
        date: trip.date,
        startDate: trip.startDate,
        createdAt: trip.createdAt,
        updatedAt: trip.updatedAt
      });
    }
  }, [open, trip]);
  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700 border-green-200";
      case "CANCELLED":
        return "bg-red-100 text-red-700 border-red-200";
      case "INTRANSIT":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "LOADED":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "DELIVERED":
        return "bg-purple-100 text-purple-700 border-purple-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical":
        return "bg-red-100 text-red-700 border-red-200";
      case "High":
        return "bg-orange-100 text-orange-700 border-orange-200";
      case "Medium":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "Low":
        return "bg-green-100 text-green-700 border-green-200";
      case "Normal":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Urgent":
        return "bg-purple-100 text-purple-700 border-purple-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4" />;
      case "CANCELLED":
        return <XCircle className="h-4 w-4" />;
      case "INTRANSIT":
        return <Truck className="h-4 w-4" />;
      case "LOADED":
        return <Package className="h-4 w-4" />;
      case "DELIVERED":
        return <Navigation className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const formatDate = (dateInput: any) => {
    if (!dateInput) return 'N/A';
    
    let date;
    
    // Handle different date formats
    if (dateInput?.toDate && typeof dateInput.toDate === 'function') {
      // Firestore Timestamp
      date = dateInput.toDate();
    } else if (dateInput?.seconds) {
      // Firestore Timestamp object
      date = new Date(dateInput.seconds * 1000);
    } else if (typeof dateInput === 'string') {
      // String date
      if (dateInput.includes('T') || dateInput.includes('-') || dateInput.includes('/')) {
        date = new Date(dateInput);
      } else {
        return dateInput; // Return as-is if it's a formatted string
      }
    } else if (dateInput instanceof Date) {
      date = dateInput;
    } else if (typeof dateInput === 'number') {
      // Unix timestamp
      date = new Date(dateInput);
    } else {
      return 'N/A';
    }
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return typeof dateInput === 'string' ? dateInput : 'N/A';
    }
    
    try {
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return date.toLocaleDateString();
    }
  };

  const formatCurrency = (amount: string | number) => {
    if (!amount && amount !== 0) return 'N/A';
    const numAmount = typeof amount === 'string' ? parseFloat(amount.replace(/[^\\d.-]/g, '')) : amount;
    if (isNaN(numAmount)) return amount?.toString() || 'N/A';
    return `₹${numAmount.toLocaleString('en-IN')}`;
  };

  // Helper function to get value with multiple fallbacks
  const getValue = (primary: any, ...fallbacks: any[]) => {
    if (primary !== undefined && primary !== null && primary !== '') return primary;
    for (const fallback of fallbacks) {
      if (fallback !== undefined && fallback !== null && fallback !== '') return fallback;
    }
    return 'N/A';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="form-main-container">
        {/* Header */}
        <div className="form-header">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h1 className="form-title">Trip Details</h1>
                <p className="form-subtitle">
                  {getValue(trip.tripCode, trip.id?.substring(0, 8), 'No Code')} • {formatDate(getValue(trip.date, trip.startDate, trip.createdAt, trip.updatedAt))}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={`${getStatusColor(trip.status)} border font-semibold`}>
                <div className="flex items-center gap-1">
                  {getStatusIcon(trip.status)}
                  {trip.status || 'Unknown'}
                </div>
              </Badge>
              {trip.priority && (
                <Badge className={`${getPriorityColor(trip.priority)} border font-medium`}>
                  {trip.priority}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="form-content">
          {/* Basic Trip Information */}
          <div className="form-section">
            <h2 className="form-section-title">
              <Truck className="h-5 w-5 text-blue-600 inline mr-2" />
              Trip Information
            </h2>
            <div className="form-grid form-grid-4">
              <div className="form-field">
                <label className="form-label">Trip Code</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.tripCode, trip.code, trip.trip_code, trip.id?.substring(0, 8))}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Invoice Number</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.invoiceNumber, trip.invoice, trip.invoice_number, trip.invoiceNo)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Trip Date</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {formatDate(getValue(trip.date, trip.startDate, trip.tripDate, trip.created_date, trip.createdAt))}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Vehicle Number</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.vehicleNumber, trip.vehicle_number, trip.vehicleNo, trip.truckNumber)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Vehicle Size</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.vehicleSize, trip.vehicle_size, trip.truckSize, trip.capacity)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Tonnage</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.tonnage, trip.weight, trip.capacity, trip.loadWeight)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Container Type</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.containerType, trip.container_type, trip.vehicleType, trip.truckType)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Weight/Quantity</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.weight, trip.weightQuantity, trip.quantity, trip.loadQuantity, trip.tonnage)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Package Count</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.packageCount, trip.package_count, trip.packages, trip.itemCount)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Customer Name</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.customerName, trip.customer_name, trip.clientName, trip.customer)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Customer Phone</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.customerPhone, trip.customer_phone, trip.clientPhone, trip.customerContact)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Vendor Name</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.vendorName, trip.vendor_name, trip.supplierName, trip.vendor)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Vendor Phone</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.vendorPhone, trip.vendor_phone, trip.supplierPhone, trip.vendorContact)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Driver Name</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.driverName, trip.driver_name, trip.driverInfo?.name, trip.driver)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Driver Contact</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.driverContact, trip.driver_contact, trip.driverPhone, trip.driverInfo?.phone)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Loading Point</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.loadingPoint, trip.loading_point, trip.loadPoint, trip.pickup, trip.origin)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Unloading Point</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.unloadingPoint, trip.unloading_point, trip.unloadPoint, trip.delivery, trip.destination)}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Distance</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {getValue(trip.distance, trip.actualDistance, trip.totalDistance) + (trip.distance || trip.actualDistance ? ' km' : '')}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Billing Hire</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {formatCurrency(getValue(trip.billingHire, trip.billing_hire, trip.totalAmount, trip.amount))}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Vendor Hire</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {formatCurrency(getValue(trip.vendorHire, trip.vendor_hire, trip.vendorAmount))}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Freight Charges</label>
                <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                  {formatCurrency(getValue(trip.freight, trip.freightCharges, trip.freight_charges))}
                </div>
              </div>
            </div>
            {getValue(trip.description, trip.notes, trip.remarks, trip.comments, '') !== 'N/A' && (
              <div className="form-field mt-4">
                <label className="form-label">Description/Notes</label>
                <div className="form-textarea bg-gray-50 border-none text-gray-800 font-semibold resize-none">
                  {getValue(trip.description, trip.notes, trip.remarks, trip.comments)}
                </div>
              </div>
            )}
          </div>

          {/* Trip Closure Information - Only show if trip is closed */}
          {(trip.status === 'COMPLETED' || trip.closedBy || trip.closedAt) && (
            <div className="form-section">
              <h2 className="form-section-title">
                <CheckCircle className="h-5 w-5 text-green-600 inline mr-2" />
                Trip Closure Details
              </h2>
              <div className="form-grid form-grid-3">
                <div className="form-field">
                  <label className="form-label">Closed By</label>
                  <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                    {getValue(trip.closedBy, trip.closed_by, trip.completedBy, trip.finishedBy)}
                  </div>
                </div>
                <div className="form-field">
                  <label className="form-label">Closed At</label>
                  <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                    {formatDate(getValue(trip.closedAt, trip.closed_at, trip.closureTimestamp, trip.completedAt, trip.finishedAt))}
                  </div>
                </div>
                <div className="form-field">
                  <label className="form-label">Closure Type</label>
                  <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                    {getValue(trip.closureType, trip.closure_type, trip.status, trip.completionType)}
                  </div>
                </div>
                {getValue(trip.closureReason, trip.closure_reason, trip.reason, trip.completionReason, '') !== 'N/A' && (
                  <div className="form-field md:col-span-2">
                    <label className="form-label">Closure Reason</label>
                    <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                      {getValue(trip.closureReason, trip.closure_reason, trip.reason, trip.completionReason)}
                    </div>
                  </div>
                )}
                {getValue(trip.actualDeliveryTime, trip.actual_delivery_time, trip.deliveryTime, trip.completedTime, '') !== 'N/A' && (
                  <div className="form-field">
                    <label className="form-label">Delivery Time</label>
                    <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                      {formatDate(getValue(trip.actualDeliveryTime, trip.actual_delivery_time, trip.deliveryTime, trip.completedTime))}
                    </div>
                  </div>
                )}
                {getValue(trip.vehicleCondition, trip.vehicle_condition, trip.truckCondition, '') !== 'N/A' && (
                  <div className="form-field">
                    <label className="form-label">Vehicle Condition</label>
                    <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                      {getValue(trip.vehicleCondition, trip.vehicle_condition, trip.truckCondition)}
                    </div>
                  </div>
                )}
                {getValue(trip.endDate, trip.end_date, trip.completionDate, '') !== 'N/A' && (
                  <div className="form-field">
                    <label className="form-label">End Date</label>
                    <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                      {formatDate(getValue(trip.endDate, trip.end_date, trip.completionDate))}
                    </div>
                  </div>
                )}
                {getValue(trip.delayMinutes, trip.delay_minutes, trip.delay, '') !== 'N/A' && trip.delayMinutes && (
                  <div className="form-field">
                    <label className="form-label">Delay</label>
                    <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                      {getValue(trip.delayMinutes, trip.delay_minutes, trip.delay)} minutes
                    </div>
                  </div>
                )}
              </div>

              {/* Financial closure details */}
              {(getValue(trip.finalKmReading, trip.final_km_reading, trip.endKm, trip.finalKm, '') !== 'N/A' || 
                getValue(trip.fuelConsumed, trip.fuel_consumed, trip.fuelUsed, '') !== 'N/A' || 
                getValue(trip.tollCharges, trip.toll_charges, trip.toll, '') !== 'N/A' || 
                getValue(trip.otherExpenses, trip.other_expenses, trip.miscExpenses, '') !== 'N/A' || 
                getValue(trip.totalCost, trip.total_cost, trip.totalExpenses, '') !== 'N/A') && (
                <>
                  <div className="form-divider-with-text">
                    <span className="form-divider-text">Financial Closure</span>
                  </div>
                  <div className="form-grid form-grid-3">
                    {getValue(trip.finalKmReading, trip.final_km_reading, trip.endKm, trip.finalKm, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Final KM Reading</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                          {parseInt(getValue(trip.finalKmReading, trip.final_km_reading, trip.endKm, trip.finalKm) || '0').toLocaleString()} km
                        </div>
                      </div>
                    )}
                    {getValue(trip.fuelConsumed, trip.fuel_consumed, trip.fuelUsed, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Fuel Consumed</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                          {getValue(trip.fuelConsumed, trip.fuel_consumed, trip.fuelUsed)} L
                        </div>
                      </div>
                    )}
                    {getValue(trip.tollCharges, trip.toll_charges, trip.toll, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Toll Charges</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                          {formatCurrency(getValue(trip.tollCharges, trip.toll_charges, trip.toll))}
                        </div>
                      </div>
                    )}
                    {getValue(trip.otherExpenses, trip.other_expenses, trip.miscExpenses, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Other Expenses</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                          {formatCurrency(getValue(trip.otherExpenses, trip.other_expenses, trip.miscExpenses))}
                        </div>
                      </div>
                    )}
                    {getValue(trip.totalCost, trip.total_cost, trip.totalExpenses, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Total Cost</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold text-lg">
                          {formatCurrency(getValue(trip.totalCost, trip.total_cost, trip.totalExpenses))}
                        </div>
                      </div>
                    )}
                    {(trip.paymentReceived !== undefined || trip.payment_received !== undefined) && (
                      <div className="form-field">
                        <label className="form-label">Payment Status</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${getValue(trip.paymentReceived, trip.payment_received) ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          <span>{getValue(trip.paymentReceived, trip.payment_received) ? 'Received' : 'Pending'}</span>
                        </div>
                      </div>
                    )}
                    {getValue(trip.paymentMethod, trip.payment_method, trip.paymentMode, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Payment Method</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                          {getValue(trip.paymentMethod, trip.payment_method, trip.paymentMode)}
                        </div>
                      </div>
                    )}
                    {getValue(trip.paymentReference, trip.payment_reference, trip.referenceNo, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Payment Reference</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                          {getValue(trip.paymentReference, trip.payment_reference, trip.referenceNo)}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Customer feedback */}
              {(getValue(trip.customerFeedback, trip.customer_feedback, trip.feedback, '') !== 'N/A' || 
                getValue(trip.customerRating, trip.customer_rating, trip.rating, '') !== 'N/A' || 
                getValue(trip.driverComments, trip.driver_comments, trip.driverNotes, '') !== 'N/A') && (
                <>
                  <div className="form-divider-with-text">
                    <span className="form-divider-text">Feedback & Comments</span>
                  </div>
                  <div className="space-y-4">
                    {getValue(trip.customerRating, trip.customer_rating, trip.rating, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Customer Rating</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold flex items-center gap-2">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= parseInt(getValue(trip.customerRating, trip.customer_rating, trip.rating) || '0') ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span>({getValue(trip.customerRating, trip.customer_rating, trip.rating)}/5)</span>
                        </div>
                      </div>
                    )}
                    {getValue(trip.customerFeedback, trip.customer_feedback, trip.feedback, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Customer Feedback</label>
                        <div className="form-textarea bg-gray-50 border-none text-gray-800 font-semibold resize-none">
                          {getValue(trip.customerFeedback, trip.customer_feedback, trip.feedback)}
                        </div>
                      </div>
                    )}
                    {getValue(trip.driverComments, trip.driver_comments, trip.driverNotes, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Driver Comments</label>
                        <div className="form-textarea bg-gray-50 border-none text-gray-800 font-semibold resize-none">
                          {getValue(trip.driverComments, trip.driver_comments, trip.driverNotes)}
                        </div>
                      </div>
                    )}
                    {getValue(trip.damageReport, trip.damage_report, trip.damages, '') !== 'N/A' && (
                      <div className="form-field">
                        <label className="form-label">Damage Report</label>
                        <div className="form-textarea bg-gray-50 border-none text-gray-800 font-semibold resize-none">
                          {getValue(trip.damageReport, trip.damage_report, trip.damages)}
                        </div>
                      </div>
                    )}
                    {getValue(trip.proofOfDelivery, trip.proof_of_delivery, trip.deliveryProof, '') !== 'N/A' && Array.isArray(getValue(trip.proofOfDelivery, trip.proof_of_delivery, trip.deliveryProof)) && (
                      <div className="form-field">
                        <label className="form-label">Proof of Delivery</label>
                        <div className="form-input bg-gray-50 border-none text-gray-800 font-semibold">
                          {getValue(trip.proofOfDelivery, trip.proof_of_delivery, trip.deliveryProof)?.length || 0} document(s) attached
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="form-footer">
          <div className="form-actions">
            <Button
              onClick={() => onOpenChange(false)}
              className="form-button form-button-secondary"
            >
              <X className="h-4 w-4 mr-2" />
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}