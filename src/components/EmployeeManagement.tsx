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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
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
import { Label } from "./ui/label";
import { toast } from "sonner@2.0.3";
import {
  Users,
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Eye,
  Trash2,
  User,
} from "lucide-react";
import { CreateEmployeeForm } from "./CreateEmployeeForm";
import { EmployeeService } from "../utils/firebase/firestore";

interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  department: string;
  designation: string;
  joiningDate: string;
  employeeStatus: string;
  activeStatus: boolean;
  reportingManager: string;
  salary: string;
  createdDate: string;
  lastUpdated: string;
}

export function EmployeeManagement() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  // Load employees from Firebase
  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const employeeData = await EmployeeService.getAllEmployees();
      setEmployees(employeeData);
    } catch (error) {
      console.error('Error loading employees:', error);
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  // Filter employees based on search query, status, and department
  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.employeeCode
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      `${employee.firstName} ${employee.lastName}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      employee.email
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      employee.designation
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || employee.employeeStatus === statusFilter;

    const matchesDepartment =
      departmentFilter === "all" || employee.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const handleCreateEmployee = async (employeeData: any) => {
    try {
      console.log('🧑‍💼 Creating employee with complete data:', employeeData);
      
      // Generate unique employee code
      const employeeCode = `EMP-${String(employees.length + 1).padStart(3, "0")}`;
      
      // Prepare complete employee data with all form fields
      const completeEmployeeData = {
        // Auto-generated fields
        employeeCode,
        employeeStatus: "Active",
        activeStatus: true,
        
        // Personal Details (all fields from the form)
        firstName: employeeData.firstName || "",
        lastName: employeeData.lastName || "",
        email: employeeData.email || "",
        mobileNumber: employeeData.mobileNumber || "",
        alternateMobileNumber: employeeData.alternateMobileNumber || "",
        dateOfBirth: employeeData.dateOfBirth || "",
        gender: employeeData.gender || "",
        maritalStatus: employeeData.maritalStatus || "",
        bloodGroup: employeeData.bloodGroup || "",
        emergencyContactName: employeeData.emergencyContactName || "",
        emergencyContactNumber: employeeData.emergencyContactNumber || "",
        permanentAddress: employeeData.permanentAddress || "",
        currentAddress: employeeData.currentAddress || "",
        
        // Employment Details (all fields from the form)
        joiningDate: employeeData.joiningDate || "",
        department: employeeData.department || "",
        designation: employeeData.designation || "",
        employeeType: employeeData.employeeType || "",
        reportingManager: employeeData.reportingManager || "",
        workLocation: employeeData.workLocation || "",
        shiftTiming: employeeData.shiftTiming || "",
        salary: employeeData.salary || "",
        bankAccountNumber: employeeData.bankAccountNumber || "",
        ifscCode: employeeData.ifscCode || "",
        pfNumber: employeeData.pfNumber || "",
        esiNumber: employeeData.esiNumber || "",
        remarks: employeeData.remarks || "",
        
        // Documents (if any uploaded)
        documents: employeeData.documents || {},
        
        // Timestamps
        createdDate: new Date().toISOString().split("T")[0],
        lastUpdated: new Date().toISOString().split("T")[0],
      };

      console.log('📋 Complete employee data being saved:', completeEmployeeData);

      // Create employee with all data including documents
      const createdEmployee = await EmployeeService.createEmployee(completeEmployeeData);
      
      console.log('✅ Employee created successfully:', createdEmployee);
      
      // Refresh the employee list
      await loadEmployees();
      
      // Close the form
      setShowCreateForm(false);
      
      // Show success message with details
      const documentCount = employeeData.documents ? Object.keys(employeeData.documents).length : 0;
      const successMessage = documentCount > 0 
        ? `Employee created successfully with ${documentCount} documents uploaded!`
        : "Employee created successfully!";
      
      toast.success(successMessage);
      
    } catch (error) {
      console.error('❌ Error creating employee:', error);
      toast.error('Failed to create employee. Please try again.');
    }
  };

  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowViewDialog(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowEditDialog(true);
  };

  const handleUpdateEmployee = async (employeeData: any) => {
    if (!selectedEmployee) return;
    
    try {
      console.log('🔄 Updating employee with complete data:', employeeData);
      
      // Prepare complete updated data with all form fields
      const completeUpdatedData = {
        // Personal Details (all fields from the form)
        firstName: employeeData.firstName || "",
        lastName: employeeData.lastName || "",
        email: employeeData.email || "",
        mobileNumber: employeeData.mobileNumber || "",
        alternateMobileNumber: employeeData.alternateMobileNumber || "",
        dateOfBirth: employeeData.dateOfBirth || "",
        gender: employeeData.gender || "",
        maritalStatus: employeeData.maritalStatus || "",
        bloodGroup: employeeData.bloodGroup || "",
        emergencyContactName: employeeData.emergencyContactName || "",
        emergencyContactNumber: employeeData.emergencyContactNumber || "",
        permanentAddress: employeeData.permanentAddress || "",
        currentAddress: employeeData.currentAddress || "",
        
        // Employment Details (all fields from the form)
        joiningDate: employeeData.joiningDate || "",
        department: employeeData.department || "",
        designation: employeeData.designation || "",
        employeeType: employeeData.employeeType || "",
        reportingManager: employeeData.reportingManager || "",
        workLocation: employeeData.workLocation || "",
        shiftTiming: employeeData.shiftTiming || "",
        salary: employeeData.salary || "",
        bankAccountNumber: employeeData.bankAccountNumber || "",
        ifscCode: employeeData.ifscCode || "",
        pfNumber: employeeData.pfNumber || "",
        esiNumber: employeeData.esiNumber || "",
        remarks: employeeData.remarks || "",
        
        // Documents (if any uploaded/updated)
        documents: employeeData.documents || {},
        
        // Update timestamp
        lastUpdated: new Date().toISOString().split("T")[0],
      };

      console.log('📋 Complete employee update data:', completeUpdatedData);
      
      // Update employee with all data including documents
      const updatedEmployee = await EmployeeService.updateEmployee(selectedEmployee.id, completeUpdatedData);
      
      console.log('✅ Employee updated successfully:', updatedEmployee);
      
      // Refresh the employee list
      await loadEmployees();
      
      // Close dialogs and reset state
      setShowEditDialog(false);
      setSelectedEmployee(null);
      
      // Show success message with details
      const documentCount = employeeData.documents ? Object.keys(employeeData.documents).length : 0;
      const successMessage = documentCount > 0 
        ? `Employee updated successfully with ${documentCount} documents!`
        : "Employee updated successfully!";
      
      toast.success(successMessage);
      
    } catch (error) {
      console.error('❌ Error updating employee:', error);
      toast.error('Failed to update employee. Please try again.');
    }
  };

  const handleDeleteEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowDeleteDialog(true);
  };

  const confirmDeleteEmployee = async () => {
    if (!selectedEmployee) return;
    
    try {
      await EmployeeService.deleteEmployee(selectedEmployee.id);
      await loadEmployees(); // Refresh the list
      setShowDeleteDialog(false);
      setSelectedEmployee(null);
      toast.success("Employee removed successfully!");
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast.error('Failed to delete employee');
    }
  };

  const toggleActiveStatus = async (employeeId: string) => {
    try {
      const employee = employees.find(emp => emp.id === employeeId);
      if (!employee) return;

      const updatedData = {
        activeStatus: !employee.activeStatus,
        employeeStatus: !employee.activeStatus ? "Active" : "Inactive",
        lastUpdated: new Date().toISOString().split("T")[0],
      };

      await EmployeeService.updateEmployee(employeeId, updatedData);
      await loadEmployees(); // Refresh the list
      toast.success("Employee status updated!");
    } catch (error) {
      console.error('Error updating employee status:', error);
      toast.error('Failed to update employee status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700";
      case "Inactive":
        return "bg-gray-100 text-gray-700";
      case "On Leave":
        return "bg-yellow-100 text-yellow-700";
      case "Terminated":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const departments = ["Operations", "Finance", "HR", "IT", "Sales", "Marketing"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Employee Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage staff members and their employment details
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <User className="h-5 w-5" />
              Employee Directory
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search employees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full sm:w-64 text-sm"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40 text-sm">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="On Leave">On Leave</SelectItem>
                  <SelectItem value="Terminated">Terminated</SelectItem>
                </SelectContent>
              </Select>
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
              <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2 text-sm font-medium">
                    <Plus className="h-4 w-4" />
                    Add Employee
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[95vw] w-[95vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="create-employee-description">
                  <DialogHeader className="sr-only">
                    <DialogTitle>Create New Employee</DialogTitle>
                    <DialogDescription id="create-employee-description">
                      Add a new employee to your organization with their personal and professional details
                    </DialogDescription>
                  </DialogHeader>
                  <CreateEmployeeForm 
                    onSubmit={handleCreateEmployee}
                    onCancel={() => setShowCreateForm(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-sm text-muted-foreground mt-2">Loading employees...</p>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="vendor-table-header">
                      <TableHead className="text-sm font-medium">Employee Code</TableHead>
                      <TableHead className="text-sm font-medium">Full Name</TableHead>
                      <TableHead className="text-sm font-medium">Email</TableHead>
                      <TableHead className="text-sm font-medium">Mobile</TableHead>
                      <TableHead className="text-sm font-medium">Department</TableHead>
                      <TableHead className="text-sm font-medium">Designation</TableHead>
                      <TableHead className="text-sm font-medium">Joining Date</TableHead>
                      <TableHead className="text-sm font-medium">Active</TableHead>
                      <TableHead className="text-sm font-medium text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEmployees.map((employee) => (
                      <TableRow key={employee.id} className="vendor-table-row">
                        <TableCell className="vendor-code-cell text-sm">
                          {employee.employeeCode}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {employee.firstName} {employee.lastName}
                        </TableCell>
                        <TableCell className="text-sm">
                          {employee.email}
                        </TableCell>
                        <TableCell className="text-sm">
                          {employee.mobileNumber}
                        </TableCell>
                        <TableCell className="text-sm">
                          {employee.department}
                        </TableCell>
                        <TableCell className="text-sm">
                          {employee.designation}
                        </TableCell>
                        <TableCell className="text-sm">
                          {employee.joiningDate}
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={employee.activeStatus}
                            onCheckedChange={() => toggleActiveStatus(employee.id)}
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
                              <DropdownMenuItem 
                                className="text-sm"
                                onClick={() => handleViewEmployee(employee)}
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                View Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-sm"
                                onClick={() => handleEditEmployee(employee)}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Employee
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-sm text-red-600"
                                onClick={() => handleDeleteEmployee(employee)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Remove
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="pagination-container">
                <div className="pagination-info">
                  <span>Showing {filteredEmployees.length} of {employees.length}</span>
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
            </>
          )}
        </CardContent>
      </Card>

      {/* View Employee Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-[95vw] w-[95vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="view-employee-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Employee Profile
            </DialogTitle>
            <DialogDescription id="view-employee-description">
              View complete information about this employee
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">EMPLOYEE CODE</Label>
                  <p className="text-sm font-medium text-blue-600">{selectedEmployee.employeeCode}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">FULL NAME</Label>
                  <p className="text-sm font-medium">{selectedEmployee.firstName} {selectedEmployee.lastName}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">EMAIL</Label>
                  <p className="text-sm">{selectedEmployee.email}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">MOBILE NUMBER</Label>
                  <p className="text-sm">{selectedEmployee.mobileNumber}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">DEPARTMENT</Label>
                  <p className="text-sm">{selectedEmployee.department}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">DESIGNATION</Label>
                  <p className="text-sm">{selectedEmployee.designation}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">JOINING DATE</Label>
                  <p className="text-sm">{selectedEmployee.joiningDate}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">STATUS</Label>
                  <Badge className="bg-green-100 text-green-700">
                    {selectedEmployee.employeeStatus}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">REPORTING MANAGER</Label>
                  <p className="text-sm">{selectedEmployee.reportingManager}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">SALARY</Label>
                  <p className="text-sm font-medium">{selectedEmployee.salary}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>
              Close
            </Button>
            {selectedEmployee && (
              <Button onClick={() => {
                setShowViewDialog(false);
                handleEditEmployee(selectedEmployee);
              }}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Employee
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Employee Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-[95vw] w-[95vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="edit-employee-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit Employee
            </DialogTitle>
            <DialogDescription id="edit-employee-description">
              Update employee information and details
            </DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <CreateEmployeeForm 
              initialData={selectedEmployee}
              onSubmit={handleUpdateEmployee}
              onCancel={() => {
                setShowEditDialog(false);
                setSelectedEmployee(null);
              }}
              isEditing={true}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Employee Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-600" />
              Remove Employee
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this employee? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {selectedEmployee && (
            <div className="p-4 bg-gray-50 rounded-lg border">
              <div className="space-y-1">
                <div className="font-medium text-gray-900">{selectedEmployee.firstName} {selectedEmployee.lastName}</div>
                <div className="text-sm text-gray-600">{selectedEmployee.employeeCode}</div>
                <div className="text-sm text-gray-600">{selectedEmployee.department} - {selectedEmployee.designation}</div>
              </div>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={confirmDeleteEmployee}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Remove Employee
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}