import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import {
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Loader2 } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface CreateUserFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
  initialData?: any;
  isEditing?: boolean;
}

const allPermissions = [
  { id: "dashboard", label: "Dashboard Access", category: "General" },
  { id: "trip-management", label: "Trip Management", category: "Operations" },
  { id: "vendor-management", label: "Vendor Management", category: "Operations" },
  { id: "customer-management", label: "Customer Management", category: "Operations" },
  { id: "fleet-monitoring", label: "Fleet Monitoring", category: "Operations" },
  { id: "employee-management", label: "Employee Management", category: "HR" },
  { id: "recruitment", label: "Recruitment", category: "HR" },
  { id: "payroll", label: "Payroll Management", category: "HR" },
  { id: "finance-reports", label: "Finance Reports", category: "Finance" },
  { id: "invoice-management", label: "Invoice Management", category: "Finance" },
  { id: "payment-tracking", label: "Payment Tracking", category: "Finance" },
  { id: "user-management", label: "User Management", category: "System" },
  { id: "system-settings", label: "System Settings", category: "System" },
  { id: "reports-analytics", label: "Reports & Analytics", category: "Reports" },
];

export function CreateUserForm({ onSubmit, onCancel, initialData, isEditing = false }: CreateUserFormProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('account-details');
  
  const [formData, setFormData] = useState({
    // Account Details
    userCode: initialData?.userCode || "USR-004",
    username: initialData?.username || "",
    fullName: initialData?.fullName || "",
    email: initialData?.email || "",
    password: initialData?.password || "",
    confirmPassword: initialData?.confirmPassword || "",
    
    // Role & Access
    role: initialData?.role || "",
    department: initialData?.department || "",
    userType: initialData?.userType || "",
    reportingManager: initialData?.reportingManager || "",
    branch: initialData?.branch || "",
    
    // Security Settings
    mustChangePassword: initialData?.mustChangePassword || false,
    accountExpiryDate: initialData?.accountExpiryDate || "",
    sessionTimeout: initialData?.sessionTimeout || "",
    maxLoginAttempts: initialData?.maxLoginAttempts || "",
    
    remarks: initialData?.remarks || "",
  });

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(
    initialData?.permissions || []
  );

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    setSelectedPermissions(prev => 
      checked 
        ? [...prev, permissionId]
        : prev.filter(id => id !== permissionId)
    );
  };

  const handleRoleChange = (role: string) => {
    setFormData(prev => ({ ...prev, role }));
    
    // Auto-assign permissions based on role
    let autoPermissions: string[] = [];
    switch (role) {
      case "System Admin":
        autoPermissions = allPermissions.map(p => p.id);
        break;
      case "Operations Manager":
        autoPermissions = ["dashboard", "trip-management", "vendor-management", "customer-management", "fleet-monitoring"];
        break;
      case "Finance Executive":
        autoPermissions = ["dashboard", "finance-reports", "invoice-management", "payment-tracking"];
        break;
      case "HR Executive":
        autoPermissions = ["dashboard", "employee-management", "recruitment", "payroll"];
        break;
      case "Data Entry Operator":
        autoPermissions = ["dashboard"];
        break;
      default:
        autoPermissions = ["dashboard"];
    }
    setSelectedPermissions(autoPermissions);
  };

  const handleSubmit = async () => {
    setLoading(true);
    
    try {
      // Basic validation
      if (formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match");
        setLoading(false);
        return;
      }

      const userData = {
        ...formData,
        permissions: selectedPermissions,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await onSubmit(userData);
      
      toast.success(isEditing ? "User updated successfully!" : "User created successfully!");
      
    } catch (error) {
      console.error('Error submitting user form:', error);
      toast.error("Failed to save user. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const groupedPermissions = allPermissions.reduce((acc, permission) => {
    if (!acc[permission.category]) {
      acc[permission.category] = [];
    }
    acc[permission.category].push(permission);
    return acc;
  }, {} as Record<string, typeof allPermissions>);

  return (
    <>
      <DialogHeader className="pb-4 shrink-0">
        <DialogTitle className="flex items-center gap-2">
          {isEditing ? "Edit User" : "Create New User"}
        </DialogTitle>
        <DialogDescription id="create-user-description">
          {isEditing 
            ? "Update user account with role assignments and system permissions"
            : "Set up a new user account with role assignments and system permissions"
          }
        </DialogDescription>
      </DialogHeader>

      {/* Tab Navigation - Fixed */}
      <div className="flex w-full mb-6 shrink-0">
        <div className="w-full bg-gray-100 rounded-lg p-1 flex">
          <button 
            onClick={() => setActiveTab('account-details')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'account-details' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ACCOUNT DETAILS
          </button>
          <button 
            onClick={() => setActiveTab('role-access')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'role-access' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ROLE & ACCESS
          </button>
          <button 
            onClick={() => setActiveTab('security-settings')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'security-settings' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            SECURITY
          </button>
          <button 
            onClick={() => setActiveTab('permissions')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'permissions' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            PERMISSIONS
          </button>
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-auto min-h-0">
        {/* ACCOUNT DETAILS Tab */}
        {activeTab === 'account-details' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Account Information</h3>
            
            {/* Basic Account Information */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="userCode" className="text-xs font-medium text-gray-600 uppercase">USER CODE</Label>
                <Input
                  id="userCode"
                  value={formData.userCode}
                  onChange={(e) => handleInputChange("userCode", e.target.value)}
                  className="h-11 bg-gray-50"
                  readOnly
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="username" className="text-xs font-medium text-gray-600 uppercase">USERNAME</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => handleInputChange("username", e.target.value)}
                  placeholder="Enter username"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-xs font-medium text-gray-600 uppercase">FULL NAME</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
                  placeholder="Enter full name"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-medium text-gray-600 uppercase">EMAIL ADDRESS</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="Enter email address"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs font-medium text-gray-600 uppercase">PASSWORD</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  placeholder="Enter password"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-xs font-medium text-gray-600 uppercase">CONFIRM PASSWORD</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                  placeholder="Confirm password"
                  className="h-11"
                />
              </div>
            </div>
          </div>
        )}

        {/* ROLE & ACCESS Tab */}
        {activeTab === 'role-access' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Role & Access Information</h3>
            
            {/* Role Information */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role" className="text-xs font-medium text-gray-600 uppercase">ROLE</Label>
                <Select
                  value={formData.role}
                  onValueChange={handleRoleChange}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="System Admin">System Admin</SelectItem>
                    <SelectItem value="Operations Manager">Operations Manager</SelectItem>
                    <SelectItem value="Finance Executive">Finance Executive</SelectItem>
                    <SelectItem value="HR Executive">HR Executive</SelectItem>
                    <SelectItem value="Data Entry Operator">Data Entry Operator</SelectItem>
                    <SelectItem value="Fleet Manager">Fleet Manager</SelectItem>
                    <SelectItem value="Customer Service">Customer Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="department" className="text-xs font-medium text-gray-600 uppercase">DEPARTMENT</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => handleInputChange("department", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Operations">Operations</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="HR">Human Resources</SelectItem>
                    <SelectItem value="IT">Information Technology</SelectItem>
                    <SelectItem value="Management">Management</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="userType" className="text-xs font-medium text-gray-600 uppercase">USER TYPE</Label>
                <Select
                  value={formData.userType}
                  onValueChange={(value) => handleInputChange("userType", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select user type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Internal">Internal</SelectItem>
                    <SelectItem value="External">External</SelectItem>
                    <SelectItem value="Contractor">Contractor</SelectItem>
                    <SelectItem value="Vendor">Vendor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reportingManager" className="text-xs font-medium text-gray-600 uppercase">REPORTING MANAGER</Label>
                <Input
                  id="reportingManager"
                  value={formData.reportingManager}
                  onChange={(e) => handleInputChange("reportingManager", e.target.value)}
                  placeholder="Enter reporting manager"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="branch" className="text-xs font-medium text-gray-600 uppercase">BRANCH</Label>
                <Select
                  value={formData.branch}
                  onValueChange={(value) => handleInputChange("branch", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select branch" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Chennai">Chennai</SelectItem>
                    <SelectItem value="Bangalore">Bangalore</SelectItem>
                    <SelectItem value="Mumbai">Mumbai</SelectItem>
                    <SelectItem value="Delhi">Delhi</SelectItem>
                    <SelectItem value="Kolkata">Kolkata</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* SECURITY SETTINGS Tab */}
        {activeTab === 'security-settings' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Security Settings</h3>
            
            {/* Security Configuration */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="accountExpiryDate" className="text-xs font-medium text-gray-600 uppercase">ACCOUNT EXPIRY DATE</Label>
                <Input
                  id="accountExpiryDate"
                  type="date"
                  value={formData.accountExpiryDate}
                  onChange={(e) => handleInputChange("accountExpiryDate", e.target.value)}
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="sessionTimeout" className="text-xs font-medium text-gray-600 uppercase">SESSION TIMEOUT (MINUTES)</Label>
                <Select
                  value={formData.sessionTimeout}
                  onValueChange={(value) => handleInputChange("sessionTimeout", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select timeout" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                    <SelectItem value="480">8 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxLoginAttempts" className="text-xs font-medium text-gray-600 uppercase">MAX LOGIN ATTEMPTS</Label>
                <Select
                  value={formData.maxLoginAttempts}
                  onValueChange={(value) => handleInputChange("maxLoginAttempts", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select attempts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 attempts</SelectItem>
                    <SelectItem value="5">5 attempts</SelectItem>
                    <SelectItem value="10">10 attempts</SelectItem>
                    <SelectItem value="unlimited">Unlimited</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Security Options */}
            <div className="flex items-center space-x-2 p-4 border rounded-lg bg-gray-50">
              <Checkbox
                id="mustChangePassword"
                checked={formData.mustChangePassword}
                onCheckedChange={(checked) => 
                  handleInputChange("mustChangePassword", checked as boolean)
                }
              />
              <Label
                htmlFor="mustChangePassword"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Must change password on first login
              </Label>
            </div>

            {/* Remarks */}
            <div className="space-y-2">
              <Label htmlFor="remarks" className="text-xs font-medium text-gray-600 uppercase">REMARKS</Label>
              <textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => handleInputChange("remarks", e.target.value)}
                placeholder="Additional notes or special instructions..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        )}

        {/* PERMISSIONS Tab */}
        {activeTab === 'permissions' && (
          <div className="space-y-6 p-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">System Permissions</h3>
              {formData.role && (
                <div className="text-sm text-gray-600">
                  Auto-assigned for role: <span className="font-medium">{formData.role}</span>
                </div>
              )}
            </div>
            
            {/* Permissions by Category */}
            {Object.entries(groupedPermissions).map(([category, permissions]) => (
              <div key={category} className="border rounded-lg p-4 bg-gray-50">
                <h4 className="font-semibold text-gray-700 mb-3 text-sm uppercase">{category}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {permissions.map((permission) => (
                    <div key={permission.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={permission.id}
                        checked={selectedPermissions.includes(permission.id)}
                        onCheckedChange={(checked) => 
                          handlePermissionChange(permission.id, checked as boolean)
                        }
                      />
                      <Label
                        htmlFor={permission.id}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {permission.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fixed Footer - Always Visible Outside Scroll Area */}
      <div className="border-t bg-gray-50/50 px-6 py-4 flex justify-end items-center gap-3 shrink-0 mt-auto">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
          className="min-w-24 bg-red-100 hover:bg-red-200 text-red-700"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="min-w-32 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
        >
          <div className="flex items-center gap-2">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{isEditing ? "Updating..." : "Creating..."}</span>
              </>
            ) : (
              <span>{isEditing ? "Update User" : "Create User"}</span>
            )}
          </div>
        </Button>
      </div>
    </>
  );
}