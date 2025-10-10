import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { toast } from "sonner@2.0.3";
import { RevenueCalculationService } from "../utils/revenueCalculationService";
import { BarChart3, Calendar, Activity, RefreshCw } from "lucide-react";

interface RevenueData {
  daily: number;
  weekly: number;
  monthly: number;
  yearly: number;
}

interface RevenueAnalyticsProps {
  isAuthenticated: boolean;
}

export function RevenueAnalytics({ isAuthenticated }: RevenueAnalyticsProps) {
  const [revenueFilter, setRevenueFilter] = useState('monthly');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [revenueData, setRevenueData] = useState<RevenueData>({
    daily: 0,
    weekly: 0,
    monthly: 0,
    yearly: 0
  });
  const [loading, setLoading] = useState(false);

  // Calculate revenue for different time periods
  const calculateRevenue = (trips: any[], filterType: string, targetDate = new Date()) => {
    const today = new Date(targetDate);
    const revenue: RevenueData = { daily: 0, weekly: 0, monthly: 0, yearly: 0 };

    console.log('🔍 Revenue Calculation:', {
      totalTrips: trips.length,
      targetDate: today.toISOString(),
      filterType
    });

    trips.forEach((trip, index) => {
      // NEW WORKFLOW: Only include trips that are COMPLETED and have revenue processed
      const tripStatus = trip.status?.toUpperCase() || '';
      const isCompleted = tripStatus === 'COMPLETED';
      const hasRevenueProcessed = trip.revenueProcessed === true || trip.isClosed === true;

      if (!isCompleted) {
        console.log(`⏭️ Trip ${index + 1} (${trip.tripId || trip.id}) - Status: ${tripStatus} - Skipping (not COMPLETED)`);
        return;
      }

      if (!hasRevenueProcessed) {
        console.log(`💰 Trip ${index + 1} (${trip.tripId || trip.id}) - Status: ${tripStatus} - Skipping (revenue not processed)`);
        return;
      }

      // Get trip date (try multiple date fields)
      const tripDate = new Date(
        trip.closedDate || 
        trip.completedDate || 
        trip.endDate || 
        trip.date || 
        trip.createdAt || 
        trip.startDate || 
        trip.updatedAt
      );

      if (isNaN(tripDate.getTime())) {
        console.log(`❌ Trip ${index + 1} (${trip.tripId || trip.id}) - Invalid date`);
        return;
      }

      // Get amount (try multiple amount fields)
      let amount = 0;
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
            amount = parsedAmount;
            console.log(`💰 Trip ${index + 1} (${trip.tripId || trip.id}) - Found amount: ₹${amount} from field: ${amountFields.indexOf(field) === 0 ? 'finalAmount' : amountFields.indexOf(field) === 1 ? 'totalRevenue' : amountFields.indexOf(field) === 2 ? 'billingHire' : 'other'}`);
            break;
          }
        }
      }

      if (amount <= 0) {
        console.log(`❌ Trip ${index + 1} (${trip.tripId || trip.id}) - No valid amount found. Available fields:`, {
          finalAmount: trip.finalAmount,
          totalRevenue: trip.totalRevenue,
          billingHire: trip.billingHire,
          totalAmount: trip.totalAmount,
          customerTotalAmount: trip.customerTotalAmount,
          revenue: trip.revenue,
          finalSettlement: trip.finalSettlement,
          netAmount: trip.netAmount
        });
        return;
      }

      // Daily revenue (same day) - Improved calculation
      const startOfToday = new Date(today);
      startOfToday.setHours(0, 0, 0, 0);
      const endOfToday = new Date(today);
      endOfToday.setHours(23, 59, 59, 999);
      
      if (tripDate >= startOfToday && tripDate <= endOfToday) {
        revenue.daily += amount;
        console.log(`✅ Daily: Trip ${trip.tripId || trip.id} added ₹${amount} (Date: ${tripDate.toLocaleDateString()})`);
      } else {
        console.log(`❌ Daily: Trip ${trip.tripId || trip.id} excluded - Date: ${tripDate.toLocaleDateString()}, Today: ${today.toLocaleDateString()}`);
      }

      // Weekly revenue (last 7 days) - Fixed calculation
      const weekAgo = new Date(today);
      weekAgo.setDate(today.getDate() - 7);
      weekAgo.setHours(0, 0, 0, 0); // Start of week ago day
      
      const endOfWeek = new Date(today);
      endOfWeek.setHours(23, 59, 59, 999); // End of today
      
      if (tripDate >= weekAgo && tripDate <= endOfWeek) {
        revenue.weekly += amount;
        console.log(`✅ Weekly: Trip ${trip.tripId || trip.id} added ₹${amount} (Date: ${tripDate.toLocaleDateString()})`);
      } else {
        console.log(`❌ Weekly: Trip ${trip.tripId || trip.id} excluded - Date: ${tripDate.toLocaleDateString()}, Week range: ${weekAgo.toLocaleDateString()} to ${endOfWeek.toLocaleDateString()}`);
      }

      // Monthly revenue (same month and year)
      if (tripDate.getMonth() === today.getMonth() && tripDate.getFullYear() === today.getFullYear()) {
        revenue.monthly += amount;
        console.log(`✅ Monthly: Trip ${trip.tripId || trip.id} added ₹${amount} (Date: ${tripDate.toLocaleDateString()})`);
      } else {
        console.log(`❌ Monthly: Trip ${trip.tripId || trip.id} excluded - Date: ${tripDate.toLocaleDateString()}, Current month: ${today.getMonth() + 1}/${today.getFullYear()}`);
      }

      // Yearly revenue (same year)
      if (tripDate.getFullYear() === today.getFullYear()) {
        revenue.yearly += amount;
        console.log(`✅ Yearly: Trip ${trip.tripId || trip.id} added ₹${amount} (Date: ${tripDate.toLocaleDateString()})`);
      } else {
        console.log(`❌ Yearly: Trip ${trip.tripId || trip.id} excluded - Date: ${tripDate.toLocaleDateString()}, Current year: ${today.getFullYear()}`);
      }
    });

    // Final revenue summary with debugging
    console.log('💰 Revenue Calculation Summary:', {
      totalTripsProcessed: trips.filter(t => ['COMPLETED', 'DELIVERED', 'CLOSED', 'FINISHED', 'DONE'].some(status => (t.status || '').toUpperCase().includes(status))).length,
      totalTripsWithValidAmounts: trips.filter(t => {
        const amount = parseFloat((t.finalAmount || t.totalRevenue || t.billingHire || t.totalAmount || t.customerTotalAmount || t.revenue || t.finalSettlement || t.netAmount || '').toString().replace(/[₹,\s]/g, '')) || 0;
        return amount > 0;
      }).length,
      dateRange: {
        today: today.toLocaleDateString(),
        weekAgo: (() => {
          const weekAgo = new Date(today);
          weekAgo.setDate(today.getDate() - 7);
          return weekAgo.toLocaleDateString();
        })(),
        currentMonth: `${today.getMonth() + 1}/${today.getFullYear()}`,
        currentYear: today.getFullYear()
      },
      revenueResults: {
        daily: `₹${revenue.daily.toLocaleString('en-IN')}`,
        weekly: `₹${revenue.weekly.toLocaleString('en-IN')}`,
        monthly: `₹${revenue.monthly.toLocaleString('en-IN')}`,
        yearly: `₹${revenue.yearly.toLocaleString('en-IN')}`
      }
    });
    
    return revenue;
  };

  // Load and calculate revenue
  const loadRevenueData = async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    try {
      console.log('🚀 Loading revenue data...');
      const { TripService } = await import("../utils/firebase/firestore");
      const trips = await TripService.getAllTrips();
      
      console.log('📊 Total trips fetched:', trips.length);
      
      // Debug: Show all trips with their status and amounts
      trips.forEach((trip, index) => {
        console.log(`Trip ${index + 1}:`, {
          id: trip.id,
          tripId: trip.tripId,
          status: trip.status,
          totalAmount: trip.totalAmount,
          billingHire: trip.billingHire,
          finalAmount: trip.finalAmount,
          totalRevenue: trip.totalRevenue,
          closedDate: trip.closedDate,
          completedDate: trip.completedDate,
          createdAt: trip.createdAt
        });
      });
      
      const targetDate = new Date(selectedDate);
      console.log('🎯 Target date for revenue calculation:', targetDate.toISOString());
      
      // Use unified revenue calculation service
      const revenue = RevenueCalculationService.calculatePeriodRevenue(trips, targetDate);
      setRevenueData(revenue);
      
      console.log('💰 Unified Period Revenue Results:', revenue);
      
      // Show final revenue summary
      console.log('💰 Final Revenue Summary:', {
        daily: revenue.daily,
        weekly: revenue.weekly,
        monthly: revenue.monthly,
        yearly: revenue.yearly,
        selectedDate: selectedDate,
        tripsProcessed: trips.length
      });
      
    } catch (error) {
      console.error('❌ Error loading revenue data:', error);
      toast.error('Failed to load revenue data');
    } finally {
      setLoading(false);
    }
  };

  // Load revenue data on component mount and set up auto-refresh
  useEffect(() => {
    if (isAuthenticated) {
      loadRevenueData();
      
      // Set up auto-refresh every 30 seconds to pick up new closed trips
      const refreshInterval = setInterval(() => {
        console.log('🔄 Auto-refreshing revenue data...');
        loadRevenueData();
      }, 30000);
      
      // Listen for trip closure events to refresh immediately
      const handleTripClosed = () => {
        console.log('🎯 Trip closed event detected - refreshing revenue data...');
        setTimeout(() => loadRevenueData(), 1000); // Small delay to ensure data is saved
      };
      
      window.addEventListener('tripClosed', handleTripClosed);
      
      return () => {
        clearInterval(refreshInterval);
        window.removeEventListener('tripClosed', handleTripClosed);
      };
    }
  }, [isAuthenticated, selectedDate]);

  // Handle search button click
  const handleSearch = async () => {
    await loadRevenueData();
    const periodRevenue = revenueData[revenueFilter as keyof RevenueData];
    toast.success(
      `${revenueFilter.charAt(0).toUpperCase() + revenueFilter.slice(1)} Revenue: ₹${periodRevenue.toLocaleString('en-IN')}`,
      { duration: 5000 }
    );
  };

  const revenueCards = [
    { label: 'Daily', value: revenueData.daily, color: 'text-blue-600' },
    { label: 'Weekly', value: revenueData.weekly, color: 'text-green-600' },
    { label: 'Monthly', value: revenueData.monthly, color: 'text-purple-600' },
    { label: 'Yearly', value: revenueData.yearly, color: 'text-orange-600' }
  ];

  return (
    <Card className="glass-card border-0 shadow-xl bg-gradient-to-br from-green-50/80 to-blue-50/80">
      <CardHeader>
        <CardTitle className="text-gray-800 flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Revenue Analytics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-600" />
            <Label className="text-sm font-medium">Select Date:</Label>
          </div>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full sm:w-40 text-sm"
          />
          <Select value={revenueFilter} onValueChange={setRevenueFilter}>
            <SelectTrigger className="w-full sm:w-32 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button
              onClick={handleSearch}
              disabled={loading}
              size="sm"
              className="w-full sm:w-auto"
            >
              <Activity className={`h-3 w-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Calculating...' : 'Search'}
            </Button>
            <Button
              onClick={loadRevenueData}
              disabled={loading}
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
            >
              <RefreshCw className={`h-3 w-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              onClick={async () => {
                console.log('🧪 Testing Revenue - Manual trigger');
                const { TripService } = await import("../utils/firebase/firestore");
                const trips = await TripService.getAllTrips();
                const completedTrips = trips.filter(t => ['COMPLETED', 'DELIVERED', 'CLOSED'].includes(t.status?.toUpperCase()));
                console.log('🧪 Total trips:', trips.length);
                console.log('🧪 Completed trips:', completedTrips.length);
                console.log('🧪 Completed trips data:', completedTrips);
                
                // Test revenue calculation manually
                const testRevenue = calculateRevenue(trips, 'weekly', new Date());
                console.log('🧪 Test revenue calculation:', testRevenue);
                
                toast.info(`Found ${completedTrips.length} completed trips. Weekly revenue: ₹${testRevenue.weekly.toLocaleString('en-IN')}. Check console for details.`);
              }}
              disabled={loading}
              variant="outline"
              size="sm"
              className="w-full sm:w-auto bg-yellow-50 hover:bg-yellow-100"
            >
              <Activity className="h-3 w-3 mr-1" />
              Test Weekly Revenue
            </Button>
            <Button
              onClick={() => {
                console.log('🔄 Force refresh revenue data');
                loadRevenueData();
                toast.success('Revenue data refreshed!');
              }}
              disabled={loading}
              variant="outline"
              size="sm"
              className="w-full sm:w-auto bg-green-50 hover:bg-green-100"
            >
              <RefreshCw className={`h-3 w-3 mr-1 ${loading ? 'animate-spin' : ''}`} />
              Force Refresh
            </Button>
          </div>
        </div>
        
        {/* Revenue Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {revenueCards.map((item) => (
            <div 
              key={item.label} 
              className={`p-3 rounded-lg transition-all duration-200 ${
                revenueFilter === item.label.toLowerCase() 
                  ? 'bg-white shadow-md border-2 border-blue-300 scale-105' 
                  : 'bg-white/60 hover:bg-white/80'
              }`}
            >
              <div className={`text-xs font-medium ${item.color} mb-1`}>
                {item.label}
              </div>
              <div className={`font-bold ${item.color}`}>
                ₹{item.value.toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>
        
        {/* Selected Period Summary */}
        <div className="text-center bg-white/80 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">
            {revenueFilter.charAt(0).toUpperCase() + revenueFilter.slice(1)} Revenue for {new Date(selectedDate).toLocaleDateString('en-IN')}
          </div>
          <div className="text-2xl font-bold text-green-600">
            ₹{revenueData[revenueFilter as keyof RevenueData].toLocaleString('en-IN')}
          </div>
        </div>
        

      </CardContent>
    </Card>
  );
}