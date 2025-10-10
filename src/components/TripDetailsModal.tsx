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
  MapPin,
  Clock,
  Truck,
  Package,
  DollarSign,
  User,
  Phone,
  Mail,
  Calendar,
  FileText,
  Download,
  CheckCircle,
  XCircle,
  AlertCircle,
  Navigation,
  Fuel,
  Route,
  Eye,
} from "lucide-react";

interface Trip {
  id: string;
  tripCode: string;
  customerName: string;
  vendorName: string;
  driverName: string;
  vehicleNumber: string;
  loadPoint: string;
  unloadPoint: string;
  distance: string;
  startDate: string;
  endDate: string;
  status: string;
  freight: string;
  totalAmount: string;
  containerType: string;
  weight: string;
  priority: string;
  createdDate: string;
  lastUpdated: string;
  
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
}

interface TripDetailsModalProps {
  trip: Trip;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TripDetailsModal({ trip, open, onOpenChange }: TripDetailsModalProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-700";
      case "In Transit":
        return "bg-blue-100 text-blue-700";
      case "Delayed":
        return "bg-yellow-100 text-yellow-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      case "Pending":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical":
        return "bg-red-100 text-red-700";
      case "High":
        return "bg-orange-100 text-orange-700";
      case "Medium":
        return "bg-yellow-100 text-yellow-700";
      case "Low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "In Transit":
        return <Truck className="h-4 w-4 text-blue-600" />;
      case "Delayed":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case "Cancelled":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  // Mock additional data for detailed view
  const mockDetails = {
    customer: {
      email: "contact@abclogistics.com",
      phone: "+91-98765-43210",
      address: "123 Business Park, Chennai - 600001"
    },
    vendor: {
      email: "ops@expresstransport.com",
      phone: "+91-87654-32109",
      gstNumber: "29AAAAA0000A1Z5"
    },
    driver: {
      phone: "+91-99887-76543",
      license: "TN-05-20220001234",
      experience: "8 years"
    },
    vehicle: {
      type: "Container Truck",
      capacity: "25 tons",
      fuelType: "Diesel",
      lastService: "2024-01-10"
    },
    route: {
      plannedDistance: "347 km",
      actualDistance: "352 km",
      estimatedTime: "8 hours",
      actualTime: "10 hours 15 minutes"
    },
    financial: {
      baseRate: "₹20,000",
      fuelSurcharge: "₹3,000",
      tolls: "₹1,500",
      other: "₹500",
      tax: "₹2,250",
      discount: "₹0"
    },
    timeline: [
      { time: "2024-01-15 08:30", event: "Trip Started", location: "Chennai Port", status: "completed" },
      { time: "2024-01-15 09:15", event: "Cargo Loaded", location: "Chennai Port", status: "completed" },
      { time: "2024-01-15 12:30", event: "Checkpoint 1", location: "Vellore", status: "completed" },
      { time: "2024-01-15 16:45", event: "Checkpoint 2", location: "Hosur", status: "completed" },
      { time: "2024-01-15 18:45", event: "Trip Completed", location: "Bangalore Warehouse", status: "completed" },
    ]
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Trip Details - {trip.tripCode}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground mt-1">
                Complete information and tracking details
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(trip.status)}
              <Badge className={`${getStatusColor(trip.status)} text-xs`}>
                {trip.status}
              </Badge>
              <Badge className={`${getPriorityColor(trip.priority)} text-xs`}>
                {trip.priority}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className={`grid w-full ${trip.status === 'Completed' && trip.closureTimestamp ? 'grid-cols-5' : 'grid-cols-4'}`}>
            <TabsTrigger value="overview" className="text-sm">OVERVIEW</TabsTrigger>
            <TabsTrigger value="route" className="text-sm">ROUTE & TRACKING</TabsTrigger>
            <TabsTrigger value="financial" className="text-sm">FINANCIAL</TabsTrigger>
            <TabsTrigger value="documents" className="text-sm">DOCUMENTS</TabsTrigger>
            {trip.status === 'Completed' && trip.closureTimestamp && (
              <TabsTrigger value="closure" className="text-sm">CLOSURE DETAILS</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    CUSTOMER DETAILS
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">COMPANY NAME</label>
                    <p className="text-sm font-medium">{trip.customerName}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">EMAIL</label>
                    <p className="text-sm flex items-center gap-2">
                      <Mail className="h-3 w-3 text-gray-400" />
                      {mockDetails.customer.email}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">PHONE</label>
                    <p className="text-sm flex items-center gap-2">
                      <Phone className="h-3 w-3 text-gray-400" />
                      {mockDetails.customer.phone}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">ADDRESS</label>
                    <p className="text-sm">{mockDetails.customer.address}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Vendor Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    VENDOR DETAILS
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">VENDOR NAME</label>
                    <p className="text-sm font-medium">{trip.vendorName}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">EMAIL</label>
                    <p className="text-sm flex items-center gap-2">
                      <Mail className="h-3 w-3 text-gray-400" />
                      {mockDetails.vendor.email}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">PHONE</label>
                    <p className="text-sm flex items-center gap-2">
                      <Phone className="h-3 w-3 text-gray-400" />
                      {mockDetails.vendor.phone}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">GST NUMBER</label>
                    <p className="text-sm">{mockDetails.vendor.gstNumber}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Driver & Vehicle Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    DRIVER & VEHICLE
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">DRIVER NAME</label>
                    <p className="text-sm font-medium">{trip.driverName}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">PHONE</label>
                    <p className="text-sm">{mockDetails.driver.phone}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">LICENSE</label>
                    <p className="text-sm">{mockDetails.driver.license}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">VEHICLE NUMBER</label>
                    <p className="text-sm font-medium">{trip.vehicleNumber}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">VEHICLE TYPE</label>
                    <p className="text-sm">{mockDetails.vehicle.type}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Cargo Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    CARGO DETAILS
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">FREIGHT TYPE</label>
                    <p className="text-sm font-medium">{trip.freight}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">WEIGHT</label>
                    <p className="text-sm">{trip.weight}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">CONTAINER TYPE</label>
                    <p className="text-sm">{trip.containerType}</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">PRIORITY</label>
                    <Badge className={`${getPriorityColor(trip.priority)} text-xs`}>
                      {trip.priority}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="route" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Route Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Route className="h-4 w-4" />
                    ROUTE DETAILS
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <div className="w-0.5 h-8 bg-gray-300"></div>
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    </div>
                    <div className="space-y-4 flex-1">
                      <div>
                        <label className="text-xs font-medium text-gray-500">FROM</label>
                        <p className="text-sm font-medium">{trip.loadPoint}</p>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-500">TO</label>
                        <p className="text-sm font-medium">{trip.unloadPoint}</p>
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-500">PLANNED DISTANCE</label>
                      <p className="text-sm">{mockDetails.route.plannedDistance}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">ACTUAL DISTANCE</label>
                      <p className="text-sm">{mockDetails.route.actualDistance}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">ESTIMATED TIME</label>
                      <p className="text-sm">{mockDetails.route.estimatedTime}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">ACTUAL TIME</label>
                      <p className="text-sm">{mockDetails.route.actualTime}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    TRIP TIMELINE
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockDetails.timeline.map((event, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ${
                            event.status === 'completed' ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>
                          {index < mockDetails.timeline.length - 1 && (
                            <div className="w-0.5 h-6 bg-gray-300 mt-1"></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{event.event}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {event.location}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(event.time).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="financial" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Cost Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    COST BREAKDOWN
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Base Transportation</span>
                    <span className="text-sm font-medium">{mockDetails.financial.baseRate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Fuel Surcharge</span>
                    <span className="text-sm font-medium">{mockDetails.financial.fuelSurcharge}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Tolls & Charges</span>
                    <span className="text-sm font-medium">{mockDetails.financial.tolls}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Other Charges</span>
                    <span className="text-sm font-medium">{mockDetails.financial.other}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-sm">Subtotal</span>
                    <span className="text-sm font-medium">₹25,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Tax (GST 18%)</span>
                    <span className="text-sm font-medium">{mockDetails.financial.tax}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-sm font-bold">Total Amount</span>
                    <span className="text-sm font-bold text-green-600">{trip.totalAmount}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    PAYMENT STATUS
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">PAYMENT STATUS</label>
                    <Badge className="bg-green-100 text-green-700 text-xs mt-1">
                      Paid
                    </Badge>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">PAYMENT METHOD</label>
                    <p className="text-sm">Bank Transfer</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">PAYMENT DATE</label>
                    <p className="text-sm">2024-01-16</p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">TRANSACTION ID</label>
                    <p className="text-sm">TXN-2024-001234</p>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full">
                      <Download className="mr-2 h-4 w-4" />
                      Download Invoice
                    </Button>
                    <Button variant="outline" size="sm" className="w-full">
                      <FileText className="mr-2 h-4 w-4" />
                      Payment Receipt
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: "Trip Booking Form", status: "Available", type: "PDF" },
                { name: "Loading Receipt", status: "Available", type: "PDF" },
                { name: "Transport Invoice", status: "Available", type: "PDF" },
                { name: "Delivery Confirmation", status: "Available", type: "PDF" },
                { name: "Vehicle Inspection", status: "Available", type: "PDF" },
                { name: "Insurance Certificate", status: "Available", type: "PDF" },
              ].map((doc, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <FileText className="h-8 w-8 text-blue-500 mt-1" />
                        <div>
                          <p className="text-sm font-medium">{doc.name}</p>
                          <p className="text-xs text-gray-500">{doc.type} Document</p>
                          <Badge className="bg-green-100 text-green-700 text-xs mt-1">
                            {doc.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="mr-1 h-3 w-3" />
                        View
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Download className="mr-1 h-3 w-3" />
                        Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Closure Details Tab - Only shown for completed trips */}
          {trip.status === 'Completed' && trip.closureTimestamp && (
            <TabsContent value="closure" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Closure Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      CLOSURE SUMMARY
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-gray-500">CLOSURE TYPE</label>
                      <Badge className={`${trip.closureType === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} text-xs mt-1`}>
                        {trip.closureType || 'COMPLETED'}
                      </Badge>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">CLOSURE REASON</label>
                      <p className="text-sm">{trip.closureReason || 'Trip completed successfully'}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">ACTUAL DELIVERY TIME</label>
                      <p className="text-sm">{trip.actualDeliveryTime ? new Date(trip.actualDeliveryTime).toLocaleString() : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">CLOSED BY</label>
                      <p className="text-sm">{trip.closedBy || 'System'}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">CLOSURE TIMESTAMP</label>
                      <p className="text-sm">{trip.closureTimestamp ? new Date(trip.closureTimestamp).toLocaleString() : 'N/A'}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Vehicle & Distance Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Truck className="h-4 w-4" />
                      VEHICLE & DISTANCE
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-gray-500">ACTUAL DISTANCE</label>
                      <p className="text-sm">{trip.actualDistance || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">FINAL KM READING</label>
                      <p className="text-sm">{trip.finalKmReading ? `${trip.finalKmReading} km` : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">FUEL CONSUMED</label>
                      <p className="text-sm">{trip.fuelConsumed ? `${trip.fuelConsumed} L` : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">VEHICLE CONDITION</label>
                      <Badge className={`${trip.vehicleCondition === 'good' ? 'bg-green-100 text-green-700' : trip.vehicleCondition === 'damaged' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'} text-xs mt-1`}>
                        {trip.vehicleCondition || 'Good'}
                      </Badge>
                    </div>
                    {trip.delayMinutes && trip.delayMinutes > 0 && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">DELAY</label>
                        <p className="text-sm text-red-600">{trip.delayMinutes} minutes</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Financial Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      CLOSURE FINANCIALS
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {trip.tollCharges && (
                      <div className="flex justify-between">
                        <span className="text-sm">Toll Charges</span>
                        <span className="text-sm font-medium">₹{trip.tollCharges}</span>
                      </div>
                    )}
                    {trip.otherExpenses && (
                      <div className="flex justify-between">
                        <span className="text-sm">Other Expenses</span>
                        <span className="text-sm font-medium">₹{trip.otherExpenses}</span>
                      </div>
                    )}
                    {trip.totalCost && (
                      <>
                        <Separator />
                        <div className="flex justify-between">
                          <span className="text-sm font-bold">Total Cost</span>
                          <span className="text-sm font-bold text-green-600">₹{trip.totalCost}</span>
                        </div>
                      </>
                    )}
                    {trip.paymentReceived !== undefined && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">PAYMENT STATUS</label>
                        <Badge className={`${trip.paymentReceived ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'} text-xs mt-1`}>
                          {trip.paymentReceived ? 'Received' : 'Pending'}
                        </Badge>
                      </div>
                    )}
                    {trip.paymentMethod && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">PAYMENT METHOD</label>
                        <p className="text-sm">{trip.paymentMethod}</p>
                      </div>
                    )}
                    {trip.paymentReference && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">PAYMENT REFERENCE</label>
                        <p className="text-sm">{trip.paymentReference}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Customer Feedback & Comments */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      FEEDBACK & COMMENTS
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {trip.customerRating && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">CUSTOMER RATING</label>
                        <div className="flex items-center gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className={`h-4 w-4 ${i < trip.customerRating! ? 'text-yellow-400' : 'text-gray-300'}`}>
                              ⭐
                            </div>
                          ))}
                          <span className="text-sm ml-2">{trip.customerRating}/5</span>
                        </div>
                      </div>
                    )}
                    {trip.customerFeedback && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">CUSTOMER FEEDBACK</label>
                        <p className="text-sm bg-gray-50 p-3 rounded border">{trip.customerFeedback}</p>
                      </div>
                    )}
                    {trip.driverComments && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">DRIVER COMMENTS</label>
                        <p className="text-sm bg-gray-50 p-3 rounded border">{trip.driverComments}</p>
                      </div>
                    )}
                    {trip.damageReport && (
                      <div>
                        <label className="text-xs font-medium text-gray-500">DAMAGE REPORT</label>
                        <p className="text-sm bg-red-50 p-3 rounded border border-red-200 text-red-700">{trip.damageReport}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Proof of Delivery */}
                {trip.proofOfDelivery && trip.proofOfDelivery.length > 0 && (
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        PROOF OF DELIVERY
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {trip.proofOfDelivery.map((doc, index) => (
                          <Card key={index} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-3">
                              <div className="flex flex-col items-center text-center">
                                <FileText className="h-8 w-8 text-blue-500 mb-2" />
                                <p className="text-xs font-medium">Document {index + 1}</p>
                                <Button variant="outline" size="sm" className="mt-2 w-full">
                                  <Eye className="mr-1 h-3 w-3" />
                                  View
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          )}
        </Tabs>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Details
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}