# MG Logistics - Notification System Integration Guide

## Overview

The notification system has been cleaned up and all mock/demo data removed. Here's how to integrate real notifications into your application components.

## How the Notification System Works

### Architecture
- **Service**: `notificationService` - Singleton service managing all notifications
- **Storage**: Notifications stored in `localStorage` as `mg_notifications`
- **UI**: `NotificationBell` component displays count and notification list
- **Real-time**: Subscriber pattern for live UI updates

### Notification Flow
1. Component performs action (e.g., create vendor)
2. Component calls `notificationService.notifyXXX()` method
3. Service stores notification and updates subscribers
4. NotificationBell automatically updates with new count
5. Browser notification shown (if permission granted)

## Available Notification Methods

### System Management
```typescript
// Vendor notifications
await notificationService.notifyVendorAdded(vendorName, vendorCode);

// Customer notifications  
await notificationService.notifyCustomerAdded(customerName, customerCode);

// Employee notifications
await notificationService.notifyEmployeeAdded(employeeName, employeeCode, role);

// Document notifications
await notificationService.notifyDocumentUploaded(documentName, documentType);
```

### Trip Management
```typescript
// Trip status notifications
await notificationService.notifyTripStarted(tripId, vehicleId, driverName, route);
await notificationService.notifyTripCompleted(tripId, vehicleId, driverName);
await notificationService.notifyTripDelayed(tripId, vehicleId, delayReason, estimatedDelay);
```

### Operations
```typescript
// Vehicle alerts
await notificationService.notifyVehicleAlert(vehicleId, alertType, message, severity);

// Maintenance reminders
await notificationService.notifyMaintenanceDue(vehicleId, maintenanceType, dueDate);

// Payment reminders
await notificationService.notifyPaymentDue(customerName, amount, dueDate);

// Report notifications
await notificationService.notifyReportReady(reportName, reportType);

// System updates
await notificationService.notifySystemUpdate(updateType, message);
```

## Integration Examples

### 1. Vendor Management Integration

Add to `VendorManagement.tsx`:

```typescript
import { notificationService } from "../services/notificationService";

// In handleVendorCreated function:
const handleVendorCreated = async (vendorData: any) => {
  try {
    const newVendor = await VendorService.createVendor(vendorData);
    await loadVendors();
    setIsCreateDialogOpen(false);
    toast.success('Vendor created successfully');
    
    // Add notification
    await notificationService.notifyVendorAdded(
      vendorData.vendorName, 
      vendorData.vendorCode
    );
  } catch (error) {
    console.error('Error creating vendor:', error);
    toast.error('Failed to create vendor');
  }
};
```

### 2. Trip Management Integration

Add to `TripManagement.tsx`:

```typescript
import { notificationService } from "../services/notificationService";

// When trip starts:
const handleTripStart = async (tripData) => {
  try {
    await TripService.updateTripStatus(tripData.id, 'In Transit');
    
    // Add notification
    await notificationService.notifyTripStarted(
      tripData.tripCode,
      tripData.vehicleNumber,
      tripData.driverName,
      `${tripData.loadPoint} → ${tripData.unloadPoint}`
    );
  } catch (error) {
    console.error('Error starting trip:', error);
  }
};

// When trip completes:
const handleTripComplete = async (tripData) => {
  try {
    await TripService.updateTripStatus(tripData.id, 'Completed');
    
    // Add notification
    await notificationService.notifyTripCompleted(
      tripData.tripCode,
      tripData.vehicleNumber,
      tripData.driverName
    );
  } catch (error) {
    console.error('Error completing trip:', error);
  }
};
```

### 3. Document Management Integration

Add to `DocumentManagement.tsx`:

```typescript
import { notificationService } from "../services/notificationService";

// When document is uploaded:
const handleDocumentUpload = async (documentData) => {
  try {
    await DocumentService.uploadDocument(documentData);
    
    // Add notification
    await notificationService.notifyDocumentUploaded(
      documentData.fileName,
      documentData.documentType
    );
  } catch (error) {
    console.error('Error uploading document:', error);
  }
};
```

### 4. Customer Management Integration

Add to `CustomerManagement.tsx`:

```typescript
import { notificationService } from "../services/notificationService";

// When customer is created:
const handleCustomerCreated = async (customerData) => {
  try {
    await CustomerService.createCustomer(customerData);
    
    // Add notification
    await notificationService.notifyCustomerAdded(
      customerData.customerName,
      customerData.customerCode
    );
  } catch (error) {
    console.error('Error creating customer:', error);
  }
};
```

## Notification Types and Icons

The system automatically assigns appropriate icons and colors based on notification type:

| Type | Icon | Color | Usage |
|------|------|-------|-------|
| `vendor_added` | Building | Indigo | New vendor registration |
| `customer_added` | Users | Teal | New customer registration |
| `employee_added` | UserPlus | Emerald | New employee added |
| `trip_started` | Truck | Blue | Trip commenced |
| `trip_completed` | Truck | Green | Trip finished |
| `trip_delayed` | Clock | Yellow | Trip delay alert |
| `document_uploaded` | FileText | Cyan | Document upload |
| `maintenance_due` | Wrench | Red | Vehicle maintenance |
| `payment_due` | DollarSign | Amber | Payment reminder |
| `report_ready` | BarChart3 | Violet | Report generated |
| `vehicle_alert` | AlertTriangle | Red | Vehicle issues |
| `system_alert` | RefreshCw | Purple | System updates |

## Priority Levels

Set appropriate priority levels for notifications:

- `low`: General information (vendor added, document uploaded)
- `medium`: Important updates (trip completed, report ready)
- `high`: Urgent attention needed (payment due, maintenance due)
- `urgent`: Critical issues (vehicle breakdown, safety alerts)

## Best Practices

1. **Always await notification calls** to ensure they're properly stored
2. **Use descriptive messages** that provide context
3. **Include relevant IDs** (vehicleId, tripId, etc.) for action links
4. **Set appropriate priority levels** based on urgency
5. **Handle errors gracefully** - don't fail operations if notifications fail

## Current Status

✅ **Completed:**
- Removed all demo/mock notification data
- Cleaned up NotificationBell component (removed demo buttons)
- Added automatic demo data cleanup on app initialization
- Enhanced notification types for comprehensive system coverage

🔄 **Next Steps:**
- Integrate notification calls into your management components
- Add maintenance scheduling notifications
- Set up automated payment due reminders
- Create report generation notifications

## Testing Notifications

To test the notification system:

1. Perform actions in your management components (create vendor, customer, etc.)
2. Notifications will appear in the NotificationBell component
3. Check browser notifications (if permission granted)
4. Notifications persist across browser sessions

The notification system is now ready for production use with real data!