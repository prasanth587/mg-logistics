/**
 * Real-Time GPS Service for MG Logistics
 * Integrates with Firebase data and provides live tracking for actual vehicles/trips
 */

import { TripService, VendorService } from '../utils/firebase/firestore';
import { notificationService } from './notificationService';
import { googleMapsService } from './googleMapsService';

interface RealGPSLocation {
  latitude: number;
  longitude: number;
  speed?: number;
  heading?: number;
  status?: 'moving' | 'idle' | 'stopped' | 'offline';
  ignition?: boolean;
  gpsSignal?: number;
  fuelLevel?: number;
  address?: string;
  timestamp?: string;
}

export interface VehicleGPSData {
  vehicleId: string;
  vehicleName: string;
  vehicleNumber: string;
  latitude: number;
  longitude: number;
  speed: number;
  heading: number;
  timestamp: string;
  status: 'moving' | 'idle' | 'stopped' | 'offline';
  ignition: boolean;
  gpsSignal: number;
  address?: string;
  odometer?: number;
  fuelLevel?: number;
  engineStatus?: string;
  driverName?: string;
  driverPhone?: string;
  tripId?: string;
  tripCode?: string;
  customerName?: string;
  vendorName?: string;
  loadPoint?: string;
  unloadPoint?: string;
  expectedArrival?: string;
  lastUpdate: string;
}

export interface GPSUpdateEvent {
  vehicleId: string;
  location: VehicleGPSData;
  previousLocation?: VehicleGPSData;
  alerts: GPSAlert[];
}

export interface GPSAlert {
  type: 'fuel_low' | 'speed_violation' | 'gps_weak' | 'route_deviation' | 'geofence_breach' | 'maintenance_due';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: string;
}

interface GeofenceZone {
  id: string;
  name: string;
  type: 'load_point' | 'unload_point' | 'rest_area' | 'restricted';
  centerLat: number;
  centerLng: number;
  radiusKm: number;
  vehicleIds: string[];
}

class RealTimeGPSService {
  private vehicles: Map<string, VehicleGPSData> = new Map();
  private subscribers: ((updates: GPSUpdateEvent[]) => void)[] = [];
  private isTracking = false;
  private trackingInterval: NodeJS.Timeout | null = null;
  private geofences: Map<string, GeofenceZone> = new Map();
  private lastAlerts: Map<string, string[]> = new Map(); // Track recent alerts to avoid spam

  /**
   * Initialize GPS tracking with real Firebase data
   */
  async initialize(): Promise<void> {
    try {
      // Load all active trips from Firebase
      const trips = await TripService.getAllTrips();
      const activeTrips = trips.filter(trip => 
        trip.status === 'In Transit' || 
        trip.status === 'Started' || 
        trip.status === 'On Route'
      );

      console.log(`Found ${activeTrips.length} active trips for GPS tracking`);

      // Initialize vehicle data from active trips
      for (const trip of activeTrips) {
        await this.addVehicleFromTrip(trip);
      }

      // Set up default geofences for load/unload points
      await this.initializeGeofences();

      console.log(`GPS Service initialized with ${this.vehicles.size} vehicles`);
    } catch (error) {
      console.error('Error initializing GPS service:', error);
    }
  }

  /**
   * Add vehicle tracking from trip data
   */
  private async addVehicleFromTrip(trip: any): Promise<void> {
    // Get initial location for the vehicle (start from load point coordinates if available)
    const initialLocation = await googleMapsService.geocodeAddress(trip.loadPoint || 'Mumbai, India');
    
    const vehicleData: VehicleGPSData = {
      vehicleId: trip.vehicleNumber || `vehicle_${trip.id}`,
      vehicleName: trip.vehicleNumber || 'Unknown Vehicle',
      vehicleNumber: trip.vehicleNumber,
      // Use geocoded coordinates from load point
      latitude: initialLocation.lat,
      longitude: initialLocation.lng,
      speed: 0, // Start with 0 speed
      heading: 0,
      timestamp: new Date().toISOString(),
      status: 'stopped', // Start as stopped
      ignition: false,
      gpsSignal: 100, // Assume good signal initially
      driverName: trip.driverName,
      driverPhone: trip.driverPhone,
      tripId: trip.id,
      tripCode: trip.tripCode,
      customerName: trip.customerName,
      vendorName: trip.vendorName,
      loadPoint: trip.loadPoint,
      unloadPoint: trip.unloadPoint,
      expectedArrival: trip.expectedArrival,
      lastUpdate: new Date().toISOString(),
      address: trip.loadPoint || 'Unknown Location',
      odometer: 0, // Start fresh
      fuelLevel: 100, // Start with full tank
      engineStatus: 'Off'
    };

    this.vehicles.set(vehicleData.vehicleId, vehicleData);
  }

  /**
   * Start real-time tracking
   */
  startTracking(intervalMs: number = 30000): void {
    if (this.isTracking) {
      console.log('GPS tracking already running');
      return;
    }

    this.isTracking = true;
    console.log(`Starting GPS tracking with ${intervalMs}ms interval`);

    // Initial update
    this.updateVehiclePositions();

    // Set up regular updates
    this.trackingInterval = setInterval(() => {
      this.updateVehiclePositions();
    }, intervalMs);
  }

  /**
   * Stop real-time tracking
   */
  stopTracking(): void {
    if (this.trackingInterval) {
      clearInterval(this.trackingInterval);
      this.trackingInterval = null;
    }
    this.isTracking = false;
    console.log('GPS tracking stopped');
  }

  /**
   * Update vehicle positions with real GPS data or realistic simulation
   */
  private async updateVehiclePositions(): Promise<void> {
    const updates: GPSUpdateEvent[] = [];
    const now = new Date();

    for (const [vehicleId, vehicle] of this.vehicles.entries()) {
      const previousLocation = { ...vehicle };
      
      try {
        // Try to get real GPS location for this vehicle
        const realLocation = await this.getRealVehicleLocation(vehicleId);
        
        if (realLocation) {
          // Update with real GPS data
          vehicle.latitude = realLocation.latitude;
          vehicle.longitude = realLocation.longitude;
          vehicle.speed = realLocation.speed || vehicle.speed;
          vehicle.heading = realLocation.heading || vehicle.heading;
          vehicle.status = realLocation.status || this.determineStatusFromSpeed(realLocation.speed || 0);
          vehicle.ignition = realLocation.ignition !== undefined ? realLocation.ignition : vehicle.speed > 0;
          vehicle.gpsSignal = realLocation.gpsSignal || 100;
          vehicle.fuelLevel = realLocation.fuelLevel || vehicle.fuelLevel;
          vehicle.address = realLocation.address || await googleMapsService.reverseGeocode(vehicle.latitude, vehicle.longitude);
        } else {
          // If no real GPS data available, simulate realistic movement along route
          await this.simulateVehicleMovement(vehicle, previousLocation);
        }

        // Always update these fields
        vehicle.timestamp = now.toISOString();
        vehicle.lastUpdate = now.toISOString();
        vehicle.engineStatus = vehicle.ignition ? 'Running' : 'Off';

        // Check for alerts
        const alerts = this.checkForAlerts(vehicle, previousLocation);

        // Send notifications for critical alerts
        alerts.forEach(alert => {
          if (alert.severity === 'critical' || alert.severity === 'high') {
            notificationService.notifyVehicleAlert(
              vehicle.vehicleId,
              alert.type,
              alert.message,
              alert.severity
            );
          }
        });

        // Create update event
        updates.push({
          vehicleId,
          location: vehicle,
          previousLocation,
          alerts
        });

      } catch (error) {
        console.error(`Error updating vehicle ${vehicleId}:`, error);
        // Continue with other vehicles
      }
    }

    // Notify all subscribers
    this.notifySubscribers(updates);
  }

  /**
   * Get real GPS location for a vehicle (replace with actual GPS tracking service)
   */
  private async getRealVehicleLocation(vehicleId: string): Promise<RealGPSLocation | null> {
    try {
      // This is where you would integrate with your actual GPS tracking provider
      // Examples: Fleet Complete, Verizon Connect, Samsara, etc.
      
      // For now, return null to use simulation
      // Replace this with actual GPS API call:
      /*
      const response = await fetch(`https://your-gps-provider.com/api/vehicles/${vehicleId}/location`, {
        headers: {
          'Authorization': 'Bearer YOUR_GPS_API_KEY',
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        return {
          latitude: data.lat,
          longitude: data.lng,
          speed: data.speed,
          heading: data.heading,
          status: data.status,
          ignition: data.ignitionOn,
          gpsSignal: data.signalStrength,
          fuelLevel: data.fuelPercent,
          address: data.address,
          timestamp: data.timestamp
        };
      }
      */
      
      return null; // No real GPS data available, will use simulation
    } catch (error) {
      console.error(`Error fetching real GPS data for vehicle ${vehicleId}:`, error);
      return null;
    }
  }



  /**
   * Determine vehicle status from speed
   */
  private determineStatusFromSpeed(speed: number): 'moving' | 'idle' | 'stopped' {
    if (speed < 1) return 'stopped';
    if (speed < 5) return 'idle';
    return 'moving';
  }

  /**
   * Simulate vehicle movement along route when no real GPS data is available
   */
  private async simulateVehicleMovement(vehicle: VehicleGPSData, previousLocation: VehicleGPSData): Promise<void> {
    try {
      // Get route between load and unload points
      const routePoints = await this.getRoutePoints(vehicle.loadPoint, vehicle.unloadPoint);
      
      if (routePoints.length > 0) {
        // Simulate movement along the route
        const progress = this.calculateRouteProgress(vehicle);
        const targetPoint = this.getPointAtProgress(routePoints, progress);
        
        // Move towards target point
        const distance = this.calculateDistance(
          vehicle.latitude, vehicle.longitude,
          targetPoint.lat, targetPoint.lng
        );
        
        if (distance > 0.001) { // Only move if there's significant distance
          const moveRatio = Math.min(0.1, distance); // Move 10% of distance or less
          vehicle.latitude += (targetPoint.lat - vehicle.latitude) * moveRatio;
          vehicle.longitude += (targetPoint.lng - vehicle.longitude) * moveRatio;
          
          // Update speed based on movement
          vehicle.speed = Math.min(60, distance * 10000); // Convert to km/h
          vehicle.status = vehicle.speed > 5 ? 'moving' : 'idle';
          vehicle.ignition = vehicle.speed > 0;
          
          // Update heading towards target
          vehicle.heading = this.calculateHeading(
            previousLocation.latitude, previousLocation.longitude,
            vehicle.latitude, vehicle.longitude
          );
        }
      }
      
      // Update other parameters
      vehicle.gpsSignal = Math.max(70, 90 + (Math.random() - 0.5) * 20);
      if (vehicle.speed > 0) {
        vehicle.fuelLevel = Math.max(10, vehicle.fuelLevel - 0.05); // Consume fuel while moving
        vehicle.odometer = (vehicle.odometer || 0) + (vehicle.speed * 0.008333); // Add distance (30s interval)
      }
      
      // Get updated address
      vehicle.address = await googleMapsService.reverseGeocode(vehicle.latitude, vehicle.longitude);
      
    } catch (error) {
      console.error('Error simulating vehicle movement:', error);
    }
  }

  /**
   * Get route points between two addresses
   */
  private async getRoutePoints(origin: string, destination: string): Promise<{ lat: number; lng: number }[]> {
    try {
      const routePoints = await googleMapsService.getRoutePoints(origin, destination, 10);
      return routePoints;
    } catch (error) {
      console.error('Error getting route points:', error);
      return [];
    }
  }

  /**
   * Calculate route progress for a vehicle (0 to 1)
   */
  private calculateRouteProgress(vehicle: VehicleGPSData): number {
    // Simple time-based progress simulation
    // In real implementation, this would be based on actual position along route
    const startTime = new Date(vehicle.timestamp).getTime();
    const currentTime = new Date().getTime();
    const elapsedHours = (currentTime - startTime) / (1000 * 60 * 60);
    
    // Assume average 8-hour trip duration
    return Math.min(1, elapsedHours / 8);
  }

  /**
   * Get point at specific progress along route
   */
  private getPointAtProgress(routePoints: { lat: number; lng: number }[], progress: number): { lat: number; lng: number } {
    if (routePoints.length === 0) {
      return { lat: 19.0760, lng: 72.8777 }; // Default Mumbai
    }
    
    if (progress <= 0) return routePoints[0];
    if (progress >= 1) return routePoints[routePoints.length - 1];
    
    const segmentIndex = Math.floor(progress * (routePoints.length - 1));
    const segmentProgress = (progress * (routePoints.length - 1)) - segmentIndex;
    
    if (segmentIndex >= routePoints.length - 1) {
      return routePoints[routePoints.length - 1];
    }
    
    const start = routePoints[segmentIndex];
    const end = routePoints[segmentIndex + 1];
    
    return {
      lat: start.lat + (end.lat - start.lat) * segmentProgress,
      lng: start.lng + (end.lng - start.lng) * segmentProgress
    };
  }

  /**
   * Calculate heading between two points
   */
  private calculateHeading(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const lat1Rad = lat1 * Math.PI / 180;
    const lat2Rad = lat2 * Math.PI / 180;
    
    const y = Math.sin(dLng) * Math.cos(lat2Rad);
    const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLng);
    
    let heading = Math.atan2(y, x) * 180 / Math.PI;
    return (heading + 360) % 360;
  }

  /**
   * Check for various vehicle alerts
   */
  private checkForAlerts(vehicle: VehicleGPSData, previous: VehicleGPSData): GPSAlert[] {
    const alerts: GPSAlert[] = [];
    const vehicleId = vehicle.vehicleId;
    const recentAlerts = this.lastAlerts.get(vehicleId) || [];
    const now = new Date().toISOString();

    // Fuel level alert
    if (vehicle.fuelLevel && vehicle.fuelLevel < 20 && !recentAlerts.includes('fuel_low')) {
      alerts.push({
        type: 'fuel_low',
        severity: vehicle.fuelLevel < 10 ? 'critical' : 'high',
        message: `Fuel level critically low: ${vehicle.fuelLevel.toFixed(1)}%`,
        timestamp: now
      });
      recentAlerts.push('fuel_low');
    }

    // Speed violation alert
    if (vehicle.speed > 80 && vehicle.status === 'moving' && !recentAlerts.includes('speed_violation')) {
      alerts.push({
        type: 'speed_violation',
        severity: 'high',
        message: `Speed limit exceeded: ${vehicle.speed.toFixed(0)} km/h`,
        timestamp: now
      });
      recentAlerts.push('speed_violation');
    }

    // GPS signal alert
    if (vehicle.gpsSignal < 30 && !recentAlerts.includes('gps_weak')) {
      alerts.push({
        type: 'gps_weak',
        severity: 'medium',
        message: `Weak GPS signal: ${vehicle.gpsSignal.toFixed(0)}%`,
        timestamp: now
      });
      recentAlerts.push('gps_weak');
    }

    // Maintenance alert (based on odometer)
    if (vehicle.odometer && vehicle.odometer % 10000 < 50 && !recentAlerts.includes('maintenance_due')) {
      alerts.push({
        type: 'maintenance_due',
        severity: 'medium',
        message: `Scheduled maintenance due at ${vehicle.odometer.toFixed(0)} km`,
        timestamp: now
      });
      recentAlerts.push('maintenance_due');
    }

    // Clear old alerts (after 30 minutes)
    setTimeout(() => {
      this.lastAlerts.set(vehicleId, []);
    }, 30 * 60 * 1000);

    this.lastAlerts.set(vehicleId, recentAlerts);
    return alerts;
  }

  /**
   * Initialize geofences for load/unload points
   */
  private async initializeGeofences(): Promise<void> {
    // In a real implementation, you would load these from your load points data
    const defaultGeofences: GeofenceZone[] = [
      {
        id: 'mumbai_port',
        name: 'Mumbai Port',
        type: 'load_point',
        centerLat: 18.9388,
        centerLng: 72.8354,
        radiusKm: 2,
        vehicleIds: []
      },
      {
        id: 'chennai_port',
        name: 'Chennai Port',
        type: 'unload_point',
        centerLat: 13.0827,
        centerLng: 80.2707,
        radiusKm: 1.5,
        vehicleIds: []
      }
    ];

    defaultGeofences.forEach(geofence => {
      this.geofences.set(geofence.id, geofence);
    });
  }

  /**
   * Add new vehicle when a new trip is created
   */
  async addVehicleFromNewTrip(tripData: any): Promise<void> {
    await this.addVehicleFromTrip(tripData);
    console.log(`Added new vehicle ${tripData.vehicleNumber} to GPS tracking`);
  }

  /**
   * Remove vehicle when trip is completed
   */
  removeVehicle(vehicleId: string): void {
    if (this.vehicles.has(vehicleId)) {
      this.vehicles.delete(vehicleId);
      console.log(`Removed vehicle ${vehicleId} from GPS tracking`);
    }
  }

  /**
   * Get current location of all vehicles
   */
  getAllVehicleLocations(): VehicleGPSData[] {
    return Array.from(this.vehicles.values());
  }

  /**
   * Get specific vehicle location
   */
  getVehicleLocation(vehicleId: string): VehicleGPSData | null {
    return this.vehicles.get(vehicleId) || null;
  }

  /**
   * Get vehicles by trip status
   */
  getVehiclesByStatus(status: string): VehicleGPSData[] {
    return this.getAllVehicleLocations().filter(vehicle => vehicle.status === status);
  }

  /**
   * Subscribe to GPS updates
   */
  subscribe(callback: (updates: GPSUpdateEvent[]) => void): () => void {
    this.subscribers.push(callback);
    
    // Send current data immediately
    const currentUpdates: GPSUpdateEvent[] = this.getAllVehicleLocations().map(vehicle => ({
      vehicleId: vehicle.vehicleId,
      location: vehicle,
      alerts: []
    }));
    callback(currentUpdates);

    // Return unsubscribe function
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  /**
   * Notify all subscribers of updates
   */
  private notifySubscribers(updates: GPSUpdateEvent[]): void {
    this.subscribers.forEach(callback => {
      try {
        callback(updates);
      } catch (error) {
        console.error('Error notifying GPS subscriber:', error);
      }
    });
  }

  /**
   * Refresh vehicle data from Firebase (call when trips are updated)
   */
  async refreshVehicleData(): Promise<void> {
    console.log('Refreshing vehicle data from Firebase...');
    
    // Clear existing vehicles
    this.vehicles.clear();
    
    // Reload from Firebase
    await this.initialize();
    
    console.log(`Refreshed GPS tracking with ${this.vehicles.size} vehicles`);
  }

  /**
   * Get tracking statistics
   */
  getTrackingStats(): {
    totalVehicles: number;
    activeVehicles: number;
    movingVehicles: number;
    idleVehicles: number;
    stoppedVehicles: number;
    offlineVehicles: number;
    averageSpeed: number;
    averageFuelLevel: number;
  } {
    const vehicles = this.getAllVehicleLocations();
    
    return {
      totalVehicles: vehicles.length,
      activeVehicles: vehicles.filter(v => v.status !== 'offline').length,
      movingVehicles: vehicles.filter(v => v.status === 'moving').length,
      idleVehicles: vehicles.filter(v => v.status === 'idle').length,
      stoppedVehicles: vehicles.filter(v => v.status === 'stopped').length,
      offlineVehicles: vehicles.filter(v => v.status === 'offline').length,
      averageSpeed: vehicles.reduce((sum, v) => sum + v.speed, 0) / vehicles.length || 0,
      averageFuelLevel: vehicles.reduce((sum, v) => sum + (v.fuelLevel || 0), 0) / vehicles.length || 0
    };
  }

  /**
   * Check if service is currently tracking
   */
  isCurrentlyTracking(): boolean {
    return this.isTracking;
  }

  /**
   * Get number of tracked vehicles
   */
  getVehicleCount(): number {
    return this.vehicles.size;
  }
}

// Export singleton instance
export const realTimeGpsService = new RealTimeGPSService();
export default realTimeGpsService;