/**
 * Role-based Access Control System for MG Logistics
 * Defines permissions for different user roles
 * 
 * IMPORTANT: LOGOUT ACCESS POLICY
 * ===============================
 * ALL authenticated users (superadmin, admin, supervisor) have FULL access to logout functionality.
 * This is a universal permission that cannot be restricted - every logged-in user must be able to sign out.
 */

export type UserRole = 'superadmin' | 'admin' | 'supervisor';

export interface Permission {
  read: boolean;
  write: boolean;
  delete: boolean;
}

export interface RolePermissions {
  dashboard: Permission;
  operations: Permission;
  dataManagement: Permission;
  reports: Permission;
  administration: Permission;
}

/**
 * User information mapping
 */
export interface UserInfo {
  name: string;
  email: string;
  role: UserRole;
  displayName: string;
}

/**
 * Role definitions with email mappings
 * All authenticated users have access to logout functionality
 */
export const ROLE_MAPPINGS: Record<string, UserRole> = {
  'superadmin@gmail.com': 'superadmin',  // Full system access + logout
  'admin@gmail.com': 'admin',            // Everything except dashboard + logout (PRIMARY ADMIN EMAIL)
  'admin@gail.com': 'admin',             // Everything except dashboard + logout (BACKUP ADMIN EMAIL)  
  'supervisor@gmail.com': 'supervisor'   // Operations and data management only + logout
};

/**
 * User display names mapping
 */
export const USER_DISPLAY_NAMES: Record<string, string> = {
  'superadmin@gmail.com': 'Super Administrator',
  'admin@gmail.com': 'System Administrator', 
  'admin@gail.com': 'Backup Administrator',
  'supervisor@gmail.com': 'Operations Supervisor'
};

/**
 * Permission definitions for each role
 */
export const PERMISSIONS: Record<UserRole, RolePermissions> = {
  superadmin: {
    dashboard: { read: true, write: true, delete: true },
    operations: { read: true, write: true, delete: true },
    dataManagement: { read: true, write: true, delete: true },
    reports: { read: true, write: true, delete: true },
    administration: { read: true, write: true, delete: true }
  },
  admin: {
    dashboard: { read: false, write: false, delete: false }, // No dashboard access
    operations: { read: true, write: true, delete: true },
    dataManagement: { read: true, write: true, delete: true },
    reports: { read: true, write: true, delete: true },
    administration: { read: true, write: true, delete: true }
  },
  supervisor: {
    dashboard: { read: false, write: false, delete: false },
    operations: { read: true, write: true, delete: false }, // Can view and edit but not delete
    dataManagement: { read: true, write: true, delete: false }, // Full access to data management
    reports: { read: false, write: false, delete: false }, // NO ACCESS to reports/documents
    administration: { read: false, write: false, delete: false }
  }
};

/**
 * Section visibility based on role
 * NOTE: Logout is available to ALL authenticated users regardless of role
 */
export const SECTION_VISIBILITY: Record<UserRole, string[]> = {
  superadmin: [
    'dashboard',
    'operations', 
    'data-management', 
    'reports', 
    'admin'
  ],
  admin: [
    'operations', 
    'data-management', 
    'reports', 
    'admin'
  ],
  supervisor: [
    'operations',
    'data-management'
  ]
};

/**
 * Get user role from email (supports both system and custom users)
 */
export function getUserRole(email: string): UserRole {
  const userEmail = email.toLowerCase();
  
  // First check system users
  const systemRole = ROLE_MAPPINGS[userEmail];
  if (systemRole) {
    return systemRole;
  }
  
  // Then check custom users
  try {
    const savedUsers = localStorage.getItem('mg-logistics-custom-users');
    if (savedUsers) {
      const customUsers = JSON.parse(savedUsers);
      const customUser = customUsers.find((user: any) => user.email.toLowerCase() === userEmail);
      if (customUser && customUser.isActive) {
        return customUser.role as UserRole;
      }
    }
  } catch (error) {
    console.error('Error loading custom users for role check:', error);
  }
  
  // Default to supervisor for unknown emails
  return 'supervisor';
}

/**
 * Get user display name from email (supports both system and custom users)
 */
export function getUserDisplayName(email: string): string {
  const userEmail = email.toLowerCase();
  
  // First check system users
  const systemName = USER_DISPLAY_NAMES[userEmail];
  if (systemName) {
    return systemName;
  }
  
  // Then check custom users
  try {
    const savedUsers = localStorage.getItem('mg-logistics-custom-users');
    if (savedUsers) {
      const customUsers = JSON.parse(savedUsers);
      const customUser = customUsers.find((user: any) => user.email.toLowerCase() === userEmail);
      if (customUser && customUser.isActive) {
        return customUser.fullName;
      }
    }
  } catch (error) {
    console.error('Error loading custom users for display name:', error);
  }
  
  // Default to email
  return email;
}

/**
 * Get complete user info from email
 */
export function getUserInfo(email: string): UserInfo {
  const role = getUserRole(email);
  return {
    name: getUserDisplayName(email),
    email: email,
    role: role,
    displayName: getUserDisplayName(email)
  };
}

/**
 * Check if user has permission for a section
 */
export function hasPermission(
  userRole: UserRole, 
  section: keyof RolePermissions, 
  action: keyof Permission = 'read'
): boolean {
  const permissions = PERMISSIONS[userRole];
  return permissions[section]?.[action] || false;
}

/**
 * Check if section should be visible for user role
 */
export function isSectionVisible(userRole: UserRole, sectionId: string): boolean {
  return SECTION_VISIBILITY[userRole].includes(sectionId);
}

/**
 * Get user's accessible sections
 */
export function getAccessibleSections(userRole: UserRole): string[] {
  return SECTION_VISIBILITY[userRole];
}

/**
 * Check if user can access a specific page/section
 */
export function canAccessPage(userRole: UserRole, pageId: string): boolean {
  // Special pages that all authenticated users can access
  const universalPages = ['logout'];
  
  if (universalPages.includes(pageId)) {
    return true;
  }

  // Map page IDs to their parent sections
  const pageToSection: Record<string, keyof RolePermissions> = {
    // Dashboard
    'dashboard': 'dashboard',
    
    // Operations
    'operations': 'operations',
    'load-points': 'operations',
    'trips': 'operations',
    'close-trip': 'operations',
    
    // Data Management
    'data-management': 'dataManagement',
    'manage-vendors': 'dataManagement',
    'manage-customers': 'dataManagement',

    'branch': 'dataManagement',
    
    // Reports
    'reports': 'reports',
    'history': 'reports',
    'insights': 'reports',
    'documents': 'reports',
    
    // Administration
    'admin': 'administration',
    'user-management': 'administration',
    'settings': 'administration',
    'firebase-test': 'administration'
  };

  const section = pageToSection[pageId];
  if (!section) return false;

  return hasPermission(userRole, section, 'read');
}

/**
 * Get default landing page for user role
 */
export function getDefaultPage(userRole: UserRole): string {
  switch (userRole) {
    case 'superadmin':
      return 'dashboard';
    case 'admin':
      return 'trips'; // Default to Trip Management
    case 'supervisor':
      return 'load-points'; // Default to Operations - Load Points
    default:
      return 'trips';
  }
}

/**
 * Get user-friendly role name
 */
export function getRoleName(role: UserRole): string {
  const roleNames: Record<UserRole, string> = {
    superadmin: 'Super Administrator',
    admin: 'Administrator',
    supervisor: 'Supervisor'
  };
  return roleNames[role];
}

/**
 * Get role badge color
 */
export function getRoleBadgeColor(role: UserRole): string {
  const colors: Record<UserRole, string> = {
    superadmin: 'bg-gradient-to-r from-purple-600 to-pink-600',
    admin: 'bg-gradient-to-r from-blue-600 to-cyan-600',
    supervisor: 'bg-gradient-to-r from-green-600 to-emerald-600'
  };
  return colors[role];
}

/**
 * Check if user can logout (always true for authenticated users)
 */
export function canLogout(userRole: UserRole): boolean {
  // All authenticated users can logout
  return true;
}

/**
 * Check if user is authenticated and can perform basic actions
 */
export function isAuthenticatedUser(userRole: UserRole): boolean {
  return ['superadmin', 'admin', 'supervisor'].includes(userRole);
}

/**
 * Permission checker for UI components
 */
export class PermissionChecker {
  constructor(private userRole: UserRole) {}

  canRead(section: keyof RolePermissions): boolean {
    return hasPermission(this.userRole, section, 'read');
  }

  canWrite(section: keyof RolePermissions): boolean {
    return hasPermission(this.userRole, section, 'write');
  }

  canDelete(section: keyof RolePermissions): boolean {
    return hasPermission(this.userRole, section, 'delete');
  }

  canAccessPage(pageId: string): boolean {
    return canAccessPage(this.userRole, pageId);
  }

  isVisible(sectionId: string): boolean {
    return isSectionVisible(this.userRole, sectionId);
  }

  canLogout(): boolean {
    return canLogout(this.userRole);
  }
}