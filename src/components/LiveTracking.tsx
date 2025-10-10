import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Progress } from "./ui/progress";
import { 
  MapPin, 
  Navigation, 
  Truck, 
  Clock, 
  Fuel, 
  Activity,
  Search,
  Filter,
  RefreshCw,
  Eye,
  AlertTriangle,
  CheckCircle,
  Radio,
  Battery,
  Gauge,
  Route,
  Target,
  Zap,
  Globe,
  Wifi,
  Signal,
  ExternalLink,
  Phone,
  MessageCircle,
  Monitor,
  Compass,
  TrendingUp
} from "lucide-react";
import { gpsService, GPSLocation } from "../services/gpsService";

interface VehicleData extends GPSLocation {
  trip?: {
    id: string;
    origin: string;
    destination: string;
    progress: number;
  };
}

export function LiveTracking() {
  const [vehicles, setVehicles] = useState<VehicleData[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<VehicleData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>("");
  const [apiHealth, setApiHealth] = useState<{ status: string; responseTime: number; mode: string } | null>(null);

  // Real-time GPS data fetching
  useEffect(() => {
    const fetchGPSData = async () => {
      setIsLoading(true);
      const gpsLocations = await gpsService.getCurrentLocations();
      
      // Transform GPS data to vehicle data with trip information
      const vehicleData: VehicleData[] = gpsLocations.map((location, index) => ({
        ...location,
        trip: location.tripId ? {
          id: location.tripId,
          origin: getOriginForTrip(location.tripId),
          destination: getDestinationForTrip(location.tripId),
          progress: calculateTripProgress(location)
        } : undefined
      }));

      setVehicles(vehicleData);
      setLastUpdate(new Date().toLocaleTimeString());
      setIsLoading(false);
    };

    const checkAPIHealth = async () => {
      const health = await gpsService.getAPIHealth();
      setApiHealth(health);
    };

    // Initial fetch
    fetchGPSData();
    checkAPIHealth();

    // Start real-time tracking
    const cleanup = gpsService.startRealTimeTracking((locations) => {
      const vehicleData: VehicleData[] = locations.map((location) => ({
        ...location,
        trip: location.tripId ? {
          id: location.tripId,
          origin: getOriginForTrip(location.tripId),
          destination: getDestinationForTrip(location.tripId),
          progress: calculateTripProgress(location)
        } : undefined
      }));

      setVehicles(vehicleData);
      setLastUpdate(new Date().toLocaleTimeString());
    }, 30000); // Update every 30 seconds

    return cleanup;
  }, []);

  // Filter vehicles based on search and status
  useEffect(() => {
    let filtered = vehicles;

    if (searchTerm) {
      filtered = filtered.filter(vehicle =>
        vehicle.vehicleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.driverName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.tripId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(vehicle => vehicle.status === statusFilter);
    }

    setFilteredVehicles(filtered);
  }, [vehicles, searchTerm, statusFilter]);

  // Helper functions
  const getOriginForTrip = (tripId: string): string => {
    const tripOrigins: { [key: string]: string } = {
      "TRP-2024-001": "Mumbai Port",
      "TRP-2024-002": "Chennai Port",
      "TRP-2024-003": "JNPT Mumbai",
      "TRP-2024-004": "Kolkata Port",
      "TRP-2024-005": "Hyderabad Hub"
    };
    return tripOrigins[tripId] || "Unknown Origin";
  };

  const getDestinationForTrip = (tripId: string): string => {
    const tripDestinations: { [key: string]: string } = {
      "TRP-2024-001": "Delhi ICD",
      "TRP-2024-002": "Bangalore Depot",
      "TRP-2024-003": "Pune Industrial Zone",
      "TRP-2024-004": "Guwahati Hub",
      "TRP-2024-005": "Vijayawada Port"
    };
    return tripDestinations[tripId] || "Unknown Destination";
  };

  const calculateTripProgress = (location: GPSLocation): number => {
    // Mock progress calculation based on time or could be enhanced with actual route data
    const mockProgress: { [key: string]: number } = {
      "TRP-2024-001": 65,
      "TRP-2024-002": 100,
      "TRP-2024-003": 10,
      "TRP-2024-004": 0,
      "TRP-2024-005": 45
    };
    return mockProgress[location.tripId || ""] || 0;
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

  const getSignalStrength = (signal: number) => {
    if (signal >= 80) return { color: "text-green-600", bars: 4 };
    if (signal >= 60) return { color: "text-yellow-600", bars: 3 };
    if (signal >= 40) return { color: "text-orange-600", bars: 2 };
    return { color: "text-red-600", bars: 1 };
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    const gpsLocations = await gpsService.getCurrentLocations();
    const vehicleData: VehicleData[] = gpsLocations.map((location) => ({
      ...location,
      trip: location.tripId ? {
        id: location.tripId,
        origin: getOriginForTrip(location.tripId),
        destination: getDestinationForTrip(location.tripId),
        progress: calculateTripProgress(location)
      } : undefined
    }));

    setVehicles(vehicleData);
    setLastUpdate(new Date().toLocaleTimeString());
    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold gradient-text tracking-tight">Live GPS Tracking</h1>
            <p className="text-lg text-slate-600">Real-time vehicle monitoring with WheelsEye GPS integration</p>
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
              onClick={() => window.open(gpsService.getDashboardUrl(), '_blank')}
              variant="outline" 
              className="glass-card morphing-card"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              GPS Dashboard
            </Button>
          </div>
        </div>

        {/* Status Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="glass-card border-0 shadow-xl morphing-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg">
                  <Wifi className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${gpsService.isUsingMockGPSData() ? 'bg-orange-500' : apiHealth?.status === 'healthy' ? 'bg-green-500' : 'bg-red-500'} pulse-ring`}></div>
                    <span className="font-bold text-slate-800">
                      {gpsService.isUsingMockGPSData() ? 'Live Demo' : apiHealth?.status === 'healthy' ? 'Live GPS' : 'Connecting...'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {gpsService.getConnectionStatus()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 shadow-xl morphing-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg">
                  <Truck className="h-5 w-5 text-white" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 text-lg">{vehicles.length}</span>
                  <p className="text-sm text-slate-600">Tracked Vehicles</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 shadow-xl morphing-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 shadow-lg">
                  <Activity className="h-5 w-5 text-white" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 text-lg">
                    {vehicles.filter(v => v.status === 'moving').length}
                  </span>
                  <p className="text-sm text-slate-600">In Transit</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 shadow-xl morphing-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 shadow-lg">
                  <Clock className="h-5 w-5 text-white" />
                </div>
                <div>
                  <span className="font-bold text-slate-800 text-sm">{lastUpdate}</span>
                  <p className="text-sm text-slate-600">Last Update</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search vehicles, drivers, or trip IDs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 glass-card morphing-card"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48 glass-card morphing-card">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="moving">Moving</SelectItem>
              <SelectItem value="idle">Idle</SelectItem>
              <SelectItem value="stopped">Stopped</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Professional Demo Banner */}
      {gpsService.isUsingMockGPSData() && (
        <div className="glass-card border-0 shadow-xl bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 p-4 rounded-lg neon-glow">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-100 pulse-ring">
              <Zap className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900">🌟 Professional GPS Demo - Live Tracking</h3>
              <p className="text-sm text-blue-700 mt-1">
                {gpsService.getDemoModeInfo()} • Tracking {filteredVehicles.length} vehicles with detailed metrics
              </p>
              <div className="flex items-center gap-4 mt-3">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="border-blue-300 text-blue-700 hover:bg-blue-50 morphing-card"
                  onClick={() => window.open(gpsService.getDashboardUrl(), '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View WheelsEye Dashboard
                </Button>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full pulse-ring"></div>
                  <span className="text-xs text-blue-600 font-medium">
                    🚛 Live simulation • ⚡ Real-time updates • 📊 Dynamic metrics • 🗺️ Indian highways
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vehicle Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="glass-card border-0 shadow-xl animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                  <div className="h-20 bg-slate-200 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehicles.map((vehicle) => {
            const signalInfo = getSignalStrength(vehicle.gpsSignal);
            
            return (
              <Card key={vehicle.vehicleId} className="glass-card border-0 shadow-xl morphing-card neon-glow relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
                
                <CardHeader className="relative z-10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
                        <Truck className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg gradient-text">{vehicle.vehicleName}</CardTitle>
                        <p className="text-sm text-slate-600">{vehicle.driverName || 'No Driver Assigned'}</p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(vehicle.status)}>
                      {vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 relative z-10">
                  {/* GPS Signal and Location */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Signal className={`h-4 w-4 ${signalInfo.color}`} />
                        <span className="text-sm font-medium">GPS Signal: {vehicle.gpsSignal}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {vehicle.ignition ? (
                          <Activity className="h-4 w-4 text-green-600" />
                        ) : (
                          <Activity className="h-4 w-4 text-red-600" />
                        )}
                        <span className="text-sm">{vehicle.ignition ? 'On' : 'Off'}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-slate-600 break-words">
                          {vehicle.address || `${vehicle.latitude.toFixed(6)}, ${vehicle.longitude.toFixed(6)}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Vehicle Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Gauge className="h-3 w-3 text-blue-600" />
                        <span className="text-xs text-slate-600">Speed</span>
                      </div>
                      <p className="font-bold text-blue-600">{vehicle.speed.toFixed(0)} km/h</p>
                    </div>
                    
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Fuel className="h-3 w-3 text-orange-600" />
                        <span className="text-xs text-slate-600">Fuel</span>
                      </div>
                      <p className="font-bold text-orange-600">{vehicle.fuelLevel || 0}%</p>
                    </div>
                    
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Route className="h-3 w-3 text-purple-600" />
                        <span className="text-xs text-slate-600">ODO</span>
                      </div>
                      <p className="font-bold text-purple-600">{(vehicle.odometer || 0).toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Trip Information */}
                  {vehicle.trip && (
                    <div className="space-y-3 p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-green-600" />
                        <span className="font-medium text-sm">Active Trip: {vehicle.trip.id}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600">Progress</span>
                          <span className="font-medium">{vehicle.trip.progress}%</span>
                        </div>
                        <Progress value={vehicle.trip.progress} className="h-2" />
                        
                        <div className="flex items-center text-xs text-slate-600">
                          <span className="flex-1 truncate">{vehicle.trip.origin}</span>
                          <span className="px-2">→</span>
                          <span className="flex-1 truncate text-right">{vehicle.trip.destination}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Last Update */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" />
                      <span>Updated: {new Date(vehicle.timestamp).toLocaleTimeString()}</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                        <Phone className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* No results message */}
      {!isLoading && filteredVehicles.length === 0 && (
        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-8 text-center">
            <Navigation className="h-12 w-12 mx-auto mb-4 text-slate-400" />
            <h3 className="text-xl font-semibold text-slate-800 mb-2">No Vehicles Found</h3>
            <p className="text-slate-600 mb-4">
              {searchTerm || statusFilter !== "all" 
                ? "Try adjusting your search criteria or filters."
                : "No GPS data available at the moment."
              }
            </p>
            <Button onClick={handleRefresh} variant="outline" className="glass-card morphing-card">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}