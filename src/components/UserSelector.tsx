import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { 
  User, 
  Settings, 
  Crown, 
  Shield,
  UserCheck 
} from "lucide-react";
import { getUserRole, getRoleName, getRoleBadgeColor } from "../utils/rolePermissions";

interface UserOption {
  value: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: string;
}

interface UserSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
  currentUser?: {
    name: string;
    email: string;
  } | null;
  required?: boolean;
  label?: string;
  className?: string;
  disabled?: boolean;
}

export function UserSelector({ 
  value, 
  onValueChange, 
  currentUser, 
  required = false,
  label = "Closed By",
  className = "",
  disabled = false
}: UserSelectorProps) {
  
  // Get current user's role information
  const userRole = currentUser ? getUserRole(currentUser.email) : 'supervisor';
  const userRoleName = getRoleName(userRole);
  const roleBadgeColor = getRoleBadgeColor(userRole);

  // Define user options
  const userOptions: UserOption[] = [
    {
      value: "supervisor",
      label: "Supervisor",
      description: "Operations management level access",
      icon: <User className="h-4 w-4" />,
      badge: "Supervisor",
      badgeColor: "bg-green-100 text-green-700 border-green-200"
    },
    {
      value: "super admin",
      label: "Super Admin",
      description: "Full system administrator access",
      icon: <Crown className="h-4 w-4" />,
      badge: "Super Administrator",
      badgeColor: "bg-purple-100 text-purple-700 border-purple-200"
    },
    {
      value: "admin",
      label: "Admin",
      description: "Administrative access level",
      icon: <Shield className="h-4 w-4" />,
      badge: "Administrator",
      badgeColor: "bg-blue-100 text-blue-700 border-blue-200"
    }
  ];

  const selectedOption = userOptions.find(option => option.value === value);

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <Label className={`form-label ${required ? 'form-label-required' : ''}`}>
          {label}
        </Label>
      )}
      
      <Select 
        value={value} 
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger className="form-select">
          <SelectValue>
            {selectedOption && (
              <div className="flex items-center gap-2">
                {selectedOption.icon}
                <span className="font-medium">{selectedOption.label}</span>
                {selectedOption.badge && (
                  <Badge className={`${selectedOption.badgeColor} text-xs px-2 py-0.5`}>
                    {selectedOption.badge}
                  </Badge>
                )}
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {userOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  {option.icon}
                  <div className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </div>
                </div>
                {option.badge && (
                  <Badge className={`${option.badgeColor} text-xs px-2 py-0.5 ml-2`}>
                    {option.badge}
                  </Badge>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Additional info for current selection */}
      {selectedOption && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
          {selectedOption.icon}
          <span>
            {selectedOption.label === "Supervisor" 
              ? "Trip will be closed by operations management personnel"
              : selectedOption.label === "Super Admin"
              ? "Trip will be closed by system administrator"
              : selectedOption.label === "Admin"
              ? "Trip will be closed by administrative personnel"
              : "Trip will be closed by selected role"
            }
          </span>
        </div>
      )}
    </div>
  );
}

// Helper component for displaying user info in trip history
export function UserInfo({ 
  closedBy, 
  closedAt,
  className = "" 
}: { 
  closedBy: string; 
  closedAt?: any;
  className?: string;
}) {
  const isSystemUser = closedBy === "System User";
  const isSupervisor = closedBy === "supervisor";
  const isSuperAdmin = closedBy === "super admin";
  const isAdmin = closedBy === "admin";
  const isCurrentUser = closedBy !== "System User" && !isSupervisor && !isSuperAdmin && !isAdmin && closedBy.includes("@");
  
  // Parse user info if it's current user format
  let userName = closedBy;
  let userEmail = "";
  let userRole = "";
  
  if (isCurrentUser && closedBy.includes("(") && closedBy.includes(")")) {
    const match = closedBy.match(/^(.+?)\s*\((.+?)\)$/);
    if (match) {
      userName = match[1].trim();
      userEmail = match[2].trim();
      userRole = getRoleName(getUserRole(userEmail));
    }
  } else if (isSupervisor) {
    userName = "Supervisor";
    userRole = "Supervisor";
  } else if (isSuperAdmin) {
    userName = "Super Admin";
    userRole = "Super Administrator";
  } else if (isAdmin) {
    userName = "Admin";
    userRole = "Administrator";
  }

  const formatDate = (date: any) => {
    if (!date) return "Unknown";
    
    try {
      const dateObj = date.seconds ? new Date(date.seconds * 1000) : new Date(date);
      return dateObj.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return "Invalid Date";
    }
  };

  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex items-center gap-2">
        {isSystemUser ? (
          <Settings className="h-4 w-4 text-gray-500" />
        ) : isSupervisor ? (
          <User className="h-4 w-4 text-green-500" />
        ) : isSuperAdmin ? (
          <Crown className="h-4 w-4 text-purple-500" />
        ) : isAdmin ? (
          <Shield className="h-4 w-4 text-blue-500" />
        ) : (
          <User className="h-4 w-4 text-blue-500" />
        )}
        <span className="font-medium text-sm">
          {isSystemUser ? "System User" : userName}
        </span>
        {userRole && (
          <Badge className={`${
            isSupervisor ? "bg-green-100 text-green-700 border-green-200" :
            isSuperAdmin ? "bg-purple-100 text-purple-700 border-purple-200" :
            isAdmin ? "bg-blue-100 text-blue-700 border-blue-200" :
            userEmail ? getRoleBadgeColor(getUserRole(userEmail)) : "bg-gray-100 text-gray-700 border-gray-200"
          } text-xs px-2 py-0.5`}>
            {userRole}
          </Badge>
        )}
      </div>
      
      {userEmail && (
        <div className="text-xs text-muted-foreground ml-6">
          {userEmail}
        </div>
      )}
      
      {closedAt && (
        <div className="text-xs text-muted-foreground ml-6">
          Closed on {formatDate(closedAt)}
        </div>
      )}
    </div>
  );
}

// Quick selector for common scenarios
export function QuickUserSelector({
  onSelect,
  currentUser,
  className = ""
}: {
  onSelect: (user: string) => void;
  currentUser?: { name: string; email: string } | null;
  className?: string;
}) {
  return (
    <div className={`flex gap-2 flex-wrap ${className}`}>
      <button
        onClick={() => onSelect("supervisor")}
        className="flex items-center gap-2 px-3 py-2 border border-green-200 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
      >
        <User className="h-4 w-4" />
        <span className="text-sm font-medium">Supervisor</span>
        <Badge className="bg-green-100 text-green-700 border-green-200 text-xs px-2 py-0.5">
          Supervisor
        </Badge>
      </button>
      
      <button
        onClick={() => onSelect("super admin")}
        className="flex items-center gap-2 px-3 py-2 border border-purple-200 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
      >
        <Crown className="h-4 w-4" />
        <span className="text-sm font-medium">Super Admin</span>
        <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs px-2 py-0.5">
          Super Administrator
        </Badge>
      </button>
      
      <button
        onClick={() => onSelect("admin")}
        className="flex items-center gap-2 px-3 py-2 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
      >
        <Shield className="h-4 w-4" />
        <span className="text-sm font-medium">Admin</span>
        <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs px-2 py-0.5">
          Administrator
        </Badge>
      </button>
    </div>
  );
}