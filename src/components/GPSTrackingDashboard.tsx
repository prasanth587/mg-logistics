import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { 
  MapPin, 
  Navigation, 
  Truck, 
  RefreshCw,
  Maximize2,
  Minimize2,
  Layers,
  Filter,
  ExternalLink,
  Zap,
  Activity,
  Clock,
  Fuel,
  Route,
  Signal,
  AlertTriangle,
  CheckCircle,
  PlayCircle,
  PauseCircle,
  Eye,
  Settings,
  Bell,
  Radar
} from 'lucide-react';
import { gpsService, GPSLocation } from '../services/gpsService';
import { notificationService } from '../services/notificationService';

// Enhanced Map Component with real-time features
interface EnhancedMapProps {
  vehicles: GPSLocation[];
  center?: { lat: number; lng: number };
  zoom?: number;
  onVehicleSelect?: (vehicle: GPSLocation) => void;
  selectedVehicle?: GPSLocation | null;
  showTrails?: boolean;
  mapStyle?: 'roadmap' | 'satellite' | 'hybrid';
}

function EnhancedMapComponent({ 
  vehicles, 
  center = { lat: 20.5937, lng: 78.9629 }, 
  zoom = 5, 
  onVehicleSelect,
  selectedVehicle,
  showTrails = false,
  mapStyle = 'roadmap'
}: EnhancedMapProps) {
  return (
    <div className="relative w-full h-[500px] bg-gradient-to-br from-blue-100 to-green-100 rounded-lg overflow-hidden border">
      {/* Map Background */}
      <div className={`absolute inset-0 ${
        mapStyle === 'satellite' 
          ? 'bg-gradient-to-br from-slate-700 to-slate-900' 
          : mapStyle === 'hybrid'
          ? 'bg-gradient-to-br from-slate-600 to-green-800'
          : 'bg-gradient-to-br from-blue-50 to-green-50'
      }`}>
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(0,0,0,.03) 20px, rgba(0,0,0,.03) 40px), repeating-linear-gradient(-45deg, transparent, transparent 20px, rgba(0,0,0,.03) 20px, rgba(0,0,0,.03) 40px)`
        }}></div>
      </div>
      
      {/* Map Controls */}
      <div className="absolute top-4 left-4 z-20">
        <Badge className="bg-white/90 text-slate-700 border-0 shadow-lg">
          🗺️ Live GPS Tracking • {vehicles.length} Active Vehicles
        </Badge>
      </div>

      {/* Vehicle Markers with Enhanced Features */}
      {vehicles.map((vehicle, index) => {
        const isSelected = selectedVehicle?.vehicleId === vehicle.vehicleId;
        
        return (
          <div key={vehicle.vehicleId}>
            {/* Vehicle Trail (if enabled) */}
            {showTrails && (
              <div className="absolute">
                <svg className="w-full h-full">
                  <path
                    d={`M ${30 + (index % 4) * 20}% ${30 + (Math.floor(index / 4) % 3) * 15}% Q ${40 + (index % 3) * 15}% ${25 + (index % 2) * 20}% ${35 + (index % 4) * 18}% ${35 + (Math.floor(index / 4) % 3) * 12}%`}
                    stroke={vehicle.status === 'moving' ? '#10b981' : '#6b7280'}
                    strokeWidth="2"
                    fill="none"
                    strokeDasharray="5,5"
                    opacity="0.6"
                  />
                </svg>
              </div>
            )}

            {/* Vehicle Marker */}
            <div
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group transition-all duration-300 ${
                isSelected ? 'z-30 scale-125' : 'z-10'
              }`}
              style={{
                left: `${30 + (index % 4) * 20}%`,
                top: `${30 + (Math.floor(index / 4) % 3) * 15}%`
              }}
              onClick={() => onVehicleSelect?.(vehicle)}
            >
              {/* Selection Ring */}
              {isSelected && (
                <div className="absolute inset-0 rounded-full border-4 border-blue-500 animate-pulse scale-150 opacity-70"></div>
              )}

              {/* Vehicle Icon */}
              <div className={`relative p-3 rounded-full shadow-lg transition-all duration-300 group-hover:scale-110 ${
                vehicle.status === 'moving' 
                  ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                  : vehicle.status === 'idle'
                  ? 'bg-gradient-to-br from-yellow-500 to-amber-600'
                  : 'bg-gradient-to-br from-red-500 to-rose-600'
              } ${isSelected ? 'ring-4 ring-blue-300 ring-opacity-60' : ''}`}>
                <Truck className="h-5 w-5 text-white" style={{
                  transform: `rotate(${vehicle.heading}deg)`
                }} />
                
                {/* Status indicators */}
                <div className="absolute -top-1 -right-1">
                  {vehicle.status === 'moving' && (
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  )}
                  {!vehicle.ignition && (
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  )}
                </div>

                {/* Pulse ring for moving vehicles */}
                {vehicle.status === 'moving' && (
                  <div className="absolute inset-0 rounded-full bg-green-500/30 animate-ping"></div>
                )}
              </div>

              {/* Enhanced Vehicle Info Tooltip */}
              <div className={`absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 transition-opacity duration-200 z-30 ${
                isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}>
                <div className="glass-card px-4 py-3 rounded-lg shadow-xl min-w-max border border-white/20">
                  <div className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    {vehicle.vehicleName}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    👤 {vehicle.driverName || 'Unknown'}
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs">
                    <div className="flex items-center gap-1">
                      <Activity className="h-3 w-3 text-blue-500" />
                      {vehicle.speed.toFixed(0)} km/h
                    </div>
                    <div className="flex items-center gap-1">
                      <Fuel className="h-3 w-3 text-orange-500" />
                      {vehicle.fuelLevel || 0}%
                    </div>
                    <div className="flex items-center gap-1">
                      <Signal className="h-3 w-3 text-green-500" />
                      {vehicle.gpsSignal}%
                    </div>
                  </div>
                  {vehicle.tripId && (
                    <div className="text-xs text-blue-600 mt-1 font-medium">
                      🚛 Trip: {vehicle.tripId}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Map Control Buttons */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-20">
        <Button size="sm" variant="outline" className="glass-card w-10 h-10 p-0">
          <Layers className="h-4 w-4" />
        </Button>
        <Button size="sm" variant="outline" className="glass-card w-10 h-10 p-0">
          <Maximize2 className="h-4 w-4" />
        </Button>
        <Button size="sm" variant="outline" className="glass-card w-10 h-10 p-0">
          <Route className="h-4 w-4" />
        </Button>
      </div>

      {/* Enhanced Legend */}
      <div className="absolute bottom-4 left-4 z-20">
        <div className="glass-card p-4 rounded-lg space-y-3">
          <div className="text-xs font-bold text-slate-800 flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Vehicle Status
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-green-500 relative">
                <div className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-50"></div>
              </div>
              <span className="text-slate-600">Moving</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span className="text-slate-600">Idle</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-slate-600">Stopped</span>
            </div>
          </div>
          <div className="pt-2 border-t border-slate-200">
            <div className="text-xs text-slate-500">
              🔄 Updates every 30s
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GPSTrackingDashboard() {
  const [vehicles, setVehicles] = useState<GPSLocation[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<GPSLocation | null>(null);
  const [mapStyle, setMapStyle] = useState<'roadmap' | 'satellite' | 'hybrid'>('roadmap');
  const [statusFilter, setStatusFilter] = useState<'all' | 'moving' | 'idle' | 'stopped'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isRealTimeActive, setIsRealTimeActive] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [showTrails, setShowTrails] = useState(false);
  const [alertsDialogOpen, setAlertsDialogOpen] = useState(false);
  const [vehicleAlerts, setVehicleAlerts] = useState<any[]>([]);

  useEffect(() => {
    const fetchGPSData = async () => {
      setIsLoading(true);
      try {
        const gpsLocations = await gpsService.getCurrentLocations();
        setVehicles(gpsLocations);
        setLastUpdate(new Date().toLocaleTimeString());
        
        // Check for alerts
        checkVehicleAlerts(gpsLocations);
      } catch (error) {
        console.error('Error fetching GPS data:', error);
        setVehicles([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGPSData();

    // Start real-time tracking if active
    let cleanup: (() => void) | undefined;
    
    if (isRealTimeActive) {
      cleanup = gpsService.startRealTimeTracking((locations) => {
        setVehicles(locations);
        setLastUpdate(new Date().toLocaleTimeString());
        checkVehicleAlerts(locations);
      }, 30000);
    }

    return () => {
      if (cleanup) cleanup();
    };
  }, [isRealTimeActive]);

  // Check for vehicle alerts and send notifications
  const checkVehicleAlerts = (locations: GPSLocation[]) => {
    const alerts: any[] = [];
    
    locations.forEach(vehicle => {
      // Low fuel alert
      if (vehicle.fuelLevel && vehicle.fuelLevel < 20) {
        alerts.push({
          vehicleId: vehicle.vehicleId,
          type: 'fuel_low',
          message: `Fuel level is low (${vehicle.fuelLevel}%)`,
          severity: vehicle.fuelLevel < 10 ? 'urgent' : 'high'
        });
      }

      // GPS signal alert
      if (vehicle.gpsSignal < 50) {
        alerts.push({
          vehicleId: vehicle.vehicleId,
          type: 'gps_weak',
          message: `Weak GPS signal (${vehicle.gpsSignal}%)`,
          severity: 'medium'
        });
      }

      // Speed violations (assuming 80 km/h limit)
      if (vehicle.speed > 80 && vehicle.status === 'moving') {
        alerts.push({
          vehicleId: vehicle.vehicleId,
          type: 'speed_violation',
          message: `Speed limit exceeded (${vehicle.speed.toFixed(0)} km/h)`,
          severity: 'high'
        });
      }
    });

    setVehicleAlerts(alerts);

    // Send notifications for new alerts
    alerts.forEach(alert => {
      notificationService.notifyVehicleAlert(
        alert.vehicleId,
        alert.type,
        alert.message,
        alert.severity
      );
    });
  };

  const filteredVehicles = statusFilter === 'all' 
    ? vehicles 
    : vehicles.filter(v => v.status === statusFilter);

  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      const gpsLocations = await gpsService.getCurrentLocations();
      setVehicles(gpsLocations);
      setLastUpdate(new Date().toLocaleTimeString());
      checkVehicleAlerts(gpsLocations);
    } catch (error) {
      console.error('Error refreshing GPS data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'moving':
        return 'bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0';
      case 'idle':
        return 'bg-gradient-to-r from-yellow-500 to-amber-500 text-white border-0';
      case 'stopped':
        return 'bg-gradient-to-r from-red-500 to-rose-500 text-white border-0';
      default:
        return 'bg-gradient-to-r from-gray-500 to-slate-500 text-white border-0';
    }
  };

  const fleetStats = {
    total: vehicles.length,
    moving: vehicles.filter(v => v.status === 'moving').length,
    idle: vehicles.filter(v => v.status === 'idle').length,
    stopped: vehicles.filter(v => v.status === 'stopped').length,
    averageSpeed: vehicles.filter(v => v.status === 'moving').reduce((sum, v) => sum + v.speed, 0) / vehicles.filter(v => v.status === 'moving').length || 0,
    lowFuel: vehicles.filter(v => v.fuelLevel && v.fuelLevel < 20).length,
    alerts: vehicleAlerts.length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold gradient-text tracking-tight">GPS Fleet Tracking</h1>
            <p className="text-lg text-slate-600">Real-time vehicle monitoring and fleet coordination</p>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              onClick={() => setIsRealTimeActive(!isRealTimeActive)}
              variant={isRealTimeActive ? 'default' : 'outline'}
              className={isRealTimeActive ? 'bg-green-600 hover:bg-green-700' : 'glass-card'}
            >
              {isRealTimeActive ? (
                <PauseCircle className="h-4 w-4 mr-2" />
              ) : (
                <PlayCircle className="h-4 w-4 mr-2" />
              )}
              {isRealTimeActive ? 'Live' : 'Paused'}
            </Button>
            <Button 
              onClick={handleRefresh}
              variant="outline" 
              disabled={isLoading}
              className="glass-card morphing-card"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button 
              onClick={() => setAlertsDialogOpen(true)}
              variant="outline"
              className={`glass-card morphing-card ${vehicleAlerts.length > 0 ? 'border-red-300 bg-red-50' : ''}`}
            >
              <Bell className="h-4 w-4 mr-2" />
              Alerts {vehicleAlerts.length > 0 && `(${vehicleAlerts.length})`}
            </Button>
          </div>
        </div>

        {/* Fleet Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold gradient-text">{fleetStats.total}</div>
              <div className="text-sm text-slate-600">Total Vehicles</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{fleetStats.moving}</div>
              <div className="text-sm text-slate-600">Moving</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{fleetStats.idle}</div>
              <div className="text-sm text-slate-600">Idle</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{fleetStats.stopped}</div>
              <div className="text-sm text-slate-600">Stopped</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{fleetStats.averageSpeed.toFixed(0)}</div>
              <div className="text-sm text-slate-600">Avg Speed (km/h)</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{fleetStats.lowFuel}</div>
              <div className="text-sm text-slate-600">Low Fuel</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{fleetStats.alerts}</div>
              <div className="text-sm text-slate-600">Active Alerts</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Professional Demo Banner */}
      {gpsService.isUsingMockGPSData() && (
        <div className="glass-card border-0 shadow-xl bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 p-4 rounded-lg neon-glow">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-100 pulse-ring">
              <Radar className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900">🌟 Professional GPS Tracking Demo</h3>
              <p className="text-sm text-blue-700 mt-1">
                Experience real-time vehicle tracking with simulated data. Features live location updates, movement trails, speed monitoring, fuel tracking, and instant notifications.
              </p>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-blue-500 rounded-full pulse-ring"></div>
                  <span className="text-xs text-blue-600 font-medium">
                    🚛 {vehicles.length} vehicles • 📡 Real-time updates • 🔔 Smart alerts • 🗺️ Interactive tracking
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Tracking Interface */}
      <Tabs defaultValue="map" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 glass-card">
          <TabsTrigger value="map" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Map View
          </TabsTrigger>
          <TabsTrigger value="list" className="flex items-center gap-2">
            <Truck className="h-4 w-4" />
            Vehicle List
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Map View Tab */}
        <TabsContent value="map" className="space-y-6">
          {/* Map Controls */}
          <div className="flex flex-col md:flex-row gap-4">
            <Select value={mapStyle} onValueChange={(value: any) => setMapStyle(value)}>
              <SelectTrigger className="w-48 glass-card">
                <Layers className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="roadmap">Road Map</SelectItem>
                <SelectItem value="satellite">Satellite</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
              <SelectTrigger className="w-48 glass-card">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vehicles</SelectItem>
                <SelectItem value="moving">Moving Only</SelectItem>
                <SelectItem value="idle">Idle Only</SelectItem>
                <SelectItem value="stopped">Stopped Only</SelectItem>
              </SelectContent>
            </Select>

            <Button
              onClick={() => setShowTrails(!showTrails)}
              variant={showTrails ? 'default' : 'outline'}
              className="glass-card"
            >
              <Route className="h-4 w-4 mr-2" />
              {showTrails ? 'Hide Trails' : 'Show Trails'}
            </Button>

            <div className="flex items-center gap-2 glass-card px-3 py-2 rounded-lg">
              <Activity className={`h-4 w-4 ${isRealTimeActive ? 'text-green-500 animate-pulse' : 'text-gray-400'}`} />
              <span className="text-sm text-slate-700">
                Last update: {lastUpdate}
              </span>
            </div>
          </div>

          {/* Map and Vehicle Details */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Map */}
            <div className="lg:col-span-3">
              <Card className="glass-card border-0 shadow-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <span className="gradient-text">Live Fleet Map</span>
                    <Badge className="bg-green-100 text-green-700 border-green-200">
                      {filteredVehicles.length} Vehicles
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex items-center justify-center h-[500px] bg-slate-100 rounded-lg">
                      <div className="text-center space-y-4">
                        <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
                        <p className="text-slate-600">Loading GPS data...</p>
                      </div>
                    </div>
                  ) : (
                    <EnhancedMapComponent 
                      vehicles={filteredVehicles}
                      onVehicleSelect={setSelectedVehicle}
                      selectedVehicle={selectedVehicle}
                      showTrails={showTrails}
                      mapStyle={mapStyle}
                    />
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Vehicle Details Panel */}
            <div className="lg:col-span-1">
              <Card className="glass-card border-0 shadow-xl h-full">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-green-500 to-teal-600 text-white shadow-lg">
                      <Truck className="h-5 w-5" />
                    </div>
                    <span className="gradient-text">Vehicle Info</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedVehicle ? (
                    <div className="space-y-4">
                      {/* Vehicle Header */}
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-lg">{selectedVehicle.vehicleName}</h3>
                          <Badge className={getStatusColor(selectedVehicle.status)}>
                            {selectedVehicle.status.charAt(0).toUpperCase() + selectedVehicle.status.slice(1)}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-slate-600">Driver:</span>
                            <span className="font-medium">{selectedVehicle.driverName || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Speed:</span>
                            <span className="font-medium">{selectedVehicle.speed.toFixed(0)} km/h</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Heading:</span>
                            <span className="font-medium">{selectedVehicle.heading.toFixed(0)}°</span>
                          </div>
                        </div>
                      </div>

                      {/* Status Indicators */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-blue-50 rounded-lg text-center">
                          <Fuel className="h-5 w-5 text-orange-500 mx-auto mb-1" />
                          <div className="text-sm font-medium">{selectedVehicle.fuelLevel || 0}%</div>
                          <div className="text-xs text-slate-600">Fuel</div>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg text-center">
                          <Signal className="h-5 w-5 text-green-500 mx-auto mb-1" />
                          <div className="text-sm font-medium">{selectedVehicle.gpsSignal}%</div>
                          <div className="text-xs text-slate-600">GPS Signal</div>
                        </div>
                        <div className="p-3 bg-purple-50 rounded-lg text-center">
                          <Activity className="h-5 w-5 text-purple-500 mx-auto mb-1" />
                          <div className="text-sm font-medium">{selectedVehicle.ignition ? 'ON' : 'OFF'}</div>
                          <div className="text-xs text-slate-600">Ignition</div>
                        </div>
                        <div className="p-3 bg-yellow-50 rounded-lg text-center">
                          <Clock className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
                          <div className="text-sm font-medium">{selectedVehicle.odometer || 0}km</div>
                          <div className="text-xs text-slate-600">Odometer</div>
                        </div>
                      </div>

                      {/* Location Info */}
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <h4 className="font-medium text-slate-800 mb-2 flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Current Location
                        </h4>
                        <p className="text-sm text-slate-600">
                          {selectedVehicle.address || `${selectedVehicle.latitude.toFixed(6)}, ${selectedVehicle.longitude.toFixed(6)}`}
                        </p>
                        <div className="flex justify-between text-xs text-slate-500 mt-2">
                          <span>Lat: {selectedVehicle.latitude.toFixed(6)}</span>
                          <span>Lng: {selectedVehicle.longitude.toFixed(6)}</span>
                        </div>
                      </div>

                      {/* Current Trip */}
                      {selectedVehicle.tripId && (
                        <div className="p-4 bg-green-50 rounded-lg">
                          <h4 className="font-medium text-slate-800 mb-2">Current Trip</h4>
                          <p className="text-sm font-medium text-green-700">{selectedVehicle.tripId}</p>
                          <Button size="sm" className="mt-2 w-full" variant="outline">
                            <Eye className="h-4 w-4 mr-2" />
                            View Trip Details
                          </Button>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="space-y-2">
                        <Button 
                          onClick={() => window.open(gpsService.getDashboardUrl(), '_blank')}
                          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          GPS Dashboard
                        </Button>
                        <Button variant="outline" className="w-full">
                          <Settings className="h-4 w-4 mr-2" />
                          Vehicle Settings
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-4 py-8">
                      <Navigation className="h-12 w-12 text-slate-300 mx-auto" />
                      <div>
                        <p className="font-medium text-slate-800">Select a Vehicle</p>
                        <p className="text-sm text-slate-600">Click on a vehicle marker to view details</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Vehicle List Tab */}
        <TabsContent value="list" className="space-y-6">
          <Card className="glass-card border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Truck className="h-5 w-5" />
                Fleet Vehicle List ({filteredVehicles.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredVehicles.map(vehicle => (
                  <div key={vehicle.vehicleId} className="p-4 border rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                       onClick={() => setSelectedVehicle(vehicle)}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-full ${
                          vehicle.status === 'moving' ? 'bg-green-100 text-green-600' :
                          vehicle.status === 'idle' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-red-100 text-red-600'
                        }`}>
                          <Truck className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{vehicle.vehicleName}</h3>
                          <p className="text-sm text-slate-600">{vehicle.driverName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="text-center">
                          <div className="font-medium">{vehicle.speed.toFixed(0)}</div>
                          <div className="text-slate-500">km/h</div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium">{vehicle.fuelLevel || 0}%</div>
                          <div className="text-slate-500">Fuel</div>
                        </div>
                        <Badge className={getStatusColor(vehicle.status)}>
                          {vehicle.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="glass-card border-0 shadow-xl">
              <CardHeader>
                <CardTitle>Fleet Efficiency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Active Vehicles:</span>
                    <span className="font-medium">{fleetStats.moving + fleetStats.idle}/{fleetStats.total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Speed:</span>
                    <span className="font-medium">{fleetStats.averageSpeed.toFixed(1)} km/h</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fleet Utilization:</span>
                    <span className="font-medium">{((fleetStats.moving / fleetStats.total) * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-0 shadow-xl">
              <CardHeader>
                <CardTitle>Fuel Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Low Fuel Alerts:</span>
                    <span className="font-medium text-red-600">{fleetStats.lowFuel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Fuel:</span>
                    <span className="font-medium">
                      {(vehicles.reduce((sum, v) => sum + (v.fuelLevel || 0), 0) / vehicles.length).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-0 shadow-xl">
              <CardHeader>
                <CardTitle>System Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>GPS Signal:</span>
                    <span className="font-medium text-green-600">
                      {(vehicles.reduce((sum, v) => sum + v.gpsSignal, 0) / vehicles.length).toFixed(0)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Alerts:</span>
                    <span className="font-medium text-orange-600">{vehicleAlerts.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Alerts Dialog */}
      <Dialog open={alertsDialogOpen} onOpenChange={setAlertsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Vehicle Alerts ({vehicleAlerts.length})
            </DialogTitle>
            <DialogDescription>
              Current alerts and notifications from your fleet
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {vehicleAlerts.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <p className="text-slate-600">No active alerts</p>
                <p className="text-sm text-slate-500">Your fleet is operating normally</p>
              </div>
            ) : (
              vehicleAlerts.map((alert, index) => (
                <div key={index} className={`p-4 rounded-lg border-l-4 ${
                  alert.severity === 'urgent' ? 'border-red-500 bg-red-50' :
                  alert.severity === 'high' ? 'border-orange-500 bg-orange-50' :
                  alert.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                  'border-blue-500 bg-blue-50'
                }`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold">{alert.vehicleId}</h4>
                      <p className="text-sm text-slate-600">{alert.message}</p>
                      <p className="text-xs text-slate-500 mt-1">Alert type: {alert.type}</p>
                    </div>
                    <Badge variant="outline" className={
                      alert.severity === 'urgent' ? 'border-red-500 text-red-700' :
                      alert.severity === 'high' ? 'border-orange-500 text-orange-700' :
                      alert.severity === 'medium' ? 'border-yellow-500 text-yellow-700' :
                      'border-blue-500 text-blue-700'
                    }>
                      {alert.severity}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}