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
import {
  ShieldCheck,
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Eye,
  Trash2,
  Users,
} from "lucide-react";
import { CreateJobRoleForm } from "./CreateJobRoleForm";
import { JobRoleService } from "../utils/firebase/firestore";
import { toast } from "sonner@2.0.3";

interface JobRole {
  id: string;
  roleCode: string;
  roleName: string;
  department: string;
  roleLevel: string;
  reportingTo: string;
  permissions: string[];
  employeeCount: number;
  minSalary: string;
  maxSalary: string;
  isActive: boolean;
  description: string;
  createdDate: string;
  lastUpdated: string;
}

export function JobRoleManagement() {
  const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load job roles from Firebase
  useEffect(() => {
    loadJobRoles();
  }, []);

  const loadJobRoles = async () => {
    try {
      setIsLoading(true);
      const roles = await JobRoleService.getAllJobRoles();
      console.log('📋 Loaded job roles from Firebase:', roles);
      
      // Transform Firebase data to match component interface
      const transformedRoles = roles.map((role) => ({
        id: role.id,
        roleCode: role.roleCode || `ROLE-${Math.random().toString(36).substr(2, 3).toUpperCase()}`,
        roleName: role.roleName || role.name || 'Unknown Role',
        department: role.department || 'General',
        roleLevel: role.roleLevel || role.level || 'Specialist',
        reportingTo: role.reportingTo || 'Not Specified',
        permissions: role.permissions || [],
        employeeCount: role.employeeCount || 0,
        minSalary: role.minSalary || '₹0',
        maxSalary: role.maxSalary || '₹0',
        isActive: role.isActive !== undefined ? role.isActive : true,
        description: role.description || '',
        createdDate: role.createdAt ? new Date(role.createdAt.seconds * 1000).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        lastUpdated: role.updatedAt ? new Date(role.updatedAt.seconds * 1000).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      }));
      
      setJobRoles(transformedRoles);
      toast.success(`Loaded ${transformedRoles.length} job roles from database`);
    } catch (error) {
      console.error('❌ Error loading job roles:', error);
      toast.error('Failed to load job roles from database');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter job roles based on search query, department, and level
  const filteredJobRoles = jobRoles.filter((role) => {
    const matchesSearch =
      role.roleCode
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      role.roleName
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      role.department
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesDepartment =
      departmentFilter === "all" || role.department === departmentFilter;

    const matchesLevel =
      levelFilter === "all" || role.roleLevel === levelFilter;

    return matchesSearch && matchesDepartment && matchesLevel;
  });

  const handleCreateJobRole = async (roleData: any) => {
    try {
      console.log('📋 Creating job role with data:', roleData);
      
      // Save to Firebase
      const newRole = await JobRoleService.createJobRole({
        roleCode: roleData.roleCode || `ROLE-${String(jobRoles.length + 1).padStart(3, "0")}`,
        roleName: roleData.roleName,
        department: roleData.department,
        roleLevel: roleData.roleLevel,
        reportingTo: roleData.reportingTo,
        permissions: roleData.permissions || [],
        employeeCount: 0,
        minSalary: roleData.minSalary,
        maxSalary: roleData.maxSalary,
        isActive: true,
        description: roleData.description
      });

      console.log('✅ Job role created successfully:', newRole);
      toast.success('✅ Job role created successfully!');
      
      // Reload roles from Firebase to get updated data
      await loadJobRoles();
      setShowCreateForm(false);
    } catch (error) {
      console.error('❌ Error creating job role:', error);
      toast.error('❌ Failed to create job role');
    }
  };

  const toggleActiveStatus = async (roleId: string) => {
    try {
      const role = jobRoles.find(r => r.id === roleId);
      if (!role) return;

      console.log('🔄 Toggling role status for:', roleId);
      
      // Update in Firebase
      await JobRoleService.updateJobRole(roleId, {
        isActive: !role.isActive
      });

      console.log('✅ Role status updated successfully');
      toast.success(`Role status updated to ${!role.isActive ? 'Active' : 'Inactive'}`);
      
      // Reload roles from Firebase
      await loadJobRoles();
    } catch (error) {
      console.error('❌ Error updating role status:', error);
      toast.error('Failed to update role status');
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    if (!confirm('Are you sure you want to delete this job role? This action cannot be undone.')) {
      return;
    }

    try {
      console.log('🗑️ Deleting role:', roleId);
      
      await JobRoleService.deleteJobRole(roleId);
      
      console.log('✅ Role deleted successfully');
      toast.success('Job role deleted successfully');
      
      // Reload roles from Firebase
      await loadJobRoles();
    } catch (error) {
      console.error('❌ Error deleting role:', error);
      toast.error('Failed to delete job role');
    }
  };

  const departments = ["Operations", "Finance", "HR", "IT", "Sales", "Marketing"];
  const levels = ["Executive", "Specialist", "Manager", "Senior Manager", "Director"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Job Role Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Define and manage organizational roles and permissions
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <ShieldCheck className="h-5 w-5" />
              Organizational Roles
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search roles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full sm:w-64 text-sm"
                />
              </div>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-full sm:w-40 text-sm">
                  <SelectValue placeholder="Filter by dept" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="w-full sm:w-40 text-sm">
                  <SelectValue placeholder="Filter by level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  {levels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2 text-sm font-medium">
                    <Plus className="h-4 w-4" />
                    Create Role
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="create-job-role-description">
                  <DialogHeader className="sr-only">
                    <DialogTitle>Create New Job Role</DialogTitle>
                    <DialogDescription id="create-job-role-description">
                      Define a new organizational role with permissions, responsibilities, and salary range
                    </DialogDescription>
                  </DialogHeader>
                  <CreateJobRoleForm 
                    onSubmit={handleCreateJobRole}
                    onCancel={() => setShowCreateForm(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="space-y-4 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-muted-foreground text-sm">Loading job roles...</p>
              </div>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="vendor-table-header">
                    <TableHead className="text-sm font-medium">Role Code</TableHead>
                    <TableHead className="text-sm font-medium">Role Name</TableHead>
                    <TableHead className="text-sm font-medium">Department</TableHead>
                    <TableHead className="text-sm font-medium">Level</TableHead>
                    <TableHead className="text-sm font-medium">Reporting To</TableHead>
                    <TableHead className="text-sm font-medium">Employees</TableHead>
                    <TableHead className="text-sm font-medium">Salary Range</TableHead>
                    <TableHead className="text-sm font-medium">Active</TableHead>
                    <TableHead className="text-sm font-medium text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredJobRoles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        <div className="space-y-2">
                          <ShieldCheck className="h-12 w-12 text-muted-foreground/50 mx-auto" />
                          <p className="text-muted-foreground">No job roles found</p>
                          <p className="text-sm text-muted-foreground/70">
                            Create your first job role to get started
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredJobRoles.map((role) => (
                  <TableRow key={role.id} className="vendor-table-row">
                    <TableCell className="vendor-code-cell text-sm">
                      {role.roleCode}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {role.roleName}
                    </TableCell>
                    <TableCell className="text-sm">
                      {role.department}
                    </TableCell>
                    <TableCell className="text-sm">
                      <Badge className="bg-blue-100 text-blue-700 text-xs">
                        {role.roleLevel}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {role.reportingTo}
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-blue-500" />
                        <span>{role.employeeCount}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex flex-col">
                        <span className="text-green-600">{role.minSalary}</span>
                        <span className="text-gray-500 text-xs">to {role.maxSalary}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={role.isActive}
                        onCheckedChange={() => toggleActiveStatus(role.id)}
                        className="data-[state=checked]:bg-green-600"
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
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem className="text-sm">
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-sm">
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Role
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-sm text-red-600"
                            onClick={() => handleDeleteRole(role.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}
          <div className="pagination-container">
            <div className="pagination-info">
              <span>Showing {filteredJobRoles.length} of {jobRoles.length}</span>
              <Select defaultValue="25">
                <SelectTrigger className="pagination-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}