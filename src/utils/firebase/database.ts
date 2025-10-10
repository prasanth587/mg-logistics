import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  Timestamp,
  writeBatch 
} from 'firebase/firestore';
import { db } from './config';

// Types for the fleet coordination system
export interface Vehicle {
  id: string;
  plateNumber: string;
  driverName: string;
  driverPhone: string;
  status: 'available' | 'assigned' | 'in-transit' | 'loading' | 'maintenance';
  currentLocation: {
    lat: number;
    lng: number;
    address: string;
    timestamp: Timestamp;
  };
  assignedTrip?: string;
  capacity: number;
  type: 'container' | 'flatbed' | 'tanker';
  lastUpdate: Timestamp;
  createdAt: Timestamp;
}

export interface Trip {
  id: string;
  customerId: string;
  customerName: string;
  pickup: {
    address: string;
    lat: number;
    lng: number;
    contactPerson: string;
    contactPhone: string;
  };
  delivery: {
    address: string;
    lat: number;
    lng: number;
    contactPerson: string;
    contactPhone: string;
  };
  status: 'pending' | 'assigned' | 'loading' | 'in-transit' | 'delivered';
  priority: 'high' | 'medium' | 'low';
  assignedVehicle?: string;
  assignedBy?: string;
  assignedAt?: Timestamp;
  createdAt: Timestamp;
  estimatedDuration: number; // hours
  actualDuration?: number;
  cargo: string;
  weight: number; // kg
  documents: string[]; // URLs
}

export interface FleetUser {
  id: string;
  email: string;
  name: string;
  role: 'dispatcher' | 'driver' | 'manager' | 'customer';
  phone?: string;
  isOnline: boolean;
  lastActive: Timestamp;
  assignedVehicle?: string; // for drivers
  createdAt: Timestamp;
}

export interface TripAssignment {
  id: string;
  tripId: string;
  vehicleId: string;
  dispatcherId: string;
  status: 'pending' | 'confirmed' | 'rejected';
  timestamp: Timestamp;
  notes?: string;
}

// Firebase Database Service for Fleet Coordination
export class FleetDatabaseService {
  
  // Check if database is available
  static isDatabaseAvailable(): boolean {
    return !!db;
  }

  // VEHICLE OPERATIONS
  static async createVehicle(vehicleData: Omit<Vehicle, 'id' | 'createdAt' | 'lastUpdate'>): Promise<string> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const docRef = await addDoc(collection(db, 'vehicles'), {
      ...vehicleData,
      createdAt: serverTimestamp(),
      lastUpdate: serverTimestamp()
    });
    return docRef.id;
  }

  static async updateVehicle(vehicleId: string, updates: Partial<Vehicle>): Promise<void> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const vehicleRef = doc(db, 'vehicles', vehicleId);
    await updateDoc(vehicleRef, {
      ...updates,
      lastUpdate: serverTimestamp()
    });
  }

  static async getVehicles(): Promise<Vehicle[]> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const vehiclesRef = collection(db, 'vehicles');
    const snapshot = await getDocs(vehiclesRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
  }

  static subscribeToVehicles(callback: (vehicles: Vehicle[]) => void): () => void {
    if (!db) {
      console.error('Firebase Database not initialized - cannot subscribe to vehicles');
      return () => {};
    }
    
    const vehiclesRef = collection(db, 'vehicles');
    const q = query(vehiclesRef, orderBy('lastUpdate', 'desc'));
    
    return onSnapshot(q, (snapshot) => {
      const vehicles = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
      callback(vehicles);
    }, (error) => {
      console.error('Error subscribing to vehicles:', error);
    });
  }

  // TRIP OPERATIONS  
  static async createTrip(tripData: Omit<Trip, 'id' | 'createdAt'>): Promise<string> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const docRef = await addDoc(collection(db, 'trips'), {
      ...tripData,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  }

  static async updateTrip(tripId: string, updates: Partial<Trip>): Promise<void> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const tripRef = doc(db, 'trips', tripId);
    await updateDoc(tripRef, updates);
  }

  static async getTrips(): Promise<Trip[]> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const tripsRef = collection(db, 'trips');
    const q = query(tripsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Trip));
  }

  static subscribeToTrips(callback: (trips: Trip[]) => void): () => void {
    if (!db) {
      console.error('Firebase Database not initialized - cannot subscribe to trips');
      return () => {};
    }
    
    const tripsRef = collection(db, 'trips');
    const q = query(tripsRef, orderBy('createdAt', 'desc'));
    
    return onSnapshot(q, (snapshot) => {
      const trips = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Trip));
      callback(trips);
    }, (error) => {
      console.error('Error subscribing to trips:', error);
    });
  }

  // USER OPERATIONS
  static async createOrUpdateUser(userId: string, userData: Omit<FleetUser, 'id' | 'createdAt'>): Promise<void> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      await updateDoc(userRef, {
        ...userData,
        lastActive: serverTimestamp()
      });
    } else {
      await updateDoc(userRef, {
        ...userData,
        createdAt: serverTimestamp(),
        lastActive: serverTimestamp()
      });
    }
  }

  static async updateUserOnlineStatus(userId: string, isOnline: boolean): Promise<void> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      isOnline,
      lastActive: serverTimestamp()
    });
  }

  static subscribeToUsers(callback: (users: FleetUser[]) => void): () => void {
    if (!db) {
      console.error('Firebase Database not initialized - cannot subscribe to users');
      return () => {};
    }
    
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('lastActive', 'desc'));
    
    return onSnapshot(q, (snapshot) => {
      const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FleetUser));
      callback(users);
    }, (error) => {
      console.error('Error subscribing to users:', error);
    });
  }

  // TRIP ASSIGNMENT OPERATIONS
  static async assignTripToVehicle(tripId: string, vehicleId: string, dispatcherId: string): Promise<void> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const batch = writeBatch(db);
    
    // Check if vehicle is available
    const vehicleRef = doc(db, 'vehicles', vehicleId);
    const vehicleDoc = await getDoc(vehicleRef);
    
    if (!vehicleDoc.exists()) {
      throw new Error('Vehicle not found');
    }
    
    const vehicleData = vehicleDoc.data() as Vehicle;
    if (vehicleData.status !== 'available') {
      throw new Error('Vehicle is not available for assignment');
    }
    
    // Update trip
    const tripRef = doc(db, 'trips', tripId);
    batch.update(tripRef, {
      status: 'assigned',
      assignedVehicle: vehicleId,
      assignedBy: dispatcherId,
      assignedAt: serverTimestamp()
    });
    
    // Update vehicle
    batch.update(vehicleRef, {
      status: 'assigned',
      assignedTrip: tripId,
      lastUpdate: serverTimestamp()
    });
    
    // Create assignment record
    const assignmentRef = doc(collection(db, 'trip_assignments'));
    batch.set(assignmentRef, {
      tripId,
      vehicleId,
      dispatcherId,
      status: 'confirmed',
      timestamp: serverTimestamp()
    });
    
    await batch.commit();
  }

  static async unassignTripFromVehicle(tripId: string, vehicleId: string): Promise<void> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const batch = writeBatch(db);
    
    // Update trip
    const tripRef = doc(db, 'trips', tripId);
    batch.update(tripRef, {
      status: 'pending',
      assignedVehicle: null,
      assignedBy: null,
      assignedAt: null
    });
    
    // Update vehicle
    const vehicleRef = doc(db, 'vehicles', vehicleId);
    batch.update(vehicleRef, {
      status: 'available',
      assignedTrip: null,
      lastUpdate: serverTimestamp()
    });
    
    await batch.commit();
  }

  // REAL-TIME LOCATION UPDATES
  static async updateVehicleLocation(
    vehicleId: string, 
    location: { lat: number; lng: number; address: string }
  ): Promise<void> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const vehicleRef = doc(db, 'vehicles', vehicleId);
    await updateDoc(vehicleRef, {
      currentLocation: {
        ...location,
        timestamp: serverTimestamp()
      },
      lastUpdate: serverTimestamp()
    });
  }

  // ANALYTICS QUERIES
  static async getFleetStats(): Promise<{
    totalVehicles: number;
    availableVehicles: number;
    activeTrips: number;
    pendingTrips: number;
    onlineUsers: number;
  }> {
    if (!db) throw new Error('Firebase Database not initialized');
    
    const [vehiclesSnap, tripsSnap, usersSnap] = await Promise.all([
      getDocs(collection(db, 'vehicles')),
      getDocs(collection(db, 'trips')),
      getDocs(query(collection(db, 'users'), where('isOnline', '==', true)))
    ]);
    
    const vehicles = vehiclesSnap.docs.map(doc => doc.data() as Vehicle);
    const trips = tripsSnap.docs.map(doc => doc.data() as Trip);
    
    return {
      totalVehicles: vehicles.length,
      availableVehicles: vehicles.filter(v => v.status === 'available').length,
      activeTrips: trips.filter(t => t.status === 'in-transit' || t.status === 'assigned').length,
      pendingTrips: trips.filter(t => t.status === 'pending').length,
      onlineUsers: usersSnap.docs.length
    };
  }

  // ERROR HANDLING
  static handleDatabaseError(error: any): string {
    console.error('Firebase Database Error:', error);
    
    if (error.code === 'permission-denied') {
      return 'Permission denied. Please check your authentication and Firestore rules.';
    } else if (error.code === 'unavailable') {
      return 'Database temporarily unavailable. Please try again.';
    } else if (error.message?.includes('not initialized')) {
      return 'Firebase Database not configured. Please check your environment variables.';
    } else {
      return `Database error: ${error.message || 'Unknown error occurred'}`;
    }
  }
}

// Export convenience functions
export const {
  isDatabaseAvailable,
  createVehicle,
  updateVehicle,
  getVehicles,
  subscribeToVehicles,
  createTrip,
  updateTrip,
  getTrips,
  subscribeToTrips,
  createOrUpdateUser,
  updateUserOnlineStatus,
  subscribeToUsers,
  assignTripToVehicle,
  unassignTripFromVehicle,
  updateVehicleLocation,
  getFleetStats,
  handleDatabaseError
} = FleetDatabaseService;