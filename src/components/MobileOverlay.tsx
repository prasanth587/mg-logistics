import React from 'react';
import { useSidebar } from './ui/sidebar';

interface MobileOverlayProps {
  children: React.ReactNode;
}

export function MobileOverlay({ children }: MobileOverlayProps) {
  const { open, setOpen } = useSidebar();

  // Handle overlay click to close sidebar on mobile
  const handleOverlayClick = () => {
    if (window.innerWidth <= 768) {
      setOpen(false);
    }
  };

  return (
    <div className="relative w-full h-full">
      {/* Mobile Overlay */}
      {open && (
        <div 
          className="sidebar-overlay active md:hidden"
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}
      
      {/* Main Content */}
      <div className="main-content-mobile">
        {children}
      </div>
    </div>
  );
}

export default MobileOverlay;