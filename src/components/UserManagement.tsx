import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

import { Switch } from "./ui/switch";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  UserCheck,
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Eye,
  Trash2,
  Shield,
  Clock,
  Key,
  Database,
  Users,
  CheckCircle,
  Crown,
  UserCog,
  Save,
  X,
  Mail,
  Lock,
  User,
  Settings,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface User {
  id: string;
  userCode: string;
  username: string;
  fullName: string;
  email: string;
  password?: string;
  role: 'superadmin' | 'admin' | 'supervisor';
  department: string;
  userType: string;
  accountStatus: 'Active' | 'Suspended' | 'Locked' | 'Pending';
  isActive: boolean;
  lastLogin: string;
  loginAttempts: number;
  permissions: string[];
  createdDate: string;
  lastUpdated: string;
  createdBy?: string;
  notes?: string;
}

interface CreateUserFormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'superadmin' | 'admin' | 'supervisor';
  department: string;
  userType: string;
  notes?: string;
}

export function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // System Authentication Users (Read-only)
  const systemUsers: User[] = [
    {
      id: 'system-superadmin',
      userCode: 'SYS-001',
      username: 'superadmin',
      fullName: 'Super Administrator',
      email: 'superadmin@gmail.com',
      role: 'superadmin',
      department: 'System Administration',
      userType: 'System',
      accountStatus: 'Active',
      isActive: true,
      lastLogin: 'Active Session',
      loginAttempts: 0,
      permissions: ['*'],
      createdDate: '2024-01-01',
      lastUpdated: '2024-01-01',
      createdBy: 'System',
      notes: 'Built-in system super administrator account'
    },
    {
      id: 'system-admin',
      userCode: 'SYS-002',
      username: 'admin',
      fullName: 'System Administrator',
      email: 'admin@gmail.com',
      role: 'admin',
      department: 'Administration',
      userType: 'System',
      accountStatus: 'Active',
      isActive: true,
      lastLogin: 'Active Session',
      loginAttempts: 0,
      permissions: ['operations', 'data-management', 'reports', 'administration'],
      createdDate: '2024-01-01',
      lastUpdated: '2024-01-01',
      createdBy: 'System',
      notes: 'Built-in system administrator account'
    },
    {
      id: 'system-supervisor',
      userCode: 'SYS-003',
      username: 'supervisor',
      fullName: 'Operations Supervisor',
      email: 'supervisor@gmail.com',
      role: 'supervisor',
      department: 'Operations',
      userType: 'System',
      accountStatus: 'Active',
      isActive: true,
      lastLogin: 'Active Session',
      loginAttempts: 0,
      permissions: ['operations', 'data-management'],
      createdDate: '2024-01-01',
      lastUpdated: '2024-01-01',
      createdBy: 'System',
      notes: 'Built-in operations supervisor account'
    }
  ];

  // Load users on component mount
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual Firebase/API call
      // For now, we'll use localStorage to persist custom users
      const savedUsers = localStorage.getItem('mg-logistics-custom-users');
      const customUsers = savedUsers ? JSON.parse(savedUsers) : [];
      
      // Combine system users with custom users
      setUsers([...systemUsers, ...customUsers]);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users');
      // Fallback to system users only
      setUsers(systemUsers);
    } finally {
      setIsLoading(false);
    }
  };

  const saveCustomUsers = (allUsers: User[]) => {
    // Filter out system users and save only custom users
    const customUsers = allUsers.filter(user => !user.id.startsWith('system-'));
    localStorage.setItem('mg-logistics-custom-users', JSON.stringify(customUsers));
  };

  // Filter users based on search query, role, and status
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.userCode
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      user.username
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      user.fullName
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      user.email
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesRole =
      roleFilter === "all" || user.role === roleFilter;

    const matchesStatus =
      statusFilter === "all" || user.accountStatus === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleCreateUser = async (userData: CreateUserFormData) => {
    setIsLoading(true);
    try {
      // Validate email uniqueness
      const emailExists = users.some(user => user.email.toLowerCase() === userData.email.toLowerCase());
      if (emailExists) {
        toast.error('Email already exists', {
          description: 'Please use a different email address.'
        });
        return;
      }

      // Get role-based permissions
      const getRolePermissions = (role: string): string[] => {
        switch (role) {
          case 'superadmin':
            return ['*'];
          case 'admin':
            return ['operations', 'data-management', 'reports', 'administration'];
          case 'supervisor':
            return ['operations', 'data-management'];
          default:
            return [];
        }
      };

      const newUser: User = {
        id: `custom-${Date.now()}`,
        userCode: `USR-${String(users.length + 1).padStart(3, "0")}`,
        username: userData.email.split('@')[0],
        fullName: userData.fullName,
        email: userData.email,
        password: userData.password, // In production, this should be hashed
        role: userData.role,
        department: userData.department,
        userType: userData.userType,
        accountStatus: "Active",
        isActive: true,
        lastLogin: "Never",
        loginAttempts: 0,
        permissions: getRolePermissions(userData.role),
        createdDate: new Date().toISOString().split("T")[0],
        lastUpdated: new Date().toISOString().split("T")[0],
        createdBy: 'Admin',
        notes: userData.notes || ''
      };

      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      saveCustomUsers(updatedUsers);
      
      setShowCreateForm(false);
      toast.success('User created successfully', {
        description: `${userData.fullName} can now log in with email: ${userData.email}`
      });
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error('Failed to create user', {
        description: 'Please try again or contact support.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setShowEditForm(true);
  };

  const handleViewProfile = (user: User) => {
    setSelectedUser(user);
    setShowProfileModal(true);
  };

  const handleResetPassword = (user: User) => {
    setSelectedUser(user);
    setNewPassword('');
    setConfirmNewPassword('');
    setShowResetPasswordModal(true);
  };

  const handlePasswordReset = async () => {
    if (!selectedUser) return;

    // Validation
    if (!newPassword || !confirmNewPassword) {
      toast.error('Please fill in all password fields');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);
    try {
      const updatedUsers = users.map(user => 
        user.id === selectedUser.id 
          ? { 
              ...user, 
              password: newPassword,
              lastUpdated: new Date().toISOString().split("T")[0] 
            }
          : user
      );
      
      setUsers(updatedUsers);
      saveCustomUsers(updatedUsers);
      
      setShowResetPasswordModal(false);
      setSelectedUser(null);
      setNewPassword('');
      setConfirmNewPassword('');
      
      toast.success('Password reset successfully', {
        description: `Password has been updated for ${selectedUser.fullName}`
      });
    } catch (error) {
      console.error('Error resetting password:', error);
      toast.error('Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  const cleanupTestUsers = () => {
    const testEmails = ['test@example.com', 'test@test.com', 'testuser@example.com'];
    const updatedUsers = users.filter(user => 
      !testEmails.includes(user.email.toLowerCase()) && 
      !user.fullName.toLowerCase().includes('test') &&
      !user.email.toLowerCase().includes('test')
    );
    
    const removedCount = users.length - updatedUsers.length;
    if (removedCount > 0) {
      setUsers(updatedUsers);
      saveCustomUsers(updatedUsers);
      toast.success(`Removed ${removedCount} test user(s)`, {
        description: 'Test users have been cleaned up from the system.'
      });
    } else {
      toast.info('No test users found to remove');
    }
  };

  // Utility functions for styling
  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'superadmin':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'admin':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'supervisor':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getUserTypeColor = (userType: string) => {
    switch (userType) {
      case 'System':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Employee':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Manager':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'Contractor':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'Suspended':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'Locked':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const handleUpdateUser = async (updatedData: Partial<User>) => {
    if (!selectedUser) return;
    
    setIsLoading(true);
    try {
      const updatedUsers = users.map(user => 
        user.id === selectedUser.id 
          ? { 
              ...user, 
              ...updatedData, 
              lastUpdated: new Date().toISOString().split("T")[0] 
            }
          : user
      );
      
      setUsers(updatedUsers);
      saveCustomUsers(updatedUsers);
      
      setShowEditForm(false);
      setSelectedUser(null);
      toast.success('User updated successfully');
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    // Prevent deletion of system users
    if (userId.startsWith('system-')) {
      toast.error('Cannot delete system users', {
        description: 'System authentication accounts cannot be removed.'
      });
      return;
    }

    setIsLoading(true);
    try {
      const updatedUsers = users.filter(user => user.id !== userId);
      setUsers(updatedUsers);
      saveCustomUsers(updatedUsers);
      
      toast.success('User deleted successfully');
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleActiveStatus = (userId: string) => {
    // Prevent toggling system users
    if (userId.startsWith('system-')) {
      toast.warning('Cannot modify system users', {
        description: 'System authentication accounts cannot be deactivated.'
      });
      return;
    }

    const updatedUsers = users.map((user) =>
      user.id === userId
        ? {
            ...user,
            isActive: !user.isActive,
            accountStatus: !user.isActive ? "Active" : "Suspended" as const,
            lastUpdated: new Date().toISOString().split("T")[0],
          }
        : user
    );
    
    setUsers(updatedUsers);
    saveCustomUsers(updatedUsers);
    
    const user = users.find(u => u.id === userId);
    if (user) {
      toast.success(`User ${!user.isActive ? 'activated' : 'suspended'}`, {
        description: `${user.fullName} is now ${!user.isActive ? 'active' : 'suspended'}.`
      });
    }
  };

  const roles = ["superadmin", "admin", "supervisor"];
  const departments = ["Operations", "Administration", "Finance", "HR", "IT Support", "Logistics"];
  const userTypes = ["Employee", "Manager", "Contractor", "System"];

  // Create User Form Component
  const CreateUserFormComponent = () => {
    const [formData, setFormData] = useState<CreateUserFormData>({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'supervisor',
      department: 'Operations',
      userType: 'Employee',
      notes: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validateForm = (): boolean => {
      const newErrors: Record<string, string> = {};

      if (!formData.fullName.trim()) {
        newErrors.fullName = 'Full name is required';
      }

      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }

      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }

      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (validateForm()) {
        handleCreateUser(formData);
      }
    };

    const handleInputChange = (field: keyof CreateUserFormData, value: string) => {
      setFormData(prev => ({ ...prev, [field]: value }));
      if (errors[field]) {
        setErrors(prev => ({ ...prev, [field]: '' }));
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fullName" className="required">Full Name</Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) => handleInputChange('fullName', e.target.value)}
              placeholder="Enter full name"
              className={errors.fullName ? 'border-red-500' : ''}
            />
            {errors.fullName && <p className="text-sm text-red-500">{errors.fullName}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="required">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="Enter email address"
              className={errors.email ? 'border-red-500' : ''}
            />
            {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="required">Password</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              placeholder="Enter password"
              className={errors.password ? 'border-red-500' : ''}
            />
            {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="required">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              placeholder="Confirm password"
              className={errors.confirmPassword ? 'border-red-500' : ''}
            />
            {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="role" className="required">Role</Label>
            <Select 
              value={formData.role} 
              onValueChange={(value) => handleInputChange('role', value as 'superadmin' | 'admin' | 'supervisor')}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="supervisor">Supervisor (Limited Access)</SelectItem>
                <SelectItem value="admin">Administrator (Full Access except Dashboard)</SelectItem>
                <SelectItem value="superadmin">Super Administrator (Full System Access)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Select 
              value={formData.department} 
              onValueChange={(value) => handleInputChange('department', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="userType">User Type</Label>
            <Select 
              value={formData.userType} 
              onValueChange={(value) => handleInputChange('userType', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {userTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Notes (Optional)</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            placeholder="Additional notes about this user..."
            rows={3}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => setShowCreateForm(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Create User
              </>
            )}
          </Button>
        </div>
      </form>
    );
  };

  // Edit User Form Component
  const EditUserFormComponent = () => {
    if (!selectedUser) return null;

    const [formData, setFormData] = useState({
      fullName: selectedUser.fullName,
      email: selectedUser.email,
      role: selectedUser.role,
      department: selectedUser.department,
      userType: selectedUser.userType,
      accountStatus: selectedUser.accountStatus,
      notes: selectedUser.notes || ''
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      handleUpdateUser(formData);
    };

    const isSystemUser = selectedUser.id.startsWith('system-');

    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="editFullName">Full Name</Label>
            <Input
              id="editFullName"
              value={formData.fullName}
              onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
              disabled={isSystemUser}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="editEmail">Email Address</Label>
            <Input
              id="editEmail"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              disabled={isSystemUser}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="editRole">Role</Label>
            <Select 
              value={formData.role} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, role: value as 'superadmin' | 'admin' | 'supervisor' }))}
              disabled={isSystemUser}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="supervisor">Supervisor</SelectItem>
                <SelectItem value="admin">Administrator</SelectItem>
                <SelectItem value="superadmin">Super Administrator</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="editDepartment">Department</Label>
            <Select 
              value={formData.department} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, department: value }))}
              disabled={isSystemUser}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="editUserType">User Type</Label>
            <Select 
              value={formData.userType} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, userType: value }))}
              disabled={isSystemUser}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {userTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="editStatus">Account Status</Label>
            <Select 
              value={formData.accountStatus} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, accountStatus: value as 'Active' | 'Suspended' | 'Locked' | 'Pending' }))}
              disabled={isSystemUser}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Suspended">Suspended</SelectItem>
                <SelectItem value="Locked">Locked</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="editNotes">Notes</Label>
          <Textarea
            id="editNotes"
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={3}
            disabled={isSystemUser}
          />
        </div>

        {isSystemUser && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This is a system user account. Most fields cannot be modified to maintain system integrity.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => {
              setShowEditForm(false);
              setSelectedUser(null);
            }}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isLoading || isSystemUser}
            className="flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Update User
              </>
            )}
          </Button>
        </div>
      </form>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          User Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage user accounts and access control
        </p>
      </div>

      {/* Authentication System Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card border-0 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Crown className="h-5 w-5 text-purple-600" />
              Super Admin Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Key className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium">superadmin@gmail.com</span>
            </div>
            <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">
              Full System Access
            </Badge>
            <div className="text-xs text-muted-foreground">
              • Complete dashboard access
              <br />
              • All management features
              <br />
              • System administration
              <br />
              <span className="text-green-600 font-medium">Ready for login</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserCog className="h-5 w-5 text-blue-600" />
              Admin Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Key className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">admin@gmail.com</span>
            </div>
            <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">
              Management Access
            </Badge>
            <div className="text-xs text-muted-foreground">
              • All features except Dashboard
              <br />
              • Trip & Data Management
              <br />
              • Reports & Analytics
              <br />
              <span className="text-green-600 font-medium">Ready for login</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5 text-green-600" />
              Supervisor Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Key className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">supervisor@gmail.com</span>
            </div>
            <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
              Limited Access
            </Badge>
            <div className="text-xs text-muted-foreground">
              • Operations Management
              <br />
              • Data Management only
              <br />
              • No Dashboard/Reports
              <br />
              <span className="text-green-600 font-medium">Ready for login</span>
            </div>
          </CardContent>
        </Card>
      </div>



      {/* Recently Created Users */}
      {users.filter(u => !u.id.startsWith('system-')).length > 0 && (
        <Card className="glass-card border-0 shadow-xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5 text-blue-600" />
              Custom Users Created ({users.filter(u => !u.id.startsWith('system-')).length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-sm text-muted-foreground mb-3">
              These users can log in immediately with their email and password:
            </div>
            {users.filter(u => !u.id.startsWith('system-')).slice(0, 3).map(user => (
              <div key={user.id} className="flex items-center justify-between p-2 bg-blue-50 rounded border border-blue-200">
                <div className="flex items-center gap-2">
                  <Mail className="h-3 w-3 text-blue-600" />
                  <span className="text-sm font-medium">{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${
                    user.role === 'superadmin' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                    user.role === 'admin' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                    'bg-green-100 text-green-700 border-green-200'
                  }`}>
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </Badge>
                  {user.isActive && (
                    <CheckCircle className="h-3 w-3 text-green-600" title="Can log in" />
                  )}
                </div>
              </div>
            ))}
            {users.filter(u => !u.id.startsWith('system-')).length > 3 && (
              <div className="text-xs text-muted-foreground text-center pt-2">
                +{users.filter(u => !u.id.startsWith('system-')).length - 3} more custom users
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <UserCheck className="h-5 w-5" />
              System Users
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full sm:w-64 text-sm"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full sm:w-40 text-sm">
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="superadmin">Super Admin</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="supervisor">Supervisor</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40 text-sm">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Suspended">Suspended</SelectItem>
                  <SelectItem value="Locked">Locked</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
              <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2 text-sm font-medium">
                    <Plus className="h-4 w-4" />
                    Create User
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[800px] w-[90vw] max-h-[90vh] overflow-y-auto" aria-describedby="create-user-description">
                  <DialogHeader>
                    <DialogTitle>Create New User</DialogTitle>
                    <DialogDescription id="create-user-description">
                      Create a new user account with role permissions and access control settings
                    </DialogDescription>
                  </DialogHeader>
                  <CreateUserFormComponent />
                </DialogContent>
              </Dialog>
              
              {/* Cleanup Test Users Button */}
              {users.filter(u => 
                !u.id.startsWith('system-') && 
                (u.email.toLowerCase().includes('test') || u.fullName.toLowerCase().includes('test'))
              ).length > 0 && (
                <Button 
                  variant="outline" 
                  onClick={cleanupTestUsers}
                  className="flex items-center gap-2 text-sm font-medium text-orange-600 border-orange-200 hover:bg-orange-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove Test Users
                </Button>
              )}

              <Dialog open={showEditForm} onOpenChange={setShowEditForm}>
                <DialogContent className="max-w-[800px] w-[90vw] max-h-[90vh] overflow-y-auto" aria-describedby="edit-user-description">
                  <DialogHeader>
                    <DialogTitle>Edit User</DialogTitle>
                    <DialogDescription id="edit-user-description">
                      Update user account details and permissions
                    </DialogDescription>
                  </DialogHeader>
                  <EditUserFormComponent />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="vendor-table-header">
                  <TableHead className="text-sm font-medium">User Code</TableHead>
                  <TableHead className="text-sm font-medium">Full Name</TableHead>
                  <TableHead className="text-sm font-medium">Email</TableHead>
                  <TableHead className="text-sm font-medium">Role</TableHead>
                  <TableHead className="text-sm font-medium">Department</TableHead>
                  <TableHead className="text-sm font-medium">User Type</TableHead>
                  <TableHead className="text-sm font-medium">Status</TableHead>
                  <TableHead className="text-sm font-medium">Last Login</TableHead>
                  <TableHead className="text-sm font-medium">Active</TableHead>
                  <TableHead className="text-sm font-medium text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => {
                  const isSystemUser = user.id.startsWith('system-');
                  const getRoleBadgeColor = (role: string) => {
                    switch (role) {
                      case 'superadmin':
                        return 'bg-purple-100 text-purple-700 border-purple-200';
                      case 'admin':
                        return 'bg-blue-100 text-blue-700 border-blue-200';
                      case 'supervisor':
                        return 'bg-green-100 text-green-700 border-green-200';
                      default:
                        return 'bg-gray-100 text-gray-700 border-gray-200';
                    }
                  };

                  return (
                    <TableRow key={user.id} className="vendor-table-row">
                      <TableCell className="vendor-code-cell text-sm">
                        <div className="flex items-center gap-2">
                          {isSystemUser && <Crown className="h-3 w-3 text-yellow-500" />}
                          {user.userCode}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-blue-500" />
                          {user.fullName}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3 text-gray-400" />
                          {user.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getRoleBadgeColor(user.role)} text-xs font-medium`}>
                          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {user.department}
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getUserTypeColor(user.userType)} text-xs`}>
                          {user.userType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge className={`${getStatusColor(user.accountStatus)} text-xs`}>
                            {user.accountStatus}
                          </Badge>
                          {!isSystemUser && (
                            <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">
                              Can Login
                            </Badge>
                          )}
                          {isSystemUser && (
                            <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-xs">
                              Firebase Auth
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span className="text-xs">{user.lastLogin}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={user.isActive}
                          onCheckedChange={() => toggleActiveStatus(user.id)}
                          className="data-[state=checked]:bg-green-600"
                          disabled={isSystemUser}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              className="h-8 w-8 p-0 vendor-action-button"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem 
                              className="text-sm"
                              onClick={() => handleViewProfile(user)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-sm"
                              onClick={() => handleEditUser(user)}
                              disabled={isSystemUser}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit User
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-sm"
                              onClick={() => handleResetPassword(user)}
                              disabled={isSystemUser}
                            >
                              <Lock className="mr-2 h-4 w-4" />
                              Reset Password
                            </DropdownMenuItem>
                            {!isSystemUser && (
                              <DropdownMenuItem 
                                className="text-sm text-green-600"
                                onClick={async () => {
                                  try {
                                    console.log('🧪 Testing login for:', user.email);
                                    console.log('🔑 Using password:', user.password);
                                    
                                    // Test the actual signIn method
                                    const { authService } = await import('../services/auth.js');
                                    const testResult = await authService.signIn(user.email, user.password);
                                    
                                    console.log('🎯 Test result:', testResult);
                                    
                                    if (testResult.success) {
                                      toast.success('Login test successful!', {
                                        description: `${user.fullName} can log in successfully. User session created.`
                                      });
                                      
                                      // Clear the test session so it doesn't interfere
                                      localStorage.removeItem('mg-logistics-current-user');
                                    } else {
                                      toast.error('Login test failed', {
                                        description: testResult.error || 'Authentication failed'
                                      });
                                    }
                                  } catch (error) {
                                    console.error('🚨 Test login error:', error);
                                    toast.error('Login test error', {
                                      description: error.message
                                    });
                                  }
                                }}
                              >
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Test Login
                              </DropdownMenuItem>
                            )}
                            {!isSystemUser && (
                              <DropdownMenuItem 
                                className="text-sm text-red-600"
                                onClick={() => {
                                  // Show confirmation dialog
                                  if (window.confirm(`Are you sure you want to delete ${user.fullName}? This action cannot be undone and will permanently remove the user account and all associated data.`)) {
                                    handleDeleteUser(user.id);
                                  }
                                }}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete User
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Statistics Footer */}
          <div className="pagination-container">
            <div className="pagination-info">
              <span>Showing {filteredUsers.length} of {users.length} users</span>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>System Users: {users.filter(u => u.id.startsWith('system-')).length}</span>
                <span>Custom Users: {users.filter(u => !u.id.startsWith('system-')).length}</span>
                <span>Active: {users.filter(u => u.isActive).length}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* View Profile Modal */}
      <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              User Profile
            </DialogTitle>
            <DialogDescription>
              View detailed information for {selectedUser?.fullName}
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Full Name</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    {selectedUser.fullName}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">User Code</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    {selectedUser.userCode}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    {selectedUser.email}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Username</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    {selectedUser.username}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Role</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    <Badge className={`${getRoleBadgeColor(selectedUser.role)} text-xs font-medium`}>
                      {selectedUser.role.charAt(0).toUpperCase() + selectedUser.role.slice(1)}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Department</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    {selectedUser.department}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">User Type</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    <Badge className={`${getUserTypeColor(selectedUser.userType)} text-xs`}>
                      {selectedUser.userType}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    <Badge className={`${getStatusColor(selectedUser.accountStatus)} text-xs`}>
                      {selectedUser.accountStatus}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Last Login</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    {selectedUser.lastLogin}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Created Date</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    {selectedUser.createdDate}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Last Updated</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    {selectedUser.lastUpdated}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Created By</label>
                  <div className="p-3 bg-gray-50 rounded-md border">
                    {selectedUser.createdBy || 'N/A'}
                  </div>
                </div>
              </div>

              {/* Permissions */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Permissions</label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <div className="flex flex-wrap gap-2">
                    {selectedUser.permissions.map((permission, index) => (
                      <Badge key={index} className="bg-blue-100 text-blue-700 border-blue-200 text-xs">
                        {permission === '*' ? 'All Permissions' : permission}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedUser.notes && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Notes</label>
                  <div className="p-3 bg-gray-50 rounded-md border min-h-[80px]">
                    {selectedUser.notes}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowProfileModal(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Modal */}
      <Dialog open={showResetPasswordModal} onOpenChange={setShowResetPasswordModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Reset Password
            </DialogTitle>
            <DialogDescription>
              Set a new password for {selectedUser?.fullName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
              <Input
                id="confirmNewPassword"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Confirm new password"
                disabled={isLoading}
              />
            </div>

            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                The user will need to use the new password for their next login.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowResetPasswordModal(false);
                setNewPassword('');
                setConfirmNewPassword('');
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handlePasswordReset}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Resetting...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Reset Password
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}