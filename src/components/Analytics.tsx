import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  DollarSign,
  Truck,
  CheckCircle,
  RefreshCw,
  TrendingUp,
  BarChart3,
  Calendar,
} from "lucide-react";
import { TripService } from "../utils/firebase/firestore";
import { RevenueCalculationService } from "../utils/revenueCalculationService";
import { toast } from "sonner@2.0.3";

interface AnalyticsData {
  totalRevenue: number;
  totalTrips: number;
  completedTrips: number;
  successRate: number;
}

interface RevenueChartData {
  month: string;
  revenue: number;
}

export function Analytics() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalRevenue: 0,
    totalTrips: 0,
    completedTrips: 0,
    successRate: 0,
  });
  
  const [revenueChartData, setRevenueChartData] = useState<RevenueChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalyticsData();
    
    // Set up real-time refresh every 30 seconds
    const interval = setInterval(() => {
      loadAnalyticsData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const getSmartDateRange = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Dynamic year-based shifting system
    // After February of each year, the system shifts to next period
    const getYearBasedPeriod = () => {
      // If we're in Feb or later, use current year as base
      // If we're in Jan, we're still in previous year's cycle
      const baseYear = currentMonth >= 1 ? currentYear : currentYear - 1;
      
      // Calculate which cycle we're in based on years since 2024
      const yearsSince2024 = baseYear - 2024;
      const cycleNumber = Math.floor(yearsSince2024 / 2); // 2-year cycles
      
      // Determine if we're in first or second year of cycle
      const isSecondYearOfCycle = (yearsSince2024 % 2) === 1;
      
      if (isSecondYearOfCycle) {
        // Second year of cycle: Aug - Jan (next year)
        return {
          type: 'cross-year',
          startMonth: 7, // August (0-indexed)
          endMonth: 0,   // January of next year
          startYear: baseYear,
          endYear: baseYear + 1,
          periodName: `Aug ${baseYear} - Jan ${baseYear + 1}`,
          months: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'],
          description: `Cycle ${cycleNumber + 1} - Phase 2`
        };
      } else {
        // First year of cycle: Feb - Jul
        return {
          type: 'same-year',
          startMonth: 1, // February (0-indexed)
          endMonth: 6,   // July
          startYear: baseYear,
          endYear: baseYear,
          periodName: `Feb - Jul ${baseYear}`,
          months: ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
          description: `Cycle ${cycleNumber + 1} - Phase 1`
        };
      }
    };
    
    // Get the current period configuration
    const periodConfig = getYearBasedPeriod();
    
    // Enhanced logging for debugging
    console.log('🗓️ Smart Date Range Calculation:', {
      currentDate: now.toISOString().split('T')[0],
      currentMonth: currentMonth,
      currentYear: currentYear,
      periodConfig: periodConfig,
      nextTransition: currentMonth >= 1 ? `February ${currentYear + 1}` : `February ${currentYear}`
    });
    
    return periodConfig;
  };

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      console.log('📊 Loading Analytics Data...');
      const trips = await TripService.getAllTrips().catch(error => {
        console.error('Failed to load trips:', error);
        return [];
      });

      // Use unified revenue calculation service
      const revenueResult = RevenueCalculationService.calculateTotalRevenue(trips, true);
      const tripStats = RevenueCalculationService.getTripStatistics(trips);
      
      console.log('📊 Analytics Revenue Calculation:', {
        totalRevenue: revenueResult.totalRevenue,
        eligibleTrips: revenueResult.eligibleTrips,
        completedTrips: tripStats.completedTrips,
        debugInfo: revenueResult.debugInfo
      });

      const totalRevenue = revenueResult.totalRevenue;
      const completedTrips = tripStats.completedTrips;
      
      // Success rate based on completed trips vs total trips
      const successRate = trips.length > 0 ? ((completedTrips / trips.length) * 100) : 0;

      const calculatedData: AnalyticsData = {
        totalRevenue,
        totalTrips: trips.length,
        completedTrips: completedTrips,
        successRate,
      };

      setAnalyticsData(calculatedData);
      generateChartData(trips);
      
    } catch (error) {
      console.error('❌ Error loading analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = (trips: any[]) => {
    try {
      const dateRange = getSmartDateRange();
      const chartData: RevenueChartData[] = [];

      console.log('📊 Generating chart data for period:', dateRange);

      dateRange.months.forEach((monthName, index) => {
        let targetMonth, targetYear;
        
        if (dateRange.type === 'cross-year') {
          // Handle cross-year periods (e.g., Aug 2024 - Jan 2025)
          if (index < 5) {
            // Aug, Sep, Oct, Nov, Dec of start year
            targetMonth = dateRange.startMonth + index;
            targetYear = dateRange.startYear;
          } else {
            // Jan of end year
            targetMonth = 0; // January
            targetYear = dateRange.endYear;
          }
        } else {
          // Handle same-year periods (e.g., Feb - Jul 2024)
          targetMonth = dateRange.startMonth + index;
          targetYear = dateRange.startYear;
        }

        // Filter trips for this specific month and year - only revenue-eligible trips
        const monthTrips = trips.filter(trip => {
          if (!trip || !trip.status) return false;
          
          // Only include trips that would be counted in revenue
          const tripStatus = (trip.status || '').toUpperCase().trim();
          const hasRevenueProcessed = trip.revenueProcessed === true || trip.isClosed === true;
          
          if (tripStatus !== 'COMPLETED' || !hasRevenueProcessed) {
            return false;
          }
          
          let tripDate;
          try {
            tripDate = new Date(trip.closedDate || trip.completedDate || trip.endDate || trip.date || trip.createdAt || trip.startDate || trip.updatedAt || Date.now());
          } catch (e) {
            return false;
          }
          
          const tripMonth = tripDate.getMonth();
          const tripYear = tripDate.getFullYear();
          
          return tripMonth === targetMonth && tripYear === targetYear;
        });

        // Calculate revenue for this month using unified service
        let monthRevenue = 0;
        monthTrips.forEach(trip => {
          const amount = RevenueCalculationService.calculateTotalRevenue([trip]).totalRevenue;
          monthRevenue += amount;
        });

        // Create chart data point with enhanced labeling
        const displayLabel = dateRange.type === 'cross-year' && index >= 5 
          ? `${monthName} ${targetYear}` 
          : monthName;

        chartData.push({
          month: displayLabel,
          revenue: monthRevenue / 100000, // Convert to lakhs
        });

        console.log(`📈 ${displayLabel}: ${monthTrips.length} trips, ₹${(monthRevenue / 100000).toFixed(1)}L revenue`);
      });

      setRevenueChartData(chartData);
      
      // Log the transition information
      const now = new Date();
      const nextTransitionYear = now.getMonth() >= 1 ? now.getFullYear() + 1 : now.getFullYear();
      console.log(`🔄 Next automatic transition: February ${nextTransitionYear}`);
      
    } catch (error) {
      console.error('❌ Error generating chart data:', error);
      setRevenueChartData([]);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center animate-spin">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
          </div>
          <div>
            <h3 className="gradient-text">Loading Analytics</h3>
            <p className="text-sm text-muted-foreground">Getting your data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Header with Period Information */}
      <div className="glass-card border-0 shadow-xl p-6 rounded-2xl bg-gradient-to-r from-blue-50/50 via-purple-50/30 to-pink-50/20">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">Analytics Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                  Revenue insights from completed and closed trips only
                </p>
              </div>
            </div>
            
            {/* Period Information */}
            {(() => {
              const dateRange = getSmartDateRange();
              const now = new Date();
              const nextTransitionYear = now.getMonth() >= 1 ? now.getFullYear() + 1 : now.getFullYear();
              const daysUntilFebruary = (() => {
                const nextFeb = new Date(nextTransitionYear, 1, 1); // February 1st of next transition year
                const today = new Date();
                const diffTime = nextFeb.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                return diffDays > 0 ? diffDays : 0;
              })();
              
              return (
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-2 text-blue-600">
                    <Calendar className="h-4 w-4" />
                    <span className="font-medium">Current Period: {dateRange.periodName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-purple-600">
                    <TrendingUp className="h-4 w-4" />
                    <span className="font-medium">{dateRange.description}</span>
                  </div>
                  <div className="flex items-center gap-2 text-amber-600">
                    <RefreshCw className="h-4 w-4" />
                    <span className="font-medium">
                      Next Transition: {daysUntilFebruary} days to Feb {nextTransitionYear}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="font-medium">Auto-Updating</span>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadAnalyticsData}
              disabled={loading}
              className="glass-card border-blue-200 hover:bg-blue-50 transition-all duration-200"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Key Metrics - 4 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass-card border-0 shadow-xl morphing-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="h-4 w-4 text-green-600" />
              </div>
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-green-600">
              ₹{analyticsData.totalRevenue > 0 
                ? (analyticsData.totalRevenue / 100000).toFixed(1) + 'L'
                : '0'
              }
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {analyticsData.totalRevenue > 0 
                ? `₹${analyticsData.totalRevenue.toLocaleString('en-IN')} total`
                : 'From completed trips only'
              }
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl morphing-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Truck className="h-4 w-4 text-blue-600" />
              </div>
              Total Trips
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-blue-600">
              {analyticsData.totalTrips}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              All trip records
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl morphing-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle className="h-4 w-4 text-purple-600" />
              </div>
              Completed Trips
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-purple-600">
              {analyticsData.completedTrips}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Successfully closed
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl morphing-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <div className="p-2 bg-amber-100 rounded-lg">
                <TrendingUp className="h-4 w-4 text-amber-600" />
              </div>
              Success Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-amber-600">
              {analyticsData.successRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Completion rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Revenue Chart with Auto-Transition Info */}
      <Card className="glass-card border-0 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-blue-500/5 to-purple-500/5" />
        <CardHeader className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold gradient-text">Revenue Trends</span>
                <p className="text-sm text-muted-foreground font-normal">
                  {(() => {
                    const dateRange = getSmartDateRange();
                    return `${dateRange.periodName} • Auto-transitions every February`;
                  })()}
                </p>
              </div>
            </CardTitle>
            
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full border border-blue-200">
                <span className="text-xs font-medium text-blue-700">
                  🤖 Unified Revenue System
                </span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          {revenueChartData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={revenueChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.6} />
                  <XAxis 
                    dataKey="month" 
                    stroke="#6b7280"
                    fontSize={12}
                    fontWeight={600}
                    tick={{ fill: '#6b7280' }}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    fontSize={12}
                    fontWeight={500}
                    tick={{ fill: '#6b7280' }}
                    label={{ 
                      value: 'Revenue (₹L)', 
                      angle: -90, 
                      position: 'insideLeft',
                      style: { textAnchor: 'middle', fontWeight: 600, fill: '#374151' }
                    }}
                  />
                  <Tooltip 
                    formatter={(value: any) => [`₹${Number(value).toFixed(1)}L`, 'Revenue']}
                    labelStyle={{ color: '#374151', fontWeight: 700, fontSize: '14px' }}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.98)', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                      backdropFilter: 'blur(8px)'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={4}
                    dot={{ 
                      fill: '#10b981', 
                      strokeWidth: 3, 
                      r: 6,
                      stroke: '#ffffff'
                    }}
                    activeDot={{ 
                      r: 8, 
                      fill: '#10b981',
                      stroke: '#ffffff',
                      strokeWidth: 3,
                      filter: 'drop-shadow(0 4px 6px rgba(16, 185, 129, 0.3))'
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
              
              {/* Period Transition Information */}
              <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-gray-700">Unified Revenue System</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {(() => {
                      const dateRange = getSmartDateRange();
                      const now = new Date();
                      const nextTransitionYear = now.getMonth() >= 1 ? now.getFullYear() + 1 : now.getFullYear();
                      
                      return (
                        <>
                          <div className="text-center">
                            <div className="text-xs text-muted-foreground">Current Period</div>
                            <div className="font-semibold text-blue-600">{dateRange.description}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-xs text-muted-foreground">Next Transition</div>
                            <div className="font-semibold text-purple-600">Feb {nextTransitionYear}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-xs text-muted-foreground">Revenue Source</div>
                            <div className="font-semibold text-green-600">Completed Trips Only</div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <div className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <TrendingUp className="h-10 w-10 text-blue-500" />
              </div>
              <h3 className="font-semibold text-lg text-gray-700 mb-2">No Revenue Data Available</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Revenue trends will appear here once you have completed and closed trips
              </p>
              <div className="text-xs text-blue-600 mb-4">
                🤖 Using unified revenue calculation system
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={loadAnalyticsData}
                className="glass-card border-blue-200 hover:bg-blue-50"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Data
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}