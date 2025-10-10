/**
 * Comprehensive Notification Service for MG Logistics
 * Captures ALL system events, trips, forms, and operations
 */

import { notificationService } from './notificationService';

export interface TripNotificationData {
  tripId: string;
  tripCode?: string;
  driverName?: string;
  vehicleNumber?: string;
  loadPoint?: string;
  unloadPoint?: string;
  customerName?: string;
  status?: string;
  totalAmount?: number;
  timestamp?: string;
}

export interface EntityNotificationData {
  entityId: string;
  entityName: string;
  entityType: 'vendor' | 'customer' | 'employee' | 'user' | 'branch' | 'load_point' | 'unload_point';
  action: 'created' | 'updated' | 'deleted' | 'status_changed';
  details?: Record<string, any>;
  userName?: string;
}

export interface SystemNotificationData {
  operation: string;
  component: string;
  status: 'success' | 'error' | 'warning' | 'info';
  message: string;
  details?: Record<string, any>;
  userName?: string;
}

class ComprehensiveNotificationService {
  
  // ========================================
  // TRIP LIFECYCLE NOTIFICATIONS
  // ========================================

  /**
   * Trip Creation - When a new trip is created
   */
  async notifyTripCreated(data: TripNotificationData, userName?: string): Promise<string> {
    const { tripId, tripCode, driverName, vehicleNumber, loadPoint, unloadPoint, customerName } = data;
    
    return await notificationService.sendNotification({
      title: '🚛 New Trip Created',
      message: `Trip ${tripCode || tripId} has been created${driverName ? ` for driver ${driverName}` : ''}${vehicleNumber ? ` (Vehicle: ${vehicleNumber})` : ''}${customerName ? ` - Customer: ${customerName}` : ''}`,
      type: 'trip_started',
      priority: 'medium',
      tripId,
      vehicleId: vehicleNumber,
      actionUrl: `/trips/${tripId}`
    });
  }

  /**
   * Trip Status Update - When trip status changes
   */
  async notifyTripStatusChanged(data: TripNotificationData, previousStatus?: string, userName?: string): Promise<string> {
    const { tripId, tripCode, status, driverName } = data;
    
    const statusEmojis: Record<string, string> = {
      'PENDING': '⏳',
      'CONFIRMED': '✅',
      'IN_TRANSIT': '🚛',
      'DELIVERED': '📦',
      'COMPLETED': '✅',
      'CANCELLED': '❌',
      'DELAYED': '⏰',
      'ON_HOLD': '⏸️'
    };

    const statusMessages: Record<string, string> = {
      'PENDING': 'is now pending confirmation',
      'CONFIRMED': 'has been confirmed and is ready to start',
      'IN_TRANSIT': 'is now in transit',
      'DELIVERED': 'has been delivered',
      'COMPLETED': 'has been completed successfully',
      'CANCELLED': 'has been cancelled',
      'DELAYED': 'has been delayed',
      'ON_HOLD': 'is now on hold'
    };

    const emoji = statusEmojis[status?.toUpperCase() || ''] || '📋';
    const message = statusMessages[status?.toUpperCase() || ''] || `status updated to ${status}`;

    return await notificationService.sendNotification({
      title: `${emoji} Trip Status Update`,
      message: `Trip ${tripCode || tripId} ${message}${driverName ? ` (Driver: ${driverName})` : ''}${previousStatus ? ` (Previous: ${previousStatus})` : ''}`,
      type: status?.toUpperCase() === 'COMPLETED' ? 'trip_completed' : 
            status?.toUpperCase() === 'DELAYED' ? 'trip_delayed' : 'trip_update',
      priority: status?.toUpperCase() === 'CANCELLED' ? 'high' : 
               status?.toUpperCase() === 'DELAYED' ? 'high' : 'medium',
      tripId,
      actionUrl: `/trips/${tripId}`
    });
  }

  /**
   * Trip Cancelled - When a trip is cancelled
   */
  async notifyTripCancelled(data: TripNotificationData, reason?: string, userName?: string): Promise<string> {
    const { tripId, tripCode, driverName } = data;
    
    return await notificationService.sendNotification({
      title: '❌ Trip Cancelled',
      message: `Trip ${tripCode || tripId} has been cancelled${reason ? ` (Reason: ${reason})` : ''}${driverName ? ` - Driver: ${driverName}` : ''}${userName ? ` by ${userName}` : ''}`,
      type: 'trip_update',
      priority: 'high',
      tripId,
      actionUrl: `/trips/${tripId}`
    });
  }

  /**
   * Trip In Transit - When trip starts moving
   */
  async notifyTripInTransit(data: TripNotificationData, userName?: string): Promise<string> {
    const { tripId, tripCode, driverName, vehicleNumber, loadPoint, unloadPoint } = data;
    
    return await notificationService.sendNotification({
      title: '🚛 Trip In Transit',
      message: `Trip ${tripCode || tripId} is now in transit${driverName ? ` - Driver: ${driverName}` : ''}${loadPoint && unloadPoint ? ` from ${loadPoint} to ${unloadPoint}` : ''}`,
      type: 'trip_started',
      priority: 'medium',
      tripId,
      vehicleId: vehicleNumber,
      actionUrl: `/trips/${tripId}`
    });
  }

  /**
   * Trip Completed - When trip is marked complete
   */
  async notifyTripCompleted(data: TripNotificationData, userName?: string): Promise<string> {
    const { tripId, tripCode, driverName, totalAmount } = data;
    
    return await notificationService.sendNotification({
      title: '✅ Trip Completed',
      message: `Trip ${tripCode || tripId} has been completed successfully${driverName ? ` by ${driverName}` : ''}${totalAmount ? ` - Amount: ₹${totalAmount.toLocaleString()}` : ''}`,
      type: 'trip_completed',
      priority: 'medium',
      tripId,
      actionUrl: `/trips/${tripId}`
    });
  }

  /**
   * Trip Closed - When trip is closed/finalized
   */
  async notifyTripClosed(data: TripNotificationData, userName?: string): Promise<string> {
    const { tripId, tripCode, totalAmount } = data;
    
    return await notificationService.sendNotification({
      title: '🔒 Trip Closed',
      message: `Trip ${tripCode || tripId} has been closed and finalized${totalAmount ? ` - Final Amount: ₹${totalAmount.toLocaleString()}` : ''}${userName ? ` by ${userName}` : ''}`,
      type: 'trip_completed',
      priority: 'medium',
      tripId,
      actionUrl: `/close-trip/${tripId}`
    });
  }

  // ========================================
  // FORM SUBMISSION NOTIFICATIONS
  // ========================================

  /**
   * Vendor Management Notifications
   */
  async notifyVendorCreated(vendorData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '🏢 New Vendor Added',
      message: `Vendor "${vendorData.companyName}" (Code: ${vendorData.vendorCode}) has been successfully created${userName ? ` by ${userName}` : ''}`,
      type: 'vendor_added',
      priority: 'low',
      entityId: vendorData.vendorCode,
      entityType: 'vendor',
      actionUrl: '/manage-vendors'
    });
  }

  async notifyVendorUpdated(vendorData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '🏢 Vendor Updated',
      message: `Vendor "${vendorData.companyName}" (Code: ${vendorData.vendorCode}) has been updated${userName ? ` by ${userName}` : ''}`,
      type: 'vendor_added',
      priority: 'low',
      entityId: vendorData.vendorCode,
      entityType: 'vendor',
      actionUrl: '/manage-vendors'
    });
  }

  /**
   * Customer Management Notifications
   */
  async notifyCustomerCreated(customerData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '👥 New Customer Added',
      message: `Customer "${customerData.companyName}" (Code: ${customerData.customerCode}) has been successfully created${userName ? ` by ${userName}` : ''}`,
      type: 'customer_added',
      priority: 'low',
      entityId: customerData.customerCode,
      entityType: 'customer',
      actionUrl: '/manage-customers'
    });
  }

  async notifyCustomerUpdated(customerData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '👥 Customer Updated',
      message: `Customer "${customerData.companyName}" (Code: ${customerData.customerCode}) has been updated${userName ? ` by ${userName}` : ''}`,
      type: 'customer_added',
      priority: 'low',
      entityId: customerData.customerCode,
      entityType: 'customer',
      actionUrl: '/manage-customers'
    });
  }

  /**
   * Employee Management Notifications
   */
  async notifyEmployeeCreated(employeeData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '👤 New Employee Added',
      message: `Employee "${employeeData.name}" (Code: ${employeeData.employeeCode}) has been added as ${employeeData.designation || 'Employee'}${userName ? ` by ${userName}` : ''}`,
      type: 'employee_added',
      priority: 'low',
      entityId: employeeData.employeeCode,
      entityType: 'employee',
      actionUrl: '/data-management'
    });
  }

  /**
   * Branch Management Notifications
   */
  async notifyBranchCreated(branchData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '🏢 New Branch Added',
      message: `Branch "${branchData.branchName}" (Code: ${branchData.branchCode}) has been created in ${branchData.city || 'Unknown City'}${userName ? ` by ${userName}` : ''}`,
      type: 'system_alert',
      priority: 'low',
      entityId: branchData.branchCode,
      actionUrl: '/branch'
    });
  }

  /**
   * Load/Unload Point Notifications
   */
  async notifyLoadPointCreated(pointData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '📍 New Load Point Added',
      message: `Load point "${pointData.pointName}" has been created in ${pointData.city || 'Unknown City'}${userName ? ` by ${userName}` : ''}`,
      type: 'system_alert',
      priority: 'low',
      actionUrl: '/load-points'
    });
  }

  async notifyUnloadPointCreated(pointData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '📍 New Unload Point Added',
      message: `Unload point "${pointData.pointName}" has been created in ${pointData.city || 'Unknown City'}${userName ? ` by ${userName}` : ''}`,
      type: 'system_alert',
      priority: 'low',
      actionUrl: '/load-points'
    });
  }

  // ========================================
  // DOCUMENT & FILE NOTIFICATIONS
  // ========================================

  /**
   * Document Upload Notifications
   */
  async notifyDocumentUploaded(documentInfo: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '📄 Document Uploaded',
      message: `Document "${documentInfo.fileName}" has been uploaded${documentInfo.category ? ` as ${documentInfo.category}` : ''}${userName ? ` by ${userName}` : ''}`,
      type: 'document_uploaded',
      priority: 'low',
      entityType: 'document',
      actionUrl: '/documents'
    });
  }

  async notifyBulkDocumentUpload(count: number, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '📄 Bulk Documents Uploaded',
      message: `${count} documents have been uploaded successfully${userName ? ` by ${userName}` : ''}`,
      type: 'document_uploaded',
      priority: 'low',
      entityType: 'document',
      actionUrl: '/documents'
    });
  }

  // ========================================
  // FINANCIAL NOTIFICATIONS
  // ========================================

  /**
   * Payment & Revenue Notifications
   */
  async notifyPaymentReceived(paymentData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '💰 Payment Received',
      message: `Payment of ₹${paymentData.amount?.toLocaleString()} received from ${paymentData.customerName || 'Customer'}${paymentData.tripCode ? ` for trip ${paymentData.tripCode}` : ''}`,
      type: 'payment_due',
      priority: 'medium',
      actionUrl: '/manage-customers'
    });
  }

  async notifyRevenueUpdate(revenueData: any): Promise<string> {
    return await notificationService.sendNotification({
      title: '📊 Revenue Updated',
      message: `Revenue has been updated: ₹${revenueData.totalRevenue?.toLocaleString()} from ${revenueData.tripCount} trips`,
      type: 'report_ready',
      priority: 'low',
      actionUrl: '/insights'
    });
  }

  // ========================================
  // SYSTEM OPERATIONS NOTIFICATIONS
  // ========================================

  /**
   * Data Import/Export Notifications
   */
  async notifyDataImported(importData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '📥 Data Imported',
      message: `${importData.recordCount} ${importData.dataType} records imported successfully${userName ? ` by ${userName}` : ''}`,
      type: 'system_alert',
      priority: 'medium',
      actionUrl: '/data-management'
    });
  }

  async notifyDataExported(exportData: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '📤 Data Exported',
      message: `${exportData.recordCount} ${exportData.dataType} records exported successfully${userName ? ` by ${userName}` : ''}`,
      type: 'system_alert',
      priority: 'low',
      actionUrl: '/insights'
    });
  }

  /**
   * User Authentication Notifications
   */
  async notifyUserLogin(userData: any): Promise<string> {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      timeZone: 'Asia/Kolkata'
    });
    
    return await notificationService.sendNotification({
      title: '🔐 User Login',
      message: `${userData.name} (${userData.role || 'User'}) logged in at ${timeString}`,
      type: 'system_alert',
      priority: 'low',
      actionUrl: '/settings'
    });
  }

  async notifyUserLogout(userData: any): Promise<string> {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      timeZone: 'Asia/Kolkata'
    });
    
    return await notificationService.sendNotification({
      title: '🔓 User Logout',
      message: `${userData.name} (${userData.role || 'User'}) logged out at ${timeString}`,
      type: 'system_alert',
      priority: 'low',
      actionUrl: '/settings'
    });
  }

  /**
   * System Health Notifications
   */
  async notifySystemAlert(alertData: SystemNotificationData): Promise<string> {
    const statusEmojis = {
      'success': '✅',
      'error': '❌',
      'warning': '⚠️',
      'info': 'ℹ️'
    };

    return await notificationService.sendNotification({
      title: `${statusEmojis[alertData.status]} System ${alertData.status.charAt(0).toUpperCase() + alertData.status.slice(1)}`,
      message: `${alertData.component}: ${alertData.message}`,
      type: 'system_alert',
      priority: alertData.status === 'error' ? 'high' : 
               alertData.status === 'warning' ? 'medium' : 'low',
      actionUrl: '/settings'
    });
  }

  /**
   * Firebase/Database Notifications
   */
  async notifyDatabaseOperation(operation: string, details: any, userName?: string): Promise<string> {
    return await notificationService.sendNotification({
      title: '🗄️ Database Operation',
      message: `${operation} completed${details.recordCount ? ` - ${details.recordCount} records affected` : ''}${userName ? ` by ${userName}` : ''}`,
      type: 'system_alert',
      priority: 'low',
      actionUrl: '/settings'
    });
  }

  // ========================================
  // BULK NOTIFICATION METHODS
  // ========================================

  /**
   * Send multiple notifications at once
   */
  async sendBulkNotifications(notifications: Array<{
    title: string;
    message: string;
    type: string;
    priority: string;
    [key: string]: any;
  }>): Promise<string[]> {
    const notificationIds: string[] = [];
    
    for (const notification of notifications) {
      try {
        const id = await notificationService.sendNotification(notification as any);
        notificationIds.push(id);
      } catch (error) {
        console.error('Error sending bulk notification:', error);
      }
    }
    
    return notificationIds;
  }

  /**
   * Daily Summary Notification
   */
  async sendDailySummary(summaryData: any): Promise<string> {
    const today = new Date().toLocaleDateString('en-IN');
    
    return await notificationService.sendNotification({
      title: '📊 Daily Summary',
      message: `${today}: ${summaryData.totalTrips || 0} trips, ₹${(summaryData.totalRevenue || 0).toLocaleString()} revenue, ${summaryData.completedTrips || 0} completed`,
      type: 'report_ready',
      priority: 'low',
      actionUrl: '/dashboard'
    });
  }

  // ========================================
  // UTILITY METHODS
  // ========================================

  /**
   * Clear all notifications (admin function)
   */
  async clearAllNotifications(): Promise<void> {
    notificationService.clearAll();
  }

  /**
   * Get notification statistics
   */
  getNotificationStats(): {
    total: number;
    unread: number;
    byType: Record<string, number>;
    byPriority: Record<string, number>;
  } {
    const notifications = notificationService.getNotifications();
    
    const stats = {
      total: notifications.length,
      unread: notifications.filter(n => !n.read).length,
      byType: {} as Record<string, number>,
      byPriority: {} as Record<string, number>
    };

    notifications.forEach(notification => {
      // Count by type
      stats.byType[notification.type] = (stats.byType[notification.type] || 0) + 1;
      
      // Count by priority
      stats.byPriority[notification.priority] = (stats.byPriority[notification.priority] || 0) + 1;
    });

    return stats;
  }

  /**
   * Test notification system
   */
  async sendTestNotification(): Promise<string> {
    return await notificationService.sendNotification({
      title: '🧪 Test Notification',
      message: 'This is a test notification to verify the system is working correctly',
      type: 'system_alert',
      priority: 'low',
      actionUrl: '/settings'
    });
  }

  /**
   * Direct notification sending method - delegates to notificationService
   */
  async sendNotification(notificationData: {
    title: string;
    message: string;
    type: string;
    priority: string;
    [key: string]: any;
  }): Promise<string> {
    return await notificationService.sendNotification(notificationData);
  }
}

// Export singleton instance
export const comprehensiveNotificationService = new ComprehensiveNotificationService();
export default comprehensiveNotificationService;