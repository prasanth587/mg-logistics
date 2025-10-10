import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { toast } from "sonner@2.0.3";
import {
  FileText,
  Search,
  Plus,
  Eye,
  Download,
  Send,
  Calendar,
  Truck,
  MapPin,
  User,
  Phone,
  Mail,
  Building,
  Package,
  Weight,
  Banknote,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Filter,
  Printer,
  Share2,
  Edit3,
} from "lucide-react";

interface TripChallan {
  id: string;
  challanNumber: string;
  challanType: 'Delivery Challan' | 'Loading Challan' | 'Unloading Challan';
  tripId: string;
  tripNumber: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  route: string;
  fromLocation: string;
  toLocation: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  consignmentWeight: string;
  packageCount: number;
  packageType: string;
  freight: number;
  advance: number;
  balance: number;
  status: 'Generated' | 'Sent' | 'Acknowledged' | 'Disputed';
  generatedDate: string;
  deliveryDate: string;
  remarks: string;
  documents: string[];
}

const mockChallans: TripChallan[] = [
  {
    id: "1",
    challanNumber: "DCH-2024-001",
    challanType: "Delivery Challan",
    tripId: "TRP-001",
    tripNumber: "TH-001",
    vehicleNumber: "TN-09-BC-1234",
    driverName: "Rajesh Kumar",
    driverPhone: "+91 98765 43210",
    route: "Chennai → Bangalore",
    fromLocation: "Chennai Port",
    toLocation: "Bangalore Warehouse",
    customerName: "ABC Industries Ltd",
    customerPhone: "+91 98765 12345",
    customerEmail: "contact@abcindustries.com",
    consignmentWeight: "15.5 tons",
    packageCount: 25,
    packageType: "Container",
    freight: 85000,
    advance: 25000,
    balance: 60000,
    status: "Generated",
    generatedDate: "2024-12-10",
    deliveryDate: "2024-12-12",
    remarks: "Handle with care - fragile items",
    documents: ["Invoice", "Packing List", "LR Copy"]
  },
  {
    id: "2",
    challanNumber: "LCH-2024-002",
    challanType: "Loading Challan",
    tripId: "TRP-002",
    tripNumber: "TH-002",
    vehicleNumber: "TN-01-AB-5678",
    driverName: "Suresh Babu",
    driverPhone: "+91 98765 43211",
    route: "Mumbai → Delhi",
    fromLocation: "Mumbai JNPT",
    toLocation: "Delhi ICD",
    customerName: "XYZ Logistics Pvt Ltd",
    customerPhone: "+91 98765 12346",
    customerEmail: "ops@xyzlogistics.com",
    consignmentWeight: "22.3 tons",
    packageCount: 18,
    packageType: "Pallets",
    freight: 125000,
    advance: 40000,
    balance: 85000,
    status: "Sent",
    generatedDate: "2024-12-09",
    deliveryDate: "2024-12-11",
    remarks: "Temperature controlled transport required",
    documents: ["Invoice", "Tax Invoice", "Insurance Certificate"]
  },
  {
    id: "3",
    challanNumber: "UCH-2024-003",
    challanType: "Unloading Challan",
    tripId: "TRP-003",
    tripNumber: "TH-003",
    vehicleNumber: "KA-03-MN-9876",
    driverName: "Mohan Singh",
    driverPhone: "+91 98765 43212",
    route: "Bangalore → Hyderabad",
    fromLocation: "Bangalore Electronic City",
    toLocation: "Hyderabad HITEC City",
    customerName: "Tech Solutions India",
    customerPhone: "+91 98765 12347",
    customerEmail: "logistics@techsolutions.in",
    consignmentWeight: "8.7 tons",
    packageCount: 35,
    packageType: "Boxes",
    freight: 65000,
    advance: 20000,
    balance: 45000,
    status: "Acknowledged",
    generatedDate: "2024-12-08",
    deliveryDate: "2024-12-10",
    remarks: "Electronic components - anti-static packaging",
    documents: ["Invoice", "Packing List", "Quality Certificate"]
  },
  {
    id: "4",
    challanNumber: "DCH-2024-004",
    challanType: "Delivery Challan",
    tripId: "TRP-004",
    tripNumber: "TH-004",
    vehicleNumber: "AP-09-CD-4567",
    driverName: "Prakash Reddy",
    driverPhone: "+91 98765 43213",
    route: "Kolkata → Bhubaneswar",
    fromLocation: "Kolkata Port",
    toLocation: "Bhubaneswar Industrial Area",
    customerName: "Steel Corp Limited",
    customerPhone: "+91 98765 12348",
    customerEmail: "transport@steelcorp.co.in",
    consignmentWeight: "28.9 tons",
    packageCount: 12,
    packageType: "Steel Coils",
    freight: 95000,
    advance: 30000,
    balance: 65000,
    status: "Disputed",
    generatedDate: "2024-12-07",
    deliveryDate: "2024-12-09",
    remarks: "Heavy machinery transport - special permits required",
    documents: ["Invoice", "Heavy Vehicle Permit", "Insurance"]
  },
  {
    id: "5",
    challanNumber: "LCH-2024-005",
    challanType: "Loading Challan",
    tripId: "TRP-005",
    tripNumber: "TH-005",
    vehicleNumber: "GJ-01-EF-2345",
    driverName: "Ravi Patel",
    driverPhone: "+91 98765 43214",
    route: "Ahmedabad → Pune",
    fromLocation: "Ahmedabad GIDC",
    toLocation: "Pune Hinjewadi",
    customerName: "Pharma Excel Inc",
    customerPhone: "+91 98765 12349",
    customerEmail: "supply@pharmaexcel.com",
    consignmentWeight: "12.1 tons",
    packageCount: 42,
    packageType: "Pharmaceutical",
    freight: 78000,
    advance: 25000,
    balance: 53000,
    status: "Generated",
    generatedDate: "2024-12-06",
    deliveryDate: "2024-12-08",
    remarks: "Pharmaceutical products - maintain cold chain",
    documents: ["Invoice", "Drug License", "Temperature Log"]
  },
  {
    id: "6",
    challanNumber: "UCH-2024-006",
    challanType: "Unloading Challan",
    tripId: "TRP-006",
    tripNumber: "TH-006",
    vehicleNumber: "MH-12-GH-7890",
    driverName: "Amit Sharma",
    driverPhone: "+91 98765 43215",
    route: "Pune → Mumbai",
    fromLocation: "Pune Pimpri",
    toLocation: "Mumbai Nhava Sheva",
    customerName: "Export House Ltd",
    customerPhone: "+91 98765 12350",
    customerEmail: "operations@exporthouse.com",
    consignmentWeight: "18.2 tons",
    packageCount: 28,
    packageType: "Export Boxes",
    freight: 92000,
    advance: 35000,
    balance: 57000,
    status: "Sent",
    generatedDate: "2024-12-05",
    deliveryDate: "2024-12-07",
    remarks: "Export consignment - customs clearance required",
    documents: ["Export Invoice", "Shipping Bill", "Customs Declaration"]
  }
];

export function TripChallanManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [challans, setChallans] = useState<TripChallan[]>(mockChallans);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedChallan, setSelectedChallan] = useState<TripChallan | null>(null);

  const filteredChallans = challans.filter(challan => {
    const matchesSearch = challan.challanNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         challan.tripNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         challan.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         challan.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         challan.challanType.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || challan.status === statusFilter;
    const matchesType = typeFilter === "all" || challan.challanType === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Generated': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Sent': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Acknowledged': return 'bg-green-100 text-green-700 border-green-200';
      case 'Disputed': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Generated': return <Clock className="h-3 w-3" />;
      case 'Sent': return <Send className="h-3 w-3" />;
      case 'Acknowledged': return <CheckCircle className="h-3 w-3" />;
      case 'Disputed': return <AlertTriangle className="h-3 w-3" />;
      default: return <XCircle className="h-3 w-3" />;
    }
  };

  const getChallanTypeColor = (type: string) => {
    switch (type) {
      case 'Delivery Challan': return 'bg-green-100 text-green-700 border-green-200';
      case 'Loading Challan': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Unloading Challan': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getChallanTypeIcon = (type: string) => {
    switch (type) {
      case 'Delivery Challan': return <Truck className="h-3 w-3" />;
      case 'Loading Challan': return <Package className="h-3 w-3" />;
      case 'Unloading Challan': return <Weight className="h-3 w-3" />;
      default: return <FileText className="h-3 w-3" />;
    }
  };

  const handleViewChallan = (challan: TripChallan) => {
    setSelectedChallan(challan);
    setShowViewDialog(true);
  };

  const handleDownloadChallan = (challan: TripChallan) => {
    toast.success(`Downloading challan ${challan.challanNumber}`);
  };

  const handleSendChallan = (challan: TripChallan) => {
    setChallans(challans.map(c => 
      c.id === challan.id 
        ? { ...c, status: 'Sent' as const }
        : c
    ));
    toast.success(`Challan ${challan.challanNumber} sent to customer`);
  };

  const handlePrintChallan = (challan: TripChallan) => {
    toast.success(`Printing challan ${challan.challanNumber}`);
  };

  const handleCreateChallan = () => {
    setShowCreateDialog(true);
  };

  const totalPages = Math.ceil(filteredChallans.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedChallans = filteredChallans.slice(startIndex, startIndex + itemsPerPage);

  const stats = [
    {
      label: "Total Challans",
      value: challans.length.toString(),
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-100"
    },
    {
      label: "Delivery Challans",
      value: challans.filter(c => c.challanType === 'Delivery Challan').length.toString(),
      icon: Truck,
      color: "text-green-600",
      bg: "bg-green-100"
    },
    {
      label: "Loading Challans",
      value: challans.filter(c => c.challanType === 'Loading Challan').length.toString(),
      icon: Package,
      color: "text-purple-600",
      bg: "bg-purple-100"
    },
    {
      label: "Unloading Challans",
      value: challans.filter(c => c.challanType === 'Unloading Challan').length.toString(),
      icon: Weight,
      color: "text-orange-600",
      bg: "bg-orange-100"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Trip Challan Management</h1>
          <p className="text-sm text-muted-foreground">Generate and manage delivery receipts and documentation</p>
        </div>
        <Button onClick={handleCreateChallan} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Generate Challan
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
                <div className={`${stat.bg} p-2 rounded-lg`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search challans..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <FileText className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Delivery Challan">Delivery Challan</SelectItem>
                <SelectItem value="Loading Challan">Loading Challan</SelectItem>
                <SelectItem value="Unloading Challan">Unloading Challan</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Generated">Generated</SelectItem>
                <SelectItem value="Sent">Sent</SelectItem>
                <SelectItem value="Acknowledged">Acknowledged</SelectItem>
                <SelectItem value="Disputed">Disputed</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Challans Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Trip Challans
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Challan Details</TableHead>
                  <TableHead className="font-semibold">Trip Details</TableHead>
                  <TableHead className="font-semibold">Vehicle & Driver</TableHead>
                  <TableHead className="font-semibold">Customer</TableHead>
                  <TableHead className="font-semibold">Route</TableHead>
                  <TableHead className="font-semibold">Amount</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedChallans.map((challan) => (
                  <TableRow key={challan.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium text-blue-600">{challan.challanNumber}</p>
                        <p className="text-xs font-medium text-gray-600">{challan.challanType}</p>
                        <p className="text-xs text-muted-foreground">{challan.generatedDate}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium">{challan.tripNumber}</p>
                        <p className="text-xs text-muted-foreground">{challan.packageCount} packages</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium">{challan.vehicleNumber}</p>
                        <p className="text-xs text-muted-foreground">{challan.driverName}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium">{challan.customerName}</p>
                        <p className="text-xs text-muted-foreground">{challan.customerPhone}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-sm">{challan.route}</p>
                        <p className="text-xs text-muted-foreground">{challan.consignmentWeight}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium">₹{challan.freight.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Bal: ₹{challan.balance.toLocaleString()}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(challan.status)} flex items-center gap-1`}>
                        {getStatusIcon(challan.status)}
                        {challan.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewChallan(challan)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDownloadChallan(challan)}
                          className="h-8 w-8 p-0"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePrintChallan(challan)}
                          className="h-8 w-8 p-0"
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                        {challan.status === 'Generated' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSendChallan(challan)}
                            className="h-8 w-8 p-0 text-green-600"
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Showing</span>
              <select 
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="border rounded px-2 py-1"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span>of {filteredChallans.length}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className="w-8 h-8 p-0"
                    >
                      {page}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* View Challan Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Challan Details
            </DialogTitle>
            <DialogDescription>
              Complete information about the trip challan
            </DialogDescription>
          </DialogHeader>
          {selectedChallan && (
            <div className="space-y-6">
              {/* Header Information */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label className="text-xs text-gray-500">CHALLAN NUMBER</Label>
                  <p className="font-bold text-blue-600">{selectedChallan.challanNumber}</p>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">CHALLAN TYPE</Label>
                  <Badge className={`${getChallanTypeColor(selectedChallan.challanType)} flex items-center gap-1 w-fit`}>
                    {getChallanTypeIcon(selectedChallan.challanType)}
                    {selectedChallan.challanType}
                  </Badge>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">STATUS</Label>
                  <Badge className={`${getStatusColor(selectedChallan.status)} flex items-center gap-1 w-fit`}>
                    {getStatusIcon(selectedChallan.status)}
                    {selectedChallan.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">GENERATED DATE</Label>
                  <p className="font-medium">{selectedChallan.generatedDate}</p>
                </div>
              </div>

              {/* Trip & Vehicle Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Truck className="h-4 w-4" />
                      Trip & Vehicle Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs text-gray-500">TRIP NUMBER</Label>
                      <p className="font-medium">{selectedChallan.tripNumber}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">VEHICLE NUMBER</Label>
                      <p className="font-medium">{selectedChallan.vehicleNumber}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">DRIVER</Label>
                      <p className="font-medium">{selectedChallan.driverName}</p>
                      <p className="text-sm text-gray-600">{selectedChallan.driverPhone}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Customer Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs text-gray-500">CUSTOMER NAME</Label>
                      <p className="font-medium">{selectedChallan.customerName}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">PHONE</Label>
                      <p className="font-medium">{selectedChallan.customerPhone}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">EMAIL</Label>
                      <p className="font-medium">{selectedChallan.customerEmail}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Route & Shipment Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Route Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs text-gray-500">FROM</Label>
                      <p className="font-medium">{selectedChallan.fromLocation}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">TO</Label>
                      <p className="font-medium">{selectedChallan.toLocation}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">DELIVERY DATE</Label>
                      <p className="font-medium">{selectedChallan.deliveryDate}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      Shipment Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs text-gray-500">PACKAGE COUNT</Label>
                      <p className="font-medium">{selectedChallan.packageCount} {selectedChallan.packageType}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">WEIGHT</Label>
                      <p className="font-medium">{selectedChallan.consignmentWeight}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">DOCUMENTS</Label>
                      <div className="flex flex-wrap gap-1">
                        {selectedChallan.documents.map((doc, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {doc}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Financial Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Banknote className="h-4 w-4" />
                    Financial Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">TOTAL FREIGHT</Label>
                      <p className="text-lg font-bold text-green-600">₹{selectedChallan.freight.toLocaleString()}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">ADVANCE PAID</Label>
                      <p className="text-lg font-bold text-blue-600">₹{selectedChallan.advance.toLocaleString()}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">BALANCE</Label>
                      <p className="text-lg font-bold text-orange-600">₹{selectedChallan.balance.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Remarks */}
              {selectedChallan.remarks && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Remarks</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{selectedChallan.remarks}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>
              Close
            </Button>
            {selectedChallan && (
              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  onClick={() => handleDownloadChallan(selectedChallan)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => handlePrintChallan(selectedChallan)}
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Print
                </Button>
                {selectedChallan.status === 'Generated' && (
                  <Button onClick={() => handleSendChallan(selectedChallan)}>
                    <Send className="h-4 w-4 mr-2" />
                    Send to Customer
                  </Button>
                )}
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Challan Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Generate New Challan
            </DialogTitle>
            <DialogDescription>
              Create a new challan for trip delivery, loading, or unloading operations
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="challanType">Challan Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select challan type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Delivery Challan">
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4" />
                        Delivery Challan
                      </div>
                    </SelectItem>
                    <SelectItem value="Loading Challan">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        Loading Challan
                      </div>
                    </SelectItem>
                    <SelectItem value="Unloading Challan">
                      <div className="flex items-center gap-2">
                        <Weight className="h-4 w-4" />
                        Unloading Challan
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tripNumber">Trip Number</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select trip" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TH-001">TH-001 - Chennai → Bangalore</SelectItem>
                    <SelectItem value="TH-002">TH-002 - Mumbai → Delhi</SelectItem>
                    <SelectItem value="TH-003">TH-003 - Bangalore → Hyderabad</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vehicleNumber">Vehicle Number</Label>
                <Input placeholder="Enter vehicle number" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="driverName">Driver Name</Label>
                <Input placeholder="Enter driver name" />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Name</Label>
                <Input placeholder="Enter customer name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPhone">Customer Phone</Label>
                <Input placeholder="Enter customer phone" />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fromLocation">From Location</Label>
                <Input placeholder="Enter pickup location" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="toLocation">To Location</Label>
                <Input placeholder="Enter delivery location" />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="packageCount">Package Count</Label>
                <Input type="number" placeholder="Enter package count" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="packageType">Package Type</Label>
                <Input placeholder="Enter package type" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="consignmentWeight">Weight</Label>
                <Input placeholder="Enter weight" />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="freight">Total Freight (₹)</Label>
                <Input type="number" placeholder="Enter freight amount" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="advance">Advance Paid (₹)</Label>
                <Input type="number" placeholder="Enter advance amount" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryDate">Delivery Date</Label>
                <Input type="date" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea placeholder="Enter any special instructions or remarks" rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                toast.success("Challan generated successfully!");
                setShowCreateDialog(false);
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <FileText className="h-4 w-4 mr-2" />
              Generate Challan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}