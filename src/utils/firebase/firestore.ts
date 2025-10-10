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
  limit,
  startAfter,
  onSnapshot,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, auth } from './config';
import { prepareForFirestore } from '../fileHandling';
import { FirebaseErrorHandler, withRetry, withTimeout } from './errorHandler';
import { safeLog } from '../environment';

// Generic Firestore service for CRUD operations
export class FirestoreService {
  


  // Create document
  static async create(collectionName: string, data: any) {
    try {
      console.log(`🔥 Attempting to create ${collectionName} with raw data:`, data);
      console.log('🔑 Auth user:', auth.currentUser?.email || 'Not authenticated');
      
      // Use the new file handling utility to clean data
      const cleanedData = prepareForFirestore(data);
      console.log(`🧹 Cleaned data for ${collectionName}:`, cleanedData);
      
      const docRef = await addDoc(collection(db, collectionName), {
        ...cleanedData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      console.log(`✅ Successfully created ${collectionName} with ID:`, docRef.id);
      return { id: docRef.id, ...cleanedData };
    } catch (error) {
      console.error(`❌ Error creating ${collectionName}:`, error);
      console.error('🔍 Error details:', {
        code: error.code,
        message: error.message,
        authUser: auth.currentUser?.email || 'Not authenticated'
      });
      throw error;
    }
  }

  // Get all documents with retry and error handling
  static async getAll(collectionName: string) {
    return withRetry(async () => {
      try {
        const querySnapshot = await withTimeout(
          () => getDocs(collection(db, collectionName)),
          30000 // 30 second timeout for better reliability
        );
        
        return querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      } catch (error) {
        FirebaseErrorHandler.logError(error, `Fetching ${collectionName}`);
        
        // For BloomFilter errors, try with a simpler query
        if (error.message && error.message.toLowerCase().includes('bloomfilter')) {
          safeLog('log', `🔄 BloomFilter error detected, trying paginated approach for ${collectionName}`);
          return this.getAllWithPagination(collectionName);
        }
        
        throw error;
      }
    }, 3, 2000); // 3 retries with 2 second base delay
  }

  // Fallback method for BloomFilter errors - get data in smaller chunks
  static async getAllWithPagination(collectionName: string, pageSize: number = 50) {
    try {
      const allData: any[] = [];
      let lastDoc = null;
      let hasMore = true;

      while (hasMore) {
        const result = await this.getPaginated(collectionName, pageSize, lastDoc);
        allData.push(...result.data);
        lastDoc = result.lastDoc;
        hasMore = result.hasMore;
        
        // Add a small delay between chunks to avoid overwhelming Firestore
        if (hasMore) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      safeLog('log', `✅ Successfully retrieved ${allData.length} documents from ${collectionName} using pagination`);
      return allData;
    } catch (error) {
      safeLog('error', `❌ Pagination fallback failed for ${collectionName}:`, error);
      throw error;
    }
  }

  // Get document by ID with retry and error handling
  static async getById(collectionName: string, id: string) {
    return withRetry(async () => {
      try {
        const docRef = doc(db, collectionName, id);
        const docSnap = await withTimeout(
          () => getDoc(docRef),
          20000 // 20 second timeout for better reliability
        );
        
        if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() };
        } else {
          throw new Error(`${collectionName} with ID ${id} not found`);
        }
      } catch (error) {
        FirebaseErrorHandler.logError(error, `Fetching ${collectionName} by ID`);
        throw error;
      }
    }, 2, 1000); // 2 retries with 1 second base delay
  }

  // Update document
  static async update(collectionName: string, id: string, data: any) {
    try {
      console.log(`🔄 Attempting to update ${collectionName} with ID: ${id}`);
      
      // Use the new file handling utility to clean data
      const cleanedData = prepareForFirestore(data);
      console.log(`🧹 Cleaned update data for ${collectionName}:`, cleanedData);
      
      const docRef = doc(db, collectionName, id);
      await updateDoc(docRef, {
        ...cleanedData,
        updatedAt: serverTimestamp()
      });
      
      console.log(`✅ Successfully updated ${collectionName} with ID: ${id}`);
      return { id, ...cleanedData };
    } catch (error) {
      console.error(`❌ Error updating ${collectionName}:`, error);
      throw error;
    }
  }

  // Delete document
  static async delete(collectionName: string, id: string) {
    try {
      const docRef = doc(db, collectionName, id);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error(`Error deleting ${collectionName}:`, error);
      throw error;
    }
  }

  // Query with conditions and enhanced error handling
  static async queryWhere(collectionName: string, field: string, operator: any, value: any) {
    return withRetry(async () => {
      try {
        const q = query(collection(db, collectionName), where(field, operator, value));
        const querySnapshot = await withTimeout(
          () => getDocs(q),
          30000 // 30 second timeout for queries
        );
        
        return querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      } catch (error) {
        FirebaseErrorHandler.logError(error, `Querying ${collectionName} where ${field} ${operator} ${value}`);
        
        // For BloomFilter errors with queries, try a simpler approach
        if (error.message && error.message.toLowerCase().includes('bloomfilter')) {
          safeLog('log', `🔄 BloomFilter error in query, falling back to client-side filtering`);
          const allData = await this.getAll(collectionName);
          return allData.filter(item => {
            switch (operator) {
              case '==': return item[field] === value;
              case '!=': return item[field] !== value;
              case '>': return item[field] > value;
              case '>=': return item[field] >= value;
              case '<': return item[field] < value;
              case '<=': return item[field] <= value;
              case 'array-contains': return Array.isArray(item[field]) && item[field].includes(value);
              default: return true;
            }
          });
        }
        
        throw error;
      }
    }, 3, 1500);
  }

  // Real-time listener
  static onSnapshot(collectionName: string, callback: (data: any[]) => void) {
    try {
      const unsubscribe = onSnapshot(collection(db, collectionName), (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        callback(data);
      });
      return unsubscribe;
    } catch (error) {
      console.error(`Error setting up listener for ${collectionName}:`, error);
      throw error;
    }
  }

  // Get with pagination
  static async getPaginated(collectionName: string, pageSize: number = 10, lastDoc?: any) {
    try {
      let q = query(
        collection(db, collectionName),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      );

      if (lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];
      
      return {
        data,
        lastDoc: lastVisible,
        hasMore: querySnapshot.docs.length === pageSize
      };
    } catch (error) {
      console.error(`Error fetching paginated ${collectionName}:`, error);
      throw error;
    }
  }
}

// Specific service classes for each entity
export class VendorService extends FirestoreService {
  static collectionName = 'vendors';

  static async createVendor(vendorData: any) {
    return this.create(this.collectionName, vendorData);
  }

  static async getAllVendors() {
    return this.getAll(this.collectionName);
  }

  static async getVendorById(id: string) {
    return this.getById(this.collectionName, id);
  }

  static async updateVendor(id: string, vendorData: any) {
    return this.update(this.collectionName, id, vendorData);
  }

  static async deleteVendor(id: string) {
    return this.delete(this.collectionName, id);
  }

  static async getVendorsByStatus(status: string) {
    return this.queryWhere(this.collectionName, 'status', '==', status);
  }
}

export class CustomerService extends FirestoreService {
  static collectionName = 'customers';

  static async createCustomer(customerData: any) {
    return this.create(this.collectionName, customerData);
  }

  static async getAllCustomers() {
    return this.getAll(this.collectionName);
  }

  static async getCustomerById(id: string) {
    return this.getById(this.collectionName, id);
  }

  static async updateCustomer(id: string, customerData: any) {
    return this.update(this.collectionName, id, customerData);
  }

  static async deleteCustomer(id: string) {
    return this.delete(this.collectionName, id);
  }
}

export class EmployeeService extends FirestoreService {
  static collectionName = 'employees';

  static async createEmployee(employeeData: any) {
    try {
      console.log('🧑‍💼 Creating employee with data:', employeeData);
      
      // Extract documents from employeeData if they exist
      const { documents, ...employeeInfo } = employeeData;
      
      // Create the employee record first
      const createdEmployee = await this.create(this.collectionName, employeeInfo);
      console.log('✅ Employee created with ID:', createdEmployee.id);
      
      // If documents exist, upload them to Firebase Storage and link to employee
      if (documents && Object.keys(documents).length > 0) {
        const documentUrls = await this.uploadEmployeeDocuments(createdEmployee.id, documents);
        
        // Update employee with document URLs
        await this.update(this.collectionName, createdEmployee.id, {
          documents: documentUrls,
          hasDocuments: true,
          documentsCount: Object.keys(documentUrls).length
        });
        
        console.log('📄 Employee documents uploaded:', Object.keys(documentUrls));
        
        return {
          ...createdEmployee,
          documents: documentUrls,
          hasDocuments: true,
          documentsCount: Object.keys(documentUrls).length
        };
      }
      
      return createdEmployee;
    } catch (error) {
      console.error('❌ Error creating employee:', error);
      throw error;
    }
  }

  static async uploadEmployeeDocuments(employeeId: string, documents: Record<string, any>) {
    const { StorageService } = await import('./storage');
    const documentUrls: Record<string, any> = {};
    
    try {
      for (const [documentType, documentData] of Object.entries(documents)) {
        if (documentData.file) {
          console.log(`📎 Uploading ${documentType} for employee ${employeeId}`);
          
          // Generate organized storage path
          const storagePath = `employees/${employeeId}/documents/${documentType}/${Date.now()}_${documentData.file.name}`;
          
          // Upload file to Firebase Storage
          const fileUrl = await StorageService.uploadFile(documentData.file, storagePath);
          
          // Store document metadata
          documentUrls[documentType] = {
            fileName: documentData.name,
            fileUrl: fileUrl,
            storagePath: storagePath,
            fileType: documentData.type,
            fileSize: documentData.size,
            uploadedAt: new Date().toISOString(),
            originalFileName: documentData.file.name
          };
          
          console.log(`✅ ${documentType} uploaded successfully`);
        }
      }
      
      return documentUrls;
    } catch (error) {
      console.error('❌ Error uploading employee documents:', error);
      throw error;
    }
  }

  static async updateEmployeeDocuments(employeeId: string, documents: Record<string, any>) {
    try {
      // Get existing employee to check for old documents
      const existingEmployee = await this.getById(this.collectionName, employeeId);
      
      // Delete old documents if they exist
      if (existingEmployee.documents) {
        await this.deleteEmployeeDocuments(employeeId, existingEmployee.documents);
      }
      
      // Upload new documents
      const documentUrls = await this.uploadEmployeeDocuments(employeeId, documents);
      
      // Update employee with new document URLs
      await this.update(this.collectionName, employeeId, {
        documents: documentUrls,
        hasDocuments: true,
        documentsCount: Object.keys(documentUrls).length,
        documentsLastUpdated: new Date().toISOString()
      });
      
      return documentUrls;
    } catch (error) {
      console.error('❌ Error updating employee documents:', error);
      throw error;
    }
  }

  static async deleteEmployeeDocuments(employeeId: string, documents: Record<string, any>) {
    const { StorageService } = await import('./storage');
    
    try {
      for (const [documentType, documentData] of Object.entries(documents)) {
        if (documentData.storagePath) {
          console.log(`🗑️ Deleting ${documentType} for employee ${employeeId}`);
          await StorageService.deleteFile(documentData.storagePath);
        }
      }
      console.log('✅ All employee documents deleted');
    } catch (error) {
      console.error('❌ Error deleting employee documents:', error);
      // Don't throw error, just log it as document cleanup is not critical
    }
  }

  static async getAllEmployees() {
    return this.getAll(this.collectionName);
  }

  static async getEmployeeById(id: string) {
    return this.getById(this.collectionName, id);
  }

  static async updateEmployee(id: string, employeeData: any) {
    try {
      // Extract documents from employeeData if they exist
      const { documents, ...employeeInfo } = employeeData;
      
      // Update employee info first
      const updatedEmployee = await this.update(this.collectionName, id, employeeInfo);
      
      // If documents exist, update them
      if (documents && Object.keys(documents).length > 0) {
        const documentUrls = await this.updateEmployeeDocuments(id, documents);
        
        return {
          ...updatedEmployee,
          documents: documentUrls,
          hasDocuments: true,
          documentsCount: Object.keys(documentUrls).length
        };
      }
      
      return updatedEmployee;
    } catch (error) {
      console.error('❌ Error updating employee:', error);
      throw error;
    }
  }

  static async deleteEmployee(id: string) {
    try {
      // Get employee to check for documents
      const employee = await this.getById(this.collectionName, id);
      
      // Delete associated documents first
      if (employee.documents) {
        await this.deleteEmployeeDocuments(id, employee.documents);
      }
      
      // Delete employee record
      return this.delete(this.collectionName, id);
    } catch (error) {
      console.error('❌ Error deleting employee:', error);
      throw error;
    }
  }

  static async getEmployeesByRole(role: string) {
    return this.queryWhere(this.collectionName, 'jobRole', '==', role);
  }

  static async getEmployeesByDepartment(department: string) {
    return this.queryWhere(this.collectionName, 'department', '==', department);
  }

  static async getEmployeesByStatus(status: string) {
    return this.queryWhere(this.collectionName, 'employeeStatus', '==', status);
  }

  static async getEmployeeByEmail(email: string) {
    const employees = await this.queryWhere(this.collectionName, 'email', '==', email);
    return employees.length > 0 ? employees[0] : null;
  }

  static async getEmployeesWithDocuments() {
    return this.queryWhere(this.collectionName, 'hasDocuments', '==', true);
  }

  static async getEmployeesByEmployeeCode(employeeCode: string) {
    const employees = await this.queryWhere(this.collectionName, 'employeeCode', '==', employeeCode);
    return employees.length > 0 ? employees[0] : null;
  }

  // Analytics and reporting methods
  static async getEmployeeAnalytics() {
    try {
      const allEmployees = await this.getAllEmployees();
      
      const analytics = {
        total: allEmployees.length,
        active: allEmployees.filter(emp => emp.employeeStatus === 'Active').length,
        inactive: allEmployees.filter(emp => emp.employeeStatus === 'Inactive').length,
        withDocuments: allEmployees.filter(emp => emp.hasDocuments).length,
        byDepartment: {},
        byEmployeeType: {},
        recentHires: allEmployees.filter(emp => {
          const joiningDate = new Date(emp.joiningDate);
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          return joiningDate >= thirtyDaysAgo;
        }).length
      };
      
      // Group by department
      allEmployees.forEach(emp => {
        const dept = emp.department || 'Unknown';
        analytics.byDepartment[dept] = (analytics.byDepartment[dept] || 0) + 1;
      });
      
      // Group by employee type
      allEmployees.forEach(emp => {
        const type = emp.employeeType || 'Unknown';
        analytics.byEmployeeType[type] = (analytics.byEmployeeType[type] || 0) + 1;
      });
      
      return analytics;
    } catch (error) {
      console.error('❌ Error getting employee analytics:', error);
      throw error;
    }
  }
}

export class TripService extends FirestoreService {
  static collectionName = 'trips';

  static async createTrip(tripData: any) {
    try {
      console.log('🚛 Creating trip with data:', tripData);
      
      // Extract documents from tripData if they exist
      const { documents, ...tripInfo } = tripData;
      
      // Create the trip record first
      const createdTrip = await super.create(this.collectionName, tripInfo);
      console.log('✅ Trip created with ID:', createdTrip.id);
      
      // If documents exist, upload them to Firebase Storage and link to trip
      if (documents && Object.keys(documents).length > 0) {
        const documentUrls = await this.uploadTripDocuments(createdTrip.id, documents);
        
        // Update trip with document URLs
        await super.update(this.collectionName, createdTrip.id, {
          documents: documentUrls,
          hasDocuments: true,
          documentsCount: Object.keys(documentUrls).length
        });
        
        console.log('📄 Trip documents uploaded:', Object.keys(documentUrls));
        
        return {
          ...createdTrip,
          documents: documentUrls,
          hasDocuments: true,
          documentsCount: Object.keys(documentUrls).length
        };
      }
      
      return createdTrip;
    } catch (error) {
      console.error('❌ Error creating trip:', error);
      throw error;
    }
  }

  static async uploadTripDocuments(tripId: string, documents: Record<string, any>) {
    const { StorageService } = await import('./storage');
    const documentUrls: Record<string, any> = {};
    
    try {
      for (const [documentType, documentData] of Object.entries(documents)) {
        if (documentData.file) {
          console.log(`📎 Uploading ${documentType} for trip ${tripId}`);
          
          // Generate organized storage path
          const storagePath = `trips/${tripId}/documents/${documentType}/${Date.now()}_${documentData.file.name}`;
          
          // Upload file to Firebase Storage
          const fileUrl = await StorageService.uploadFile(documentData.file, storagePath);
          
          // Store document metadata
          documentUrls[documentType] = {
            fileName: documentData.name,
            fileUrl: fileUrl,
            storagePath: storagePath,
            fileType: documentData.type,
            fileSize: documentData.size,
            uploadedAt: new Date().toISOString(),
            originalFileName: documentData.file.name
          };
          
          console.log(`✅ ${documentType} uploaded successfully`);
        }
      }
      
      return documentUrls;
    } catch (error) {
      console.error('❌ Error uploading trip documents:', error);
      throw error;
    }
  }

  static async getAllTrips() {
    return super.getAll(this.collectionName);
  }

  static async getAll() {
    return super.getAll(this.collectionName);
  }

  static async getTripById(id: string) {
    return super.getById(this.collectionName, id);
  }

  static async updateTrip(id: string, tripData: any) {
    try {
      // Extract documents from tripData if they exist
      const { documents, ...tripInfo } = tripData;
      
      // Update trip info first
      const updatedTrip = await super.update(this.collectionName, id, tripInfo);
      
      // If documents exist, update them
      if (documents && Object.keys(documents).length > 0) {
        const documentUrls = await this.updateTripDocuments(id, documents);
        
        return {
          ...updatedTrip,
          documents: documentUrls,
          hasDocuments: true,
          documentsCount: Object.keys(documentUrls).length
        };
      }
      
      return updatedTrip;
    } catch (error) {
      console.error('❌ Error updating trip:', error);
      throw error;
    }
  }

  static async updateTripDocuments(tripId: string, documents: Record<string, any>) {
    try {
      // Get existing trip to check for old documents
      const existingTrip = await super.getById(this.collectionName, tripId);
      
      // Delete old documents if they exist
      if (existingTrip.documents) {
        await this.deleteTripDocuments(tripId, existingTrip.documents);
      }
      
      // Upload new documents
      const documentUrls = await this.uploadTripDocuments(tripId, documents);
      
      // Update trip with new document URLs
      await super.update(this.collectionName, tripId, {
        documents: documentUrls,
        hasDocuments: true,
        documentsCount: Object.keys(documentUrls).length,
        documentsLastUpdated: new Date().toISOString()
      });
      
      return documentUrls;
    } catch (error) {
      console.error('❌ Error updating trip documents:', error);
      throw error;
    }
  }

  static async deleteTripDocuments(tripId: string, documents: Record<string, any>) {
    const { StorageService } = await import('./storage');
    
    try {
      for (const [documentType, documentData] of Object.entries(documents)) {
        if (documentData.storagePath) {
          console.log(`🗑️ Deleting ${documentType} for trip ${tripId}`);
          await StorageService.deleteFile(documentData.storagePath);
        }
      }
      console.log('✅ All trip documents deleted');
    } catch (error) {
      console.error('❌ Error deleting trip documents:', error);
      // Don't throw error, just log it as document cleanup is not critical
    }
  }

  static async deleteTrip(id: string) {
    try {
      // Get trip to check for documents
      const trip = await super.getById(this.collectionName, id);
      
      // Delete associated documents first
      if (trip.documents) {
        await this.deleteTripDocuments(id, trip.documents);
      }
      
      // Delete trip record
      return super.delete(this.collectionName, id);
    } catch (error) {
      console.error('❌ Error deleting trip:', error);
      throw error;
    }
  }

  static async getTripsByStatus(status: string) {
    return this.queryWhere(this.collectionName, 'status', '==', status);
  }

  static async getTripsByCustomer(customerName: string) {
    return this.queryWhere(this.collectionName, 'customerName', '==', customerName);
  }

  static async getTripsByVendor(vendorName: string) {
    return this.queryWhere(this.collectionName, 'vendorName', '==', vendorName);
  }

  static async getTripsByVehicle(vehicleNumber: string) {
    return this.queryWhere(this.collectionName, 'vehicleNumber', '==', vehicleNumber);
  }

  static async getTripsByDriver(driverName: string) {
    return this.queryWhere(this.collectionName, 'driverName', '==', driverName);
  }

  static async getTripsByDriverId(driverId: string) {
    return this.queryWhere(this.collectionName, 'driverId', '==', driverId);
  }

  static async getActiveTrips() {
    return this.queryWhere(this.collectionName, 'status', 'in', ['Active', 'In Progress', 'Started', 'En Route']);
  }

  static async getCompletedTrips() {
    return this.queryWhere(this.collectionName, 'status', 'in', ['Completed', 'Delivered', 'Finished']);
  }

  static async getCancelledTrips() {
    return this.queryWhere(this.collectionName, 'status', 'in', ['Cancelled', 'Canceled', 'Aborted']);
  }

  static async getTripsByDateRange(startDate: string, endDate: string) {
    try {
      const allTrips = await super.getAll(this.collectionName);
      return allTrips.filter(trip => {
        const tripDate = new Date(trip.date || trip.startDate || trip.createdAt);
        const start = new Date(startDate);
        const end = new Date(endDate);
        return tripDate >= start && tripDate <= end;
      });
    } catch (error) {
      console.error('❌ Error getting trips by date range:', error);
      throw error;
    }
  }

  static async markTripAsCompleted(tripId: string, completionData: any = {}) {
    try {
      const updateData = {
        status: 'Completed',
        completedAt: new Date().toISOString(),
        completedDate: new Date().toISOString().split('T')[0],
        ...completionData
      };
      
      console.log(`✅ Marking trip ${tripId} as completed`);
      return await super.update(this.collectionName, tripId, updateData);
    } catch (error) {
      console.error('❌ Error marking trip as completed:', error);
      throw error;
    }
  }

  static async markTripAsCancelled(tripId: string, cancellationData: any = {}) {
    try {
      const updateData = {
        status: 'Cancelled',
        cancelledAt: new Date().toISOString(),
        cancelledDate: new Date().toISOString().split('T')[0],
        ...cancellationData
      };
      
      console.log(`❌ Marking trip ${tripId} as cancelled`);
      return await super.update(this.collectionName, tripId, updateData);
    } catch (error) {
      console.error('❌ Error marking trip as cancelled:', error);
      throw error;
    }
  }

  static async startTrip(tripId: string, startData: any = {}) {
    try {
      const updateData = {
        status: 'In Progress',
        startedAt: new Date().toISOString(),
        startedDate: new Date().toISOString().split('T')[0],
        ...startData
      };
      
      console.log(`🚀 Starting trip ${tripId}`);
      return await super.update(this.collectionName, tripId, updateData);
    } catch (error) {
      console.error('❌ Error starting trip:', error);
      throw error;
    }
  }

  static async pauseTrip(tripId: string, pauseData: any = {}) {
    try {
      const updateData = {
        status: 'Paused',
        pausedAt: new Date().toISOString(),
        ...pauseData
      };
      
      console.log(`⏸️ Pausing trip ${tripId}`);
      return await super.update(this.collectionName, tripId, updateData);
    } catch (error) {
      console.error('❌ Error pausing trip:', error);
      throw error;
    }
  }
}

export class BranchService extends FirestoreService {
  static collectionName = 'branches';

  static async createBranch(branchData: any) {
    return this.create(this.collectionName, branchData);
  }

  static async getAllBranches() {
    return this.getAll(this.collectionName);
  }

  static async getBranchById(id: string) {
    return this.getById(this.collectionName, id);
  }

  static async updateBranch(id: string, branchData: any) {
    return this.update(this.collectionName, id, branchData);
  }

  static async deleteBranch(id: string) {
    return this.delete(this.collectionName, id);
  }

  static async getBranchesByRegion(region: string) {
    return this.queryWhere(this.collectionName, 'region', '==', region);
  }

  static async getBranchesByStatus(status: string) {
    return this.queryWhere(this.collectionName, 'activeStatus', '==', status);
  }
}

export class JobRoleService extends FirestoreService {
  static collectionName = 'jobRoles';

  static async createJobRole(jobRoleData: any) {
    return this.create(this.collectionName, jobRoleData);
  }

  static async getAllJobRoles() {
    return this.getAll(this.collectionName);
  }

  static async getJobRoleById(id: string) {
    return this.getById(this.collectionName, id);
  }

  static async updateJobRole(id: string, jobRoleData: any) {
    return this.update(this.collectionName, id, jobRoleData);
  }

  static async deleteJobRole(id: string) {
    return this.delete(this.collectionName, id);
  }

  static async getJobRolesByDepartment(department: string) {
    return this.queryWhere(this.collectionName, 'department', '==', department);
  }

  static async getJobRolesByLevel(level: string) {
    return this.queryWhere(this.collectionName, 'level', '==', level);
  }
}

export class UserService extends FirestoreService {
  static collectionName = 'users';

  static async createUser(userData: any) {
    return this.create(this.collectionName, userData);
  }

  static async getAllUsers() {
    return this.getAll(this.collectionName);
  }

  static async getUserById(id: string) {
    return this.getById(this.collectionName, id);
  }

  static async updateUser(id: string, userData: any) {
    return this.update(this.collectionName, id, userData);
  }

  static async deleteUser(id: string) {
    return this.delete(this.collectionName, id);
  }

  static async getUserByEmail(email: string) {
    const users = await this.queryWhere(this.collectionName, 'email', '==', email);
    return users.length > 0 ? users[0] : null;
  }
}

export class LoadPointService extends FirestoreService {
  static collectionName = 'loadPoints';

  static async createLoadPoint(loadPointData: any) {
    return this.create(this.collectionName, loadPointData);
  }

  static async getAllLoadPoints() {
    return this.getAll(this.collectionName);
  }

  static async getLoadPointById(id: string) {
    return this.getById(this.collectionName, id);
  }

  static async updateLoadPoint(id: string, loadPointData: any) {
    return this.update(this.collectionName, id, loadPointData);
  }

  static async deleteLoadPoint(id: string) {
    return this.delete(this.collectionName, id);
  }

  static async getLoadPointsByType(type: string) {
    return this.queryWhere(this.collectionName, 'type', '==', type);
  }

  static async getLoadPointsByStatus(status: string) {
    return this.queryWhere(this.collectionName, 'activeStatus', '==', status);
  }
}

export class TripCloseService extends FirestoreService {
  static collectionName = 'tripClosures';

  static async createTripClosure(closureData: any) {
    return this.create(this.collectionName, closureData);
  }

  static async getAllTripClosures() {
    return this.getAll(this.collectionName);
  }

  static async getTripClosureById(id: string) {
    return this.getById(this.collectionName, id);
  }

  static async updateTripClosure(id: string, closureData: any) {
    return this.update(this.collectionName, id, closureData);
  }

  static async deleteTripClosure(id: string) {
    return this.delete(this.collectionName, id);
  }

  static async getTripClosuresByTrip(tripId: string) {
    return this.queryWhere(this.collectionName, 'tripId', '==', tripId);
  }

  static async getTripClosuresByStatus(status: string) {
    return this.queryWhere(this.collectionName, 'status', '==', status);
  }
}

export class DocumentService extends FirestoreService {
  static collectionName = 'documents';

  // Create document with file upload to Firebase Storage
  static async createDocument(documentData: any, file?: File) {
    try {
      let fileUrl = null;
      let filePath = null;
      let actualFileSize = documentData.size;
      let fileType = documentData.type;

      // Upload file to Firebase Storage if provided
      if (file) {
        const { StorageService } = await import('./storage');
        
        // Generate storage path - use default category if not provided
        const category = documentData.category || 'general';
        filePath = StorageService.generateDocumentPath(category, file.name);
        
        // Upload file and get download URL
        fileUrl = await StorageService.uploadFile(file, filePath);
        
        // Get actual file info
        actualFileSize = StorageService.formatFileSize(file.size);
        fileType = file.type || StorageService.getFileType(file.name);
        
        console.log(`📄 File uploaded successfully: ${file.name} -> ${fileUrl}`);
      }

      // Create document with file information
      const documentWithFile = {
        ...documentData,
        fileUrl,
        filePath,
        actualFileSize,
        fileType,
        hasActualFile: !!file,
        originalFileName: file?.name || null,
      };

      return this.create(this.collectionName, documentWithFile);
    } catch (error) {
      console.error('❌ Error creating document with file:', error);
      throw error;
    }
  }

  static async getAllDocuments() {
    return this.getAll(this.collectionName);
  }

  static async getDocumentById(id: string) {
    return this.getById(this.collectionName, id);
  }

  static async updateDocument(id: string, documentData: any, newFile?: File) {
    try {
      let updateData = { ...documentData };

      // If new file is provided, upload it and update file info
      if (newFile) {
        // Get existing document to delete old file
        const existingDoc = await this.getDocumentById(id);
        
        // Delete old file if it exists
        if (existingDoc.fileUrl) {
          const { StorageService } = await import('./storage');
          await StorageService.deleteFileByURL(existingDoc.fileUrl);
        }

        // Upload new file
        const { StorageService } = await import('./storage');
        const filePath = StorageService.generateDocumentPath(documentData.category || existingDoc.category, newFile.name);
        const fileUrl = await StorageService.uploadFile(newFile, filePath);
        
        updateData = {
          ...updateData,
          fileUrl,
          filePath,
          actualFileSize: StorageService.formatFileSize(newFile.size),
          fileType: newFile.type || StorageService.getFileType(newFile.name),
          hasActualFile: true,
          originalFileName: newFile.name,
        };
      }

      return this.update(this.collectionName, id, updateData);
    } catch (error) {
      console.error('❌ Error updating document:', error);
      throw error;
    }
  }

  static async deleteDocument(id: string) {
    try {
      // Get document to check if it has a file
      const document = await this.getDocumentById(id);
      
      // Delete file from storage if it exists
      if (document.fileUrl) {
        const { StorageService } = await import('./storage');
        await StorageService.deleteFileByURL(document.fileUrl);
        console.log(`🗑️ File deleted from storage: ${document.originalFileName}`);
      }

      // Delete document from Firestore
      return this.delete(this.collectionName, id);
    } catch (error) {
      console.error('❌ Error deleting document:', error);
      throw error;
    }
  }

  // Download actual file if available, otherwise generate report
  static async downloadDocument(document: any): Promise<void> {
    try {
      if (document.fileUrl && document.hasActualFile) {
        // Download actual file from Firebase Storage
        const { StorageService } = await import('./storage');
        await StorageService.downloadFileToDevice(document.fileUrl, document.originalFileName || document.name);
        console.log(`📥 Downloaded actual file: ${document.originalFileName || document.name}`);
      } else {
        // Generate and download document report (existing functionality)
        console.log(`📄 Generating document report for: ${document.name}`);
        throw new Error('No actual file available. Use generateDocumentReport instead.');
      }
    } catch (error) {
      console.error('❌ Error downloading document:', error);
      throw error;
    }
  }

  // Get document download URL
  static async getDocumentDownloadUrl(document: any): Promise<string | null> {
    try {
      if (document.fileUrl && document.hasActualFile) {
        return document.fileUrl;
      }
      return null;
    } catch (error) {
      console.error('❌ Error getting download URL:', error);
      return null;
    }
  }

  // Check if document has actual file
  static hasActualFile(document: any): boolean {
    return !!(document.fileUrl && document.hasActualFile);
  }

  // Check if document is an image
  static isImageDocument(document: any): boolean {
    if (!document.fileUrl) return false;
    const { StorageService } = require('./storage');
    return StorageService.isImage(document.fileUrl);
  }

  // Check if document is a standard document (PDF, DOC, etc.)
  static isStandardDocument(document: any): boolean {
    if (!document.fileUrl) return false;
    const { StorageService } = require('./storage');
    return StorageService.isDocument(document.fileUrl);
  }

  static async getDocumentsByCategory(category: string) {
    return this.queryWhere(this.collectionName, 'category', '==', category);
  }

  static async getDocumentsByStatus(status: string) {
    return this.queryWhere(this.collectionName, 'status', '==', status);
  }

  static async getDocumentsByAccessLevel(accessLevel: string) {
    return this.queryWhere(this.collectionName, 'accessLevel', '==', accessLevel);
  }

  static async getDocumentsByRelatedTrip(tripId: string) {
    return this.queryWhere(this.collectionName, 'relatedTrip', '==', tripId);
  }

  // Get documents with actual files
  static async getDocumentsWithFiles() {
    return this.queryWhere(this.collectionName, 'hasActualFile', '==', true);
  }

  // Get documents without actual files (metadata only)
  static async getDocumentsWithoutFiles() {
    return this.queryWhere(this.collectionName, 'hasActualFile', '==', false);
  }
}

