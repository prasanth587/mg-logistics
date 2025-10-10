/**
 * Date utilities for MG Logistics
 * Simple date formatting functions
 */

export function format(date: Date, formatString: string): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  // Simple format mapping
  const formats = {
    'MMM d, HH:mm': `${getMonthShort(month)} ${day}, ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`,
    'yyyy-MM-dd': `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`,
    'dd/MM/yyyy': `${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}/${year}`,
    'HH:mm:ss': `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
    'HH:mm': `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
  };

  return formats[formatString as keyof typeof formats] || date.toISOString();
}

function getMonthShort(month: number): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[month - 1] || 'Jan';
}

export function formatDistance(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return format(date, 'MMM d, HH:mm');
}