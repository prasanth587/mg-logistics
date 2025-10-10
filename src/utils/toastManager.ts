/**
 * Toast Management Utility
 * Prevents duplicate toasts and manages toast lifecycle
 */

import { toast } from "sonner@2.0.3";

class ToastManager {
  private activeToasts = new Map<string, string | number>();

  // Show loading toast with unique key
  loading(key: string, message: string, options?: any): string | number {
    // Dismiss any existing toast with this key
    this.dismiss(key);
    
    const toastId = toast.loading(message, options);
    this.activeToasts.set(key, toastId);
    return toastId;
  }

  // Show success toast
  success(key: string, message: string, options?: any): string | number {
    // Dismiss any existing toast with this key
    this.dismiss(key);
    
    const toastId = toast.success(message, options);
    this.activeToasts.set(key, toastId);
    return toastId;
  }

  // Show error toast
  error(key: string, message: string, options?: any): string | number {
    // Dismiss any existing toast with this key
    this.dismiss(key);
    
    const toastId = toast.error(message, options);
    this.activeToasts.set(key, toastId);
    return toastId;
  }

  // Show warning toast
  warning(key: string, message: string, options?: any): string | number {
    // Dismiss any existing toast with this key
    this.dismiss(key);
    
    const toastId = toast.warning(message, options);
    this.activeToasts.set(key, toastId);
    return toastId;
  }

  // Show info toast
  info(key: string, message: string, options?: any): string | number {
    // Dismiss any existing toast with this key
    this.dismiss(key);
    
    const toastId = toast.info(message, options);
    this.activeToasts.set(key, toastId);
    return toastId;
  }

  // Dismiss toast by key
  dismiss(key: string): void {
    const toastId = this.activeToasts.get(key);
    if (toastId) {
      toast.dismiss(toastId);
      this.activeToasts.delete(key);
    }
  }

  // Dismiss all managed toasts
  dismissAll(): void {
    this.activeToasts.forEach((toastId) => {
      toast.dismiss(toastId);
    });
    this.activeToasts.clear();
  }

  // Get active toast count
  getActiveCount(): number {
    return this.activeToasts.size;
  }

  // Check if a toast key is active
  hasActiveToast(key: string): boolean {
    return this.activeToasts.has(key);
  }

  // Clear expired toast references (cleanup)
  cleanup(): void {
    // Note: This doesn't actually check if toasts are still visible
    // It's mainly for cleanup in case of stale references
    this.activeToasts.clear();
  }
}

// Create a singleton instance
export const toastManager = new ToastManager();

// Export utility functions for easy use
export const managedToast = {
  loading: (key: string, message: string, options?: any) => 
    toastManager.loading(key, message, options),
  
  success: (key: string, message: string, options?: any) => 
    toastManager.success(key, message, options),
  
  error: (key: string, message: string, options?: any) => 
    toastManager.error(key, message, options),
  
  warning: (key: string, message: string, options?: any) => 
    toastManager.warning(key, message, options),
  
  info: (key: string, message: string, options?: any) => 
    toastManager.info(key, message, options),
  
  dismiss: (key: string) => toastManager.dismiss(key),
  
  dismissAll: () => toastManager.dismissAll(),
  
  cleanup: () => toastManager.cleanup()
};

// For backwards compatibility, also export individual functions
export const {
  loading: loadingToast,
  success: successToast,
  error: errorToast,
  warning: warningToast,
  info: infoToast,
  dismiss: dismissToast,
  dismissAll: dismissAllToasts,
  cleanup: cleanupToasts
} = managedToast;

export default toastManager;