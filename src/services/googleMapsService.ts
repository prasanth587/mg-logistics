/**
 * Google Maps Integration Service for MG Logistics
 * Handles geocoding, routing, and map-related functionality
 */

import { getGoogleMapsApiKey, isGoogleMapsConfigured } from '../utils/environment';

export interface MapLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface RouteInfo {
  distance: number; // in kilometers
  duration: number; // in minutes
  polyline: string;
  steps: RouteStep[];
}

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  startLocation: MapLocation;
  endLocation: MapLocation;
}

class GoogleMapsService {
  private getApiKey(): string {
    return getGoogleMapsApiKey();
  }

  private isValidKey(): boolean {
    return isGoogleMapsConfigured();
  }

  constructor() {
    if (!this.isValidKey()) {
      console.warn('Google Maps API key not configured. Using fallback coordinates.');
    }
  }

  /**
   * Check if Google Maps API is available
   */
  isApiAvailable(): boolean {
    return this.isValidKey();
  }

  /**
   * Get coordinates from address using Google Geocoding API
   */
  async geocodeAddress(address: string): Promise<MapLocation> {
    if (!this.isValidKey()) {
      return this.getFallbackLocation(address);
    }

    try {
      const encodedAddress = encodeURIComponent(address);
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${this.getApiKey()}&region=IN`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0];
        return {
          lat: result.geometry.location.lat,
          lng: result.geometry.location.lng,
          address: result.formatted_address
        };
      } else {
        console.warn(`Geocoding failed for "${address}": ${data.status}`);
        return this.getFallbackLocation(address);
      }
    } catch (error) {
      console.error('Error geocoding address:', error);
      return this.getFallbackLocation(address);
    }
  }

  /**
   * Get address from coordinates using Google Reverse Geocoding API
   */
  async reverseGeocode(lat: number, lng: number): Promise<string> {
    if (!this.isValidKey()) {
      return `Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }

    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${this.getApiKey()}&region=IN`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === 'OK' && data.results.length > 0) {
        return data.results[0].formatted_address;
      } else {
        return `Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return `Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  }

  /**
   * Get route information between two addresses
   */
  async getRoute(origin: string, destination: string): Promise<RouteInfo | null> {
    if (!this.isValidKey()) {
      return this.getFallbackRoute(origin, destination);
    }

    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&key=${this.getApiKey()}&region=IN&units=metric`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === 'OK' && data.routes.length > 0) {
        const route = data.routes[0];
        const leg = route.legs[0];

        return {
          distance: leg.distance.value / 1000, // Convert to kilometers
          duration: leg.duration.value / 60, // Convert to minutes
          polyline: route.overview_polyline.points,
          steps: leg.steps.map((step: any) => ({
            instruction: step.html_instructions.replace(/<[^>]*>/g, ''), // Remove HTML tags
            distance: step.distance.value / 1000,
            duration: step.duration.value / 60,
            startLocation: {
              lat: step.start_location.lat,
              lng: step.start_location.lng
            },
            endLocation: {
              lat: step.end_location.lat,
              lng: step.end_location.lng
            }
          }))
        };
      } else {
        console.warn(`Directions failed: ${data.status}`);
        return this.getFallbackRoute(origin, destination);
      }
    } catch (error) {
      console.error('Error getting route:', error);
      return this.getFallbackRoute(origin, destination);
    }
  }

  /**
   * Get route points for vehicle tracking simulation
   */
  async getRoutePoints(origin: string, destination: string, pointsCount: number = 10): Promise<MapLocation[]> {
    const routeInfo = await this.getRoute(origin, destination);
    
    if (!routeInfo) {
      // Fallback to simple two-point route
      const originCoords = await this.geocodeAddress(origin);
      const destCoords = await this.geocodeAddress(destination);
      return [originCoords, destCoords];
    }

    // Extract points from route steps
    const points: MapLocation[] = [];
    
    routeInfo.steps.forEach(step => {
      points.push(step.startLocation);
    });
    
    // Add final destination
    if (routeInfo.steps.length > 0) {
      points.push(routeInfo.steps[routeInfo.steps.length - 1].endLocation);
    }

    // If we need more points, interpolate between existing ones
    if (points.length < pointsCount && points.length >= 2) {
      const interpolatedPoints: MapLocation[] = [];
      
      for (let i = 0; i < points.length - 1; i++) {
        interpolatedPoints.push(points[i]);
        
        // Add interpolated point between current and next
        const mid = {
          lat: (points[i].lat + points[i + 1].lat) / 2,
          lng: (points[i].lng + points[i + 1].lng) / 2
        };
        interpolatedPoints.push(mid);
      }
      
      interpolatedPoints.push(points[points.length - 1]);
      return interpolatedPoints.slice(0, pointsCount);
    }

    return points;
  }

  /**
   * Calculate distance between two points in kilometers
   */
  calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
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

  /**
   * Calculate estimated travel time between two points
   */
  async getEstimatedTravelTime(origin: string, destination: string): Promise<{
    duration: number; // minutes
    distance: number; // kilometers
    estimatedArrival: Date;
  } | null> {
    const routeInfo = await this.getRoute(origin, destination);
    
    if (!routeInfo) {
      return null;
    }

    const estimatedArrival = new Date();
    estimatedArrival.setMinutes(estimatedArrival.getMinutes() + routeInfo.duration);

    return {
      duration: routeInfo.duration,
      distance: routeInfo.distance,
      estimatedArrival
    };
  }

  /**
   * Get fallback location for major Indian cities
   */
  private getFallbackLocation(address: string): MapLocation {
    const cityCoordinates: { [key: string]: MapLocation } = {
      'mumbai': { lat: 19.0760, lng: 72.8777, address: 'Mumbai, Maharashtra, India' },
      'delhi': { lat: 28.6139, lng: 77.2090, address: 'New Delhi, Delhi, India' },
      'bangalore': { lat: 12.9716, lng: 77.5946, address: 'Bangalore, Karnataka, India' },
      'kolkata': { lat: 22.5726, lng: 88.3639, address: 'Kolkata, West Bengal, India' },
      'chennai': { lat: 13.0827, lng: 80.2707, address: 'Chennai, Tamil Nadu, India' },
      'hyderabad': { lat: 17.3850, lng: 78.4867, address: 'Hyderabad, Telangana, India' },
      'pune': { lat: 18.5204, lng: 73.8567, address: 'Pune, Maharashtra, India' },
      'ahmedabad': { lat: 23.0225, lng: 72.5714, address: 'Ahmedabad, Gujarat, India' },
      'jaipur': { lat: 26.9124, lng: 75.7873, address: 'Jaipur, Rajasthan, India' },
      'surat': { lat: 21.1702, lng: 72.8311, address: 'Surat, Gujarat, India' }
    };

    const addressLower = address.toLowerCase();
    
    for (const [city, coords] of Object.entries(cityCoordinates)) {
      if (addressLower.includes(city)) {
        return coords;
      }
    }

    // Default to Mumbai if no city found
    return cityCoordinates.mumbai;
  }

  /**
   * Get fallback route information
   */
  private async getFallbackRoute(origin: string, destination: string): Promise<RouteInfo | null> {
    const originCoords = await this.geocodeAddress(origin);
    const destCoords = await this.geocodeAddress(destination);
    
    const distance = this.calculateDistance(
      originCoords.lat, originCoords.lng,
      destCoords.lat, destCoords.lng
    );
    
    const duration = distance * 1.5; // Assume 40 km/h average speed
    
    return {
      distance,
      duration,
      polyline: '',
      steps: [{
        instruction: `Travel from ${origin} to ${destination}`,
        distance,
        duration,
        startLocation: originCoords,
        endLocation: destCoords
      }]
    };
  }

  /**
   * Convert degrees to radians
   */
  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  /**
   * Get static map URL for a location
   */
  getStaticMapUrl(lat: number, lng: number, zoom: number = 15, width: number = 400, height: number = 300): string {
    if (!this.isValidKey()) {
      return `https://via.placeholder.com/${width}x${height}/cccccc/666666?text=Map+Not+Available`;
    }

    return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=${zoom}&size=${width}x${height}&markers=color:red%7C${lat},${lng}&key=${this.getApiKey()}`;
  }

  /**
   * Get directions URL for Google Maps app
   */
  getDirectionsUrl(origin: string, destination: string): string {
    const originEncoded = encodeURIComponent(origin);
    const destEncoded = encodeURIComponent(destination);
    return `https://www.google.com/maps/dir/${originEncoded}/${destEncoded}`;
  }
}

// Export singleton instance
export const googleMapsService = new GoogleMapsService();
export default googleMapsService;