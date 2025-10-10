import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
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
  Signal
} from "lucide-react";
import { gpsService, GPSLocation } from "../services/gpsService";

interface MapProps {
  vehicles: GPSLocation[];
  center?: { lat: number; lng: number };
  zoom?: number;
  onVehicleSelect?: (vehicle: GPSLocation) => void;
}

// Mock Map Component (in a real app, you'd use Google Maps, Mapbox, or similar)
function MapComponent({ vehicles, center = { lat: 20.5937, lng: 78.9629 }, zoom = 5, onVehicleSelect }: MapProps) {
  return (
    <div className="relative w-full h-96 bg-gradient-to-br from-blue-100 to-green-100 rounded-lg overflow-hidden">
      {/* Map Background */}
      <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-slate-200/50 to-gray-300/50" style={{
        backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,.05) 10px, rgba(0,0,0,.05) 20px), repeating-linear-gradient(-45deg, transparent, transparent 10px, rgba(0,0,0,.05) 10px, rgba(0,0,0,.05) 20px)`
      }}></div>
      
      {/* Map Title */}
      <div className="absolute top-4 left-4 z-10">
        <Badge className="bg-white/90 text-slate-700 border-0 shadow-lg">
          Real-time GPS Map View • {vehicles.length} Vehicles
        </Badge>
      </div>

      {/* Vehicle Markers */}
      {vehicles.map((vehicle, index) => {
        // Calculate mock position based on index for demonstration
        const mockLat = center.lat + (Math.sin(index * 2) * 5);
        const mockLng = center.lng + (Math.cos(index * 2) * 8);
        
        return (
          <div
            key={vehicle.vehicleId}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
            style={{
              left: `${30 + (index % 4) * 20}%`,
              top: `${30 + (Math.floor(index / 4) % 3) * 15}%`
            }}
            onClick={() => onVehicleSelect?.(vehicle)}
          >
            {/* Vehicle Marker */}
            <div className={`relative p-2 rounded-full shadow-lg transition-all duration-300 group-hover:scale-110 ${
              vehicle.status === 'moving' 
                ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                : vehicle.status === 'idle'
                ? 'bg-gradient-to-br from-yellow-500 to-amber-600'
                : 'bg-gradient-to-br from-red-500 to-rose-600'
            }`}>
              <Truck className="h-4 w-4 text-white" />
              
              {/* Pulse ring for moving vehicles */}
              {vehicle.status === 'moving' && (
                <div className="absolute inset-0 rounded-full bg-green-500/30 animate-ping"></div>
              )}
            </div>

            {/* Vehicle Info Tooltip */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20">
              <div className="glass-card px-3 py-2 rounded-lg shadow-lg min-w-max">
                <div className="text-xs font-semibold text-slate-800">{vehicle.vehicleName}</div>
                <div className="text-xs text-slate-600">{vehicle.driverName}</div>
                <div className="text-xs text-slate-600">{vehicle.speed.toFixed(0)} km/h</div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <Button size="sm" variant="outline" className="glass-card w-10 h-10 p-0">
          <Layers className="h-4 w-4" />
        </Button>
        <Button size="sm" variant="outline" className="glass-card w-10 h-10 p-0">
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4">
        <div className="glass-card p-3 rounded-lg">
          <div className="text-xs font-semibold text-slate-800 mb-2">Vehicle Status</div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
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
        </div>
      </div>
    </div>
  );
}

export function GPSMapView() {
  const [vehicles, setVehicles] = useState<GPSLocation[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<GPSLocation | null>(null);
  const [mapView, setMapView] = useState<'satellite' | 'roadmap' | 'hybrid'>('roadmap');
  const [statusFilter, setStatusFilter] = useState<'all' | 'moving' | 'idle' | 'stopped'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>("");

  useEffect(() => {
    const fetchGPSData = async () => {
      setIsLoading(true);
      try {
        const gpsLocations = await gpsService.getCurrentLocations();
        setVehicles(gpsLocations);
        setLastUpdate(new Date().toLocaleTimeString());
      } catch (error) {
        // Silently handle errors - GPS service provides fallback data
        setVehicles([]);
      } finally {
        setIsLoading(false);
      }
    };

    // Initial fetch
    fetchGPSData();

    // Start real-time updates
    const cleanup = gpsService.startRealTimeTracking((locations) => {
      setVehicles(locations);
      setLastUpdate(new Date().toLocaleTimeString());
    }, 30000);

    return cleanup;
  }, []);

  const filteredVehicles = statusFilter === 'all' 
    ? vehicles 
    : vehicles.filter(v => v.status === statusFilter);

  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      const gpsLocations = await gpsService.getCurrentLocations();
      setVehicles(gpsLocations);
      setLastUpdate(new Date().toLocaleTimeString());
    } catch (error) {
      // Silently handle errors - GPS service provides fallback data
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "moving":
        return "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0";
      case "idle":
        return "bg-gradient-to-r from-yellow-500 to-amber-500 text-white border-0";
      case "stopped":
        return "bg-gradient-to-r from-red-500 to-rose-500 text-white border-0";
      default:
        return "bg-gradient-to-r from-gray-500 to-slate-500 text-white border-0";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold gradient-text tracking-tight">GPS Map View</h1>
            <p className="text-lg text-slate-600">Interactive real-time vehicle tracking map</p>
          </div>
          <div className="flex items-center gap-3">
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
              onClick={() => setIsFullscreen(!isFullscreen)}
              variant="outline"
              className="glass-card morphing-card"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4 mr-2" />
              ) : (
                <Maximize2 className="h-4 w-4 mr-2" />
              )}
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </Button>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4">
          <Select value={mapView} onValueChange={(value: any) => setMapView(value)}>
            <SelectTrigger className="w-48 glass-card morphing-card">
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
            <SelectTrigger className="w-48 glass-card morphing-card">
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

          <div className="flex items-center gap-2 glass-card px-3 py-2 rounded-lg">
            <Activity className="h-4 w-4 text-green-500" />
            <span className="text-sm text-slate-700">
              Last updated: {lastUpdate}
            </span>
          </div>
        </div>
      </div>

      {/* Professional Demo Banner */}
      {gpsService.isUsingMockGPSData() && (
        <div className="glass-card border-0 shadow-xl bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 p-4 rounded-lg neon-glow">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-100 pulse-ring">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900">🌟 Professional GPS Demo - Interactive Map</h3>
              <p className="text-sm text-blue-700 mt-1">
                {gpsService.getDemoModeInfo()}. Click on vehicle markers to explore detailed tracking information and real-time metrics.
              </p>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-blue-500 rounded-full pulse-ring"></div>
                  <span className="text-xs text-blue-600 font-medium">
                    🚛 {vehicles.length} active vehicles • 📡 Live updates • 🗺️ Interactive tracking • ⚡ 10s refresh
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Map Container */}
      <div className={`${isFullscreen ? 'fixed inset-0 z-50 bg-white p-6' : ''}`}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
          {/* Map */}
          <div className={`${isFullscreen ? 'lg:col-span-2' : 'lg:col-span-2'}`}>
            <Card className="glass-card border-0 shadow-2xl neon-glow h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <span className="gradient-text">Live Vehicle Map</span>
                  <Badge className="bg-green-100 text-green-700 border-green-200">
                    {filteredVehicles.length} Vehicles
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 h-full">
                {isLoading ? (
                  <div className="flex items-center justify-center h-96 bg-slate-100 rounded-lg">
                    <div className="text-center space-y-4">
                      <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
                      <p className="text-slate-600">Loading GPS data...</p>
                    </div>
                  </div>
                ) : (
                  <MapComponent 
                    vehicles={filteredVehicles}
                    onVehicleSelect={setSelectedVehicle}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Vehicle Details Sidebar */}
          <div className="lg:col-span-1">
            <Card className="glass-card border-0 shadow-xl h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-green-500 to-teal-600 text-white shadow-lg">
                    <Truck className="h-5 w-5" />
                  </div>
                  <span className="gradient-text">Vehicle Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 overflow-auto">
                {selectedVehicle ? (
                  <div className="space-y-4">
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
                          <span className="text-slate-600">Fuel:</span>
                          <span className="font-medium">{selectedVehicle.fuelLevel || 0}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">GPS Signal:</span>
                          <span className="font-medium">{selectedVehicle.gpsSignal}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-slate-800 mb-2">Location</h4>
                      <p className="text-sm text-slate-600">
                        {selectedVehicle.address || `${selectedVehicle.latitude.toFixed(6)}, ${selectedVehicle.longitude.toFixed(6)}`}
                      </p>
                      <div className="flex justify-between text-xs text-slate-500 mt-2">
                        <span>Lat: {selectedVehicle.latitude.toFixed(6)}</span>
                        <span>Lng: {selectedVehicle.longitude.toFixed(6)}</span>
                      </div>
                    </div>

                    {selectedVehicle.tripId && (
                      <div className="p-4 bg-green-50 rounded-lg">
                        <h4 className="font-medium text-slate-800 mb-2">Current Trip</h4>
                        <p className="text-sm font-medium text-green-700">{selectedVehicle.tripId}</p>
                      </div>
                    )}

                    <Button 
                      onClick={() => window.open(gpsService.getDashboardUrl(), '_blank')}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View in GPS Dashboard
                    </Button>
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

                {/* Quick Stats */}
                <div className="pt-4 border-t border-slate-200">
                  <h4 className="font-medium text-slate-800 mb-3">Fleet Summary</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Moving:</span>
                      <span className="font-medium text-green-600">
                        {vehicles.filter(v => v.status === 'moving').length}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Idle:</span>
                      <span className="font-medium text-yellow-600">
                        {vehicles.filter(v => v.status === 'idle').length}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Stopped:</span>
                      <span className="font-medium text-red-600">
                        {vehicles.filter(v => v.status === 'stopped').length}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-medium pt-2 border-t">
                      <span className="text-slate-800">Total:</span>
                      <span className="text-blue-600">{vehicles.length}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}