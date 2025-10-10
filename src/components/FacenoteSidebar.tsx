import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "./ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import {
  LayoutDashboard,
  Truck,
  Users,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  MapPin,
  Route,
  Clock,
  FileText,
  Building,
  Container,
  History,
  BarChart3,
  Gamepad2,

  ChevronDown,
  UserCheck,
  ShieldCheck,
  CheckCircle,
  Crown,
  Shield,
  UserCog,
  Eye,

} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import mgLogo from 'figma:asset/09d245850a267ab132110087d8fa42d9ecf5a2cd.png';
import { 
  getUserRole, 
  isSectionVisible, 
  getRoleName, 
  getRoleBadgeColor,
  type UserRole 
} from "../utils/rolePermissions";

interface User {
  email: string;
  name: string;
  role: string;
}

interface FacenoteSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  user?: User | null;
}

export function FacenoteSidebar({ activeSection, onSectionChange, user }: FacenoteSidebarProps) {
  const { open } = useSidebar();
  const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({});
  
  // Get user role and permissions
  const userRole: UserRole = user ? getUserRole(user.email) : 'supervisor';
  const userRoleName = getRoleName(userRole);
  const roleBadgeColor = getRoleBadgeColor(userRole);

  const allMenuSections = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      expandable: false,
    },
    {
      id: "operations",
      label: "Operations",
      icon: Truck,
      expandable: true,
      items: [
        {
          id: "load-points",
          label: "Load Points",
          icon: MapPin,
        },
        {
          id: "trips",
          label: "Trip Management",
          icon: Route,
        },
        {
          id: "close-trip",
          label: "Close Trip",
          icon: CheckCircle,
        },
      ]
    },
    {
      id: "data-management",
      label: "Data Management", 
      icon: Users,
      expandable: true,
      items: [
        {
          id: "manage-vendors",
          label: "Vendors",
          icon: Building,
        },
        {
          id: "manage-customers",
          label: "Customers",
          icon: Users,
        },

        {
          id: "branch",
          label: "Branches",
          icon: Building,
        },
      ]
    },
    {
      id: "reports",
      label: "Reports & Analytics",
      icon: BarChart3,
      expandable: true,
      items: [
        {
          id: "history",
          label: "Trip History",
          icon: History,
        },
        {
          id: "insights",
          label: "Analytics",
          icon: BarChart3,
        },
        {
          id: "documents",
          label: "Documents",
          icon: FileText,
        },
      ]
    },
    {
      id: "admin",
      label: "Administration",
      icon: Settings,
      expandable: true,
      items: [
        {
          id: "user-management",
          label: "User Management",
          icon: UserCheck,
        },
        {
          id: "settings",
          label: "Settings",
          icon: Settings,
        },
      ]
    },
  ];

  // Filter menu sections based on user role
  const menuSections = allMenuSections.filter(section => 
    isSectionVisible(userRole, section.id)
  );

  const handleItemClick = (itemId: string) => {
    onSectionChange(itemId);
  };

  const handleSectionClick = (section: any) => {
    if (section.action) {
      onSectionChange(section.action);
    } else {
      onSectionChange(section.id);
    }
  };

  const toggleSection = (sectionId: string) => {
    setOpenSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  return (
    <Sidebar 
      variant="sidebar" 
      collapsible="icon"
      className="border-r-0 facenote-sidebar sidebar-mobile"
    >
      {/* Header with Logo and User Profile */}
      <SidebarHeader className="facenote-header">
        <div className="flex items-center justify-center px-4 py-6 group-data-[collapsible=icon]:px-2">
          {/* Logo Section - Full Size */}
          <div className="flex items-center gap-3 group-data-[collapsible=icon]:hidden">
            <img 
              src={mgLogo} 
              alt="MG Logistics" 
              className="w-12 h-12 object-contain"
            />
            <div className="flex flex-col">
              <h1 className="facenote-brand-title text-xl font-bold">MG Logistics</h1>
              <span className="text-white/70 text-xs">Transport Solutions</span>
            </div>
          </div>
          
          {/* Collapsed state - show logo icon */}
          <div className="group-data-[collapsible=icon]:block hidden">
            <img 
              src={mgLogo} 
              alt="MG" 
              className="w-8 h-8 object-contain"
            />
          </div>
        </div>

        {/* User Profile Section */}
        <div className="px-4 pb-6 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:pb-4">
          <div className="facenote-profile-section group-data-[collapsible=icon]:justify-center">
            <Avatar className="h-10 w-10 border-2 border-white/20 avatar">
              <AvatarImage src="/placeholder-avatar.jpg" />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                {user ? user.name.split(' ').map(n => n[0]).join('') : 'MG'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col flex-1 group-data-[collapsible=icon]:hidden">
              <span className="text-white font-medium text-sm">
                {user ? user.name : 'Guest User'}
              </span>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={`${roleBadgeColor} text-white text-xs px-2 py-0.5 border-0 font-semibold`}>
                  {userRole === 'superadmin' && <Crown className="w-3 h-3 mr-1" />}
                  {userRole === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                  {userRole === 'supervisor' && <UserCog className="w-3 h-3 mr-1" />}
                  {userRoleName}
                </Badge>
              </div>
            </div>
            <ChevronDown className="h-4 w-4 text-white/70 group-data-[collapsible=icon]:hidden" />
          </div>
        </div>

        {/* Menu Label */}
        <div className="px-4 pb-4 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:pb-2">
          <p className="facenote-menu-label">
            MENU
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent className="facenote-content">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">
              {menuSections.map((section, index) => (
                <div key={section.id}>
                  {index > 0 && (
                    <div className="my-3 group-data-[collapsible=icon]:hidden">
                      <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mx-2"></div>
                    </div>
                  )}
                <SidebarMenuItem>
                  {!section.expandable ? (
                    <SidebarMenuButton
                      isActive={activeSection === section.id || activeSection === section.action}
                      onClick={() => handleSectionClick(section)}
                      tooltip={section.label}
                      className={`
                        facenote-menu-item
                        ${activeSection === section.id ? 'facenote-active' : 'facenote-inactive'}
                      `}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className="relative">
                          <section.icon className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-white font-medium group-data-[collapsible=icon]:hidden">
                          {section.label}
                        </span>
                      </div>
                    </SidebarMenuButton>
                  ) : (
                    <Collapsible
                      open={openSections[section.id]}
                      onOpenChange={() => toggleSection(section.id)}
                    >
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          tooltip={section.label}
                          className={`
                            facenote-menu-item
                            ${openSections[section.id] ? 'facenote-section-open' : 'facenote-inactive'}
                          `}
                        >
                          <div className="flex items-center gap-3 w-full">
                            <div className="relative">
                              <section.icon className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-white font-medium group-data-[collapsible=icon]:hidden">
                              {section.label}
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 text-white/70 ml-auto transition-transform duration-300 group-data-[collapsible=icon]:hidden ${
                                openSections[section.id] ? "rotate-180" : ""
                              }`}
                            />
                          </div>
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="group-data-[collapsible=icon]:hidden">
                        <SidebarMenuSub className="ml-6 mt-1 space-y-1 pl-3 relative facenote-submenu-border">
                          <div className="absolute left-0 top-0 w-0.5 h-full bg-gradient-to-b from-blue-400 via-purple-400 to-blue-400 rounded-full opacity-80"></div>
                          {section.items?.map((item) => (
                            <SidebarMenuSubItem key={item.id}>
                              <SidebarMenuSubButton
                                isActive={activeSection === item.id}
                                onClick={() => handleItemClick(item.id)}
                                className={`
                                  facenote-submenu-item
                                  ${activeSection === item.id ? 'facenote-submenu-active' : 'facenote-submenu-inactive'}
                                `}
                              >
                                <div className="flex items-center gap-3 w-full">
                                  <div className="relative">
                                    <item.icon className="h-4 w-4 text-white/80" />
                                  </div>
                                  <span className="text-white/80 font-medium text-sm">
                                    {item.label}
                                  </span>
                                  {activeSection === item.id && (
                                    <div className="ml-auto h-1.5 w-1.5 bg-white rounded-full shadow-sm"></div>
                                  )}
                                </div>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </Collapsible>
                  )}
                </SidebarMenuItem>
                </div>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="facenote-footer">
        {/* Logout - Available to ALL authenticated users regardless of role */}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={`Log Out (${userRoleName})`}
              className={`facenote-menu-item ${activeSection === 'logout' ? 'facenote-active' : 'facenote-inactive'}`}
              onClick={() => handleItemClick("logout")}
            >
              <div className="flex items-center gap-3 w-full">
                <div className="relative">
                  <LogOut className="h-5 w-5 text-white" />
                </div>
                <span className="text-white font-medium group-data-[collapsible=icon]:hidden">
                  Log Out
                </span>
                {user && (
                  <div className="ml-auto group-data-[collapsible=icon]:hidden">
                    <Badge className={`${roleBadgeColor} text-white text-xs px-2 py-0.5 border-0`}>
                      {userRole.toUpperCase()}
                    </Badge>
                  </div>
                )}
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}