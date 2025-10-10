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

interface CreateJobRoleFormProps {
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

export function CreateJobRoleForm({ onSubmit, onCancel, initialData, isEditing = false }: CreateJobRoleFormProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('role-details');
  
  const [formData, setFormData] = useState({
    // Role Details
    roleCode: initialData?.roleCode || "ROLE-004",
    roleName: initialData?.roleName || "",
    department: initialData?.department || "",
    roleLevel: initialData?.roleLevel || "",
    reportingTo: initialData?.reportingTo || "",
    description: initialData?.description || "",
    
    // Salary & Benefits
    minSalary: initialData?.minSalary || "",
    maxSalary: initialData?.maxSalary || "",
    benefits: initialData?.benefits || "",
    workingHours: initialData?.workingHours || "",
    leavePolicyDays: initialData?.leavePolicyDays || "",
    
    // Requirements
    experienceRequired: initialData?.experienceRequired || "",
    educationRequired: initialData?.educationRequired || "",
    skillsRequired: initialData?.skillsRequired || "",
    certifications: initialData?.certifications || "",
    
    remarks: initialData?.remarks || "",
  });

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(
    initialData?.permissions || []
  );

  const handleInputChange = (field: string, value: string) => {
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

  const handleSubmit = async () => {
    setLoading(true);
    
    try {
      const roleData = {
        ...formData,
        permissions: selectedPermissions,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await onSubmit(roleData);
      
      toast.success(isEditing ? "Job role updated successfully!" : "Job role created successfully!");
      
    } catch (error) {
      console.error('Error submitting job role form:', error);
      toast.error("Failed to save job role. Please try again.");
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
          {isEditing ? "Edit Job Role" : "Create New Job Role"}
        </DialogTitle>
        <DialogDescription>
          {isEditing 
            ? "Update job role with responsibilities, requirements, and system permissions"
            : "Define a comprehensive job role with responsibilities, requirements, and system permissions"
          }
        </DialogDescription>
      </DialogHeader>

      {/* Tab Navigation - Fixed */}
      <div className="flex w-full mb-6 shrink-0">
        <div className="w-full bg-gray-100 rounded-lg p-1 flex">
          <button 
            onClick={() => setActiveTab('role-details')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'role-details' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ROLE DETAILS
          </button>
          <button 
            onClick={() => setActiveTab('compensation')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'compensation' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            COMPENSATION
          </button>
          <button 
            onClick={() => setActiveTab('requirements')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'requirements' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            REQUIREMENTS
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
        {/* ROLE DETAILS Tab */}
        {activeTab === 'role-details' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Role Information</h3>
            
            {/* Basic Role Information */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="roleCode" className="text-xs font-medium text-gray-600 uppercase">ROLE CODE</Label>
                <Input
                  id="roleCode"
                  value={formData.roleCode}
                  onChange={(e) => handleInputChange("roleCode", e.target.value)}
                  className="h-11 bg-gray-50"
                  readOnly
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="roleName" className="text-xs font-medium text-gray-600 uppercase">ROLE NAME</Label>
                <Input
                  id="roleName"
                  value={formData.roleName}
                  onChange={(e) => handleInputChange("roleName", e.target.value)}
                  placeholder="Enter role name"
                  className="h-11"
                />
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
                    <SelectItem value="Marketing">Marketing</SelectItem>
                    <SelectItem value="Sales">Sales</SelectItem>
                    <SelectItem value="Management">Management</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="roleLevel" className="text-xs font-medium text-gray-600 uppercase">ROLE LEVEL</Label>
                <Select
                  value={formData.roleLevel}
                  onValueChange={(value) => handleInputChange("roleLevel", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select role level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Junior">Junior</SelectItem>
                    <SelectItem value="Mid-Level">Mid-Level</SelectItem>
                    <SelectItem value="Senior">Senior</SelectItem>
                    <SelectItem value="Lead">Lead</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                    <SelectItem value="Director">Director</SelectItem>
                    <SelectItem value="Executive">Executive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reportingTo" className="text-xs font-medium text-gray-600 uppercase">REPORTING TO</Label>
                <Input
                  id="reportingTo"
                  value={formData.reportingTo}
                  onChange={(e) => handleInputChange("reportingTo", e.target.value)}
                  placeholder="Enter reporting manager role"
                  className="h-11"
                />
              </div>
            </div>

            {/* Role Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-xs font-medium text-gray-600 uppercase">ROLE DESCRIPTION</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Describe the role responsibilities and duties..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        )}

        {/* COMPENSATION Tab */}
        {activeTab === 'compensation' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Salary & Benefits</h3>
            
            {/* Salary Information */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minSalary" className="text-xs font-medium text-gray-600 uppercase">MINIMUM SALARY</Label>
                <Input
                  id="minSalary"
                  type="number"
                  value={formData.minSalary}
                  onChange={(e) => handleInputChange("minSalary", e.target.value)}
                  placeholder="Enter minimum salary"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxSalary" className="text-xs font-medium text-gray-600 uppercase">MAXIMUM SALARY</Label>
                <Input
                  id="maxSalary"
                  type="number"
                  value={formData.maxSalary}
                  onChange={(e) => handleInputChange("maxSalary", e.target.value)}
                  placeholder="Enter maximum salary"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="workingHours" className="text-xs font-medium text-gray-600 uppercase">WORKING HOURS</Label>
                <Select
                  value={formData.workingHours}
                  onValueChange={(value) => handleInputChange("workingHours", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select working hours" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="8 hours">8 hours</SelectItem>
                    <SelectItem value="9 hours">9 hours</SelectItem>
                    <SelectItem value="10 hours">10 hours</SelectItem>
                    <SelectItem value="Flexible">Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="leavePolicyDays" className="text-xs font-medium text-gray-600 uppercase">ANNUAL LEAVE DAYS</Label>
                <Input
                  id="leavePolicyDays"
                  type="number"
                  value={formData.leavePolicyDays}
                  onChange={(e) => handleInputChange("leavePolicyDays", e.target.value)}
                  placeholder="Enter annual leave days"
                  className="h-11"
                />
              </div>
            </div>

            {/* Benefits */}
            <div className="space-y-2">
              <Label htmlFor="benefits" className="text-xs font-medium text-gray-600 uppercase">BENEFITS & PERKS</Label>
              <textarea
                id="benefits"
                value={formData.benefits}
                onChange={(e) => handleInputChange("benefits", e.target.value)}
                placeholder="List the benefits and perks for this role..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        )}

        {/* REQUIREMENTS Tab */}
        {activeTab === 'requirements' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Role Requirements</h3>
            
            {/* Requirements Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="experienceRequired" className="text-xs font-medium text-gray-600 uppercase">EXPERIENCE REQUIRED</Label>
                <Input
                  id="experienceRequired"
                  value={formData.experienceRequired}
                  onChange={(e) => handleInputChange("experienceRequired", e.target.value)}
                  placeholder="e.g., 2-5 years"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="educationRequired" className="text-xs font-medium text-gray-600 uppercase">EDUCATION REQUIRED</Label>
                <Input
                  id="educationRequired"
                  value={formData.educationRequired}
                  onChange={(e) => handleInputChange("educationRequired", e.target.value)}
                  placeholder="e.g., Bachelor's degree"
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="skillsRequired" className="text-xs font-medium text-gray-600 uppercase">SKILLS REQUIRED</Label>
              <textarea
                id="skillsRequired"
                value={formData.skillsRequired}
                onChange={(e) => handleInputChange("skillsRequired", e.target.value)}
                placeholder="List the required skills for this role..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="certifications" className="text-xs font-medium text-gray-600 uppercase">CERTIFICATIONS</Label>
              <textarea
                id="certifications"
                value={formData.certifications}
                onChange={(e) => handleInputChange("certifications", e.target.value)}
                placeholder="List any required certifications..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks" className="text-xs font-medium text-gray-600 uppercase">REMARKS</Label>
              <textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => handleInputChange("remarks", e.target.value)}
                placeholder="Additional notes or requirements..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        )}

        {/* PERMISSIONS Tab */}
        {activeTab === 'permissions' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">System Permissions</h3>
            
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
              <span>{isEditing ? "Update Job Role" : "Create Job Role"}</span>
            )}
          </div>
        </Button>
      </div>
    </>
  );
}