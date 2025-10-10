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
  TrendingUp,
  RefreshCw,
  Calendar,
  BarChart3,
} from "lucide-react";
import { TripService } from "../utils/firebase/firestore";
import { RevenueCalculationService } from "../utils/revenueCalculationService";
import { toast } from "sonner@2.0.3";

interface RevenueChartData {
  month: string;
  revenue: number;
}

interface DashboardRevenueChartProps {
  isAuthenticated?: boolean;
}

export function DashboardRevenueChart({ isAuthenticated = true }: DashboardRevenueChartProps) {
  const [revenueChartData, setRevenueChartData] = useState<RevenueChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      loadRevenueData();
      
      // Set up real-time refresh every 60 seconds for dashboard
      const interval = setInterval(() => {
        loadRevenueData();
      }, 60000);

      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const getSmartDateRange = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Dynamic year-based shifting system
    const getYearBasedPeriod = () => {
      const baseYear = currentMonth >= 1 ? currentYear : currentYear - 1;
      const yearsSince2024 = baseYear - 2024;
      const cycleNumber = Math.floor(yearsSince2024 / 2);
      const isSecondYearOfCycle = (yearsSince2024 % 2) === 1;
      
      if (isSecondYearOfCycle) {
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
    
    return getYearBasedPeriod();
  };

  const loadRevenueData = async () => {
    try {
      setLoading(true);
      
      const trips = await TripService.getAllTrips().catch(error => {
        console.error('Failed to load trips for dashboard chart:', error);
        return [];
      });

      // Calculate total revenue for display
      const revenueResult = RevenueCalculationService.calculateTotalRevenue(trips, true);
      setTotalRevenue(revenueResult.totalRevenue);

      generateChartData(trips);
      
    } catch (error) {
      console.error('❌ Error loading dashboard revenue data:', error);
      toast.error('Failed to load revenue chart data');
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = (trips: any[]) => {
    try {
      const dateRange = getSmartDateRange();
      const chartData: RevenueChartData[] = [];

      dateRange.months.forEach((monthName, index) => {
        let targetMonth, targetYear;
        
        if (dateRange.type === 'cross-year') {
          if (index < 5) {
            targetMonth = dateRange.startMonth + index;
            targetYear = dateRange.startYear;
          } else {
            targetMonth = 0; // January
            targetYear = dateRange.endYear;
          }
        } else {
          targetMonth = dateRange.startMonth + index;
          targetYear = dateRange.startYear;
        }

        // Filter trips for this specific month and year - only revenue-eligible trips
        const monthTrips = trips.filter(trip => {
          if (!trip || !trip.status) return false;
          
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
      });

      setRevenueChartData(chartData);
      
    } catch (error) {
      console.error('❌ Error generating dashboard chart data:', error);
      setRevenueChartData([]);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <Card className="glass-card border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">Revenue Trends</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="text-center space-y-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center animate-spin">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
              </div>
              <div>
                <h3 className="gradient-text">Loading Chart</h3>
                <p className="text-sm text-muted-foreground">Getting revenue data...</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const dateRange = getSmartDateRange();

  return (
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
                {dateRange.periodName} • Total: ₹{totalRevenue > 0 ? (totalRevenue / 100000).toFixed(1) + 'L' : '0'}
              </p>
            </div>
          </CardTitle>
          
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full border border-blue-200">
              <span className="text-xs font-medium text-blue-700">
                🤖 Live Updates
              </span>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadRevenueData}
              disabled={loading}
              className="glass-card border-green-200 hover:bg-green-50 transition-all duration-200"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative z-10">
        {revenueChartData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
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
                  strokeWidth={3}
                  dot={{ 
                    fill: '#10b981', 
                    strokeWidth: 2, 
                    r: 5,
                    stroke: '#ffffff'
                  }}
                  activeDot={{ 
                    r: 7, 
                    fill: '#10b981',
                    stroke: '#ffffff',
                    strokeWidth: 3,
                    filter: 'drop-shadow(0 4px 6px rgba(16, 185, 129, 0.3))'
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
            
            {/* Compact Period Information */}
            <div className="mt-4 p-3 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-gray-700">{dateRange.description}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground">Revenue Source</div>
                    <div className="font-semibold text-green-600">Completed Trips</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground">Next Transition</div>
                    <div className="font-semibold text-purple-600">
                      {(() => {
                        const now = new Date();
                        const nextTransitionYear = now.getMonth() >= 1 ? now.getFullYear() + 1 : now.getFullYear();
                        return `Feb ${nextTransitionYear}`;
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <TrendingUp className="h-10 w-10 text-green-500" />
            </div>
            <h3 className="font-semibold text-lg text-gray-700 mb-2">No Revenue Data</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Revenue trends will appear once you have completed trips
            </p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadRevenueData}
              className="glass-card border-green-200 hover:bg-green-50"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}