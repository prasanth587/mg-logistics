import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

import {
  History,
  Search,
  Filter,
  MapPin,
  Clock,
  Truck,
  Calendar,
  Package,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Trash2,
  Download,
  FileSpreadsheet,
  CalendarDays,
  TrendingUp,
  BarChart3,
  Activity,
  DollarSign,
  Route,
  Users,
  Navigation,
  Phone,
  Package2,
  PieChart,
  TrendingDown,
  Filter as FilterIcon,
  ListFilter,
  SortAsc,
  SortDesc,
  MoreHorizontal,
  BookOpen,
  Target,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { toast } from "sonner@2.0.3";
import { TripService } from "../utils/firebase/firestore";
// Date filters removed - component was deleted

interface Trip {
  id: string;
  tripCode: string;
  date: string;
  startDate?: string;
  invoiceNumber: string;
  vehicleNumber: string;
  tonnage: string;
  customerName: string;
  customerPhone: string;
  vendorName: string;
  vendorPhone: string;
  driverName: string;
  driverContact: string;
  loadingPoint: string;
  unloadingPoint: string;
  billingHire: string;
  vendorHire: string;
  vendorTotalAmount?: string;
  status: string;
  priority: string;
  description: string;
  liveLocationTracking: boolean;
  createdAt?: string;
  updatedAt?: string;
  distance?: string;
  weight?: string;
  weightQuantity?: string;
  packageCount?: string;
  containerType?: string;
  freight?: string;
  vehicleSize?: string;
}

export function TripHistory() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [filteredTrips, setFilteredTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  // Date filtering removed - component was deleted

  // Load trips
  useEffect(() => {
    loadTrips();
    
    // Listen for trip closure events to auto-refresh
    const handleTripClosed = () => {
      console.log('🔄 Trip History: Received trip closure event, refreshing data...');
      loadTrips();
    };
    
    window.addEventListener('tripClosed', handleTripClosed);
    
    // Cleanup listener on unmount
    return () => {
      window.removeEventListener('tripClosed', handleTripClosed);
    };
  }, []);

  // Filter trips based on search and filters
  useEffect(() => {
    filterTrips();
  }, [trips, searchQuery, statusFilter, priorityFilter]);

  const loadTrips = async () => {
    try {
      setLoading(true);
      const tripsData = await TripService.getAll();
      setTrips(tripsData || []);
    } catch (error) {
      console.error("Error loading trips:", error);
      toast.error("Failed to load trip history");
    } finally {
      setLoading(false);
    }
  };

  const filterTrips = () => {
    let filtered = [...trips];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (trip) =>
          trip.tripCode?.toLowerCase().includes(query) ||
          trip.customerName?.toLowerCase().includes(query) ||
          trip.vendorName?.toLowerCase().includes(query) ||
          trip.driverName?.toLowerCase().includes(query) ||
          trip.vehicleNumber?.toLowerCase().includes(query) ||
          trip.loadingPoint?.toLowerCase().includes(query) ||
          trip.unloadingPoint?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((trip) => trip.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== "all") {
      filtered = filtered.filter((trip) => trip.priority === priorityFilter);
    }

    // Date filter removed - component was deleted

    setFilteredTrips(filtered);
  };

  // Date range text function removed - component was deleted

  // Excel Export Function
  const handleExportToExcel = async () => {
    try {
      setExportLoading(true);
      
      if (!filteredTrips || filteredTrips.length === 0) {
        toast.error('No trip data found to export');
        setExportLoading(false);
        return;
      }

      // Sort trips by date (newest first)
      const sortedTrips = [...filteredTrips].sort((a, b) => {
        const dateA = new Date(a.date || a.startDate || a.createdAt || '');
        const dateB = new Date(b.date || b.startDate || b.createdAt || '');
        return dateB.getTime() - dateA.getTime();
      });

      // Helper functions
      const cleanText = (text: any) => {
        if (!text) return '';
        return String(text).replace(/"/g, '""').replace(/,/g, ' ').replace(/\n/g, ' ').replace(/\r/g, ' ');
      };

      const formatDate = (dateStr: any) => {
        if (!dateStr) return '';
        try {
          return new Date(dateStr).toLocaleDateString('en-IN');
        } catch {
          return cleanText(dateStr);
        }
      };

      const formatCurrency = (amount: any) => {
        if (!amount) return '';
        const cleanAmount = String(amount).replace(/[^0-9.]/g, '');
        return cleanAmount || '';
      };

      // Generate CSV content with only trip creation details
      const csvRows = [
        'MG LOGISTICS - TRIP HISTORY EXPORT',
        `Generated: ${new Date().toLocaleDateString('en-IN')} ${new Date().toLocaleTimeString('en-IN')}`,
        `Total Records: ${sortedTrips.length}`,
        '',
        'Trip Code,Date,Invoice Number,Vehicle Number,Tonnage,Customer Name,Customer Phone,Vendor Name,Vendor Phone,Driver Name,Driver Contact,Loading Point,Unloading Point,Billing Hire,Vendor Hire,Status,Priority,Description,Live Location Tracking'
      ];

      // Add trip data rows
      sortedTrips.forEach((trip) => {
        const row = [
          cleanText(trip.tripCode || ''),
          formatDate(trip.date || trip.startDate),
          cleanText(trip.invoiceNumber || ''),
          cleanText(trip.vehicleNumber || ''),
          cleanText(trip.tonnage || ''),
          cleanText(trip.customerName || ''),
          cleanText(trip.customerPhone || ''),
          cleanText(trip.vendorName || ''),
          cleanText(trip.vendorPhone || ''),
          cleanText(trip.driverName || ''),
          cleanText(trip.driverContact || ''),
          cleanText(trip.loadingPoint || ''),
          cleanText(trip.unloadingPoint || ''),
          formatCurrency(trip.billingHire || ''),
          formatCurrency(trip.vendorHire || ''),
          cleanText(trip.status || ''),
          cleanText(trip.priority || ''),
          cleanText(trip.description || ''),
          trip.liveLocationTracking ? 'Yes' : 'No'
        ].join(',');
        
        csvRows.push(row);
      });

      const csvContent = csvRows.join('\n');

      // Create and download the file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      
      // Generate filename with current date and filter info
      const filterSuffix = ''; // Date filter removed
      const statusSuffix = statusFilter !== 'all' ? `_${statusFilter}` : '';
      const filename = `MG_Logistics_Trip_History${filterSuffix}${statusSuffix}_${new Date().toLocaleDateString('en-IN').replace(/\//g, '_')}.csv`;
      
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`✅ Trip history exported successfully!`, {
        description: `${sortedTrips.length} records exported to ${filename}`
      });

      // Send notification for data export
      await comprehensiveNotificationService.notifyDataExported({
        recordCount: sortedTrips.length,
        dataType: 'Trip History',
        fileName: filename,
        filters: {
          // dateFilter removed - component was deleted
          statusFilter: statusFilter !== 'all' ? statusFilter : null,
          priorityFilter: priorityFilter !== 'all' ? priorityFilter : null,
          searchQuery: searchQuery || null
        }
      }, 'System User');
      
    } catch (error) {
      console.error('Error exporting trip history:', error);
      toast.error(`Failed to export trip history: ${error.message || 'Unknown error'}`);
    } finally {
      setExportLoading(false);
    }
  };

  // Auto-detect and offer to clear mock data
  useEffect(() => {
    if (trips.length > 0) {
      const mockTrips = trips.filter(trip => {
        const hasNAValues = (
          trip.customerName === 'N/A' ||
          trip.vendorName === 'N/A' ||
          trip.driverName === 'N/A' ||
          !trip.customerName ||
          !trip.vendorName ||
          !trip.driverName
        );
        
        const hasGenericValues = (
          trip.customerName === 'Current User' ||
          trip.vendorName === 'Current User' ||
          trip.driverName === 'Current User'
        );
        
        return hasNAValues || hasGenericValues;
      });

      if (mockTrips.length > 0 && mockTrips.length === trips.length) {
        const shouldClear = window.confirm(
          `🧹 Detected ${mockTrips.length} test/mock trip records. Would you like to clear them to start fresh?`
        );
        
        if (shouldClear) {
          clearMockData();
        }
      }
    }
  }, [trips]);

  const clearMockData = async () => {
    try {
      const mockTrips = trips.filter(trip => {
        const hasNAValues = (
          trip.customerName === 'N/A' ||
          trip.vendorName === 'N/A' ||
          trip.driverName === 'N/A' ||
          !trip.customerName ||
          !trip.vendorName ||
          !trip.driverName
        );
        
        const hasGenericValues = (
          trip.customerName === 'Current User' ||
          trip.vendorName === 'Current User' ||
          trip.driverName === 'Current User'
        );
        
        return hasNAValues || hasGenericValues;
      });

      for (const trip of mockTrips) {
        await TripService.delete(trip.id);
      }

      await loadTrips();
      toast.success(`✅ Cleared ${mockTrips.length} mock trip records successfully!`);
      
    } catch (error) {
      console.error('Error clearing mock data:', error);
      toast.error('Failed to clear mock data');
    }
  };

  const handleDeleteTrip = async (trip: Trip) => {
    const confirmMessage = `Are you sure you want to delete this trip?\n\nTrip Code: ${trip.tripCode}\nCustomer: ${trip.customerName}\nDate: ${formatDate(trip.date || trip.startDate)}\n\nThis action cannot be undone.`;
    
    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      console.log('🗑️ Attempting to delete trip:', trip.id);
      
      // Delete the trip using the TripService's deleteTrip method
      await TripService.deleteTrip(trip.id);
      
      console.log('✅ Trip deleted successfully, refreshing list...');
      
      // Refresh the trips list
      await loadTrips();
      
      toast.success(`Trip ${trip.tripCode} deleted successfully`, {
        description: 'The trip record has been permanently removed.'
      });

      console.log('🔔 Trip deletion completed successfully');
      
    } catch (error) {
      console.error('❌ Error deleting trip:', error);
      toast.error('Failed to delete trip', {
        description: error?.message || 'An unexpected error occurred'
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'CREATE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'INTRANSIT':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'LOADED':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'DELIVERED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'urgent':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'normal':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN');
    } catch {
      return 'Invalid Date';
    }
  };

  const formatCurrency = (amount: string) => {
    if (!amount) return 'N/A';
    try {
      const cleanAmount = amount.replace(/[^0-9.]/g, '');
      if (!cleanAmount) return 'N/A';
      return `₹${parseFloat(cleanAmount).toLocaleString('en-IN')}`;
    } catch {
      return amount;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-muted-foreground">Loading trip history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold tracking-tight">Trip History</h1>
          <p className="text-sm text-muted-foreground">
            View and export comprehensive trip records
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={loadTrips}
            disabled={loading}
            variant="outline"
            className="text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </>
            )}
          </Button>
          <Button
            onClick={handleExportToExcel}
            disabled={exportLoading || filteredTrips.length === 0}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {exportLoading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Export Excel
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="glass-card border-0 shadow-xl">
        <CardContent className="p-4 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search trips..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="CREATE">Create</SelectItem>
                  <SelectItem value="INTRANSIT">In Transit</SelectItem>
                  <SelectItem value="LOADED">Loaded</SelectItem>
                  <SelectItem value="DELIVERED">Delivered</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Priority Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Date Range</label>
              {/* Date filters removed - component was deleted */}
            </div>
          </div>

          {/* Filter Summary */}
          <div className="mt-4 flex flex-wrap gap-2 text-sm text-muted-foreground">
            <span>
              Showing <span className="font-semibold text-foreground">{filteredTrips.length}</span> of{" "}
              <span className="font-semibold text-foreground">{trips.length}</span> trips
            </span>
            {/* Date filter display removed - component was deleted */}
            {statusFilter !== "all" && (
              <>
                <span>•</span>
                <span>Status: {statusFilter}</span>
              </>
            )}
            {priorityFilter !== "all" && (
              <>
                <span>•</span>
                <span>Priority: {priorityFilter}</span>
              </>
            )}
            {searchQuery && (
              <>
                <span>•</span>
                <span>Search: "{searchQuery}"</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Trip History Table */}
      <Card className="glass-card border-0 shadow-xl">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-slate-200/50">
                  <TableHead className="font-semibold">Trip Code</TableHead>
                  <TableHead className="font-semibold">Date</TableHead>
                  <TableHead className="font-semibold">Customer</TableHead>
                  <TableHead className="font-semibold">Route</TableHead>
                  <TableHead className="font-semibold">Vehicle</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold">Priority</TableHead>
                  <TableHead className="font-semibold">Amount</TableHead>
                  <TableHead className="font-semibold text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTrips.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <div className="space-y-2">
                        <History className="h-8 w-8 text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground">
                          {searchQuery || statusFilter !== "all" || priorityFilter !== "all"
                            ? "No trips found matching your filters"
                            : "No trip history available"}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTrips.map((trip) => (
                    <TableRow key={trip.id} className="hover:bg-slate-50/50">
                      <TableCell>
                        <div className="space-y-1">
                          <span className="font-mono text-sm font-medium text-blue-600">
                            {trip.tripCode || 'N/A'}
                          </span>
                          <div className="text-xs text-muted-foreground">
                            {trip.invoiceNumber || 'No Invoice'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Calendar className="h-3 w-3" />
                            {formatDate(trip.date || trip.startDate)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium text-sm">{trip.customerName || 'N/A'}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {trip.customerPhone || 'N/A'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-green-600" />
                            <span className="truncate max-w-[120px]" title={trip.loadingPoint}>
                              {trip.loadingPoint || 'N/A'}
                            </span>
                          </div>
                          <div className="text-sm flex items-center gap-1">
                            <Navigation className="h-3 w-3 text-red-600" />
                            <span className="truncate max-w-[120px]" title={trip.unloadingPoint}>
                              {trip.unloadingPoint || 'N/A'}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Truck className="h-3 w-3" />
                            {trip.vehicleNumber || 'N/A'}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {trip.tonnage || 'N/A'} tons
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`${getStatusColor(trip.status)} text-xs font-medium`}
                        >
                          {trip.status || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`${getPriorityColor(trip.priority)} text-xs font-medium`}
                        >
                          {trip.priority || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">
                            {formatCurrency(trip.billingHire)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Vendor: {formatCurrency(trip.vendorHire)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteTrip(trip)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>


    </div>
  );
}