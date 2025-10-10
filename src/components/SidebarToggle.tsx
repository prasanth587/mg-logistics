import { useState } from "react";
import { Button } from "./ui/button";
import { Menu, PanelLeftClose, PanelLeftOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { useSidebar } from "./ui/sidebar";

export function SidebarToggle() {
  const { open, setOpen, openMobile, setOpenMobile, isMobile } = useSidebar();
  const [isAnimating, setIsAnimating] = useState(false);

  const handleToggle = () => {
    setIsAnimating(true);
    if (isMobile) {
      setOpenMobile(!openMobile);
    } else {
      setOpen(!open);
    }
    setTimeout(() => setIsAnimating(false), 300);
  };

  const isOpen = isMobile ? openMobile : open;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      className={`
        relative h-12 w-12 rounded-xl transition-all duration-300 ease-out morphing-card
        ${isOpen 
          ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg neon-glow' 
          : 'glass-card text-slate-700 hover:text-slate-900 hover:bg-white/80'
        }
        ${isAnimating ? 'scale-95' : ''}
      `}
      aria-label={isOpen ? "Hide sidebar" : "Show sidebar"}
    >
      <div className="relative">
        {isOpen ? (
          <ChevronLeft className="h-6 w-6 transition-transform duration-300" />
        ) : (
          <ChevronRight className="h-6 w-6 transition-transform duration-300" />
        )}
        <div className="absolute inset-0 rounded-xl holographic pointer-events-none opacity-50"></div>
      </div>
    </Button>
  );
}

export function SidebarToggleCompact() {
  const { open, setOpen, openMobile, setOpenMobile, isMobile } = useSidebar();

  const handleToggle = () => {
    if (isMobile) {
      setOpenMobile(!openMobile);
    } else {
      setOpen(!open);
    }
  };

  const isOpen = isMobile ? openMobile : open;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleToggle}
      className="h-8 w-8 p-0 glass-card morphing-card transition-colors duration-200"
      aria-label={isOpen ? "Hide sidebar" : "Show sidebar"}
    >
      <Menu className="h-4 w-4 text-slate-600" />
    </Button>
  );
}