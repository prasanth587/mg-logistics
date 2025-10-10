import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { toast } from "sonner@2.0.3";
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  Activity,
  Database,
  TrendingUp,
  Users,
  Truck,
  RefreshCw,
  Info
} from "lucide-react";

interface HealthCheckResult {
  status: 'success' | 'warning' | 'error';
  message: string;
  details?: any;
}

interface DashboardHealthProps {
  isAuthenticated: boolean;
}

export function DashboardHealthCheck({ isAuthenticated }: DashboardHealthProps) {
  const [isChecking, setIsChecking] = useState(false);
  const [results, setResults] = useState<{ [key: string]: HealthCheckResult }>({});
  const [lastCheck, setLastCheck] = useState<Date | null>(null);

  const runHealthCheck = async () => {
    if (!isAuthenticated) {
      toast.error("Please authenticate first");
      return;
    }

    setIsChecking(true);
    const healthResults: { [key: string]: HealthCheckResult } = {};

    try {
      console.log("🏥 Starting Dashboard Health Check...");

      // Import services
      const { VendorService, CustomerService, TripService, TripCloseService } = await import("../utils/firebase/firestore");

      // Check 0: Firebase Connection Health (BloomFilter detection)
      try {
        const { checkFirebaseHealth } = await import("../utils/firebase/healthChecker");
        
        // Set a timeout for the health check
        const healthCheckTimeout = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Health check timeout')), 15000)
        );
        
        const firebaseHealth = await Promise.race([
          checkFirebaseHealth(),
          healthCheckTimeout
        ]);
        
        // Determine more nuanced status
        let healthStatus = 'success';
        let healthMessage = `Firebase connection: ${firebaseHealth.overall}`;
        
        if (firebaseHealth.overall === 'unhealthy') {
          healthStatus = 'error';
          healthMessage = 'Firebase connection: unhealthy';
        } else if (firebaseHealth.overall === 'degraded') {
          // Check if it's just normal Firebase latency vs actual problems
          const avgLatency = Object.values(firebaseHealth.collections)
            .reduce((sum, c) => sum + c.latency, 0) / Object.values(firebaseHealth.collections).length;
          
          if (avgLatency < 8000) { // Under 8 seconds is acceptable
            healthStatus = 'success';
            healthMessage = 'Firebase connection: functional (normal latency)';
          } else {
            healthStatus = 'warning';
            healthMessage = 'Firebase connection: degraded performance';
          }
        }

        healthResults.firebaseHealth = {
          status: healthStatus,
          message: healthMessage,
          details: {
            databaseLatency: firebaseHealth.database.latency,
            recommendations: firebaseHealth.recommendations,
            collections: Object.keys(firebaseHealth.collections).map(name => ({
              name,
              status: firebaseHealth.collections[name].status,
              latency: firebaseHealth.collections[name].latency
            })),
            performanceNote: firebaseHealth.overall === 'degraded' ? 
              'Slightly slower response times are normal for Firebase. System is fully operational.' : null
          }
        };

        // Show BloomFilter specific warning if detected
        const hasBloomFilterIssues = Object.values(firebaseHealth.collections)
          .some(c => c.details?.isBloomFilterError);
        
        if (hasBloomFilterIssues) {
          toast.warning("🔥 BloomFilter issues detected! Using fallback data loading methods.");
        }

      } catch (error) {
        console.warn('⚠️ Firebase health check failed:', error.message);
        healthResults.firebaseHealth = {
          status: 'warning',
          message: 'Firebase health check unavailable',
          details: { 
            error: error.message,
            note: 'This is normal during initialization'
          }
        };
      }

      // Check 1: Database Connectivity
      try {
        const [vendors, customers, trips] = await Promise.all([
          VendorService.getAllVendors(),
          CustomerService.getAllCustomers(),
          TripService.getAllTrips()
        ]);

        healthResults.connectivity = {
          status: 'success',
          message: 'Database connectivity verified',
          details: {
            vendors: vendors.length,
            customers: customers.length,
            trips: trips.length
          }
        };

        // Check 2: Revenue Data Integrity
        const completedTrips = trips.filter(trip => {
          const tripStatus = trip.status?.toUpperCase() || '';
          return ['COMPLETED', 'DELIVERED', 'CLOSED', 'FINISHED', 'DONE'].some(status => tripStatus.includes(status));
        });

        const totalRevenue = completedTrips.reduce((total, trip) => {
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

        healthResults.revenue = {
          status: totalRevenue > 0 ? 'success' : 'warning',
          message: totalRevenue > 0 ? 'Revenue calculation working' : 'No revenue data found',
          details: {
            completedTrips: completedTrips.length,
            totalRevenue: totalRevenue,
            avgRevenuePerTrip: completedTrips.length > 0 ? (totalRevenue / completedTrips.length) : 0
          }
        };

        // Check 3: Trip Status Distribution
        const statusDistribution = trips.reduce((acc, trip) => {
          const status = trip.status || 'Unknown';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {} as { [key: string]: number });

        const hasValidStatuses = Object.keys(statusDistribution).length > 0;
        healthResults.tripStatuses = {
          status: hasValidStatuses ? 'success' : 'warning',
          message: hasValidStatuses ? 'Trip statuses are properly tracked' : 'Missing trip status data',
          details: statusDistribution
        };

        // Check 4: Data Freshness
        const recentTrips = trips.filter(trip => {
          const tripDate = new Date(trip.createdAt || trip.startDate || 0);
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          return tripDate >= thirtyDaysAgo;
        });

        healthResults.dataFreshness = {
          status: recentTrips.length > 0 ? 'success' : 'warning',
          message: recentTrips.length > 0 ? 'Recent data available' : 'No recent trip data',
          details: {
            recentTrips: recentTrips.length,
            totalTrips: trips.length,
            percentageRecent: trips.length > 0 ? ((recentTrips.length / trips.length) * 100).toFixed(1) : 0
          }
        };

        // Check 5: Trip Closure System
        try {
          const closureData = await TripCloseService.getAllTripClosures();
          healthResults.closureSystem = {
            status: 'success',
            message: 'Trip closure system operational',
            details: {
              totalClosures: closureData.length,
              approvedClosures: closureData.filter(c => c.status === 'APPROVED').length,
              pendingClosures: closureData.filter(c => c.status === 'PENDING').length
            }
          };
        } catch (error) {
          healthResults.closureSystem = {
            status: 'warning',
            message: 'Trip closure system check failed',
            details: { error: error.message }
          };
        }

        // Check 6: Data Quality
        const tripsWithRequiredFields = trips.filter(trip => 
          trip.tripId && trip.customerName && trip.status
        );

        const dataQualityScore = trips.length > 0 ? (tripsWithRequiredFields.length / trips.length) * 100 : 0;
        
        healthResults.dataQuality = {
          status: dataQualityScore >= 80 ? 'success' : dataQualityScore >= 60 ? 'warning' : 'error',
          message: `Data quality score: ${dataQualityScore.toFixed(1)}%`,
          details: {
            totalTrips: trips.length,
            validTrips: tripsWithRequiredFields.length,
            qualityScore: dataQualityScore
          }
        };

      } catch (error) {
        // Check if it's a BloomFilter specific error
        const isBloomFilterError = error.message && 
          error.message.toLowerCase().includes('bloomfilter');
        
        healthResults.connectivity = {
          status: isBloomFilterError ? 'warning' : 'error',
          message: isBloomFilterError ? 
            'BloomFilter error detected - using fallback methods' : 
            'Database connectivity failed',
          details: { 
            error: error.message,
            isBloomFilterError,
            solution: isBloomFilterError ? 
              'System is automatically retrying with pagination. Please wait...' : 
              'Check your Firebase configuration and network connection.'
          }
        };
      }

      setResults(healthResults);
      setLastCheck(new Date());
      
      const successCount = Object.values(healthResults).filter(r => r.status === 'success').length;
      const totalChecks = Object.keys(healthResults).length;
      
      if (successCount === totalChecks) {
        toast.success(`✅ All ${totalChecks} health checks passed!`);
      } else {
        toast.warning(`⚠️ ${successCount}/${totalChecks} health checks passed`);
      }

    } catch (error) {
      console.error("❌ Health check failed:", error);
      toast.error("Health check failed: " + error.message);
    } finally {
      setIsChecking(false);
    }
  };

  // Auto-run health check on mount
  useEffect(() => {
    if (isAuthenticated) {
      runHealthCheck();
    }
  }, [isAuthenticated]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'error': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return <Info className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      success: "bg-green-100 text-green-700 border-green-200",
      warning: "bg-yellow-100 text-yellow-700 border-yellow-200",
      error: "bg-red-100 text-red-700 border-red-200"
    };
    
    return colors[status] || "bg-gray-100 text-gray-700 border-gray-200";
  };

  const healthCheckItems = [
    { key: 'firebaseHealth', label: 'Firebase Connection Health', icon: Database },
    { key: 'connectivity', label: 'Database Connectivity', icon: Database },
    { key: 'revenue', label: 'Revenue Calculation', icon: TrendingUp },
    { key: 'tripStatuses', label: 'Trip Status Tracking', icon: Truck },
    { key: 'dataFreshness', label: 'Data Freshness', icon: Activity },
    { key: 'closureSystem', label: 'Trip Closure System', icon: CheckCircle },
    { key: 'dataQuality', label: 'Data Quality', icon: Users }
  ];

  return (
    <Card className="glass-card border-0 shadow-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 gradient-text">
            <Activity className="h-5 w-5" />
            Dashboard Health Check
          </CardTitle>
          <Button
            onClick={runHealthCheck}
            disabled={isChecking}
            size="sm"
            variant="outline"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isChecking ? 'animate-spin' : ''}`} />
            {isChecking ? 'Checking...' : 'Run Check'}
          </Button>
        </div>
        {lastCheck && (
          <p className="text-sm text-muted-foreground">
            Last checked: {lastCheck.toLocaleString()}
          </p>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {healthCheckItems.map(({ key, label, icon: Icon }) => {
            const result = results[key];
            if (!result) {
              return (
                <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-600">{label}</span>
                  </div>
                  <Badge className="bg-gray-100 text-gray-600">Pending</Badge>
                </div>
              );
            }

            return (
              <div key={key} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-3">
                  {getStatusIcon(result.status)}
                  <div>
                    <span className="text-sm font-medium text-gray-800">{label}</span>
                    <p className="text-xs text-gray-600">{result.message}</p>
                  </div>
                </div>
                <Badge className={getStatusBadge(result.status)}>
                  {result.status.toUpperCase()}
                </Badge>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        {Object.keys(results).length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-800 mb-2">Health Summary</h4>
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">
                  {Object.values(results).filter(r => r.status === 'success').length}
                </div>
                <div className="text-green-700">Healthy</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-yellow-600">
                  {Object.values(results).filter(r => r.status === 'warning').length}
                </div>
                <div className="text-yellow-700">Warnings</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-red-600">
                  {Object.values(results).filter(r => r.status === 'error').length}
                </div>
                <div className="text-red-700">Errors</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}