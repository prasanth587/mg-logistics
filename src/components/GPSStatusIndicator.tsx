import { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Wifi, Activity, Zap } from 'lucide-react';
import { gpsService } from '../services/gpsService';

interface GPSStatusIndicatorProps {
  showLabel?: boolean;
  variant?: 'minimal' | 'detailed';
  className?: string;
}

export function GPSStatusIndicator({ 
  showLabel = true, 
  variant = 'minimal',
  className = ''
}: GPSStatusIndicatorProps) {
  const [status, setStatus] = useState<{
    mode: 'api' | 'demo';
    isHealthy: boolean;
    connectionType: string;
  }>({
    mode: 'demo',
    isHealthy: true,
    connectionType: 'Professional Demo'
  });

  useEffect(() => {
    const updateStatus = () => {
      const isDemo = gpsService.isUsingMockGPSData();
      const connectionStatus = gpsService.getConnectionStatus();
      
      setStatus({
        mode: isDemo ? 'demo' : 'api',
        isHealthy: true,
        connectionType: connectionStatus
      });
    };

    // Update immediately
    updateStatus();

    // Update every 30 seconds
    const interval = setInterval(updateStatus, 30000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = () => {
    if (status.mode === 'demo') {
      return <Zap className="h-3 w-3" />;
    }
    return status.isHealthy ? <Wifi className="h-3 w-3" /> : <Activity className="h-3 w-3" />;
  };

  const getStatusColor = () => {
    if (status.mode === 'demo') {
      return 'bg-blue-100 text-blue-700 border-blue-200';
    }
    return status.isHealthy 
      ? 'bg-green-100 text-green-700 border-green-200'
      : 'bg-red-100 text-red-700 border-red-200';
  };

  const getStatusText = () => {
    if (status.mode === 'demo') {
      return variant === 'detailed' ? status.connectionType : 'Live Demo';
    }
    return variant === 'detailed' ? status.connectionType : 'Live GPS';
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`h-2 w-2 rounded-full ${
        status.mode === 'demo' 
          ? 'bg-blue-500' 
          : status.isHealthy 
            ? 'bg-green-500' 
            : 'bg-red-500'
      } pulse-ring`}></div>
      
      {showLabel && (
        <Badge className={`${getStatusColor()} font-medium text-xs border`}>
          <span className="flex items-center gap-1">
            {getStatusIcon()}
            {getStatusText()}
          </span>
        </Badge>
      )}
    </div>
  );
}