/**
 * Simple Notification Service for MG Logistics
 * Basic push notifications for trip updates without Service Workers
 */

export interface NotificationData {
  id: string;
  title: string;
  message: string;
  type: 'trip_update' | 'trip_started' | 'trip_completed' | 'trip_delayed' | 'vehicle_alert' | 'system_alert' | 'vendor_added' | 'customer_added' | 'employee_added' | 'document_uploaded' | 'document_expiry' | 'maintenance_due' | 'payment_due' | 'report_ready';
  timestamp: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  read: boolean;
  actionUrl?: string;
  vehicleId?: string;
  tripId?: string;
  entityId?: string;
  entityType?: 'vendor' | 'customer' | 'employee' | 'document' | 'report';
}

class NotificationService {
  private isSupported: boolean = false;
  private permission: NotificationPermission = 'default';
  private notifications: NotificationData[] = [];
  private subscribers: ((notifications: NotificationData[]) => void)[] = [];

  constructor() {
    this.initialize();
  }

  private initialize() {
    // Check if basic notifications are supported
    this.isSupported = 'Notification' in window;
    
    if (this.isSupported) {
      this.permission = Notification.permission;
      this.loadNotifications();
    }
  }

  /**
   * Request notification permission from user
   */
  async requestPermission(): Promise<boolean> {
    if (!this.isSupported) {
      return false;
    }

    try {
      this.permission = await Notification.requestPermission();
      return this.permission === 'granted';
    } catch (error) {
      console.log('Notification permission not available in this environment');
      return false;
    }
  }

  /**
   * Send a notification
   */
  async sendNotification(data: Omit<NotificationData, 'id' | 'timestamp' | 'read'>): Promise<string> {
    const notification: NotificationData = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      read: false,
      ...data
    };

    // Add to notifications array
    this.notifications.unshift(notification);
    
    // Keep only last 50 notifications
    if (this.notifications.length > 50) {
      this.notifications = this.notifications.slice(0, 50);
    }

    // Save to localStorage
    this.saveNotifications();

    // Notify subscribers
    this.notifySubscribers();

    // Show browser notification if permission granted
    if (this.permission === 'granted') {
      this.showBrowserNotification(notification);
    }

    return notification.id;
  }

  /**
   * Show simple browser notification
   */
  private showBrowserNotification(notification: NotificationData): void {
    if (!this.isSupported || this.permission !== 'granted') return;

    try {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico'
      });
      
      browserNotification.onclick = () => {
        window.focus();
        browserNotification.close();
        this.markAsRead(notification.id);
      };

      // Auto close after 5 seconds
      setTimeout(() => {
        browserNotification.close();
      }, 5000);
    } catch (error) {
      console.log('Could not show notification');
    }
  }

  /**
   * Trip-specific notification methods
   */
  async notifyTripStarted(tripId: string, vehicleId: string, driverName: string, route: string): Promise<string> {
    return this.sendNotification({
      title: '🚛 Trip Started',
      message: `Driver ${driverName} has started trip ${tripId} on route ${route}`,
      type: 'trip_started',
      priority: 'medium',
      vehicleId,
      tripId,
      actionUrl: `/trip-details/${tripId}`
    });
  }

  async notifyTripCompleted(tripId: string, vehicleId: string, driverName: string): Promise<string> {
    return this.sendNotification({
      title: '✅ Trip Completed',
      message: `Trip ${tripId} has been completed by ${driverName}`,
      type: 'trip_completed',
      priority: 'medium',
      vehicleId,
      tripId,
      actionUrl: `/trip-details/${tripId}`
    });
  }

  async notifyTripDelayed(tripId: string, vehicleId: string, delayReason: string, estimatedDelay: number): Promise<string> {
    return this.sendNotification({
      title: '⏰ Trip Delayed',
      message: `Trip ${tripId} is delayed by ${estimatedDelay} minutes. Reason: ${delayReason}`,
      type: 'trip_delayed',
      priority: 'high',
      vehicleId,
      tripId,
      actionUrl: `/trip-details/${tripId}`
    });
  }

  async notifyVehicleAlert(vehicleId: string, alertType: string, message: string, severity: 'low' | 'medium' | 'high' | 'urgent' = 'medium'): Promise<string> {
    const alertEmojis = {
      'fuel_low': '⛽',
      'engine_warning': '⚠️',
      'gps_lost': '📡',
      'speed_violation': '🚨',
      'maintenance_due': '🔧',
      'battery_low': '🔋'
    };

    return this.sendNotification({
      title: `${alertEmojis[alertType as keyof typeof alertEmojis] || '⚠️'} Vehicle Alert`,
      message: `Vehicle ${vehicleId}: ${message}`,
      type: 'vehicle_alert',
      priority: severity,
      vehicleId,
      actionUrl: `/vehicle-details/${vehicleId}`
    });
  }

  /**
   * Get all notifications
   */
  getNotifications(): NotificationData[] {
    return [...this.notifications];
  }

  /**
   * Get unread notifications
   */
  getUnreadNotifications(): NotificationData[] {
    return this.notifications.filter(n => !n.read);
  }

  /**
   * Get notifications count
   */
  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  /**
   * Mark notification as read
   */
  markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.saveNotifications();
      this.notifySubscribers();
    }
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(): void {
    this.notifications.forEach(n => n.read = true);
    this.saveNotifications();
    this.notifySubscribers();
  }

  /**
   * Delete notification
   */
  deleteNotification(notificationId: string): void {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
    this.saveNotifications();
    this.notifySubscribers();
  }

  /**
   * Clear all notifications
   */
  clearAll(): void {
    this.notifications = [];
    this.saveNotifications();
    this.notifySubscribers();
  }

  /**
   * Reset notification system - clear all stored notifications
   * Use this to start fresh without demo data
   */
  reset(): void {
    try {
      localStorage.removeItem('mg_notifications');
      this.notifications = [];
      this.notifySubscribers();
      console.log('Notification system reset - all demo data cleared');
    } catch (error) {
      console.error('Error resetting notification system:', error);
    }
  }

  /**
   * Subscribe to notification updates
   */
  subscribe(callback: (notifications: NotificationData[]) => void): () => void {
    this.subscribers.push(callback);
    
    // Send initial notifications
    callback(this.notifications);
    
    // Return unsubscribe function
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  /**
   * Get notification permission status
   */
  getPermissionStatus(): NotificationPermission {
    return this.permission;
  }

  /**
   * Check if notifications are supported
   */
  isNotificationSupported(): boolean {
    return this.isSupported;
  }

  /**
   * Private methods
   */
  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback(this.notifications));
  }

  private saveNotifications(): void {
    try {
      localStorage.setItem('mg_notifications', JSON.stringify(this.notifications));
    } catch (error) {
      console.error('Error saving notifications to localStorage:', error);
    }
  }

  private loadNotifications(): void {
    try {
      const saved = localStorage.getItem('mg_notifications');
      if (saved) {
        this.notifications = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading notifications from localStorage:', error);
      this.notifications = [];
    }
  }

  /**
   * General system notification methods
   */
  async notifyVendorAdded(vendorName: string, vendorCode: string): Promise<string> {
    return this.sendNotification({
      title: '🏢 New Vendor Added',
      message: `Vendor "${vendorName}" (${vendorCode}) has been successfully added to the system`,
      type: 'vendor_added',
      priority: 'low',
      entityId: vendorCode,
      entityType: 'vendor',
      actionUrl: `/manage-vendors`
    });
  }

  async notifyCustomerAdded(customerName: string, customerCode: string): Promise<string> {
    return this.sendNotification({
      title: '👥 New Customer Added',
      message: `Customer "${customerName}" (${customerCode}) has been successfully added to the system`,
      type: 'customer_added',
      priority: 'low',
      entityId: customerCode,
      entityType: 'customer',
      actionUrl: `/manage-customers`
    });
  }

  async notifyEmployeeAdded(employeeName: string, employeeCode: string, role: string): Promise<string> {
    return this.sendNotification({
      title: '👤 New Employee Added',
      message: `Employee "${employeeName}" (${employeeCode}) has been added as ${role}`,
      type: 'employee_added',
      priority: 'low',
      entityId: employeeCode,
      entityType: 'employee',
      actionUrl: `/data-management`
    });
  }

  async notifyDocumentUploaded(documentName: string, documentType: string): Promise<string> {
    return this.sendNotification({
      title: '📄 Document Uploaded',
      message: `${documentType} "${documentName}" has been uploaded successfully`,
      type: 'document_uploaded',
      priority: 'low',
      entityType: 'document',
      actionUrl: `/documents`
    });
  }

  async notifyMaintenanceDue(vehicleId: string, maintenanceType: string, dueDate: string): Promise<string> {
    return this.sendNotification({
      title: '🔧 Maintenance Due',
      message: `${maintenanceType} is due for vehicle ${vehicleId} on ${dueDate}`,
      type: 'maintenance_due',
      priority: 'high',
      vehicleId,
      actionUrl: `/vehicle-details/${vehicleId}`
    });
  }

  async notifyPaymentDue(customerName: string, amount: string, dueDate: string): Promise<string> {
    return this.sendNotification({
      title: '💰 Payment Due',
      message: `Payment of ${amount} from ${customerName} is due on ${dueDate}`,
      type: 'payment_due',
      priority: 'high',
      actionUrl: `/manage-customers`
    });
  }

  async notifyReportReady(reportName: string, reportType: string): Promise<string> {
    return this.sendNotification({
      title: '📊 Report Ready',
      message: `${reportType} "${reportName}" has been generated and is ready for download`,
      type: 'report_ready',
      priority: 'medium',
      entityType: 'report',
      actionUrl: `/insights`
    });
  }

  async notifySystemUpdate(updateType: string, message: string): Promise<string> {
    return this.sendNotification({
      title: '🔄 System Update',
      message: `${updateType}: ${message}`,
      type: 'system_alert',
      priority: 'medium',
      actionUrl: `/settings`
    });
  }


}

// Export singleton instance
export const notificationService = new NotificationService();
export default notificationService;