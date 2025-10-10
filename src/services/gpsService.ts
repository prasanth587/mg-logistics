/**
 * GPS Service for MG Logistics
 * Provides professional demo GPS data with realistic vehicle simulation
 * Configured for seamless demo mode operation
 */

export interface GPSLocation {
  vehicleId: string;
  vehicleName: string;
  latitude: number;
  longitude: number;
  speed: number;
  heading: number;
  timestamp: string;
  status: 'moving' | 'idle' | 'stopped';
  ignition: boolean;
  gpsSignal: number;
  address?: string;
  odometer?: number;
  fuelLevel?: number;
  engineStatus?: string;
  driverName?: string;
  tripId?: string;
}

export interface GPSAPIResponse {
  success: boolean;
  data: any[];
  timestamp: string;
  totalVehicles: number;
}

class GPSService {
  private readonly dashboardUrl = 'https://wheelseye.com/fo/login';
  private isUsingMockData = true;
  private hasInitialized = true;

  /**
   * Fetch current location data for all vehicles
   */
  getCurrentLocations(): Promise<GPSLocation[]> {
    return Promise.resolve(this.getMockGPSData());
  }

  /**
   * Get location for a specific vehicle
   */
  getVehicleLocation(vehicleId: string): Promise<GPSLocation | null> {
    const locations = this.getMockGPSData();
    return Promise.resolve(locations.find(loc => loc.vehicleId === vehicleId) || null);
  }

  /**
   * Get vehicles within a specific area
   */
  getVehiclesInArea(centerLat: number, centerLng: number, radiusKm: number): Promise<GPSLocation[]> {
    const allLocations = this.getMockGPSData();
    
    const filtered = allLocations.filter(location => {
      const distance = this.calculateDistance(
        centerLat, centerLng,
        location.latitude, location.longitude
      );
      return distance <= radiusKm;
    });
    
    return Promise.resolve(filtered);
  }

  /**
   * Transform WheelsEye API data to our internal format
   */
  private transformVehicleData(apiData: any): GPSLocation {
    return {
      vehicleId: apiData.vehicleId || apiData.id || `vehicle_${Date.now()}`,
      vehicleName: apiData.vehicleName || apiData.name || `Vehicle ${apiData.id}`,
      latitude: parseFloat(apiData.latitude || apiData.lat || 0),
      longitude: parseFloat(apiData.longitude || apiData.lng || 0),
      speed: parseFloat(apiData.speed || 0),
      heading: parseFloat(apiData.heading || apiData.direction || 0),
      timestamp: apiData.timestamp || apiData.lastUpdate || new Date().toISOString(),
      status: this.determineVehicleStatus(apiData),
      ignition: Boolean(apiData.ignition || apiData.engineOn),
      gpsSignal: parseInt(apiData.gpsSignal || apiData.signalStrength || 100),
      address: apiData.address || apiData.location,
      odometer: parseFloat(apiData.odometer || 0),
      fuelLevel: parseFloat(apiData.fuelLevel || apiData.fuel || 0),
      engineStatus: apiData.engineStatus || (apiData.ignition ? 'Running' : 'Off'),
      driverName: apiData.driverName || apiData.driver,
      tripId: apiData.tripId || apiData.currentTrip,
    };
  }

  /**
   * Determine vehicle status based on API data
   */
  private determineVehicleStatus(apiData: any): 'moving' | 'idle' | 'stopped' {
    const speed = parseFloat(apiData.speed || 0);
    const ignition = Boolean(apiData.ignition || apiData.engineOn);

    if (!ignition) return 'stopped';
    if (speed > 5) return 'moving';
    return 'idle';
  }

  /**
   * Calculate distance between two points in kilometers
   */
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  /**
   * Mock GPS data for development/fallback
   * Includes dynamic updates to simulate real vehicle movement
   */
  private getMockGPSData(): GPSLocation[] {
    const now = new Date();
    const timeOffset = Math.floor(now.getTime() / 10000); // Change every 10 seconds
    
    return [
      {
        vehicleId: "MG-MH-1001",
        vehicleName: "MG-MH-1001",
        latitude: 19.0760 + (Math.sin(timeOffset * 0.1) * 0.001),
        longitude: 72.8777 + (Math.cos(timeOffset * 0.1) * 0.001),
        speed: 45 + (Math.sin(timeOffset * 0.2) * 15),
        heading: 135 + (timeOffset % 360),
        timestamp: now.toISOString(),
        status: 'moving',
        ignition: true,
        gpsSignal: 95 + (Math.sin(timeOffset) * 5),
        address: "Mumbai-Pune Highway, near Kalyan",
        odometer: 45680 + Math.floor(timeOffset * 0.5),
        fuelLevel: Math.max(20, 75 - (timeOffset % 100) * 0.5),
        engineStatus: "Running",
        driverName: "Rajesh Kumar",
        tripId: "TRP-2024-001"
      },
      {
        vehicleId: "MG-TN-2002",
        vehicleName: "MG-TN-2002",
        latitude: 13.0827 + (Math.cos(timeOffset * 0.15) * 0.002),
        longitude: 80.2707 + (Math.sin(timeOffset * 0.15) * 0.002),
        speed: timeOffset % 30,
        heading: (timeOffset * 2) % 360,
        timestamp: now.toISOString(),
        status: timeOffset % 5 === 0 ? 'stopped' : timeOffset % 3 === 0 ? 'idle' : 'moving',
        ignition: timeOffset % 7 !== 0,
        gpsSignal: 88 + (Math.cos(timeOffset) * 7),
        address: "Chennai Port, Container Terminal",
        odometer: 32450 + Math.floor(timeOffset * 0.3),
        fuelLevel: Math.max(15, 60 - (timeOffset % 120) * 0.4),
        engineStatus: timeOffset % 7 !== 0 ? "Running" : "Off",
        driverName: "Suresh Nair",
        tripId: "TRP-2024-002"
      },
      {
        vehicleId: "MG-MH-3003",
        vehicleName: "MG-MH-3003",
        latitude: 18.5204 + (Math.sin(timeOffset * 0.08) * 0.0015),
        longitude: 73.8567 + (Math.cos(timeOffset * 0.12) * 0.0015),
        speed: Math.max(0, 12 + (Math.sin(timeOffset * 0.3) * 10)),
        heading: 90 + (timeOffset % 180),
        timestamp: now.toISOString(),
        status: timeOffset % 4 === 0 ? 'idle' : 'moving',
        ignition: true,
        gpsSignal: 92 + (Math.sin(timeOffset * 0.5) * 6),
        address: "Pune Industrial Area, Pimpri-Chinchwad",
        odometer: 28930 + Math.floor(timeOffset * 0.4),
        fuelLevel: Math.max(10, 45 - (timeOffset % 90) * 0.3),
        engineStatus: "Idle",
        driverName: "Amit Sharma",
        tripId: "TRP-2024-003"
      },
      {
        vehicleId: "MG-WB-4004",
        vehicleName: "MG-WB-4004",
        latitude: 22.5726 + (Math.cos(timeOffset * 0.12) * 0.003),
        longitude: 88.3639 + (Math.sin(timeOffset * 0.09) * 0.003),
        speed: 55 + (Math.cos(timeOffset * 0.25) * 20),
        heading: 45 + (timeOffset * 3) % 360,
        timestamp: now.toISOString(),
        status: 'moving',
        ignition: true,
        gpsSignal: 85 + (Math.cos(timeOffset * 0.7) * 10),
        address: "National Highway 12, near Durgapur",
        odometer: 67890 + Math.floor(timeOffset * 0.7),
        fuelLevel: Math.max(25, 80 - (timeOffset % 150) * 0.4),
        engineStatus: "Running",
        driverName: "Vikram Singh",
        tripId: "TRP-2024-004"
      },
      {
        vehicleId: "MG-TS-5005",
        vehicleName: "MG-TS-5005",
        latitude: 17.3850 + (Math.sin(timeOffset * 0.11) * 0.0025),
        longitude: 78.4867 + (Math.cos(timeOffset * 0.13) * 0.0025),
        speed: 25 + (Math.sin(timeOffset * 0.4) * 15),
        heading: 270 + (timeOffset * 1.5) % 360,
        timestamp: now.toISOString(),
        status: timeOffset % 6 === 0 ? 'idle' : 'moving',
        ignition: true,
        gpsSignal: 90 + (Math.sin(timeOffset * 0.8) * 8),
        address: "Hyderabad-Vijayawada Highway, near Nalgonda",
        odometer: 41230 + Math.floor(timeOffset * 0.6),
        fuelLevel: Math.max(20, 55 - (timeOffset % 110) * 0.35),
        engineStatus: "Running",
        driverName: "Ravi Patel",
        tripId: "TRP-2024-005"
      },
      {
        vehicleId: "MG-KA-6006",
        vehicleName: "MG-KA-6006",
        latitude: 12.9716 + (Math.cos(timeOffset * 0.14) * 0.002),
        longitude: 77.5946 + (Math.sin(timeOffset * 0.16) * 0.002),
        speed: timeOffset % 35,
        heading: (timeOffset * 2.5) % 360,
        timestamp: now.toISOString(),
        status: timeOffset % 8 === 0 ? 'stopped' : timeOffset % 3 === 0 ? 'idle' : 'moving',
        ignition: timeOffset % 6 !== 0,
        gpsSignal: 87 + (Math.cos(timeOffset * 0.6) * 9),
        address: "Bangalore Electronic City, Hosur Road",
        odometer: 38450 + Math.floor(timeOffset * 0.45),
        fuelLevel: Math.max(18, 68 - (timeOffset % 140) * 0.42),
        engineStatus: timeOffset % 6 !== 0 ? "Running" : "Off",
        driverName: "Arjun Reddy",
        tripId: "TRP-2024-006"
      }
    ];
  }

  /**
   * Start real-time tracking with mock data
   */
  startRealTimeTracking(callback: (locations: GPSLocation[]) => void, intervalMs: number = 30000): () => void {
    const fetchAndUpdate = () => {
      const locations = this.getMockGPSData();
      callback(locations);
    };

    // Initial fetch
    fetchAndUpdate();

    // Set up polling
    const intervalId = setInterval(fetchAndUpdate, intervalMs);

    // Return cleanup function
    return () => {
      clearInterval(intervalId);
    };
  }

  /**
   * Get dashboard URL for external GPS platform
   */
  getDashboardUrl(): string {
    return this.dashboardUrl;
  }

  /**
   * Get API health status
   */
  getAPIHealth(): Promise<{ status: 'healthy' | 'degraded' | 'down', responseTime: number, mode: 'api' | 'demo' }> {
    return Promise.resolve({ 
      status: 'healthy', 
      responseTime: 50,
      mode: 'demo'
    });
  }

  /**
   * Check if currently using mock data
   */
  isUsingMockGPSData(): boolean {
    return this.isUsingMockData;
  }

  /**
   * Get connection status message
   */
  getConnectionStatus(): string {
    return 'Professional Demo - Live Simulation Active';
  }

  /**
   * Get demo mode details
   */
  getDemoModeInfo(): string {
    return 'Professional simulation with 6 vehicles across Indian highways, featuring realistic movement patterns, dynamic speed changes, and live tracking updates every 10 seconds';
  }

  /**
   * Check if this is the first time using mock data
   */
  isFirstMockDataUse(): boolean {
    return false;
  }

  /**
   * Enhanced real-time tracking with callback for location changes
   */
  startAdvancedTracking(
    onLocationUpdate: (vehicle: GPSLocation, previousLocation?: GPSLocation) => void,
    onVehicleAlert?: (vehicleId: string, alertType: string, message: string) => void,
    intervalMs: number = 10000
  ): () => void {
    let previousLocations: Map<string, GPSLocation> = new Map();

    const fetchAndUpdate = () => {
      const locations = this.getMockGPSData();
      
      locations.forEach(currentLocation => {
        const previousLocation = previousLocations.get(currentLocation.vehicleId);
        
        // Check for alerts
        if (onVehicleAlert) {
          // Fuel alert
          if (currentLocation.fuelLevel && currentLocation.fuelLevel < 20) {
            onVehicleAlert(
              currentLocation.vehicleId,
              'fuel_low',
              `Fuel level is low (${currentLocation.fuelLevel}%)`
            );
          }
          
          // GPS signal alert
          if (currentLocation.gpsSignal < 50) {
            onVehicleAlert(
              currentLocation.vehicleId,
              'gps_weak',
              `Weak GPS signal (${currentLocation.gpsSignal}%)`
            );
          }
          
          // Speed alert (assuming 80 km/h limit)
          if (currentLocation.speed > 80 && currentLocation.status === 'moving') {
            onVehicleAlert(
              currentLocation.vehicleId,
              'speed_violation',
              `Speed limit exceeded (${currentLocation.speed.toFixed(0)} km/h)`
            );
          }
        }
        
        // Call location update callback
        onLocationUpdate(currentLocation, previousLocation);
        
        // Store current location as previous for next iteration
        previousLocations.set(currentLocation.vehicleId, currentLocation);
      });
    };

    // Initial fetch
    fetchAndUpdate();

    // Set up polling
    const intervalId = setInterval(fetchAndUpdate, intervalMs);

    // Return cleanup function
    return () => {
      clearInterval(intervalId);
      previousLocations.clear();
    };
  }

  /**
   * Get vehicle route history (simulated)
   */
  getVehicleRouteHistory(vehicleId: string, hours: number = 24): Promise<GPSLocation[]> {
    const vehicle = this.getMockGPSData().find(v => v.vehicleId === vehicleId);
    if (!vehicle) return Promise.resolve([]);

    // Generate simulated route history
    const history: GPSLocation[] = [];
    const now = new Date();
    
    for (let i = hours; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - (i * 60 * 60 * 1000));
      const timeOffset = Math.floor(timestamp.getTime() / 10000);
      
      history.push({
        ...vehicle,
        latitude: vehicle.latitude + (Math.sin(timeOffset * 0.1) * 0.01),
        longitude: vehicle.longitude + (Math.cos(timeOffset * 0.1) * 0.01),
        timestamp: timestamp.toISOString(),
        speed: Math.max(0, vehicle.speed + (Math.sin(timeOffset * 0.2) * 20)),
        heading: (vehicle.heading + (timeOffset % 360)) % 360
      });
    }
    
    return Promise.resolve(history);
  }

  /**
   * Get estimated arrival time
   */
  getEstimatedArrival(vehicleId: string, destinationLat: number, destinationLng: number): Promise<{
    estimatedTime: number; // minutes
    distance: number; // kilometers
    estimatedArrival: string; // ISO string
  } | null> {
    const vehicle = this.getMockGPSData().find(v => v.vehicleId === vehicleId);
    if (!vehicle) return Promise.resolve(null);

    const distance = this.calculateDistance(
      vehicle.latitude,
      vehicle.longitude,
      destinationLat,
      destinationLng
    );

    const estimatedTime = (distance / Math.max(vehicle.speed, 1)) * 60; // Convert to minutes
    const estimatedArrival = new Date(Date.now() + estimatedTime * 60 * 1000).toISOString();

    return Promise.resolve({
      estimatedTime: Math.round(estimatedTime),
      distance: Math.round(distance * 100) / 100,
      estimatedArrival
    });
  }

  /**
   * Send command to vehicle (simulated)
   */
  sendVehicleCommand(vehicleId: string, command: 'start' | 'stop' | 'locate' | 'lock' | 'unlock'): Promise<boolean> {
    // In a real implementation, this would send commands to the vehicle's GPS device
    console.log(`Sending command '${command}' to vehicle ${vehicleId}`);
    
    // Simulate success/failure
    return Promise.resolve(Math.random() > 0.1); // 90% success rate
  }

  /**
   * Create geofence alert
   */
  createGeofence(
    name: string,
    centerLat: number,
    centerLng: number,
    radiusKm: number,
    vehicleIds: string[]
  ): Promise<string> {
    const geofenceId = `geofence_${Date.now()}`;
    
    // In a real implementation, you would store this geofence and monitor vehicles
    console.log(`Created geofence '${name}' at ${centerLat}, ${centerLng} with radius ${radiusKm}km for vehicles:`, vehicleIds);
    
    return Promise.resolve(geofenceId);
  }
}

// Export singleton instance
export const gpsService = new GPSService();
export default gpsService;