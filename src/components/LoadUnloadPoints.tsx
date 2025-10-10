import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Badge } from "./ui/badge";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { 
  MapPin, 
  Search, 
  Plus, 
  Edit, 
  ExternalLink,
  Building,
  Loader2,
  RefreshCw,
  Trash2,
  MoreHorizontal,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { LoadPointService } from "../utils/firebase/firestore";
import { FormProgress, ValidatedSubmitButton } from "./ui/form-field";
import { useFormValidation, ValidationSchemas, getFormCompletionPercentage } from "../utils/formValidation";
import { toast } from "sonner@2.0.3";

interface LoadUnloadPoint {
  id: string;
  cityCode: string;
  cityName: string;
  address: string;
  mapLink: string;
  state: string;
  country: string;
  activeStatus: boolean;
  branch: string;
  type?: 'LOADING' | 'UNLOADING' | 'BOTH';
  contactNumber?: string;
  contactPerson?: string;
  operatingHours?: string;
  facilities?: string[];
  pincode?: string;
  latitude?: number;
  longitude?: number;
  createdAt?: any;
  updatedAt?: any;
}

const branches = ["Chennai", "Kochi", "Bangalore", "Hyderabad", "Mumbai", "Delhi", "Kolkata", "Pune", "Ahmedabad", "Jaipur"];

// Complete list of Indian States and Union Territories
const indianStates = [
  // States (28)
  "Andhra Pradesh",
  "Arunachal Pradesh", 
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  // Union Territories (8)
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry"
];

const countries = ["India"];

const pointTypes = [
  { value: 'LOADING', label: 'Loading Point' },
  { value: 'UNLOADING', label: 'Unloading Point' },
  { value: 'BOTH', label: 'Both Loading & Unloading' }
];

const facilities = [
  'Parking',
  'Security',
  'Loading Dock',
  'Crane',
  'Forklift',
  'Warehouse',
  'Rest Area',
  'Fuel Station',
  'Maintenance',
  'Weighbridge'
];

// Simple validation schema for basic load points
const loadPointSchema = ValidationSchemas.loadPoint;

export function LoadUnloadPoints() {
  const [data, setData] = useState<LoadUnloadPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingPoint, setEditingPoint] = useState<LoadUnloadPoint | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [pointToDelete, setPointToDelete] = useState<LoadUnloadPoint | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Form validation
  const { validateField, validateForm } = useFormValidation(loadPointSchema);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  
  const [formData, setFormData] = useState({
    branch: "",
    cityCode: "",
    cityName: "",
    mapLink: "",
    address: "",
    state: "",
    country: "India"
  });

  // Load load points from Firebase
  const loadLoadPoints = async () => {
    try {
      setLoading(true);
      const loadPointsData = await LoadPointService.getAllLoadPoints();
      setData(loadPointsData);
      
      // Store in local storage for offline access
      localStorage.setItem('mg-logistics-load-points', JSON.stringify(loadPointsData));
    } catch (error) {
      console.error('Error loading load points:', error);
      
      // Try to load from local storage as fallback
      const cachedData = localStorage.getItem('mg-logistics-load-points');
      if (cachedData) {
        setData(JSON.parse(cachedData));
        toast.info('Loaded from local cache - some data might be outdated');
      } else {
        toast.error('Failed to load load points');
      }
    } finally {
      setLoading(false);
    }
  };

  // Load load points on component mount
  useEffect(() => {
    loadLoadPoints();
  }, []);

  // Refresh load points data
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLoadPoints();
    setRefreshing(false);
    toast.success('Load points data refreshed');
  };

  // Filter data based on search query
  const filteredData = data.filter(point =>
    point.cityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    point.cityCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    point.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    point.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
    point.branch.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle status toggle
  const handleStatusToggle = async (point: LoadUnloadPoint) => {
    try {
      const updatedPoint = {
        ...point,
        activeStatus: !point.activeStatus
      };
      
      await LoadPointService.updateLoadPoint(point.id, updatedPoint);
      await loadLoadPoints();
      toast.success(`Load point ${!point.activeStatus ? 'activated' : 'deactivated'}`);
    } catch (error) {
      console.error('Error updating load point status:', error);
      toast.error('Failed to update load point status');
    }
  };

  // Handle form input changes with validation
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Mark field as touched
    setTouchedFields(prev => new Set(prev).add(name));

    // Validate field
    const error = validateField(name, value);
    setFormErrors(prev => ({
      ...prev,
      [name]: error || ""
    }));
  };

  // Handle select changes
  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Mark field as touched
    setTouchedFields(prev => new Set(prev).add(name));

    // Validate field
    const error = validateField(name, value);
    setFormErrors(prev => ({
      ...prev,
      [name]: error || ""
    }));
  };



  // Reset form
  const resetForm = () => {
    setFormData({
      branch: "",
      cityCode: "",
      cityName: "",
      mapLink: "",
      address: "",
      state: "",
      country: "India"
    });
    setFormErrors({});
    setTouchedFields(new Set());
  };

  // Open edit dialog
  const handleEdit = (point: LoadUnloadPoint) => {
    setEditingPoint(point);
    setFormData({
      branch: point.branch,
      cityCode: point.cityCode,
      cityName: point.cityName,
      mapLink: point.mapLink,
      address: point.address,
      state: point.state,
      country: point.country
    });
    setIsCreateDialogOpen(true);
  };

  // Check if all required fields are filled
  const isFormComplete = () => {
    const result = validateForm(formData);
    return result.isValid;
  };

  // Get form completion percentage
  const getCompletionPercentage = () => {
    return getFormCompletionPercentage(formData, loadPointSchema);
  };

  // Handle save (create or update)
  const handleSave = async () => {
    // Check basic required fields
    const requiredFields = ['branch', 'cityCode', 'cityName', 'address', 'state'];
    const missingFields = requiredFields.filter(field => !formData[field] || formData[field].toString().trim() === '');
    
    if (missingFields.length > 0) {
      toast.error(`Please fill in required fields: ${missingFields.join(', ')}`);
      return;
    }

    setSubmitting(true);
    try {
      const loadPointData = {
        branch: formData.branch,
        cityCode: formData.cityCode.toUpperCase(),
        cityName: formData.cityName,
        mapLink: formData.mapLink,
        address: formData.address,
        state: formData.state,
        country: formData.country,
        type: "BOTH",
        activeStatus: true
      };

      if (editingPoint) {
        // Update existing point
        await LoadPointService.updateLoadPoint(editingPoint.id, loadPointData);
        toast.success('Load point updated successfully');
      } else {
        // Create new point
        await LoadPointService.createLoadPoint(loadPointData);
        toast.success('Load point created successfully');
      }
      
      await loadLoadPoints();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving load point:', error);
      toast.error('Failed to save load point');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete
  const handleDeleteLoadPoint = async () => {
    if (!pointToDelete) return;

    try {
      await LoadPointService.deleteLoadPoint(pointToDelete.id);
      await loadLoadPoints();
      setIsDeleteDialogOpen(false);
      setPointToDelete(null);
      toast.success('Load point deleted successfully');
    } catch (error) {
      console.error('Error deleting load point:', error);
      toast.error('Failed to delete load point');
    }
  };

  // Close dialog and reset form
  const handleCloseDialog = () => {
    setIsCreateDialogOpen(false);
    setEditingPoint(null);
    resetForm();
  };

  // Open create dialog
  const handleCreateNew = () => {
    resetForm();
    setIsCreateDialogOpen(true);
  };

  // Get statistics
  const getStats = () => {
    const total = data.length;
    const active = data.filter(p => p.activeStatus).length;
    const inactive = total - active;
    const loading = data.filter(p => p.type === 'LOADING' || p.type === 'BOTH').length;
    const unloading = data.filter(p => p.type === 'UNLOADING' || p.type === 'BOTH').length;
    
    return { total, active, inactive, loading, unloading };
  };

  const stats = getStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading load points...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Load & Unload Points
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage pickup and drop-off locations for transportation
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            size="sm" 
            onClick={handleCreateNew}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Load Point
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
              <div className="text-xs text-muted-foreground">Total Points</div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.active}</div>
              <div className="text-xs text-muted-foreground">Active</div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats.inactive}</div>
              <div className="text-xs text-muted-foreground">Inactive</div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.loading}</div>
              <div className="text-xs text-muted-foreground">Loading</div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.unloading}</div>
              <div className="text-xs text-muted-foreground">Unloading</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Load & Unload Points ({filteredData.length})
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search load/unload points..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Building className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No load points found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery ? 'No load points match your search criteria.' : 'Start by adding your first load point.'}
              </p>
              {!searchQuery && (
                <Button onClick={handleCreateNew} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add First Load Point
                </Button>
              )}
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>City Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Map</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((point) => (
                    <TableRow key={point.id}>
                      <TableCell className="font-medium text-blue-600">
                        {point.cityCode}
                      </TableCell>
                      <TableCell className="font-medium">
                        {point.cityName}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          className={
                            point.type === 'LOADING' 
                              ? 'bg-blue-100 text-blue-700 border-blue-200' 
                              : point.type === 'UNLOADING'
                              ? 'bg-green-100 text-green-700 border-green-200'
                              : 'bg-purple-100 text-purple-700 border-purple-200'
                          }
                        >
                          {pointTypes.find(t => t.value === point.type)?.label || point.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="truncate" title={point.address}>
                          {point.address}
                        </div>
                        {point.pincode && (
                          <div className="text-xs text-muted-foreground">
                            PIN: {point.pincode}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>{point.branch}</TableCell>
                      <TableCell>{point.state}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={point.activeStatus}
                            onCheckedChange={() => handleStatusToggle(point)}
                          />
                          <Badge 
                            variant={point.activeStatus ? "default" : "secondary"}
                            className={point.activeStatus ? "bg-green-100 text-green-700" : ""}
                          >
                            {point.activeStatus ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => window.open(point.mapLink, '_blank')}
                          className="flex items-center gap-1 h-8 px-2"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span className="sr-only">Open map</span>
                        </Button>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(point)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Point
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setPointToDelete(point);
                                setIsDeleteDialogOpen(true);
                              }}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete Point
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {filteredData.length > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <div className="text-sm text-muted-foreground">
                Showing {filteredData.length} of {data.length} load points
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-7xl w-[80vw]" aria-describedby="load-point-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {editingPoint ? "Edit Load" : "Create Load"}
            </DialogTitle>
            <DialogDescription id="load-point-description">
              Add a new load/unload point to the system
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Branch Selection */}
            <div className="space-y-2">
              <Label htmlFor="branch">
                Branch <span className="text-red-500">*</span>
              </Label>
              <Select 
                value={formData.branch} 
                onValueChange={(value) => handleSelectChange('branch', value)}
              >
                <SelectTrigger className={formErrors.branch ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select a Branch" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map(branch => (
                    <SelectItem key={branch} value={branch}>
                      {branch}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.branch && (
                <p className="text-sm text-red-600">{formErrors.branch}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* City Code */}
              <div className="space-y-2">
                <Label htmlFor="cityCode">
                  City Code <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="cityCode"
                  name="cityCode"
                  value={formData.cityCode}
                  onChange={handleInputChange}
                  placeholder="Enter city code"
                  style={{ textTransform: 'uppercase' }}
                  className={formErrors.cityCode ? 'border-red-500' : ''}
                />
                {formErrors.cityCode && (
                  <p className="text-sm text-red-600">{formErrors.cityCode}</p>
                )}
              </div>

              {/* City Name */}
              <div className="space-y-2">
                <Label htmlFor="cityName">
                  City Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="cityName"
                  name="cityName"
                  value={formData.cityName}
                  onChange={handleInputChange}
                  placeholder="Enter city name"
                  className={formErrors.cityName ? 'border-red-500' : ''}
                />
                {formErrors.cityName && (
                  <p className="text-sm text-red-600">{formErrors.cityName}</p>
                )}
              </div>
            </div>

            {/* Map Link */}
            <div className="space-y-2">
              <Label htmlFor="mapLink">
                Map Link <span className="text-red-500">*</span>
              </Label>
              <Input
                id="mapLink"
                name="mapLink"
                value={formData.mapLink}
                onChange={handleInputChange}
                placeholder="Enter map link"
                className={formErrors.mapLink ? 'border-red-500' : ''}
              />
              {formErrors.mapLink && (
                <p className="text-sm text-red-600">{formErrors.mapLink}</p>
              )}
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address">
                Address <span className="text-red-500">*</span>
              </Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Enter address"
                className={formErrors.address ? 'border-red-500' : ''}
              />
              {formErrors.address && (
                <p className="text-sm text-red-600">{formErrors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* State */}
              <div className="space-y-2">
                <Label htmlFor="state">
                  State <span className="text-red-500">*</span>
                </Label>
                <Select 
                  value={formData.state} 
                  onValueChange={(value) => handleSelectChange('state', value)}
                >
                  <SelectTrigger className={formErrors.state ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60 overflow-y-auto">
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                      States
                    </div>
                    {indianStates.filter(state => 
                      !["Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"].includes(state)
                    ).map(state => (
                      <SelectItem key={state} value={state}>
                        {state}
                      </SelectItem>
                    ))}
                    <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground border-t mt-2 pt-2">
                      Union Territories
                    </div>
                    {["Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"].map(state => (
                      <SelectItem key={state} value={state}>
                        {state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.state && (
                  <p className="text-sm text-red-600">{formErrors.state}</p>
                )}
              </div>

              {/* Country */}
              <div className="space-y-2">
                <Label htmlFor="country">
                  Country <span className="text-red-500">*</span>
                </Label>
                <Select 
                  value={formData.country} 
                  onValueChange={(value) => handleSelectChange('country', value)}
                >
                  <SelectTrigger className={formErrors.country ? 'border-red-500' : ''}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map(country => (
                      <SelectItem key={country} value={country}>
                        {country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.country && (
                  <p className="text-sm text-red-600">{formErrors.country}</p>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {editingPoint ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Load Point</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{pointToDelete?.cityName}" load point? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPointToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteLoadPoint}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}