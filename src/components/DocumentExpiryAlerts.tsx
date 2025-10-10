import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { 
  AlertTriangle,
  FileX2,
  Clock,
  Eye,
  EyeOff,
  RefreshCw,
  Calendar,
  Building,
  Truck,
  CheckCircle2,
  AlertCircle,
  Info
} from 'lucide-react';
import { documentExpiryService, type ExpiryAlert, type DocumentExpiryInfo } from '../services/documentExpiryService';
import { toast } from 'sonner@2.0.3';

interface DocumentExpiryAlertsProps {
  onClose?: () => void;
  showHeader?: boolean;
  maxHeight?: string;
}

export function DocumentExpiryAlerts({ 
  onClose, 
  showHeader = true, 
  maxHeight = "400px" 
}: DocumentExpiryAlertsProps) {
  const [alerts, setAlerts] = useState<ExpiryAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');

  // Load alerts on component mount
  useEffect(() => {
    loadAlerts();
    
    // Set up interval to refresh alerts every 5 minutes
    const interval = setInterval(loadAlerts, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      // Get current alerts from the service
      const currentAlerts = documentExpiryService.getAllAlerts();
      setAlerts(currentAlerts);
    } catch (error) {
      console.error('Error loading expiry alerts:', error);
      toast.error('Failed to load document expiry alerts');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await documentExpiryService.forceRefresh();
      await loadAlerts();
    } catch (error) {
      console.error('Error refreshing alerts:', error);
      toast.error('Failed to refresh alerts');
    } finally {
      setRefreshing(false);
    }
  };

  const handleMarkAsRead = (alertId: string) => {
    documentExpiryService.markAlertAsRead(alertId);
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, isRead: true } : alert
    ));
  };

  const handleMarkAllAsRead = () => {
    documentExpiryService.markAllAlertsAsRead();
    setAlerts(prev => prev.map(alert => ({ ...alert, isRead: true })));
    toast.success('All alerts marked as read');
  };

  const filteredAlerts = filter === 'all' 
    ? alerts 
    : alerts.filter(alert => alert.type === filter);

  const getUrgencyIcon = (urgency: 'critical' | 'warning' | 'info') => {
    switch (urgency) {
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'info':
        return <Info className="h-4 w-4 text-blue-600" />;
    }
  };

  const getUrgencyColor = (urgency: 'critical' | 'warning' | 'info') => {
    switch (urgency) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'info':
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getTimeColor = (daysUntilExpiry: number) => {
    if (daysUntilExpiry <= 0) return 'text-red-600 font-bold';
    if (daysUntilExpiry <= 7) return 'text-red-600 font-semibold';
    if (daysUntilExpiry <= 30) return 'text-yellow-600 font-medium';
    return 'text-blue-600';
  };

  const formatTimeUntilExpiry = (daysUntilExpiry: number) => {
    if (daysUntilExpiry <= 0) return 'EXPIRED';
    if (daysUntilExpiry === 1) return 'Expires Tomorrow';
    return `${daysUntilExpiry} days remaining`;
  };

  const summary = documentExpiryService.getExpirySummary();

  if (loading && alerts.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-6 text-center">
          <div className="flex items-center justify-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Loading document expiry alerts...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full border-0 shadow-none">
      {showHeader && (
        <CardHeader className="pb-4 px-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100">
                <FileX2 className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <CardTitle className="text-lg font-semibold">Document Expiry Alerts</CardTitle>
                <p className="text-sm text-gray-500 mt-1">Monitor document expiration dates and renewal requirements</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 font-medium"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              {onClose && (
                <Button variant="outline" size="sm" onClick={onClose} className="font-medium">
                  Close
                </Button>
              )}
            </div>
          </div>

          {/* Summary Stats */}
          <div className="flex items-center justify-between mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Badge className="bg-red-100 text-red-800 border-red-200 text-sm px-3 py-1 font-medium">
                {summary.critical} Critical
              </Badge>
              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 text-sm px-3 py-1 font-medium">
                {summary.warning} Warning
              </Badge>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-sm px-3 py-1 font-medium">
                {summary.info} Info
              </Badge>
            </div>
            {summary.total > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMarkAllAsRead}
                className="text-sm font-medium hover:bg-white"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Mark All Read
              </Button>
            )}
          </div>

          {/* Filter Buttons */}
          <div className="flex items-center gap-3 mt-4">
            <span className="text-sm font-medium text-gray-700">Filter by urgency:</span>
            <div className="flex items-center gap-2">
              {(['all', 'critical', 'warning', 'info'] as const).map((filterType) => (
                <Button
                  key={filterType}
                  variant={filter === filterType ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter(filterType)}
                  className="text-sm capitalize font-medium"
                >
                  {filterType === 'all' ? 'All Alerts' : filterType}
                  {filterType !== 'all' && (
                    <Badge className="ml-2 text-xs" variant="secondary">
                      {summary[filterType]}
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
      )}

      <CardContent className="p-0">
        {filteredAlerts.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <div className="p-4 rounded-full bg-gray-100 w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <FileX2 className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3">No Document Expiry Alerts</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
              {filter === 'all' 
                ? 'All documents are up to date! No expiry alerts at this time.' 
                : `No ${filter} alerts found. Try adjusting the filter or refreshing the data.`}
            </p>
          </div>
        ) : (
          <ScrollArea style={{ maxHeight: maxHeight === "none" ? "100%" : maxHeight }}>
            <div className="grid grid-cols-1 gap-4" style={{ padding: '1rem 0' }}>
              {filteredAlerts.map((alert, index) => (
                <AlertItem
                  key={alert.id}
                  alert={alert}
                  isLast={index === filteredAlerts.length - 1}
                  onMarkAsRead={() => handleMarkAsRead(alert.id)}
                />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

interface AlertItemProps {
  alert: ExpiryAlert;
  isLast: boolean;
  onMarkAsRead: () => void;
}

function AlertItem({ alert, isLast, onMarkAsRead }: AlertItemProps) {
  const { documentInfo } = alert;
  
  const getUrgencyIcon = (urgency: 'critical' | 'warning' | 'info') => {
    switch (urgency) {
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'info':
        return <Info className="h-4 w-4 text-blue-600" />;
    }
  };

  const getUrgencyColor = (urgency: 'critical' | 'warning' | 'info') => {
    switch (urgency) {
      case 'critical':
        return 'bg-red-50 border-l-red-500';
      case 'warning':
        return 'bg-yellow-50 border-l-yellow-500';
      case 'info':
        return 'bg-blue-50 border-l-blue-500';
    }
  };

  const getTimeColor = (daysUntilExpiry: number) => {
    if (daysUntilExpiry <= 0) return 'text-red-600 font-bold';
    if (daysUntilExpiry <= 7) return 'text-red-600 font-semibold';
    if (daysUntilExpiry <= 30) return 'text-yellow-600 font-medium';
    return 'text-blue-600';
  };

  const formatTimeUntilExpiry = (daysUntilExpiry: number) => {
    if (daysUntilExpiry <= 0) return 'EXPIRED';
    if (daysUntilExpiry === 1) return 'Expires Tomorrow';
    return `${daysUntilExpiry} days remaining`;
  };

  return (
    <div 
      className={`relative border-l-4 rounded-lg transition-all duration-300 hover:shadow-lg border border-gray-200 bg-white ${
        getUrgencyColor(alert.type)
      } ${!alert.isRead ? 'shadow-md' : 'opacity-95'} w-full`}
      style={{ 
        padding: '1rem 1.25rem',
        marginBottom: '0.75rem',
        minHeight: 'auto'
      }}
    >
      {/* Unread indicator */}
      {!alert.isRead && (
        <div className="absolute top-4 right-4 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
      )}

      <div className="flex items-start justify-between w-full gap-4">
        {/* Left Section - Icon + Document Info */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Icon */}
          <div className="flex-shrink-0 p-2 rounded-lg bg-white shadow-sm mt-1">
            {getUrgencyIcon(alert.type)}
          </div>

          {/* Document Info */}
          <div className="flex-1 min-w-0">
            {/* Document name and type */}
            <div className="flex items-center gap-3 mb-3">
              <h4 className="font-semibold text-gray-900 text-sm leading-tight flex items-center gap-2">
                {alert.type === 'critical' && <span className="text-red-500">🔴</span>} 
                {alert.type === 'warning' && <span className="text-yellow-500">⚠️</span>} 
                {alert.type === 'info' && <span className="text-blue-500">ℹ️</span>} 
                <span>{documentInfo.fileName}</span>
              </h4>
              <Badge variant="outline" className="text-xs font-medium px-2 py-1 whitespace-nowrap">
                {documentInfo.documentType}
              </Badge>
            </div>

            {/* Vendor and vehicle info */}
            <div className="flex items-center gap-4 text-xs text-gray-600 mb-3">
              <div className="flex items-center gap-1.5">
                <Building className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="font-medium">{documentInfo.vendorName}</span>
              </div>
              {documentInfo.vehicleInfo && (
                <div className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="font-medium">
                    {documentInfo.vehicleInfo.vehicleNumber}
                  </span>
                </div>
              )}
            </div>

            {/* Expiry info */}
            <div className="flex items-center gap-6 text-sm mb-3">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                <span className="text-gray-600 font-medium whitespace-nowrap">
                  Expires: {documentInfo.expiryDate.toLocaleDateString()}
                </span>
              </div>
              <div className={`flex items-center gap-1.5 ${getTimeColor(documentInfo.daysUntilExpiry)}`}>
                <Clock className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="font-semibold whitespace-nowrap">
                  {formatTimeUntilExpiry(documentInfo.daysUntilExpiry)}
                </span>
              </div>
            </div>

            {/* Alert message */}
            <div className="text-xs text-gray-700 bg-gray-50 rounded-md border border-gray-200 p-2.5 mb-3">
              <div className="font-medium mb-1 text-gray-800">Alert Details:</div>
              <div className="leading-relaxed">{alert.message}</div>
            </div>

            {/* Timestamp */}
            <div className="text-xs text-gray-500 font-medium">
              Alert created: {alert.createdAt.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Right Section - Action Button */}
        <div className="flex-shrink-0">
          {!alert.isRead ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onMarkAsRead}
              className="text-xs p-2 h-auto hover:bg-blue-50 hover:text-blue-600 rounded-md"
              title="Mark as read"
            >
              <Eye className="h-4 w-4" />
            </Button>
          ) : (
            <div className="text-xs text-gray-400 p-2" title="Already read">
              <EyeOff className="h-4 w-4" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DocumentExpiryAlerts;