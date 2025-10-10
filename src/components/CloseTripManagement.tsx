import { useState, useEffect } from "react";
// Date filters removed - component was deleted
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
  Dialog,
  DialogContent,
  DialogTrigger,
} from "./ui/dialog";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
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
import {
  Clock,
  Search,
  Filter,
  CheckCircle,
  AlertTriangle,
  MoreHorizontal,
  Eye,
  FileText,
  MapPin,
  Truck,
  User,
  Package,
  Calendar,
  Navigation,
  PlayCircle,
  PauseCircle,
  StopCircle,
  Route,
  Timer,
  DollarSign,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Phone,
  Download,
} from "lucide-react";
import { BasicCloseTripModal } from "./BasicCloseTripModal";
import { TripDetailsModal } from "./TripDetailsModal";
import { TripClosureDetailsModal } from "./TripClosureDetailsModal";
import { UserInfo, UserSelector } from "./UserSelector";
import { TripService, TripCloseService } from "../utils/firebase/firestore";
import { getUserDisplayName } from "../utils/rolePermissions";
import { toast } from "sonner@2.0.3";

// Helper function to get status color
const getStatusColor = (status: string) => {
  return statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-700 border-gray-200';
};

interface ActiveTrip {
  id: string;
  tripId: string;
  customerName: string;
  vendorName?: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  loadingPoint: string;
  unloadingPoint: string;
  expectedLoadingDate: string;
  expectedUnloadingDate: string;
  actualLoadingDate?: string;
  actualUnloadingDate?: string;
  status: string;
  cargo: string;
  weight: string;
  value: string;
  branch: string;
  remarks?: string;
  priority?: string;
  route?: string;
  distance?: string;
  estimatedCost?: string;
  currentLocation?: string;
  progress?: number;
  delayMinutes?: number;
  lastUpdate?: string;
  createdAt?: any;
  updatedAt?: any;
}

interface TripClosure {
  id: string;
  tripId: string;
  tripCode: string;
  closureType: 'COMPLETED' | 'CANCELLED' | 'DELAYED' | 'INTRANSIT' | 'DELIVERED' | 'LOADED';
  closureReason?: string;
  actualDeliveryTime?: string;
  finalKmReading?: number;
  fuelConsumed?: number;
  tollCharges?: number;
  otherExpenses?: number;
  totalCost?: number;
  customerFeedback?: string;
  driverComments?: string;
  proofOfDelivery?: string[];
  damageReport?: string;
  closedBy: string;
  closedAt: any;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

const statusColors = {
  "CREATE": "bg-blue-100 text-blue-700 border-blue-200",
  "INTRANSIT": "bg-blue-100 text-blue-700 border-blue-200",
  "LOADED": "bg-orange-100 text-orange-700 border-orange-200", 
  "DELIVERED": "bg-purple-100 text-purple-700 border-purple-200",
  "COMPLETED": "bg-green-100 text-green-700 border-green-200",
  "CANCELLED": "bg-red-100 text-red-700 border-red-200",
};

const priorityColors = {
  "LOW": "bg-green-100 text-green-700 border-green-200",
  "MEDIUM": "bg-yellow-100 text-yellow-700 border-yellow-200",
  "HIGH": "bg-red-100 text-red-700 border-red-200",
  "URGENT": "bg-purple-100 text-purple-700 border-purple-200",
};

const closureStatusColors = {
  "PENDING": "bg-yellow-100 text-yellow-700 border-yellow-200",
  "APPROVED": "bg-green-100 text-green-700 border-green-200",
  "REJECTED": "bg-red-100 text-red-700 border-red-200",
};

interface CloseTripManagementProps {
  currentUser?: {
    name: string;
    email: string;
  } | null;
}

export function CloseTripManagement({ currentUser }: CloseTripManagementProps = {}) {
  const [activeTrips, setActiveTrips] = useState<ActiveTrip[]>([]);
  const [closedTrips, setClosedTrips] = useState<TripClosure[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTrip, setSelectedTrip] = useState<ActiveTrip | null>(null);
  const [isBasicCloseTripModalOpen, setIsBasicCloseTripModalOpen] = useState(false);
  const [isConfirmCloseOpen, setIsConfirmCloseOpen] = useState(false);
  const [tripToClose, setTripToClose] = useState<ActiveTrip | null>(null);
  const [quickCloseUser, setQuickCloseUser] = useState<string>("");
  const [activeTab, setActiveTab] = useState("active");
  const [selectedClosedTrip, setSelectedClosedTrip] = useState<any>(null);
  const [isTripDetailsModalOpen, setIsTripDetailsModalOpen] = useState(false);
  const [selectedClosureForDetails, setSelectedClosureForDetails] = useState<TripClosure | null>(null);
  const [isTripClosureDetailsModalOpen, setIsTripClosureDetailsModalOpen] = useState(false);


  // Helper function to safely get string values
  const safeString = (value: any): string => {
    return value || 'N/A';
  };

  // Helper function to get correct progress based on trip status
  const getProgressForTrip = (trip: ActiveTrip): number => {
    // If trip status is COMPLETED, progress should be 100%
    if (trip.status === 'COMPLETED') {
      return 100;
    }
    
    // For other statuses, use the trip's progress value or calculate based on status
    if (trip.progress !== undefined && trip.progress !== null) {
      return trip.progress;
    }
    
    // Default progress based on status
    switch (trip.status) {
      case 'CREATE':
        return 0;
      case 'LOADED':
        return 25;
      case 'INTRANSIT':
        return 50;
      case 'DELIVERED':
        return 85;
      case 'CANCELLED':
        return 0;
      default:
        return 0;
    }
  };

  // Load active trips from Firebase
  const loadActiveTrips = async () => {
    try {
      const allTrips = await TripService.getAllTrips();
      
      // Filter for active trips - ONLY COMPLETED trips ready for closure
      // A trip is considered active for closure if:
      // 1. It has status COMPLETED and readyForClosure flag is true
      // 2. It hasn't been formally closed yet (isClosed !== true)
      const activeTripsData = allTrips
        .filter(trip => {
          // If trip has been through the closing process, exclude it from active trips
          if (trip.isClosed === true) return false;
          
          // CANCELLED trips go directly to history, so exclude them
          if (trip.status === 'CANCELLED') return false;
          
          // DELIVERED trips should NOT appear here - they stay in regular Trip Management
          if (trip.status === 'DELIVERED') return false;
          
          // ONLY include COMPLETED trips that are ready for closure
          if (trip.status === 'COMPLETED' && trip.readyForClosure === true) {
            console.log('✅ COMPLETED Trip Available for Closure:', {
              tripCode: trip.tripCode || trip.id,
              status: trip.status,
              readyForClosure: trip.readyForClosure,
              workflowStatus: trip.workflowStatus
            });
            return true;
          }
          
          // Exclude all other statuses - they belong in regular Trip Management
          console.log('⏭️ Trip stays in regular management:', {
            tripCode: trip.tripCode || trip.id,
            status: trip.status,
            reason: 'Not COMPLETED or not ready for closure'
          });
          return false;
        })
        .map(trip => ({
          id: trip.id,
          tripId: trip.tripCode || trip.id,
          customerName: trip.customerName || 'N/A',
          vendorName: trip.vendorName || 'N/A',
          driverName: trip.driverName || 'N/A',
          driverPhone: trip.driverContact || 'N/A',
          vehicleNumber: trip.vehicleNumber || 'N/A',
          loadingPoint: trip.loadingPoint || 'N/A',
          unloadingPoint: trip.unloadingPoint || 'N/A',
          expectedLoadingDate: trip.date || 'N/A',
          expectedUnloadingDate: trip.expectedUnloadingDate || 'N/A',
          actualLoadingDate: trip.actualLoadingDate || '',
          actualUnloadingDate: trip.actualUnloadingDate || '',
          cargo: trip.cargo || trip.vehicleSize || 'N/A',
          value: trip.billingHire || trip.totalAmount || 'N/A',
          branch: trip.branch || 'Main Branch',
          weight: trip.weight || 'N/A',
          driverPhone: trip.driverPhone || 'N/A',
          status: trip.status || 'CREATE',
          priority: trip.priority || 'MEDIUM'
        }));
      
      setActiveTrips(activeTripsData);
      
      // Store in local storage for offline access
      localStorage.setItem('mg-logistics-active-trips', JSON.stringify(activeTripsData));
    } catch (error) {
      console.error('Error loading active trips:', error);
      
      // Try to load from local storage as fallback
      const cachedData = localStorage.getItem('mg-logistics-active-trips');
      if (cachedData) {
        setActiveTrips(JSON.parse(cachedData));
        toast.info('Loaded from local cache - some data might be outdated');
      } else {
        toast.error('Failed to load active trips');
      }
    } finally {
      setLoading(false);
    }
  };

  // Load closed trips from Firebase - includes both closure records and completed trips
  const loadClosedTrips = async () => {
    try {
      // Get closure records from TripCloseService
      const closuresData = await TripCloseService.getAllTripClosures();
      
      // Get all trips and filter for closed/completed ones
      const allTrips = await TripService.getAllTrips();
      const completedTrips = allTrips.filter(trip => {
        // NEW WORKFLOW: Include CANCELLED trips and properly closed COMPLETED trips
        if (trip.status === 'CANCELLED') {
          console.log('🚫 CANCELLED Trip in Closed Trips:', {
            tripCode: trip.tripCode || trip.id,
            status: trip.status,
            isClosed: trip.isClosed,
            reason: 'CANCELLED trips appear in closed section'
          });
          return true; // CANCELLED trips always go to closed trips
        }
        
        if (trip.status === 'COMPLETED' && trip.isClosed === true) {
          console.log('✅ COMPLETED Trip in Closed Trips:', {
            tripCode: trip.tripCode || trip.id,
            status: trip.status,
            isClosed: trip.isClosed,
            reason: 'COMPLETED trip formally closed'
          });
          return true; // Only properly closed COMPLETED trips
        }
        
        // Legacy support for old closed trips
        return trip.closedDate || trip.isClosed;
      });
      
      // Create a unified list of closed trips
      const unifiedClosedTrips = [];
      
      // Add closure records with enhanced customer/route information
      closuresData.forEach(closure => {
        // Find the original trip data to get missing customer/route information
        const originalTrip = allTrips.find(trip => 
          trip.id === closure.tripId || 
          trip.tripCode === closure.tripCode ||
          trip.tripCode === closure.tripId
        );
        
        unifiedClosedTrips.push({
          ...closure,
          tripCode: closure.tripCode || closure.tripId || 'N/A',
          closureType: closure.closureType || 'N/A',
          // Fill in missing customer/route information from original trip
          customerName: closure.customerName || originalTrip?.customerName || 'N/A',
          loadingPoint: closure.loadingPoint || originalTrip?.loadingPoint || 'N/A',
          unloadingPoint: closure.unloadingPoint || originalTrip?.unloadingPoint || 'N/A',
          vehicleNumber: closure.vehicleNumber || originalTrip?.vehicleNumber || 'N/A',
          driverName: closure.driverName || originalTrip?.driverName || 'N/A',
          source: 'closure_record'
        });
      });
      
      // Add completed trips that don't have closure records
      completedTrips.forEach(trip => {
        // Check if this trip already has a closure record
        const hasClosureRecord = closuresData.some(closure => 
          closure.tripId === trip.id || closure.tripCode === trip.tripCode
        );
        
        if (!hasClosureRecord) {
          // Create a closure-like object from the trip data
          unifiedClosedTrips.push({
            id: `trip_${trip.id}`,
            tripId: trip.id,
            tripCode: trip.tripCode || trip.id,
            closureType: trip.status || 'COMPLETED',
            closureReason: trip.status === 'CANCELLED' ? 'Trip was cancelled' : 'Trip completed successfully',
            actualDeliveryTime: trip.completedDate || trip.closedDate || trip.updatedAt,
            totalCost: trip.finalAmount || trip.totalRevenue || trip.billingHire || trip.totalAmount || 0,
            closedBy: trip.closedBy || 'System',
            closedAt: trip.closedDate || trip.completedDate || trip.updatedAt,
            status: 'APPROVED',
            customerName: trip.customerName,
            driverName: trip.driverName,
            vehicleNumber: trip.vehicleNumber,
            loadingPoint: trip.loadingPoint,
            unloadingPoint: trip.unloadingPoint,
            source: 'completed_trip'
          });
        }
      });
      
      // Sort by closure date (newest first)
      unifiedClosedTrips.sort((a, b) => {
        const dateA = new Date(a.closedAt || a.actualDeliveryTime || 0);
        const dateB = new Date(b.closedAt || b.actualDeliveryTime || 0);
        return dateB.getTime() - dateA.getTime();
      });
      
      console.log(`📊 Loaded ${unifiedClosedTrips.length} closed trips (${closuresData.length} closure records + ${completedTrips.length} completed trips)`);
      
      setClosedTrips(unifiedClosedTrips);
      
      // Store in local storage
      localStorage.setItem('mg-logistics-closed-trips', JSON.stringify(unifiedClosedTrips));
    } catch (error) {
      console.error('Error loading closed trips:', error);
      
      // Try to load from local storage as fallback
      const cachedData = localStorage.getItem('mg-logistics-closed-trips');
      if (cachedData) {
        setClosedTrips(JSON.parse(cachedData));
        toast.info('Loaded closed trips from local cache');
      } else {
        toast.error('Failed to load closed trips');
      }
    }
  };

  // Load data on component mount
  useEffect(() => {
    loadActiveTrips();
    loadClosedTrips();
  }, []);

  // Refresh data
  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadActiveTrips(), loadClosedTrips()]);
    setRefreshing(false);
    toast.success('Data refreshed successfully');
  };



  // Handle trip closure
  const handleTripClose = async (tripId: string, closureData: any) => {
    try {
      // Create trip closure record with customer and route information
      const tripData = activeTrips.find(t => t.id === tripId);
      const closureRecord = {
        tripId: tripId,
        tripCode: tripData?.tripId || '',
        // Include customer and route information from original trip
        customerName: tripData?.customerName || '',
        loadingPoint: tripData?.loadingPoint || '',
        unloadingPoint: tripData?.unloadingPoint || '',
        vehicleNumber: tripData?.vehicleNumber || '',
        driverName: tripData?.driverName || '',
        ...closureData,
        closedBy: currentUser ? getUserDisplayName(currentUser.email) : 'System User',
        closedAt: new Date(),
        status: 'APPROVED' // Changed from PENDING to APPROVED since trip is closed
      };
      
      await TripCloseService.createTripClosure(closureRecord);
      
      // Update trip status based on closure type - all closures mark trip as closed
      const trip = activeTrips.find(t => t.id === tripId);
      if (trip) {
        // Preserve the actual closure type selected by user (COMPLETED, CANCELLED, DELIVERED, etc.)
        // All closure types result in trip being moved to closed section
        const newStatus = closureData.closureType || closureData.tripStatus || 'COMPLETED';
        
        console.log('🏷️ Trip Closure Status Mapping:', {
          selectedStatus: closureData.closureType || closureData.tripStatus,
          finalStatus: newStatus,
          closureType: closureData.closureType,
          tripStatus: closureData.tripStatus
        });
        
        // Debug: Show original trip data
        console.log('🚛 Original Trip Data:', {
          id: trip.id,
          tripId: trip.tripId,
          totalAmount: trip.totalAmount,
          billingHire: trip.billingHire,
          customerName: trip.customerName,
          status: trip.status
        });
        
        // Determine the revenue amount from the trip
        const revenueAmount = trip.totalAmount || trip.billingHire || trip.customerTotalAmount || trip.finalAmount || 0;
        
        console.log('💰 Revenue amount being saved:', revenueAmount);
        
        // Update trip status with revenue data - ONLY for COMPLETED trips
        const shouldProcessRevenue = newStatus === 'COMPLETED';
        
        const finalRevenue = {
          ...trip,
          status: newStatus,
          actualUnloadingDate: new Date().toISOString().split('T')[0],
          closedDate: new Date().toISOString(),
          isClosed: true, // Mark as closed for filtering
          inTripManagement: false, // Remove from Trip Management after formal closure
          
          // Revenue processing - ONLY for COMPLETED trips
          ...(shouldProcessRevenue && {
            finalAmount: revenueAmount,
            totalRevenue: revenueAmount,
            customerTotalAmount: revenueAmount,
            revenue: revenueAmount,
            finalSettlement: revenueAmount,
            netAmount: revenueAmount,
            revenueProcessed: true,
            revenueProcessedAt: new Date().toISOString()
          }),
          
          // Add completion data - preserve original closure type for record keeping
          completedDate: new Date().toISOString(),
          closureType: closureData.closureType || closureData.tripStatus,
          originalClosureType: closureData.closureType || closureData.tripStatus, // Keep track of how it was actually closed
          actualClosureStatus: newStatus // The actual status being applied
        };
        
        console.log('💰 Final Revenue Data Being Saved:', {
          tripId: trip.id,
          status: finalRevenue.status,
          closedDate: finalRevenue.closedDate,
          completedDate: finalRevenue.completedDate,
          finalAmount: finalRevenue.finalAmount,
          totalRevenue: finalRevenue.totalRevenue,
          revenue: finalRevenue.revenue,
          customerTotalAmount: finalRevenue.customerTotalAmount,
          billingHire: finalRevenue.billingHire,
          totalAmount: finalRevenue.totalAmount
        });
        
        await TripService.updateTrip(trip.id, finalRevenue);
        
        console.log('✅ Trip successfully updated in database with revenue data');
        
        await Promise.all([loadActiveTrips(), loadClosedTrips()]);
        
        // Dispatch event to notify other components (like RevenueAnalytics) to refresh
        window.dispatchEvent(new CustomEvent('tripClosed', { 
          detail: { tripId: trip.id, revenue: finalRevenue.finalAmount || finalRevenue.totalRevenue || 0 } 
        }));
        
        // Workflow messaging based on closure type
        if (shouldProcessRevenue) {
          toast.success('✅ Trip completed and revenue processed!', {
            description: 'Trip moved to Closed Trips and Trip History. Revenue has been added to analytics.'
          });
        } else {
          toast.success(`✅ Trip closed as ${newStatus}!`, {
            description: 'Trip moved to Closed Trips and Trip History. No revenue processed for non-completed trips.'
          });
        }
        
        console.log('📊 Trip Closure Workflow Complete:', {
          tripId: trip.tripCode || trip.id,
          finalStatus: newStatus,
          revenueProcessed: shouldProcessRevenue,
          movedToHistory: true,
          removedFromTripManagement: true,
          workflowComplete: true,
          locations: 'Closed Trips + Trip History',
          action: 'Removed from Trip Management'
        });
        setIsBasicCloseTripModalOpen(false);
        setSelectedTrip(null);
      }
    } catch (error) {
      console.error('Error closing trip:', error);
      toast.error('Failed to close trip');
    }
  };

  // Quick close trip (mark as completed without detailed closure)
  const handleQuickCloseTrip = async () => {
    if (!tripToClose) return;

    try {
      console.log('🚛 Quick Close - Original Trip Data:', {
        id: tripToClose.id,
        tripId: tripToClose.tripId,
        totalAmount: tripToClose.totalAmount,
        billingHire: tripToClose.billingHire,
        customerName: tripToClose.customerName,
        status: tripToClose.status
      });
      
      // Determine the revenue amount from the trip
      const revenueAmount = tripToClose.totalAmount || tripToClose.billingHire || tripToClose.customerTotalAmount || tripToClose.finalAmount || 0;
      
      console.log('💰 Quick Close - Revenue amount being saved:', revenueAmount);
      
      // Create trip closure record for quick close with customer and route information
      const closureRecord = {
        tripId: tripToClose.id,
        tripCode: tripToClose.tripId,
        // Include customer and route information from original trip
        customerName: tripToClose.customerName || '',
        loadingPoint: tripToClose.loadingPoint || '',
        unloadingPoint: tripToClose.unloadingPoint || '',
        vehicleNumber: tripToClose.vehicleNumber || '',
        driverName: tripToClose.driverName || '',
        closureType: 'COMPLETED',
        closureReason: 'Quick closure - marked as completed',
        actualDeliveryTime: new Date().toISOString(),
        totalCost: revenueAmount,
        closedBy: quickCloseUser || (currentUser ? getUserDisplayName(currentUser.email) : 'System User'),
        closedAt: new Date(),
        status: 'APPROVED'
      };
      
      await TripCloseService.createTripClosure(closureRecord);
      
      // Update trip status with revenue data
      const finalRevenue = {
        ...tripToClose,
        status: 'COMPLETED',
        actualUnloadingDate: new Date().toISOString().split('T')[0],
        closedDate: new Date().toISOString(),
        isClosed: true, // Mark as closed for filtering
        inTripManagement: false, // Remove from Trip Management after formal closure
        
        // Add financial data to trip record for revenue analytics
        finalAmount: revenueAmount,
        totalRevenue: revenueAmount,
        customerTotalAmount: revenueAmount,
        revenue: revenueAmount,
        finalSettlement: revenueAmount,
        netAmount: revenueAmount,
        
        // Add completion data
        completedDate: new Date().toISOString(),
        closureType: 'COMPLETED'
      };
      
      console.log('💰 Quick Close - Final Revenue Data Being Saved:', {
        tripId: tripToClose.id,
        status: finalRevenue.status,
        closedDate: finalRevenue.closedDate,
        completedDate: finalRevenue.completedDate,
        finalAmount: finalRevenue.finalAmount,
        totalRevenue: finalRevenue.totalRevenue,
        revenue: finalRevenue.revenue,
        customerTotalAmount: finalRevenue.customerTotalAmount,
        billingHire: finalRevenue.billingHire,
        totalAmount: finalRevenue.totalAmount,
        removedFromTripManagement: true,
        isClosed: true
      });
      
      await TripService.updateTrip(tripToClose.id, finalRevenue);
      
      console.log('✅ Quick Close - Trip successfully updated in database with revenue data');
      
      await Promise.all([loadActiveTrips(), loadClosedTrips()]);
      
      // Dispatch event to notify other components (like RevenueAnalytics) to refresh
      window.dispatchEvent(new CustomEvent('tripClosed', { 
        detail: { tripId: tripToClose.id, revenue: finalRevenue.finalAmount || finalRevenue.totalRevenue || 0 } 
      }));
      
      toast.success('✅ Trip quick-closed and revenue processed!', {
        description: 'Trip moved to Closed Trips and Trip History. Revenue has been added to analytics.'
      });
      setIsConfirmCloseOpen(false);
      setTripToClose(null);
      setQuickCloseUser("");
    } catch (error) {
      console.error('Error closing trip:', error);
      toast.error('Failed to close trip');
    }
  };

  // Filter active trips based on search term and priority
  const getFilteredActiveTrips = () => {
    return activeTrips.filter(trip => {
      const searchTermLower = searchTerm.toLowerCase();
      const matchesSearch = 
        (trip.tripId || '').toLowerCase().includes(searchTermLower) ||
        (trip.customerName || '').toLowerCase().includes(searchTermLower) ||
        (trip.driverName || '').toLowerCase().includes(searchTermLower) ||
        (trip.vehicleNumber || '').toLowerCase().includes(searchTermLower);
      
      const matchesPriority = priorityFilter === "All" || trip.priority === priorityFilter;
      
      return matchesSearch && matchesPriority;
    });
  };

  // Filter closed trips
  const filteredClosedTrips = closedTrips.filter(closure => {
    const searchTermLower = searchTerm.toLowerCase();
    const matchesSearch = 
      (closure.tripCode || '').toLowerCase().includes(searchTermLower) ||
      (closure.closureType || '').toLowerCase().includes(searchTermLower);
    
    // Apply status filter
    const matchesStatus = statusFilter === "all" || closure.closureType === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Get trip statistics
  const getActiveStats = () => {
    const total = activeTrips.length;
    const inTransit = activeTrips.filter(t => t.status === 'INTRANSIT').length;
    const loaded = activeTrips.filter(t => t.status === 'LOADED').length;
    const delivered = activeTrips.filter(t => t.status === 'DELIVERED').length;
    const delayed = activeTrips.filter(t => t.delayMinutes && t.delayMinutes > 0).length;
    
    return { total, inTransit, loaded, delivered, delayed };
  };

  const getClosedStats = () => {
    const total = closedTrips.length;
    // Only count trips that have been properly closed through the closure process
    const completed = closedTrips.filter(c => 
      c.closureType === 'COMPLETED' ||
      c.originalClosureType === 'COMPLETED'
    ).length;
    const cancelled = closedTrips.filter(c => 
      c.closureType === 'CANCELLED' ||
      c.originalClosureType === 'CANCELLED'
    ).length;
    const pending = closedTrips.filter(c => c.status === 'PENDING').length;
    
    // Note: DELIVERED trips should NOT appear in closed stats until manually completed
    return { total, completed, cancelled, pending };
  };

  const activeStats = getActiveStats();
  const closedStats = getClosedStats();
  const filteredActiveTrips = getFilteredActiveTrips();



  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading trip data...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Close Trip Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor and close active trips, view closure history
          </p>

        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2"
          >
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>
      </div>

      {/* Tabs for Active and Closed Trips */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="active" className="flex items-center gap-2">
            <Truck className="h-4 w-4" />
            Active Trips ({activeStats.total})
          </TabsTrigger>
          <TabsTrigger value="closed" className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Closed Trips ({closedStats.total})
          </TabsTrigger>
        </TabsList>

        {/* Active Trips Tab */}
        <TabsContent value="active" className="space-y-6">
          {/* Status Legend */}
          <Card className="glass-card border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="font-medium text-gray-700">Trip Flow:</div>
                <div className="flex items-center gap-1">
                  <Badge className="bg-orange-100 text-orange-700 border-orange-200">LOADED</Badge>
                  <span className="text-xs text-gray-500">→</span>
                </div>
                <div className="flex items-center gap-1">
                  <Badge className="bg-blue-100 text-blue-700 border-blue-200">INTRANSIT</Badge>
                  <span className="text-xs text-gray-500">→</span>
                </div>
                <div className="flex items-center gap-1">
                  <Badge className="bg-purple-100 text-purple-700 border-purple-200">DELIVERED</Badge>
                  <span className="text-xs text-gray-500">→</span>
                </div>
                <Badge className="bg-green-100 text-green-700 border-green-200">COMPLETED</Badge>
                <span className="text-xs text-gray-500">|</span>
                <Badge className="bg-red-100 text-red-700 border-red-200">CANCELLED</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Statistics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="glass-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{activeStats.total}</div>
                  <div className="text-xs text-muted-foreground">Total Active</div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{activeStats.inTransit}</div>
                  <div className="text-xs text-muted-foreground">In Transit</div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{activeStats.delivered}</div>
                  <div className="text-xs text-muted-foreground">Delivered</div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{activeStats.delayed}</div>
                  <div className="text-xs text-muted-foreground">Delayed</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Active Trips ({filteredActiveTrips.length})
                </CardTitle>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search trips..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredActiveTrips.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <Truck className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No active trips found</h3>
                  <p className="text-sm text-muted-foreground">
                    {searchTerm ? 'No trips match your search criteria.' : 'All trips have been completed or closed.'}
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Trip ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredActiveTrips.map((trip) => (
                      <TableRow key={trip.id}>
                        <TableCell className="font-medium text-blue-600">
                          {trip.tripId || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{trip.customerName}</div>
                          <div className="text-sm text-muted-foreground">{trip.cargo}</div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm font-medium">
                              <User className="h-3 w-3" />
                              {trip.driverName}
                            </div>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Phone className="h-3 w-3" />
                              {trip.driverPhone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{trip.vehicleNumber}</div>
                          <div className="text-sm text-muted-foreground">{trip.weight}</div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm">
                              <MapPin className="h-3 w-3 text-green-600" />
                              {trip.loadingPoint}
                            </div>
                            <div className="flex items-center gap-1 text-sm">
                              <MapPin className="h-3 w-3 text-red-600" />
                              {trip.unloadingPoint}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={`${getStatusColor(trip.status)} border`}
                          >
                            {trip.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full transition-all" 
                                  style={{ width: `${getProgressForTrip(trip)}%` }}
                                />
                              </div>
                              <span className="text-xs font-medium">{getProgressForTrip(trip)}%</span>
                            </div>
                            {trip.delayMinutes && trip.delayMinutes > 0 && (
                              <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">
                                Delayed {trip.delayMinutes}min
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-2 justify-end">
                            {/* Actions Dropdown */}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedTrip(trip);
                                    setIsBasicCloseTripModalOpen(true);
                                  }}
                                >
                                  <StopCircle className="h-4 w-4 mr-2" />
                                  Detailed Close
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setTripToClose(trip);
                                    setQuickCloseUser(currentUser ? `${currentUser.name} (${currentUser.email})` : 'System User');
                                    setIsConfirmCloseOpen(true);
                                  }}
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Quick Close
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Closed Trips Tab */}
        <TabsContent value="closed" className="space-y-6">
          {/* Closed Trip Statistics */}
          <div className="grid grid-cols-4 gap-4">
            <Card className="glass-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{closedStats.completed}</div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{closedStats.cancelled}</div>
                  <div className="text-xs text-muted-foreground">Cancelled</div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{closedStats.pending}</div>
                  <div className="text-xs text-muted-foreground">Pending Review</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Closed Trips ({filteredClosedTrips.length})
                </CardTitle>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search closed trips..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  {/* Status Filter */}
                  <div className="w-full sm:w-48">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="h-10 bg-white border-gray-300">
                        <Filter className="h-4 w-4 mr-2 text-gray-500" />
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="COMPLETED">
                          <div className="flex items-center gap-2">
                            <div className="px-2 py-1 rounded-md text-xs font-medium bg-green-100 text-green-700">
                              COMPLETED
                            </div>
                          </div>
                        </SelectItem>
                        <SelectItem value="CANCELLED">
                          <div className="flex items-center gap-2">
                            <div className="px-2 py-1 rounded-md text-xs font-medium bg-red-100 text-red-700">
                              CANCELLED
                            </div>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredClosedTrips.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <CheckCircle2 className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No closed trips found</h3>
                  <p className="text-sm text-muted-foreground">
                    No trips have been closed yet. Completed trips will appear here automatically.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Trip Code</TableHead>
                      <TableHead>Customer & Route</TableHead>
                      <TableHead>Closure Type</TableHead>
                      <TableHead>Closed Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Closed By</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredClosedTrips.map((closure) => (
                      <TableRow key={closure.id}>
                        <TableCell className="font-medium text-blue-600">
                          {closure.tripCode || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium text-sm">{closure.customerName || 'N/A'}</div>
                            {(closure.loadingPoint && closure.loadingPoint !== 'N/A') || (closure.unloadingPoint && closure.unloadingPoint !== 'N/A') ? (
                              <div className="text-xs text-muted-foreground">
                                {closure.loadingPoint && closure.loadingPoint !== 'N/A' && closure.unloadingPoint && closure.unloadingPoint !== 'N/A' ? 
                                  `${closure.loadingPoint} → ${closure.unloadingPoint}` :
                                  (closure.loadingPoint && closure.loadingPoint !== 'N/A') ? closure.loadingPoint : 
                                  (closure.unloadingPoint && closure.unloadingPoint !== 'N/A') ? closure.unloadingPoint : 'Route info not available'
                                }
                              </div>
                            ) : (
                              <div className="text-xs text-muted-foreground text-gray-500">Route info not available</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={
                              closure.closureType === 'COMPLETED' ? 'bg-green-100 text-green-700 border-green-200' :
                              closure.closureType === 'CANCELLED' ? 'bg-red-100 text-red-700 border-red-200' :
                              'bg-yellow-100 text-yellow-700 border-yellow-200'
                            }
                          >
                            {closure.closureType || 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {closure.closedAt ? 
                            new Date(closure.closedAt.seconds ? closure.closedAt.seconds * 1000 : closure.closedAt).toLocaleDateString('en-IN') 
                            : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={
                              closure.status === 'APPROVED' ? 'bg-green-100 text-green-700 border-green-200' :
                              closure.status === 'REJECTED' ? 'bg-red-100 text-red-700 border-red-200' :
                              'bg-yellow-100 text-yellow-700 border-yellow-200'
                            }
                          >
                            {closure.status || 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <UserInfo 
                            closedBy={closure.closedBy || 'N/A'} 
                            closedAt={closure.closedAt}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => {
                                setSelectedClosureForDetails(closure);
                                setIsTripClosureDetailsModalOpen(true);
                              }}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      {selectedTrip && (
        <BasicCloseTripModal
          trip={selectedTrip}
          isOpen={isBasicCloseTripModalOpen}
          onClose={() => {
            setIsBasicCloseTripModalOpen(false);
            setSelectedTrip(null);
          }}
          onSubmit={handleTripClose}
          currentUser={currentUser}
        />
      )}

      {/* Quick Close Confirmation Dialog */}
      <AlertDialog open={isConfirmCloseOpen} onOpenChange={(open) => {
        setIsConfirmCloseOpen(open);
        if (!open) {
          setQuickCloseUser("");
        }
      }}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              Quick Close Trip
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <div className="text-sm text-gray-600">
                Are you sure you want to mark this trip as completed? This action cannot be undone.
              </div>
              
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-blue-800">Trip Details</span>
                </div>
                <div className="text-sm text-blue-700 space-y-1">
                  <div><strong>Trip ID:</strong> {tripToClose?.tripId}</div>
                  <div><strong>Customer:</strong> {tripToClose?.customerName}</div>
                  <div><strong>Vehicle:</strong> {tripToClose?.vehicleNumber}</div>
                </div>
              </div>

              <div className="space-y-2">
                <UserSelector
                  value={quickCloseUser}
                  onValueChange={setQuickCloseUser}
                  currentUser={currentUser}
                  required={true}
                  label="Close Trip As"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex gap-2">
            <AlertDialogCancel className="flex-1">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleQuickCloseTrip}
              disabled={!quickCloseUser}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Close Trip
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Trip Details Modal for Closed Trips */}
      {selectedClosedTrip && (
        <TripDetailsModal
          trip={selectedClosedTrip}
          isOpen={isTripDetailsModalOpen}
          onClose={() => {
            setIsTripDetailsModalOpen(false);
            setSelectedClosedTrip(null);
          }}
        />
      )}

      {/* Trip Closure Details Modal */}
      {selectedClosureForDetails && (
        <TripClosureDetailsModal
          closure={selectedClosureForDetails}
          isOpen={isTripClosureDetailsModalOpen}
          onClose={() => {
            setIsTripClosureDetailsModalOpen(false);
            setSelectedClosureForDetails(null);
          }}
        />
      )}
    </div>
  );
}