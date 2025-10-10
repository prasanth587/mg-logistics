import React, { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Bell, 
  CheckCircle,
  AlertTriangle,
  Info,
  Truck,
  Clock,
  X,
  Trash2,
  Building,
  Users,
  UserPlus,
  FileText,
  Wrench,
  DollarSign,
  BarChart3,
  RefreshCw,
  FileX2,
  Calendar
} from 'lucide-react';
import { notificationService, NotificationData } from '../services/notificationService';
import { documentExpiryService, type ExpiryAlert } from '../services/documentExpiryService';
import DocumentExpiryAlerts from './DocumentExpiryAlerts';

interface NotificationBellProps {
  className?: string;
}

export function NotificationBell({ className = '' }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [expiryAlerts, setExpiryAlerts] = useState<ExpiryAlert[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');
  const [activeTab, setActiveTab] = useState('notifications');

  useEffect(() => {
    const unsubscribe = notificationService.subscribe(setNotifications);
    setPermissionStatus(notificationService.getPermissionStatus());
    
    // Load document expiry alerts
    loadExpiryAlerts();
    
    // Set up interval to refresh expiry alerts every 5 minutes
    const expiryInterval = setInterval(loadExpiryAlerts, 5 * 60 * 1000);
    
    return () => {
      unsubscribe();
      clearInterval(expiryInterval);
    };
  }, []);

  const loadExpiryAlerts = () => {
    const alerts = documentExpiryService.getAllAlerts();
    setExpiryAlerts(alerts);
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;
  const unreadExpiryAlerts = expiryAlerts.filter(a => !a.isRead).length;
  const totalUnreadCount = unreadNotifications + unreadExpiryAlerts;

  const handleMarkAsRead = (notificationId: string) => {
    notificationService.markAsRead(notificationId);
  };

  const handleMarkAllAsRead = () => {
    notificationService.markAllAsRead();
  };

  const handleDeleteNotification = (notificationId: string) => {
    notificationService.deleteNotification(notificationId);
  };

  const handleClearAll = () => {
    notificationService.clearAll();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'trip_started':
      case 'trip_completed':
      case 'trip_update':
        return <Truck className="h-4 w-4" />;
      case 'trip_delayed':
        return <Clock className="h-4 w-4" />;
      case 'vehicle_alert':
        return <AlertTriangle className="h-4 w-4" />;
      case 'vendor_added':
        return <Building className="h-4 w-4" />;
      case 'customer_added':
        return <Users className="h-4 w-4" />;
      case 'employee_added':
        return <UserPlus className="h-4 w-4" />;
      case 'document_uploaded':
        return <FileText className="h-4 w-4" />;
      case 'document_expiry':
        return <FileX2 className="h-4 w-4" />;
      case 'maintenance_due':
        return <Wrench className="h-4 w-4" />;
      case 'payment_due':
        return <DollarSign className="h-4 w-4" />;
      case 'report_ready':
        return <BarChart3 className="h-4 w-4" />;
      case 'system_alert':
        return <RefreshCw className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getNotificationColor = (type: string, priority: string) => {
    if (priority === 'urgent') return 'border-red-500 bg-red-50';
    if (priority === 'high') return 'border-orange-500 bg-orange-50';
    
    switch (type) {
      case 'trip_started':
        return 'border-blue-500 bg-blue-50';
      case 'trip_completed':
        return 'border-green-500 bg-green-50';
      case 'trip_delayed':
        return 'border-yellow-500 bg-yellow-50';
      case 'vehicle_alert':
      case 'maintenance_due':
        return 'border-red-500 bg-red-50';
      case 'vendor_added':
        return 'border-indigo-500 bg-indigo-50';
      case 'customer_added':
        return 'border-teal-500 bg-teal-50';
      case 'employee_added':
        return 'border-emerald-500 bg-emerald-50';
      case 'document_uploaded':
        return 'border-cyan-500 bg-cyan-50';
      case 'document_expiry':
        return 'border-red-500 bg-red-50';
      case 'payment_due':
        return 'border-amber-500 bg-amber-50';
      case 'report_ready':
        return 'border-violet-500 bg-violet-50';
      case 'system_alert':
        return 'border-purple-500 bg-purple-50';
      default:
        return 'border-gray-500 bg-gray-50';
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className={`relative glass-card hover:bg-white/20 border-0 backdrop-blur-sm bg-white/10 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 ${totalUnreadCount > 0 ? 'ring-2 ring-red-400/50 shadow-red-200' : ''} ${className}`}
      >
        <Bell className="h-5 w-5" />
        {totalUnreadCount > 0 && (
          <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center bg-gradient-to-r from-red-500 to-red-600 text-white text-xs border-2 border-white shadow-lg animate-pulse">
            {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
          </Badge>
        )}
      </Button>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-7xl w-[95vw] h-[95vh] max-h-[95vh] p-0 gap-0 bg-white border border-gray-200 flex flex-col">
          {/* ===== MODAL HEADER - FIXED ===== */}
          <DialogHeader className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50/50 to-purple-50/50 flex-shrink-0">
            <div className="flex items-center justify-between w-full">
              <DialogTitle className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
                  <Bell className="h-5 w-5" />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="gradient-text text-lg font-semibold">Notifications & Alerts</span>
                  <span className="text-sm text-gray-500 font-normal">Stay updated with your logistics operations</span>
                </div>
              </DialogTitle>
              {totalUnreadCount > 0 && (
                <Badge className="bg-red-500 text-white px-2.5 py-1 text-xs font-medium shadow-lg">
                  {totalUnreadCount} unread
                </Badge>
              )}
            </div>
            
            <DialogDescription className="mt-4">
              <div className="space-y-3">
                <p className="text-sm text-gray-600 leading-relaxed">
                  Monitor document expiry alerts, system updates, and important notifications for comprehensive logistics management.
                </p>

                {permissionStatus === 'granted' && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">✅</span>
                      <p className="font-medium">Browser notifications are enabled - you'll receive alerts even when the app is minimized</p>
                    </div>
                  </div>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>

          {/* ===== MAIN CONTENT AREA - SCROLLABLE ===== */}
          <div className="flex-1 flex flex-col bg-gray-50/30 min-h-0 overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full flex flex-col min-h-0">
              
              {/* ===== TAB NAVIGATION - FIXED ===== */}
              <div className="px-6 py-3 border-b border-gray-200 bg-white flex-shrink-0">
                <TabsList className="grid w-full grid-cols-2 h-11 bg-white shadow-sm border border-gray-200 rounded-lg">
                  <TabsTrigger value="notifications" className="flex items-center gap-2.5 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 data-[state=active]:border-blue-200 px-3 py-2 h-9 rounded-md">
                    <Bell className="h-4 w-4" />
                    <span className="font-medium">Notifications</span>
                    {unreadNotifications > 0 && (
                      <Badge className="ml-1.5 bg-blue-500 text-white text-xs h-4 w-4 p-0 flex items-center justify-center rounded-full">
                        {unreadNotifications > 9 ? '9+' : unreadNotifications}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="expiry" className="flex items-center gap-2.5 data-[state=active]:bg-red-50 data-[state=active]:text-red-700 data-[state=active]:border-red-200 px-3 py-2 h-9 rounded-md">
                    <FileX2 className="h-4 w-4" />
                    <span className="font-medium">Document Expiry</span>
                    {unreadExpiryAlerts > 0 && (
                      <Badge className="ml-1.5 bg-red-500 text-white text-xs h-4 w-4 p-0 flex items-center justify-center rounded-full">
                        {unreadExpiryAlerts > 9 ? '9+' : unreadExpiryAlerts}
                      </Badge>
                    )}
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* ===== NOTIFICATIONS TAB CONTENT ===== */}
              <TabsContent value="notifications" className="mt-0 flex-1 flex flex-col min-h-0 overflow-hidden">
                
                {/* Control Buttons Section - FIXED */}
                <div className="px-8 py-5 border-b border-gray-200 bg-white flex-shrink-0">
                  <div className="flex items-center justify-end flex-wrap gap-3">
                    {totalUnreadCount > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMarkAllAsRead}
                        className="text-blue-600 border-blue-200 hover:bg-blue-50 font-medium transition-all"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Mark All Read
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleClearAll}
                      className="text-red-600 border-red-200 hover:bg-red-50 font-medium transition-all"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear All
                    </Button>
                  </div>
                </div>

                {/* Notifications Content - SCROLLABLE */}
                <div className="flex-1 min-h-0 bg-gray-50/30">
                  <div className="h-full overflow-y-auto p-8">
                    {notifications.length === 0 ? (
                      <div className="text-center py-16">
                        <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 w-24 h-24 flex items-center justify-center mx-auto mb-6">
                          <Bell className="h-12 w-12 text-slate-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-slate-700 mb-3">
                          No notifications yet
                        </h3>
                        <p className="text-base text-slate-500 max-w-md mx-auto leading-relaxed">
                          Notifications will appear here when there are updates about your logistics operations such as trip completions, vendor additions, document uploads, and system alerts.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {notifications.map((notification) => (
                          <Card 
                            key={notification.id} 
                            className={`transition-all duration-300 hover:shadow-xl cursor-pointer border-l-4 bg-white hover:scale-[1.02] ${
                              getNotificationColor(notification.type, notification.priority)
                            } ${!notification.read ? 'ring-2 ring-blue-200 shadow-lg' : 'hover:shadow-lg'}`}
                            onClick={() => handleMarkAsRead(notification.id)}
                          >
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between gap-4">
                                {/* Main Content */}
                                <div className="flex items-start gap-4 flex-1 min-w-0">
                                  {/* Icon */}
                                  <div className={`p-3 rounded-lg flex-shrink-0 ${
                                    notification.priority === 'urgent' ? 'bg-red-100 text-red-600' :
                                    notification.priority === 'high' ? 'bg-orange-100 text-orange-600' :
                                    notification.type.includes('trip') ? 'bg-blue-100 text-blue-600' :
                                    notification.type === 'vehicle_alert' || notification.type === 'maintenance_due' ? 'bg-red-100 text-red-600' :
                                    notification.type === 'vendor_added' ? 'bg-indigo-100 text-indigo-600' :
                                    notification.type === 'customer_added' ? 'bg-teal-100 text-teal-600' :
                                    notification.type === 'employee_added' ? 'bg-emerald-100 text-emerald-600' :
                                    notification.type === 'document_uploaded' ? 'bg-cyan-100 text-cyan-600' :
                                    notification.type === 'document_expiry' ? 'bg-red-100 text-red-600' :
                                    notification.type === 'payment_due' ? 'bg-amber-100 text-amber-600' :
                                    notification.type === 'report_ready' ? 'bg-violet-100 text-violet-600' :
                                    'bg-purple-100 text-purple-600'
                                  }`}>
                                    {getNotificationIcon(notification.type)}
                                  </div>
                                  
                                  {/* Text Content */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-3">
                                      <h4 className="font-semibold text-slate-800 truncate">
                                        {notification.title}
                                      </h4>
                                      {!notification.read && (
                                        <div className="w-2.5 h-2.5 bg-blue-500 rounded-full flex-shrink-0 animate-pulse"></div>
                                      )}
                                    </div>
                                    
                                    <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                                      {notification.message}
                                    </p>
                                    
                                    {/* Metadata */}
                                    <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                                      <div className="flex items-center gap-1.5">
                                        <Clock className="h-3.5 w-3.5" />
                                        {new Date(notification.timestamp).toLocaleString()}
                                      </div>
                                      
                                      {notification.vehicleId && (
                                        <div className="flex items-center gap-1.5">
                                          <Truck className="h-3.5 w-3.5" />
                                          <span className="font-medium">{notification.vehicleId}</span>
                                        </div>
                                      )}
                                      
                                      {notification.entityId && notification.entityType && (
                                        <div className="flex items-center gap-1.5">
                                          {notification.entityType === 'vendor' && <Building className="h-3.5 w-3.5" />}
                                          {notification.entityType === 'customer' && <Users className="h-3.5 w-3.5" />}
                                          {notification.entityType === 'employee' && <UserPlus className="h-3.5 w-3.5" />}
                                          {notification.entityType === 'document' && <FileText className="h-3.5 w-3.5" />}
                                          {notification.entityType === 'report' && <BarChart3 className="h-3.5 w-3.5" />}
                                          <span className="font-medium">{notification.entityId}</span>
                                        </div>
                                      )}
                                      
                                      <Badge variant="outline" className="text-xs font-medium px-2 py-1">
                                        {notification.priority}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Action Button */}
                                <div className="flex-shrink-0">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteNotification(notification.id);
                                    }}
                                    className="hover:bg-red-50 hover:text-red-600 transition-all"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* ===== DOCUMENT EXPIRY TAB CONTENT ===== */}
              <TabsContent value="expiry" className="mt-0 flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto bg-gray-50/30" style={{ padding: '2rem' }}>
                  <DocumentExpiryAlerts 
                    showHeader={false} 
                    maxHeight="none"
                    onClose={() => {
                      loadExpiryAlerts();
                    }}
                  />
                </div>
              </TabsContent>
              
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}