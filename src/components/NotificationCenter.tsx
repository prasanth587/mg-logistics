import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { 
  Bell, 
  BellOff,
  CheckCircle,
  AlertTriangle,
  Info,
  Truck,
  MapPin,
  Clock,
  Settings,
  Trash2,
  MarkAsUnread,
  Volume2,
  VolumeX,
  X,
  Play,
  Pause,
  RotateCcw,
  Eye,
  ExternalLink
} from 'lucide-react';
import { notificationService, NotificationData, NotificationSubscription } from '../services/notificationService';
import { format } from '../utils/dateUtils';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [settings, setSettings] = useState<NotificationSubscription>({
    tripUpdates: true,
    vehicleAlerts: true,
    systemAlerts: true,
    delayNotifications: true,
    completionNotifications: true,
    fuelAlerts: true,
    gpsAlerts: true,
  });
  const [showSettings, setShowSettings] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');
  const [filter, setFilter] = useState<'all' | 'unread' | 'trip' | 'vehicle' | 'system'>('all');

  useEffect(() => {
    // Subscribe to notification updates
    const unsubscribe = notificationService.subscribe(setNotifications);
    
    // Load initial settings
    setSettings(notificationService.getSettings());
    setPermissionStatus(notificationService.getPermissionStatus());
    
    return unsubscribe;
  }, []);

  const handleRequestPermission = async () => {
    const granted = await notificationService.requestPermission();
    if (granted) {
      setPermissionStatus('granted');
      await notificationService.subscribeToPush();
    }
  };

  const handleSettingsUpdate = (key: keyof NotificationSubscription, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    notificationService.updateSettings(newSettings);
  };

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

  const handleGenerateDemo = () => {
    notificationService.generateDemoNotifications();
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
      case 'system_alert':
        return <Info className="h-4 w-4" />;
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
        return 'border-red-500 bg-red-50';
      case 'system_alert':
        return 'border-purple-500 bg-purple-50';
      default:
        return 'border-gray-500 bg-gray-50';
    }
  };

  const getFilteredNotifications = () => {
    switch (filter) {
      case 'unread':
        return notifications.filter(n => !n.read);
      case 'trip':
        return notifications.filter(n => n.type.includes('trip'));
      case 'vehicle':
        return notifications.filter(n => n.type === 'vehicle_alert');
      case 'system':
        return notifications.filter(n => n.type === 'system_alert');
      default:
        return notifications;
    }
  };

  const filteredNotifications = getFilteredNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader className="pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
                <Bell className="h-5 w-5" />
              </div>
              <span className="gradient-text">Notification Center</span>
              {unreadCount > 0 && (
                <Badge className="bg-red-500 text-white">
                  {unreadCount} unread
                </Badge>
              )}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <DialogDescription>
            Manage your fleet notifications and alerts
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-full">
          {/* Permission Status */}
          {permissionStatus !== 'granted' && (
            <div className="mb-4 p-4 border border-orange-200 bg-orange-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BellOff className="h-5 w-5 text-orange-600" />
                  <div>
                    <h4 className="font-medium text-orange-800">Enable Notifications</h4>
                    <p className="text-sm text-orange-700">
                      Allow notifications to receive real-time updates about your fleet
                    </p>
                  </div>
                </div>
                <Button onClick={handleRequestPermission} size="sm">
                  Enable
                </Button>
              </div>
            </div>
          )}

          {/* Settings Panel */}
          {showSettings && (
            <Card className="mb-4">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Notification Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-800">Trip Notifications</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="trip-updates">Trip Updates</Label>
                        <Switch
                          id="trip-updates"
                          checked={settings.tripUpdates}
                          onCheckedChange={(value) => handleSettingsUpdate('tripUpdates', value)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="completion-notifications">Trip Completion</Label>
                        <Switch
                          id="completion-notifications"
                          checked={settings.completionNotifications}
                          onCheckedChange={(value) => handleSettingsUpdate('completionNotifications', value)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="delay-notifications">Delay Alerts</Label>
                        <Switch
                          id="delay-notifications"
                          checked={settings.delayNotifications}
                          onCheckedChange={(value) => handleSettingsUpdate('delayNotifications', value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-800">Vehicle & System</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="vehicle-alerts">Vehicle Alerts</Label>
                        <Switch
                          id="vehicle-alerts"
                          checked={settings.vehicleAlerts}
                          onCheckedChange={(value) => handleSettingsUpdate('vehicleAlerts', value)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="fuel-alerts">Fuel Alerts</Label>
                        <Switch
                          id="fuel-alerts"
                          checked={settings.fuelAlerts}
                          onCheckedChange={(value) => handleSettingsUpdate('fuelAlerts', value)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="gps-alerts">GPS Alerts</Label>
                        <Switch
                          id="gps-alerts"
                          checked={settings.gpsAlerts}
                          onCheckedChange={(value) => handleSettingsUpdate('gpsAlerts', value)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="system-alerts">System Alerts</Label>
                        <Switch
                          id="system-alerts"
                          checked={settings.systemAlerts}
                          onCheckedChange={(value) => handleSettingsUpdate('systemAlerts', value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Controls */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
              >
                All ({notifications.length})
              </Button>
              <Button
                variant={filter === 'unread' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('unread')}
              >
                Unread ({unreadCount})
              </Button>
              <Button
                variant={filter === 'trip' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('trip')}
              >
                Trips
              </Button>
              <Button
                variant={filter === 'vehicle' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('vehicle')}
              >
                Vehicles
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateDemo}
                className="text-blue-600"
              >
                <Play className="h-4 w-4 mr-2" />
                Demo
              </Button>
              {unreadCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark All Read
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearAll}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            </div>
          </div>

          <Separator />

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto mt-4 space-y-3">
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-12">
                <Bell className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="font-medium text-slate-700 mb-2">
                  {filter === 'unread' ? 'No unread notifications' : 'No notifications'}
                </h3>
                <p className="text-sm text-slate-500">
                  {filter === 'unread' 
                    ? 'All caught up! No new notifications to review.' 
                    : 'Notifications will appear here when there are updates about your fleet.'
                  }
                </p>
                {notifications.length === 0 && (
                  <Button
                    variant="outline"
                    onClick={handleGenerateDemo}
                    className="mt-4"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Generate Demo Notifications
                  </Button>
                )}
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <Card 
                  key={notification.id} 
                  className={`transition-all duration-200 hover:shadow-md cursor-pointer border-l-4 ${
                    getNotificationColor(notification.type, notification.priority)
                  } ${!notification.read ? 'ring-2 ring-blue-200' : ''}`}
                  onClick={() => handleMarkAsRead(notification.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`p-2 rounded-lg ${
                          notification.priority === 'urgent' ? 'bg-red-100 text-red-600' :
                          notification.priority === 'high' ? 'bg-orange-100 text-orange-600' :
                          notification.type.includes('trip') ? 'bg-blue-100 text-blue-600' :
                          notification.type === 'vehicle_alert' ? 'bg-red-100 text-red-600' :
                          'bg-purple-100 text-purple-600'
                        }`}>
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-slate-800 truncate">
                              {notification.title}
                            </h4>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            )}
                          </div>
                          
                          <p className="text-sm text-slate-600 mb-2">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center gap-4 text-xs text-slate-500">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(new Date(notification.timestamp), 'MMM d, HH:mm')}
                            </div>
                            
                            {notification.vehicleId && (
                              <div className="flex items-center gap-1">
                                <Truck className="h-3 w-3" />
                                {notification.vehicleId}
                              </div>
                            )}
                            
                            {notification.tripId && (
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {notification.tripId}
                              </div>
                            )}
                            
                            <Badge variant="outline" className="text-xs">
                              {notification.priority}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        {notification.actionUrl && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.location.href = notification.actionUrl!;
                            }}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        )}
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNotification(notification.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

