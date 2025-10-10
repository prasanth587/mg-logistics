import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { 
  MapPin, 
  Navigation, 
  Truck, 
  Fuel, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  Activity,
  Signal,
  Play,
  Pause,
  RefreshCw,
  ExternalLink,
  Settings,
  Filter,
  Download,
  Database,
  Wifi,
  Users,
  Route,
  Eye,
  Bell
} from 'lucide-react';
import { gpsService, GPSLocation } from '../services/gpsService';
import { realTimeGpsService, VehicleGPSData, GPSUpdateEvent } from '../services/realTimeGpsService';
import { googleMapsService } from '../services/googleMapsService';
import { notificationService } from '../services/notificationService';
import { TripService } from '../utils/firebase/firestore';

interface TrackingStats {
  totalVehicles: number;
  activeVehicles: number;
  movingVehicles: number;
  idleVehicles: number;
  stoppedVehicles: number;
  averageSpeed: number;
  averageFuelLevel: number;
}

export function EnhancedGPSTrackingDashboard() {
  const [useRealData, setUseRealData] = useState(false);
  const [vehicles, setVehicles] = useState<(GPSLocation | VehicleGPSData)[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<GPSLocation | VehicleGPSData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [stats, setStats] = useState<TrackingStats>({
    totalVehicles: 0,
    activeVehicles: 0,
    movingVehicles: 0,
    idleVehicles: 0,
    stoppedVehicles: 0,
    averageSpeed: 0,
    averageFuelLevel: 0
  });
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'disconnected'>('disconnected');

  // Initialize GPS services
  useEffect(() => {
    const initializeServices = async () => {
      if (useRealData) {
        console.log('Initializing real-time GPS service...');
        setConnectionStatus('connecting');
        await realTimeGpsService.initialize();
        setConnectionStatus('connected');
      }
    };

    initializeServices();
  }, [useRealData]);

  // Start/stop tracking based on mode
  useEffect(() => {
    let cleanup: (() => void) | null = null;

    if (isTracking) {
      if (useRealData) {
        // Use real Firebase data
        realTimeGpsService.startTracking(30000); // 30 second updates
        
        cleanup = realTimeGpsService.subscribe((updates: GPSUpdateEvent[]) => {
          const vehicleData = updates.map(update => update.location);
          setVehicles(vehicleData);
          setLastUpdate(new Date());
          
          // Update stats
          const realStats = realTimeGpsService.getTrackingStats();
          setStats(realStats);

          // Send notifications for critical alerts
          updates.forEach(update => {
            update.alerts.forEach(alert => {
              if (alert.severity === 'critical' || alert.severity === 'high') {
                notificationService.sendNotification({
                  title: `🚨 Vehicle Alert: ${update.location.vehicleName}`,
                  message: alert.message,
                  type: 'vehicle_alert',
                  priority: alert.severity === 'critical' ? 'urgent' : 'high',
                  vehicleId: update.vehicleId,
                  tripId: update.location.tripId
                });
              }
            });
          });
        });
      } else {
        // Use demo data
        cleanup = gpsService.startRealTimeTracking((locations: GPSLocation[]) => {
          setVehicles(locations);
          setLastUpdate(new Date());
          
          // Calculate stats for demo data
          const demoStats: TrackingStats = {
            totalVehicles: locations.length,
            activeVehicles: locations.filter(v => v.status !== 'stopped').length,
            movingVehicles: locations.filter(v => v.status === 'moving').length,
            idleVehicles: locations.filter(v => v.status === 'idle').length,
            stoppedVehicles: locations.filter(v => v.status === 'stopped').length,
            averageSpeed: locations.reduce((sum, v) => sum + v.speed, 0) / locations.length,
            averageFuelLevel: locations.reduce((sum, v) => sum + (v.fuelLevel || 0), 0) / locations.length
          };
          setStats(demoStats);
        }, 30000);
      }
    } else {
      if (useRealData) {
        realTimeGpsService.stopTracking();
      }
    }

    return () => {
      if (cleanup) cleanup();
      if (useRealData) {
        realTimeGpsService.stopTracking();
      }
    };
  }, [isTracking, useRealData]);

  const handleRefreshData = async () => {
    if (useRealData) {
      await realTimeGpsService.refreshVehicleData();
      notificationService.sendNotification({
        title: '🔄 Data Refreshed',
        message: 'Vehicle data refreshed from Firebase',
        type: 'system_alert',
        priority: 'low'
      });
    } else {
      const locations = await gpsService.getCurrentLocations();
      setVehicles(locations);
    }
  };

  const handleStartTracking = () => {
    setIsTracking(true);
    notificationService.sendNotification({
      title: '🟢 GPS Tracking Started',
      message: `Started ${useRealData ? 'real-time' : 'demo'} GPS tracking`,
      type: 'system_alert',
      priority: 'medium'
    });
  };

  const handleStopTracking = () => {
    setIsTracking(false);
    notificationService.sendNotification({
      title: '🔴 GPS Tracking Stopped',
      message: 'GPS tracking has been stopped',
      type: 'system_alert',
      priority: 'low'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'moving': return 'bg-green-500';
      case 'idle': return 'bg-yellow-500';
      case 'stopped': return 'bg-red-500';
      case 'offline': return 'bg-gray-500';
      default: return 'bg-blue-500';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'moving': return 'default';
      case 'idle': return 'secondary';
      case 'stopped': return 'destructive';
      case 'offline': return 'outline';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight gradient-text">
            🛰️ Enhanced GPS Tracking
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time vehicle tracking and fleet management
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Data Source Toggle */}
          <div className="flex items-center space-x-2 glass-card p-3 rounded-lg">
            <Database className="h-4 w-4" />
            <span className="text-sm font-medium">Firebase Data</span>
            <Switch
              checked={useRealData}
              onCheckedChange={setUseRealData}
              disabled={isTracking}
            />
          </div>
          
          {/* Connection Status */}
          <div className="flex items-center space-x-2 glass-card p-3 rounded-lg">
            <div className={`w-2 h-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-500' :
              connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
            }`}></div>
            <span className="text-sm font-medium capitalize">{connectionStatus}</span>
          </div>
          
          {/* Control Buttons */}
          <div className="flex items-center gap-2">
            <Button
              onClick={handleRefreshData}
              variant="outline"
              size="sm"
              className="glass-card"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            
            {isTracking ? (
              <Button
                onClick={handleStopTracking}
                variant="destructive"
                size="sm"
              >
                <Pause className="h-4 w-4 mr-2" />
                Stop Tracking
              </Button>
            ) : (
              <Button
                onClick={handleStartTracking}
                className="bg-gradient-to-r from-green-600 to-blue-600"
                size="sm"
              >
                <Play className="h-4 w-4 mr-2" />
                Start Tracking
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Data Source Alert */}
      <Alert className="glass-card border-blue-200">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>{useRealData ? 'Real Firebase Data Mode:' : 'Demo Mode:'}</strong>
          {useRealData 
            ? ` Tracking actual vehicles from your Firebase database with ${googleMapsService.isApiAvailable() ? 'Google Maps integration' : 'fallback coordinates'}.`
            : ' Using simulated GPS data for demonstration. Toggle to Firebase Data to track real vehicles.'
          }
          {useRealData && !googleMapsService.isApiAvailable() && (
            <> Configure Google Maps API for accurate geocoding and routing.</>
          )}
        </AlertDescription>
      </Alert>

      {/* Google Maps API Status */}
      {useRealData && (
        <Alert className={`glass-card ${googleMapsService.isApiAvailable() ? 'border-green-200 bg-green-50' : 'border-yellow-200 bg-yellow-50'}`}>
          <MapPin className="h-4 w-4" />
          <AlertDescription>
            <strong>Google Maps API Status:</strong>
            {googleMapsService.isApiAvailable() ? (
              <span className="text-green-700"> ✅ Connected - Real geocoding and routing enabled</span>
            ) : (
              <span className="text-yellow-700"> ⚠️ Not configured - Using fallback coordinates for major cities</span>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Truck className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-lg font-bold">{stats.totalVehicles}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-lg font-bold">{stats.activeVehicles}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <Navigation className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Moving</p>
                <p className="text-lg font-bold">{stats.movingVehicles}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Idle</p>
                <p className="text-lg font-bold">{stats.idleVehicles}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Stopped</p>
                <p className="text-lg font-bold">{stats.stoppedVehicles}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <Activity className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Avg Speed</p>
                <p className="text-lg font-bold">{stats.averageSpeed.toFixed(0)} km/h</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100">
                <Fuel className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Avg Fuel</p>
                <p className="text-lg font-bold">{stats.averageFuelLevel.toFixed(0)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vehicle List */}
        <div className="lg:col-span-1">
          <Card className="glass-card border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Vehicle Fleet ({vehicles.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
              {vehicles.length === 0 ? (
                <div className="text-center py-8">
                  <Truck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No vehicles being tracked</p>
                  <p className="text-sm text-gray-400">
                    {useRealData ? 'Create trips to see vehicles here' : 'Start tracking to see demo vehicles'}
                  </p>
                </div>
              ) : (
                vehicles.map((vehicle) => {
                  const isRealData = 'vehicleNumber' in vehicle;
                  return (
                    <div
                      key={vehicle.vehicleId}
                      className={`p-4 rounded-lg border transition-all cursor-pointer ${
                        selectedVehicle?.vehicleId === vehicle.vehicleId
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedVehicle(vehicle)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(vehicle.status)}`}></div>
                          <span className="font-medium">
                            {isRealData ? (vehicle as VehicleGPSData).vehicleNumber : vehicle.vehicleName}
                          </span>
                        </div>
                        <Badge variant={getStatusBadgeVariant(vehicle.status)} className="text-xs">
                          {vehicle.status}
                        </Badge>
                      </div>
                      
                      {isRealData && (
                        <div className="text-sm text-gray-600 mb-2">
                          <div>Trip: {(vehicle as VehicleGPSData).tripCode}</div>
                          <div>Driver: {(vehicle as VehicleGPSData).driverName}</div>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-1">
                          <Activity className="h-3 w-3" />
                          {vehicle.speed.toFixed(0)} km/h
                        </div>
                        <div className="flex items-center gap-1">
                          <Fuel className="h-3 w-3" />
                          {vehicle.fuelLevel?.toFixed(0) || 'N/A'}%
                        </div>
                        <div className="flex items-center gap-1">
                          <Signal className="h-3 w-3" />
                          {vehicle.gpsSignal}%
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(vehicle.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                      
                      {vehicle.address && (
                        <div className="text-xs text-gray-500 mt-2 truncate">
                          📍 {vehicle.address}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Map and Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Map */}
          <Card className="glass-card border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Live Map View
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative w-full h-[400px] bg-gradient-to-br from-blue-100 to-green-100 rounded-lg overflow-hidden border">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50">
                  <div className="absolute inset-0 opacity-30" style={{
                    backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(0,0,0,.03) 20px, rgba(0,0,0,.03) 40px)`
                  }}></div>
                </div>
                
                {/* Map Controls */}
                <div className="absolute top-4 left-4 z-20">
                  <Badge className="bg-white/90 text-slate-700 border-0 shadow-lg">
                    🗺️ Live GPS Tracking • {vehicles.length} Active Vehicles
                  </Badge>
                </div>

                {/* Vehicle Markers */}
                {vehicles.map((vehicle, index) => {
                  const x = 50 + (index % 3) * 30 + Math.sin(Date.now() / 10000 + index) * 10;
                  const y = 30 + Math.floor(index / 3) * 25 + Math.cos(Date.now() / 10000 + index) * 10;
                  
                  return (
                    <div
                      key={vehicle.vehicleId}
                      className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 ${
                        selectedVehicle?.vehicleId === vehicle.vehicleId ? 'scale-125 z-30' : 'z-20'
                      }`}
                      style={{ left: `${x}%`, top: `${y}%` }}
                      onClick={() => setSelectedVehicle(vehicle)}
                    >
                      <div className={`relative p-2 rounded-full shadow-lg ${
                        vehicle.status === 'moving' ? 'bg-green-500' :
                        vehicle.status === 'idle' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}>
                        <Truck className="h-4 w-4 text-white" />
                        {selectedVehicle?.vehicleId === vehicle.vehicleId && (
                          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                            {'vehicleNumber' in vehicle ? vehicle.vehicleNumber : vehicle.vehicleName}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Vehicle Details */}
          {selectedVehicle && (
            <Card className="glass-card border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Vehicle Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Vehicle Information</h4>
                    <div className="space-y-2 text-sm">
                      <div>Vehicle ID: {selectedVehicle.vehicleId}</div>
                      <div>Status: <Badge variant={getStatusBadgeVariant(selectedVehicle.status)}>{selectedVehicle.status}</Badge></div>
                      <div>Speed: {selectedVehicle.speed.toFixed(1)} km/h</div>
                      <div>Heading: {selectedVehicle.heading.toFixed(0)}°</div>
                      <div>GPS Signal: {selectedVehicle.gpsSignal}%</div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Location & Status</h4>
                    <div className="space-y-2 text-sm">
                      <div>Lat: {selectedVehicle.latitude.toFixed(6)}</div>
                      <div>Lng: {selectedVehicle.longitude.toFixed(6)}</div>
                      <div>Last Update: {new Date(selectedVehicle.timestamp).toLocaleString()}</div>
                      {selectedVehicle.address && <div>Address: {selectedVehicle.address}</div>}
                    </div>
                  </div>
                  
                  {'tripCode' in selectedVehicle && (
                    <div className="md:col-span-2">
                      <h4 className="font-medium mb-2">Trip Information</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>Trip Code: {(selectedVehicle as VehicleGPSData).tripCode}</div>
                        <div>Driver: {(selectedVehicle as VehicleGPSData).driverName}</div>
                        <div>Customer: {(selectedVehicle as VehicleGPSData).customerName}</div>
                        <div>Route: {(selectedVehicle as VehicleGPSData).loadPoint} → {(selectedVehicle as VehicleGPSData).unloadPoint}</div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Status Footer */}
      <div className="flex items-center justify-between text-sm text-muted-foreground glass-card p-4 rounded-lg">
        <div className="flex items-center gap-4">
          <span>Last Update: {lastUpdate.toLocaleTimeString()}</span>
          <span>Mode: {useRealData ? 'Firebase Data' : 'Demo Mode'}</span>
          <span>Status: {isTracking ? '🟢 Tracking Active' : '🔴 Tracking Stopped'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Wifi className="h-4 w-4" />
          <span>Real-time GPS Tracking</span>
        </div>
      </div>
    </div>
  );
}