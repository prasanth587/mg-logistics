import React, { useState, useEffect } from "react";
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
import { toast } from "sonner@2.0.3";
import {
  Users,
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Eye,
  Trash2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { CreateCustomerForm } from "./CreateCustomerForm";
import { CustomerService } from "../utils/firebase/firestore";

interface Customer {
  id: string;
  customerCode: string;
  customerName: string;
  gstResponsiblePerson: string;
  paymentLicense?: string;
  paymentTerms: string;
  customerStatus: string;
  activeStatus: boolean;
  contactNumber?: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  panNumber?: string;
  agreements?: number;
  createdAt?: any;
  updatedAt?: any;
}

export function CustomerManagement() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Load customers from Firebase
  const loadCustomers = async () => {
    try {
      setLoading(true);
      const customersData = await CustomerService.getAllCustomers();
      setCustomers(customersData);
    } catch (error) {
      console.error('Error loading customers:', error);
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  // Load customers on component mount
  useEffect(() => {
    loadCustomers();
  }, []);

  // Refresh customers data
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadCustomers();
    setRefreshing(false);
    toast.success('Customers data refreshed');
  };

  // Handle customer creation
  const handleCustomerCreated = async (customerData: any) => {
    try {
      await CustomerService.createCustomer(customerData);
      await loadCustomers();
      setIsCreateDialogOpen(false);
      toast.success('Customer created successfully');
    } catch (error) {
      console.error('Error creating customer:', error);
      toast.error('Failed to create customer');
    }
  };

  // Handle customer update
  const handleCustomerUpdate = async (customerData: any) => {
    if (!selectedCustomer) return;
    
    try {
      await CustomerService.updateCustomer(selectedCustomer.id, customerData);
      await loadCustomers();
      setIsEditDialogOpen(false);
      setSelectedCustomer(null);
      toast.success('Customer updated successfully');
    } catch (error) {
      console.error('Error updating customer:', error);
      toast.error('Failed to update customer');
    }
  };

  // Handle customer deletion
  const handleDeleteCustomer = async () => {
    if (!customerToDelete) return;

    try {
      await CustomerService.deleteCustomer(customerToDelete.id);
      await loadCustomers();
      setIsDeleteDialogOpen(false);
      setCustomerToDelete(null);
      toast.success('Customer deleted successfully');
    } catch (error) {
      console.error('Error deleting customer:', error);
      toast.error('Failed to delete customer');
    }
  };

  // Handle status toggle
  const handleStatusToggle = async (customer: Customer) => {
    try {
      await CustomerService.updateCustomer(customer.id, {
        ...customer,
        activeStatus: !customer.activeStatus
      });
      await loadCustomers();
      toast.success(`Customer ${!customer.activeStatus ? 'activated' : 'deactivated'}`);
    } catch (error) {
      console.error('Error updating customer status:', error);
      toast.error('Failed to update customer status');
    }
  };

  // Filter customers based on search term
  const filteredCustomers = customers.filter(customer =>
    customer.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.customerCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.gstResponsiblePerson.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading customers...</span>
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
            Customer Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your customer relationships and contracts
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
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Customer
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="create-customer-description">
              <DialogHeader className="sr-only">
                <DialogTitle>Create New Customer</DialogTitle>
                <DialogDescription id="create-customer-description">
                  Add a new customer to your database with complete contact and business information
                </DialogDescription>
              </DialogHeader>
              <CreateCustomerForm 
                onSubmit={handleCustomerCreated}
                onCancel={() => setIsCreateDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Customers ({filteredCustomers.length})
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredCustomers.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No customers found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchTerm ? 'No customers match your search criteria.' : 'Start by adding your first customer.'}
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsCreateDialogOpen(true)} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add First Customer
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Code</TableHead>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Payment Terms</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium text-blue-600">
                      {customer.customerCode}
                    </TableCell>
                    <TableCell className="font-medium">
                      {customer.customerName}
                    </TableCell>
                    <TableCell>{customer.paymentTerms}</TableCell>
                    <TableCell>
                      <Switch
                        checked={customer.activeStatus}
                        onCheckedChange={() => handleStatusToggle(customer)}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setIsViewDialogOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Customer
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setCustomerToDelete(customer);
                              setIsDeleteDialogOpen(true);
                            }}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Customer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Customer Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="edit-customer-description">
          <DialogHeader className="sr-only">
            <DialogTitle>Edit Customer</DialogTitle>
            <DialogDescription id="edit-customer-description">
              Update customer information and business details
            </DialogDescription>
          </DialogHeader>
          {selectedCustomer && (
            <CreateCustomerForm 
              initialData={selectedCustomer}
              onSubmit={handleCustomerUpdate}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setSelectedCustomer(null);
              }}
              isEdit={true}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* View Customer Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-y-auto" aria-describedby="view-customer-description">
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
            <DialogDescription id="view-customer-description">
              Complete customer information
            </DialogDescription>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Customer Code</label>
                    <p className="text-sm font-medium">{selectedCustomer.customerCode}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Customer Name</label>
                    <p className="text-sm font-medium">{selectedCustomer.customerName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">GST Responsible Person</label>
                    <p className="text-sm font-medium">{selectedCustomer.gstResponsiblePerson}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Payment Terms</label>
                    <p className="text-sm font-medium">{selectedCustomer.paymentTerms}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Status</label>
                    <div className="mt-1">
                      <Badge 
                        className={
                          selectedCustomer.customerStatus === 'Approved' 
                            ? 'bg-green-100 text-green-700 border-green-200' 
                            : selectedCustomer.customerStatus === 'Pending'
                            ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                            : 'bg-red-100 text-red-700 border-red-200'
                        }
                      >
                        {selectedCustomer.customerStatus}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Active Status</label>
                    <p className="text-sm font-medium">
                      {selectedCustomer.activeStatus ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Contact Number</label>
                    <p className="text-sm font-medium">{selectedCustomer.contactNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Email</label>
                    <p className="text-sm font-medium">{selectedCustomer.email || 'N/A'}</p>
                  </div>
                </div>
              </div>
              {selectedCustomer.address && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Address</label>
                  <p className="text-sm font-medium">{selectedCustomer.address}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{customerToDelete?.customerName}"? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCustomerToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteCustomer}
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