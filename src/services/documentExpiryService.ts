import { notificationService } from './notificationService';

export interface DocumentExpiryInfo {
  id: string;
  fileName: string;
  documentType: string;
  expiryDate: Date;
  uploadedAt: Date;
  vendorName: string;
  vendorId: string;
  vehicleInfo?: {
    vehicleNumber: string;
    vehicleId: string;
  };
  daysUntilExpiry: number;
  storagePath: string;
  downloadURL: string;
}

export interface ExpiryAlert {
  id: string;
  documentInfo: DocumentExpiryInfo;
  type: 'critical' | 'warning' | 'info';
  message: string;
  createdAt: Date;
  isRead: boolean;
}

export interface ExpirySummary {
  total: number;
  critical: number;
  warning: number;
  info: number;
}

class DocumentExpiryService {
  private documents: DocumentExpiryInfo[] = [];
  private alerts: ExpiryAlert[] = [];
  private checkInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.startMonitoring();
  }

  // Add document to monitoring
  addDocument(document: Omit<DocumentExpiryInfo, 'id' | 'daysUntilExpiry'>): void {
    const id = this.generateId();
    const daysUntilExpiry = this.calculateDaysUntilExpiry(document.expiryDate);
    
    const documentInfo: DocumentExpiryInfo = {
      ...document,
      id,
      daysUntilExpiry
    };

    this.documents.push(documentInfo);
    this.checkDocumentExpiry(documentInfo);
    this.saveToStorage();
  }

  // Update document expiry date
  updateDocumentExpiry(documentId: string, newExpiryDate: Date): void {
    const document = this.documents.find(doc => doc.id === documentId);
    if (document) {
      document.expiryDate = newExpiryDate;
      document.daysUntilExpiry = this.calculateDaysUntilExpiry(newExpiryDate);
      this.checkDocumentExpiry(document);
      this.saveToStorage();
    }
  }

  // Remove document from monitoring
  removeDocument(documentId: string): void {
    this.documents = this.documents.filter(doc => doc.id !== documentId);
    this.alerts = this.alerts.filter(alert => alert.documentInfo.id !== documentId);
    this.saveToStorage();
  }

  // Get all alerts
  getAllAlerts(): ExpiryAlert[] {
    return [...this.alerts].sort((a, b) => {
      // Sort by urgency first, then by expiry date
      const urgencyOrder = { critical: 0, warning: 1, info: 2 };
      const urgencyDiff = urgencyOrder[a.type] - urgencyOrder[b.type];
      if (urgencyDiff !== 0) return urgencyDiff;
      
      return a.documentInfo.daysUntilExpiry - b.documentInfo.daysUntilExpiry;
    });
  }

  // Get unread alerts count
  getUnreadAlertsCount(): number {
    return this.alerts.filter(alert => !alert.isRead).length;
  }

  // Get expiry summary
  getExpirySummary(): ExpirySummary {
    const summary = {
      total: this.alerts.length,
      critical: 0,
      warning: 0,
      info: 0
    };

    this.alerts.forEach(alert => {
      summary[alert.type]++;
    });

    return summary;
  }

  // Mark alert as read
  markAlertAsRead(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.isRead = true;
      this.saveToStorage();
    }
  }

  // Mark all alerts as read
  markAllAlertsAsRead(): void {
    this.alerts.forEach(alert => {
      alert.isRead = true;
    });
    this.saveToStorage();
  }

  // Force refresh all documents
  async forceRefresh(): Promise<void> {
    // Recalculate days until expiry for all documents
    this.documents.forEach(doc => {
      doc.daysUntilExpiry = this.calculateDaysUntilExpiry(doc.expiryDate);
    });

    // Clear existing alerts and regenerate
    this.alerts = [];
    this.documents.forEach(doc => {
      this.checkDocumentExpiry(doc);
    });

    this.saveToStorage();
  }

  // Check single document expiry
  private checkDocumentExpiry(document: DocumentExpiryInfo): void {
    const daysUntilExpiry = document.daysUntilExpiry;
    let alertType: 'critical' | 'warning' | 'info' | null = null;
    let message = '';

    if (daysUntilExpiry <= 0) {
      alertType = 'critical';
      message = `⚠️ EXPIRED: ${document.fileName} has expired ${Math.abs(daysUntilExpiry)} days ago`;
    } else if (daysUntilExpiry <= 7) {
      alertType = 'critical';
      message = `🔴 URGENT: ${document.fileName} expires in ${daysUntilExpiry} day${daysUntilExpiry === 1 ? '' : 's'}`;
    } else if (daysUntilExpiry <= 30) {
      alertType = 'warning';
      message = `🟡 WARNING: ${document.fileName} expires in ${daysUntilExpiry} days`;
    } else if (daysUntilExpiry <= 90) {
      alertType = 'info';
      message = `🔵 INFO: ${document.fileName} expires in ${daysUntilExpiry} days`;
    }

    if (alertType) {
      // Check if alert already exists for this document
      const existingAlert = this.alerts.find(alert => 
        alert.documentInfo.id === document.id
      );

      if (existingAlert) {
        // Update existing alert
        existingAlert.type = alertType;
        existingAlert.message = message;
        existingAlert.createdAt = new Date();
        existingAlert.isRead = false; // Mark as unread for updated alerts
      } else {
        // Create new alert
        const alert: ExpiryAlert = {
          id: this.generateId(),
          documentInfo: document,
          type: alertType,
          message,
          createdAt: new Date(),
          isRead: false
        };

        this.alerts.push(alert);

        // Send notification for critical alerts
        if (alertType === 'critical') {
          this.sendExpiryNotification(document, message);
        }
      }
    } else {
      // Remove any existing alerts for this document if it's not near expiry
      this.alerts = this.alerts.filter(alert => alert.documentInfo.id !== document.id);
    }
  }

  // Send notification through notification service
  private sendExpiryNotification(document: DocumentExpiryInfo, message: string): void {
    if (notificationService) {
      notificationService.sendNotification({
        title: '📄 Document Expiry Alert',
        message: message,
        type: 'document_expiry',
        priority: 'urgent',
        entityType: 'document',
        entityId: document.id,
        vendorId: document.vendorId,
        vehicleId: document.vehicleInfo?.vehicleId
      });
    }
  }

  // Calculate days until expiry
  private calculateDaysUntilExpiry(expiryDate: Date): number {
    const today = new Date();
    const expiry = new Date(expiryDate);
    
    // Reset time to start of day for accurate comparison
    today.setHours(0, 0, 0, 0);
    expiry.setHours(0, 0, 0, 0);
    
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }

  // Start monitoring interval
  private startMonitoring(): void {
    this.loadFromStorage();
    
    // Check daily at midnight
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const timeUntilMidnight = tomorrow.getTime() - now.getTime();
    
    // Initial check after a delay
    setTimeout(() => {
      this.checkAllDocuments();
      
      // Then check every 24 hours
      this.checkInterval = setInterval(() => {
        this.checkAllDocuments();
      }, 24 * 60 * 60 * 1000);
    }, Math.min(timeUntilMidnight, 60000)); // Max 1 minute initial delay
  }

  // Check all documents
  private checkAllDocuments(): void {
    this.documents.forEach(doc => {
      doc.daysUntilExpiry = this.calculateDaysUntilExpiry(doc.expiryDate);
      this.checkDocumentExpiry(doc);
    });
    this.saveToStorage();
  }

  // Generate unique ID
  private generateId(): string {
    return 'doc_exp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Save to localStorage
  private saveToStorage(): void {
    try {
      const data = {
        documents: this.documents,
        alerts: this.alerts,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem('mg_logistics_document_expiry', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save document expiry data:', error);
    }
  }

  // Load from localStorage
  private loadFromStorage(): void {
    try {
      const data = localStorage.getItem('mg_logistics_document_expiry');
      if (data) {
        const parsed = JSON.parse(data);
        
        // Convert date strings back to Date objects
        this.documents = parsed.documents?.map((doc: any) => ({
          ...doc,
          expiryDate: new Date(doc.expiryDate),
          uploadedAt: new Date(doc.uploadedAt)
        })) || [];
        
        this.alerts = parsed.alerts?.map((alert: any) => ({
          ...alert,
          createdAt: new Date(alert.createdAt),
          documentInfo: {
            ...alert.documentInfo,
            expiryDate: new Date(alert.documentInfo.expiryDate),
            uploadedAt: new Date(alert.documentInfo.uploadedAt)
          }
        })) || [];
        
        // Recalculate days until expiry
        this.documents.forEach(doc => {
          doc.daysUntilExpiry = this.calculateDaysUntilExpiry(doc.expiryDate);
        });
      }
    } catch (error) {
      console.error('Failed to load document expiry data:', error);
      this.documents = [];
      this.alerts = [];
    }
  }

  // Cleanup
  destroy(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }
}

// Create singleton instance
export const documentExpiryService = new DocumentExpiryService();

// Add demo data for testing
if (typeof window !== 'undefined' && !localStorage.getItem('mg_logistics_document_expiry')) {
  // Add some demo documents that are about to expire
  documentExpiryService.addDocument({
    fileName: 'PAN_Card_ABC_Transport.pdf',
    documentType: 'PAN Card',
    expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // Expires in 5 days
    uploadedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Uploaded 30 days ago
    vendorName: 'ABC Transport Solutions',
    vendorId: 'VEND-001',
    storagePath: 'vendor-documents/VEND-001/pan-card/pancard_example.pdf',
    downloadURL: 'https://example.com/pancard.pdf'
  });

  documentExpiryService.addDocument({
    fileName: 'Insurance_MH12AB1234.pdf',
    documentType: 'Vehicle Insurance',
    expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // Expires in 15 days
    uploadedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000), // Uploaded 45 days ago
    vendorName: 'XYZ Logistics',
    vendorId: 'VEND-002',
    vehicleInfo: {
      vehicleNumber: 'MH-12-AB-1234',
      vehicleId: 'VEH-001'
    },
    storagePath: 'vendor-documents/VEND-002/vehicles/VEH-001/insurance_example.pdf',
    downloadURL: 'https://example.com/insurance.pdf'
  });

  documentExpiryService.addDocument({
    fileName: 'RC_Document_GJ01CD5678.pdf',
    documentType: 'RC Document',
    expiryDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // Expired 2 days ago
    uploadedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Uploaded 90 days ago
    vendorName: 'Gujarat Express',
    vendorId: 'VEND-003',
    vehicleInfo: {
      vehicleNumber: 'GJ-01-CD-5678',
      vehicleId: 'VEH-002'
    },
    storagePath: 'vendor-documents/VEND-003/vehicles/VEH-002/rc_document_example.pdf',
    downloadURL: 'https://example.com/rc_document.pdf'
  });
}

export default documentExpiryService;