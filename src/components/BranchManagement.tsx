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
import {
  Building,
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Eye,
  Trash2,
  MapPin,
  Users,
  Phone,
  X,
  Calendar,
  Mail,
} from "lucide-react";
import { CreateBranchForm } from "./CreateBranchForm";
import { BranchService } from "../utils/firebase/firestore";
import { toast } from "sonner@2.0.3";

interface Branch {
  id: string;
  branchCode: string;
  branchName: string;
  branchType: string;
  region: string;
  city: string;
  state: string;
  branchManager: string;
  contactNumber: string;
  email: string;
  operationalStatus: string;
  isActive: boolean;
  employeeCount: number;
  servicesOffered: string[];
  establishedDate: string;
  lastUpdated: string;
}

export function BranchManagement() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

  // Load branches from Firebase
  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    try {
      setLoading(true);
      const branchData = await BranchService.getAllBranches();
      setBranches(branchData);
    } catch (error) {
      console.error('Error loading branches:', error);
      toast.error('Failed to load branches');
    } finally {
      setLoading(false);
    }
  };

  // Filter branches based on search query, type, and region
  const filteredBranches = branches.filter((branch) => {
    const matchesSearch =
      branch.branchCode
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      branch.branchName
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      branch.city
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      branch.branchManager
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesType =
      typeFilter === "all" || branch.branchType === typeFilter;

    const matchesRegion =
      regionFilter === "all" || branch.region === regionFilter;

    return matchesSearch && matchesType && matchesRegion;
  });

  const handleCreateBranch = async (branchData: any) => {
    try {
      const newBranch = {
        branchCode: `BRN-${String(branches.length + 1).padStart(3, "0")}`,
        branchName: branchData.branchName,
        branchType: branchData.branchType,
        region: branchData.region,
        city: branchData.city,
        state: branchData.state,
        branchManager: branchData.branchManager,
        contactNumber: branchData.contactNumber,
        email: branchData.email,
        operationalStatus: "Operational",
        isActive: true,
        employeeCount: 0,
        servicesOffered: branchData.servicesOffered || [],
        establishedDate: branchData.establishedDate,
        lastUpdated: new Date().toISOString().split("T")[0],
      };

      await BranchService.createBranch(newBranch);
      await loadBranches(); // Refresh the list
      setShowCreateForm(false);
      toast.success("Branch created successfully!");
    } catch (error) {
      console.error('Error creating branch:', error);
      toast.error('Failed to create branch');
    }
  };

  const handleViewBranch = (branch: Branch) => {
    setSelectedBranch(branch);
    setShowViewDialog(true);
  };

  const handleEditBranch = (branch: Branch) => {
    setSelectedBranch(branch);
    setShowEditDialog(true);
  };

  const handleUpdateBranch = async (branchData: any) => {
    if (!selectedBranch) return;
    
    try {
      const updatedData = {
        branchName: branchData.branchName,
        branchType: branchData.branchType,
        region: branchData.region,
        city: branchData.city,
        state: branchData.state,
        branchManager: branchData.branchManager,
        contactNumber: branchData.contactNumber,
        email: branchData.email,
        servicesOffered: branchData.servicesOffered || selectedBranch.servicesOffered,
        lastUpdated: new Date().toISOString().split("T")[0],
      };
      
      await BranchService.updateBranch(selectedBranch.id, updatedData);
      await loadBranches(); // Refresh the list
      setShowEditDialog(false);
      setSelectedBranch(null);
      toast.success("Branch updated successfully!");
    } catch (error) {
      console.error('Error updating branch:', error);
      toast.error('Failed to update branch');
    }
  };

  const handleCloseBranch = (branch: Branch) => {
    setSelectedBranch(branch);
    setShowCloseDialog(true);
  };

  const confirmCloseBranch = async () => {
    if (!selectedBranch) return;
    
    try {
      const updatedData = {
        operationalStatus: "Temporarily Closed",
        isActive: false,
        lastUpdated: new Date().toISOString().split("T")[0],
      };
      
      await BranchService.updateBranch(selectedBranch.id, updatedData);
      await loadBranches(); // Refresh the list
      setShowCloseDialog(false);
      setSelectedBranch(null);
      toast.success("Branch closed successfully!");
    } catch (error) {
      console.error('Error closing branch:', error);
      toast.error('Failed to close branch');
    }
  };

  const toggleActiveStatus = async (branchId: string) => {
    try {
      const branch = branches.find(b => b.id === branchId);
      if (!branch) return;

      const updatedData = {
        isActive: !branch.isActive,
        operationalStatus: !branch.isActive ? "Operational" : "Inactive",
        lastUpdated: new Date().toISOString().split("T")[0],
      };

      await BranchService.updateBranch(branchId, updatedData);
      await loadBranches(); // Refresh the list
      toast.success("Branch status updated!");
    } catch (error) {
      console.error('Error updating branch status:', error);
      toast.error('Failed to update branch status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Operational":
        return "bg-green-100 text-green-700";
      case "Inactive":
        return "bg-gray-100 text-gray-700";
      case "Under Maintenance":
        return "bg-yellow-100 text-yellow-700";
      case "Temporarily Closed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Headquarters":
        return "bg-purple-100 text-purple-700";
      case "Regional":
        return "bg-blue-100 text-blue-700";
      case "Hub":
        return "bg-orange-100 text-orange-700";
      case "Service Center":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const branchTypes = ["Headquarters", "Regional", "Hub", "Service Center"];
  const regions = ["North India", "South India", "East India", "West India", "Central India"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Branch Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage branch locations and operational details
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <Building className="h-5 w-5" />
              Branch Network
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search branches..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full sm:w-64 text-sm"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full sm:w-40 text-sm">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {branchTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={regionFilter} onValueChange={setRegionFilter}>
                <SelectTrigger className="w-full sm:w-40 text-sm">
                  <SelectValue placeholder="Filter by region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  {regions.map((region) => (
                    <SelectItem key={region} value={region}>
                      {region}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2 text-sm font-medium">
                    <Plus className="h-4 w-4" />
                    Add Branch
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="create-branch-description">
                  <div className="sr-only">
                    <h2>Create New Branch</h2>
                    <p id="create-branch-description">Add a new branch location with operational details and management information</p>
                  </div>
                  <CreateBranchForm 
                    onSubmit={handleCreateBranch}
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
                <p className="text-sm text-muted-foreground mt-2">Loading branches...</p>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="vendor-table-header">
                      <TableHead className="text-sm font-medium">Branch Code</TableHead>
                      <TableHead className="text-sm font-medium">Branch Name</TableHead>
                      <TableHead className="text-sm font-medium">Type</TableHead>
                      <TableHead className="text-sm font-medium">Location</TableHead>
                      <TableHead className="text-sm font-medium">Manager</TableHead>
                      <TableHead className="text-sm font-medium">Contact</TableHead>
                      <TableHead className="text-sm font-medium">Employees</TableHead>
                      <TableHead className="text-sm font-medium">Active</TableHead>
                      <TableHead className="text-sm font-medium text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBranches.map((branch) => (
                      <TableRow key={branch.id} className="vendor-table-row">
                        <TableCell className="vendor-code-cell text-sm">
                          {branch.branchCode}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {branch.branchName}
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getTypeColor(branch.branchType)} text-xs`}>
                            {branch.branchType}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <div>
                              <div>{branch.city}, {branch.state}</div>
                              <div className="text-xs text-gray-500">{branch.region}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {branch.branchManager}
                        </TableCell>
                        <TableCell className="text-sm">
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <div>
                              <div>{branch.contactNumber}</div>
                              <div className="text-xs text-gray-500">{branch.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-blue-500" />
                            <span>{branch.employeeCount}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={branch.isActive}
                            onCheckedChange={() => toggleActiveStatus(branch.id)}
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
                                onClick={() => handleViewBranch(branch)}
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-sm"
                                onClick={() => handleEditBranch(branch)}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Branch
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-sm text-red-600"
                                onClick={() => handleCloseBranch(branch)}
                              >
                                <X className="mr-2 h-4 w-4" />
                                Close Branch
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
                  <span>Showing {filteredBranches.length} of {branches.length}</span>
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

      {/* View Branch Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="view-branch-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Branch Details
            </DialogTitle>
            <DialogDescription id="view-branch-description">
              View complete information about this branch location
            </DialogDescription>
          </DialogHeader>
          {selectedBranch && (
            <div className="space-y-6 overflow-y-auto flex-1 p-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">BRANCH CODE</Label>
                    <p className="text-sm font-medium text-blue-600">{selectedBranch.branchCode}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">BRANCH NAME</Label>
                    <p className="text-sm font-medium">{selectedBranch.branchName}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">BRANCH TYPE</Label>
                    <Badge className={`${getTypeColor(selectedBranch.branchType)} w-fit`}>
                      {selectedBranch.branchType}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">LOCATION</Label>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{selectedBranch.city}, {selectedBranch.state}</p>
                        <p className="text-xs text-gray-600">{selectedBranch.region}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">BRANCH MANAGER</Label>
                    <p className="text-sm font-medium">{selectedBranch.branchManager}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">CONTACT NUMBER</Label>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <p className="text-sm">{selectedBranch.contactNumber}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">EMAIL</Label>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <p className="text-sm">{selectedBranch.email}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">OPERATIONAL STATUS</Label>
                    <Badge className={`${getStatusColor(selectedBranch.operationalStatus)} w-fit`}>
                      {selectedBranch.operationalStatus}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">EMPLOYEE COUNT</Label>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-500" />
                      <p className="text-sm font-medium">{selectedBranch.employeeCount} employees</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-500">ESTABLISHED DATE</Label>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <p className="text-sm">{selectedBranch.establishedDate}</p>
                    </div>
                  </div>
                </div>
              </div>
              {selectedBranch.servicesOffered && selectedBranch.servicesOffered.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-500">SERVICES OFFERED</Label>
                  <div className="flex flex-wrap gap-2">
                    {selectedBranch.servicesOffered.map((service, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {service}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>
              Close
            </Button>
            {selectedBranch && (
              <Button onClick={() => {
                setShowViewDialog(false);
                handleEditBranch(selectedBranch);
              }}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Branch
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Branch Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="edit-branch-description">
          <DialogHeader className="sr-only">
            <DialogTitle>Edit Branch</DialogTitle>
            <DialogDescription id="edit-branch-description">
              Update branch information and operational details
            </DialogDescription>
          </DialogHeader>
          {selectedBranch && (
            <CreateBranchForm 
              initialData={selectedBranch}
              onSubmit={handleUpdateBranch}
              onCancel={() => {
                setShowEditDialog(false);
                setSelectedBranch(null);
              }}
              isEditing={true}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Close Branch Dialog */}
      <AlertDialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <X className="h-5 w-5 text-red-600" />
              Close Branch
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to close this branch? This will set the branch status to "Temporarily Closed" and deactivate it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {selectedBranch && (
            <div className="p-4 bg-gray-50 rounded-lg border">
              <div className="space-y-1">
                <div className="font-medium text-gray-900">{selectedBranch.branchName}</div>
                <div className="text-sm text-gray-600">{selectedBranch.branchCode}</div>
                <div className="text-sm text-gray-600">{selectedBranch.city}, {selectedBranch.state}</div>
                <div className="text-sm text-gray-600">Manager: {selectedBranch.branchManager}</div>
              </div>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={confirmCloseBranch}
            >
              <X className="h-4 w-4 mr-2" />
              Close Branch
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}