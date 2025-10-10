import React, { useState, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { toast } from "sonner@2.0.3";
import { RevenueCalculationService } from "../utils/revenueCalculationService";
import {
  Activity,
  Users,
  Truck,
  RefreshCw,
  CheckCircle,
} from "lucide-react";

interface StatsData {
  totalRevenue: number;
  totalCustomers: number;
  totalVendors: number;
  totalTrips: number;
  ongoingTrips: number;
  completedTrips: number;
}

interface DashboardStatsProps {
  isAuthenticated: boolean;
}

export function DashboardStats({ isAuthenticated }: DashboardStatsProps) {
  const [stats, setStats] = useState<StatsData>({
    totalRevenue: 0,
    totalCustomers: 0,
    totalVendors: 0,
    totalTrips: 0,
    ongoingTrips: 0,
    completedTrips: 0,
  });
  
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Calculate revenue from properly completed trips with revenue processing
  const calculateRevenue = (trips: any[]) => {
    return trips
      .filter(trip => {
        const tripStatus = trip.status?.toUpperCase() || '';
        
        // Only include COMPLETED trips with revenue processed
        const isCompleted = tripStatus === 'COMPLETED';
        const hasRevenueProcessed = trip.revenueProcessed === true || trip.isClosed === true;
        
        if (!isCompleted || !hasRevenueProcessed) {
          return false;
        }
        
        return true;
      })
      .reduce((total, trip) => {
        const amountFields = [
          trip.finalAmount,
          trip.totalRevenue,
          trip.billingHire,
          trip.totalAmount,
          trip.customerTotalAmount,
          trip.revenue,
          trip.finalSettlement,
          trip.netAmount
        ];

        for (let field of amountFields) {
          if (field) {
            const parsedAmount = parseFloat(field.toString().replace(/[₹,\s]/g, '')) || 0;
            if (parsedAmount > 0) {
              return total + parsedAmount;
            }
          }
        }
        return total;
      }, 0);
  };

  // Load dashboard data
  const loadDashboardData = async () => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    try {
      console.log('🔄 Loading dashboard data...');
      
      const { VendorService, CustomerService, TripService } = await import("../utils/firebase/firestore");
      
      // Try to load data with individual error handling
      let vendors = [];
      let customers = [];
      let trips = [];
      
      try {
        vendors = await VendorService.getAllVendors();
        console.log('✅ Vendors loaded:', vendors.length);
      } catch (vendorError) {
        console.warn('⚠️ Failed to load vendors:', vendorError.message);
        if (vendorError.code !== 'permission-denied') {
          throw vendorError; // Re-throw if not permission issue
        }
      }
      
      try {
        customers = await CustomerService.getAllCustomers();
        console.log('✅ Customers loaded:', customers.length);
      } catch (customerError) {
        console.warn('⚠️ Failed to load customers:', customerError.message);
        if (customerError.code !== 'permission-denied') {
          throw customerError; // Re-throw if not permission issue
        }
      }
      
      try {
        trips = await TripService.getAllTrips();
        console.log('✅ Trips loaded:', trips.length);
      } catch (tripError) {
        console.warn('⚠️ Failed to load trips:', tripError.message);
        if (tripError.code !== 'permission-denied') {
          throw tripError; // Re-throw if not permission issue
        }
      }

      console.log('📊 Raw data loaded:', {
        vendors: vendors.length,
        customers: customers.length,
        trips: trips.length
      });

      // Use unified revenue calculation service
      const revenueResult = RevenueCalculationService.calculateTotalRevenue(trips);
      const tripStats = RevenueCalculationService.getTripStatistics(trips);
      
      console.log('📊 Dashboard Revenue Calculation:', {
        totalRevenue: revenueResult.totalRevenue,
        eligibleTrips: revenueResult.eligibleTrips,
        tripStats: tripStats
      });

      const totalRevenue = revenueResult.totalRevenue;

      const ongoingTrips = tripStats.ongoingTrips;
      const completedTrips = tripStats.completedTrips;

      // Update stats
      const newStats: StatsData = {
        totalRevenue,
        totalCustomers: customers.length,
        totalVendors: vendors.length,
        totalTrips: trips.length,
        ongoingTrips,
        completedTrips,
      };

      setStats(newStats);
      setLastUpdated(new Date());

      console.log('✅ Dashboard stats updated:', newStats);
      
      // Debug information for troubleshooting
      const debugInfo = {
        totalTrips: trips.length,
        tripStatuses: trips.map(t => t.status).filter(Boolean),
        uniqueStatuses: [...new Set(trips.map(t => t.status).filter(Boolean))],
        ongoingTrips,
        completedTrips,
        completedTripsFound: trips.filter(trip => {
          const tripStatus = trip.status?.toUpperCase() || '';
          // Exclude cancelled trips from completed count
          if (tripStatus.includes('CANCEL') || tripStatus.includes('CANCEL')) {
            return false;
          }
          return (tripStatus === 'COMPLETED') ||
                 (trip.isClosed === true && !tripStatus.includes('CANCEL')) ||
                 (trip.closedDate && !tripStatus.includes('CANCEL'));
        }).length,
        cancelledTripsFound: trips.filter(trip => {
          const tripStatus = trip.status?.toUpperCase() || '';
          return tripStatus.includes('CANCEL');
        }).length,
        sampleTripWithRevenue: trips.find(trip => {
          const amountFields = [trip.finalAmount, trip.totalRevenue, trip.billingHire, trip.totalAmount];
          return amountFields.some(field => field && parseFloat(field.toString().replace(/[₹,\s]/g, '')) > 0);
        })
      };
      console.log('🔍 Debug Info:', debugInfo);
      
    } catch (error) {
      console.error('❌ Error loading dashboard data:', error);
      
      // Check if it's a permission error
      if (error.code === 'permission-denied') {
        toast.warning('Database permissions may need updating', {
          description: 'Some data may not be fully accessible until permissions are resolved.'
        });
      } else {
        toast.error('Failed to load dashboard data', {
          description: error.message || 'Please check your connection and try again.'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Load data on mount (no auto-refresh)
  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated]);

  // Manual refresh handler
  const handleManualRefresh = () => {
    loadDashboardData();
    toast.success('Dashboard refreshed successfully!');
  };

  // Stats configuration - Complete metrics dashboard
  const statsConfig = [
    {
      label: "Total Revenue",
      value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`,
      icon: Activity,
      color: "text-green-600",
    },
    {
      label: "Total Customers",
      value: stats.totalCustomers.toString(),
      icon: Users,
      color: "text-blue-600",
    },
    {
      label: "Total Vendors",
      value: stats.totalVendors.toString(),
      icon: Users,
      color: "text-indigo-600",
    },
    {
      label: "Total Trips",
      value: stats.totalTrips.toString(),
      icon: Truck,
      color: "text-cyan-600",
    },
    {
      label: "Ongoing Trips",
      value: stats.ongoingTrips.toString(),
      icon: Activity,
      color: "text-amber-600",
    },
    {
      label: "Completed Trips",
      value: stats.completedTrips.toString(),
      icon: CheckCircle,
      color: "text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Status Header */}
      <Card className="glass-card border-0 shadow-xl bg-blue-50/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">Dashboard Status</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-blue-700">
              <span>Last Updated: {lastUpdated.toLocaleTimeString()}</span>
              <Button
                onClick={handleManualRefresh}
                disabled={loading}
                size="sm"
                variant="outline"
                className="text-xs h-7"
              >
                <RefreshCw className={`h-3 w-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid - 3x2 layout for better readability */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statsConfig.map((stat, index) => (
          <Card key={index} className="glass-card border-0 shadow-xl morphing-card">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 neon-glow flex-shrink-0">
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="flex flex-col space-y-1 min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground leading-tight">{stat.label}</p>
                  <p className="text-2xl font-bold gradient-text leading-tight break-words">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <Card className="glass-card p-6">
            <div className="flex items-center gap-3">
              <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
              <span className="text-sm font-medium">Updating dashboard...</span>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}