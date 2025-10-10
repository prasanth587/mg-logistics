import React, { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { CheckCircle, Activity, AlertCircle, Wifi } from 'lucide-react';

interface PerformanceStatus {
  status: 'excellent' | 'good' | 'acceptable' | 'slow' | 'error';
  latency: number;
  message: string;
  color: string;
  icon: React.ComponentType<any>;
}

export function FirebasePerformanceIndicator() {
  const [performance, setPerformance] = useState<PerformanceStatus>({
    status: 'good',
    latency: 0,
    message: 'Checking connection...',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    icon: Activity
  });

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    checkPerformance();
    
    // Check every 30 seconds
    const interval = setInterval(checkPerformance, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkPerformance = async () => {
    try {
      const { quickHealthCheck } = await import('../utils/firebase/healthChecker');
      
      const startTime = Date.now();
      const healthResult = await quickHealthCheck();
      const endTime = Date.now();
      const latency = endTime - startTime;

      let status: PerformanceStatus;

      if (!healthResult.isHealthy) {
        status = {
          status: 'error',
          latency,
          message: 'Connection issues detected',
          color: 'bg-red-100 text-red-700 border-red-200',
          icon: AlertCircle
        };
        setIsVisible(true);
      } else if (latency < 2000) {
        status = {
          status: 'excellent',
          latency,
          message: 'Excellent performance',
          color: 'bg-green-100 text-green-700 border-green-200',
          icon: CheckCircle
        };
        setIsVisible(false); // Hide when excellent
      } else if (latency < 5000) {
        status = {
          status: 'good',
          latency,
          message: 'Good performance',
          color: 'bg-green-100 text-green-700 border-green-200',
          icon: CheckCircle
        };
        setIsVisible(false); // Hide when good
      } else if (latency < 8000) {
        status = {
          status: 'acceptable',
          latency,
          message: 'Normal Firebase latency',
          color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
          icon: Wifi
        };
        setIsVisible(false); // Hide when acceptable (this is normal)
      } else {
        status = {
          status: 'slow',
          latency,
          message: 'Slower than usual',
          color: 'bg-orange-100 text-orange-700 border-orange-200',
          icon: Activity
        };
        setIsVisible(true); // Show when actually slow
      }

      setPerformance(status);
    } catch (error) {
      setPerformance({
        status: 'error',
        latency: 0,
        message: 'Unable to check performance',
        color: 'bg-red-100 text-red-700 border-red-200',
        icon: AlertCircle
      });
      setIsVisible(true);
    }
  };

  // Only show if there's an actual issue or during initial check
  if (!isVisible && performance.status !== 'error') {
    return null;
  }

  const Icon = performance.icon;

  return (
    <Card className="glass-card border-0 shadow-sm mb-4">
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4" />
            <span className="text-sm font-medium">Firebase Performance</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={performance.color}>
              {performance.message}
            </Badge>
            {performance.latency > 0 && (
              <span className="text-xs text-gray-500">
                {performance.latency}ms
              </span>
            )}
          </div>
        </div>
        
        {performance.status === 'slow' && (
          <p className="text-xs text-gray-600 mt-2">
            Response times are higher than usual. This may be temporary due to network conditions or Firebase load.
          </p>
        )}
        
        {performance.status === 'acceptable' && (
          <p className="text-xs text-gray-600 mt-2">
            Performance is within normal range for Firebase. All features are fully functional.
          </p>
        )}
      </CardContent>
    </Card>
  );
}