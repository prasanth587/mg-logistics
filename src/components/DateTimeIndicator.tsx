import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';

export function DateTimeIndicator() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="flex items-center gap-1 md:gap-3 date-time-mobile">
      {/* Date Display */}
      <div className="flex items-center gap-1 md:gap-2 glass-card px-2 md:px-3 py-1 md:py-1.5 rounded-lg morphing-card">
        <div className="p-0.5 md:p-1 rounded-md bg-blue-100">
          <Calendar className="h-3 w-3 md:h-3.5 md:w-3.5 text-blue-600" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-medium text-slate-700 leading-tight">
            {formatDate(currentTime)}
          </span>
        </div>
      </div>

      {/* Time Display */}
      <div className="flex items-center gap-1 md:gap-2 glass-card px-2 md:px-3 py-1 md:py-1.5 rounded-lg morphing-card">
        <div className="p-0.5 md:p-1 rounded-md bg-green-100">
          <Clock className="h-3 w-3 md:h-3.5 md:w-3.5 text-green-600" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-medium text-slate-700 leading-tight">
            {formatTime(currentTime)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default DateTimeIndicator;