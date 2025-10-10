import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { VisuallyHidden } from "./ui/visually-hidden";
import { toast } from "sonner@2.0.3";
import { downloadDocument, downloadDocumentDirect } from "../utils/documentDownloadService";
import { 
  Building,
  Search,
  Plus,
  MoreHorizontal,
  Eye,
  Edit,
  CheckCircle,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  FileText,
  Download,
  ExternalLink,
  FolderOpen
} from "lucide-react";
import { CreateVendorForm } from "./CreateVendorForm";
import { VendorService } from "../utils/firebase/firestore";


interface Vendor {
  id: string;
  vendorCode: string;
  vendorName: string;
  ownerName: string;
  tdsDeclaration: string;
  vendorStatus: 'Approved' | 'Pending' | 'Rejected';
  activeStatus: boolean;
  contactNumber?: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  panNumber?: string;
  panCardFile?: any;
  vehicles?: any[];
  createdAt?: any;
  updatedAt?: any;
}

// Optimized document counting functions
const countVendorDocuments = (vendor: Vendor) => {
  try {
    let count = 0;
    
    // Count PAN card
    if (vendor.panCardFile?.downloadURL) {
      count++;
    }
    
    // Count vehicle documents
    if (vendor.vehicles && Array.isArray(vendor.vehicles)) {
      vendor.vehicles.forEach((vehicle: any) => {
        const documentTypes = ['rcDocument', 'insurance', 'pucc', 'npDocument', 'fitness', 'tax', 'mpDocument'];
        documentTypes.forEach(docType => {
          if (vehicle[docType]?.downloadURL) {
            count++;
          }
        });
      });
    }
    
    return count;
  } catch (error) {
    console.warn('Error counting documents for vendor:', vendor.id, error);
    return 0;
  }
};

const getVendorDocumentTypes = (vendor: Vendor) => {
  try {
    const documentTypes: string[] = [];
    
    // Add PAN card
    if (vendor.panCardFile?.downloadURL) {
      documentTypes.push('PAN Card');
    }
    
    // Add vehicle documents
    if (vendor.vehicles && Array.isArray(vendor.vehicles)) {
      vendor.vehicles.forEach((vehicle: any, index: number) => {
        const vehicleName = vehicle.vehicleNumber || `Vehicle ${index + 1}`;
        const docTypeMap = {
          rcDocument: 'RC',
          insurance: 'Insurance',
          pucc: 'PUCC',
          npDocument: 'NP',
          fitness: 'Fitness',
          tax: 'Tax',
          mpDocument: 'MP'
        };
        
        Object.entries(docTypeMap).forEach(([docType, displayName]) => {
          if (vehicle[docType]?.downloadURL) {
            documentTypes.push(`${displayName} (${vehicleName})`);
          }
        });
      });
    }
    
    return documentTypes;
  } catch (error) {
    console.warn('Error getting document types for vendor:', vendor.id, error);
    return [];
  }
};

// Helper component for displaying document cards
function DocumentCard({ title, document }: { title: string; document: any }) {
  const formatFileSize = (bytes: number) => {
    try {
      if (!bytes || typeof bytes !== 'number') return 'Unknown size';
      const mb = bytes / 1024 / 1024;
      return `${mb.toFixed(2)} MB`;
    } catch (error) {
      return 'Unknown size';
    }
  };

  const getFileExtension = (fileName: string) => {
    try {
      if (!fileName || typeof fileName !== 'string') return '';
      return fileName.split('.').pop()?.toUpperCase() || '';
    } catch (error) {
      return '';
    }
  };

  const formatDate = (dateString: string) => {
    try {
      if (!dateString) return '';
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return '';
    }
  };

  // Safety check for document object
  if (!document || typeof document !== 'object') {
    return (
      <div className="border rounded-lg p-4 bg-gray-50 shadow-sm overflow-hidden">
        <div className="text-center text-gray-500 text-sm py-2">
          Document unavailable
        </div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg p-4 bg-white shadow-sm overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <FileText className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <h5 className="font-medium text-gray-900 text-sm leading-tight mb-1 truncate">
              {title || 'Document'}
            </h5>
            <p className="text-xs text-gray-600 truncate mb-2">
              {document.fileName || document.file?.name || 'Document'}
            </p>
            <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mb-1">
              {document.fileSize && (
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {formatFileSize(document.fileSize)}
                </span>
              )}
              {document.fileName && (
                <span className="text-xs text-blue-600 font-medium whitespace-nowrap">
                  {getFileExtension(document.fileName)}
                </span>
              )}
            </div>
            {document.uploadedAt && (
              <p className="text-xs text-gray-500 whitespace-nowrap">
                {formatDate(document.uploadedAt)}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-1.5 flex-shrink-0">
          {document.downloadURL && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const fileName = document.fileName || `${title.toLowerCase().replace(/\s+/g, '-')}.pdf`;
                  await downloadDocument(
                    document.downloadURL,
                    fileName,
                    {
                      showProgress: true,
                      successMessage: `📄 Document opened: ${title}`,
                      errorMessage: `Failed to open ${title} document`
                    }
                  );
                }}
                className="flex items-center gap-1 text-xs px-2 py-1 h-auto whitespace-nowrap"
              >
                <ExternalLink className="h-3 w-3" />
                View
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const fileName = document.fileName || `${title.toLowerCase().replace(/\s+/g, '-')}.pdf`;
                  await downloadDocumentDirect(
                    document.downloadURL,
                    fileName,
                    {
                      showProgress: true,
                      successMessage: `✅ ${title} downloaded: ${fileName}`,
                      errorMessage: `Failed to download ${title} document`
                    }
                  );
                }}
                className="flex items-center gap-1 text-xs px-2 py-1 h-auto whitespace-nowrap"
              >
                <Download className="h-3 w-3" />
                Download
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function VendorManagement() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isViewDocumentsDialogOpen, setIsViewDocumentsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [vendorToDelete, setVendorToDelete] = useState<Vendor | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Load vendors from Firebase
  const loadVendors = async () => {
    try {
      setLoading(true);
      const vendorsData = await VendorService.getAllVendors();
      setVendors(vendorsData);
    } catch (error) {
      console.error('Error loading vendors:', error);
      toast.error('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  // Load vendors on component mount
  useEffect(() => {
    loadVendors();
  }, []);

  // Refresh vendors data
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadVendors();
    setRefreshing(false);
    toast.success('Vendors data refreshed');
  };

  // Handle vendor creation
  const handleVendorCreated = async (vendorData: any) => {
    try {
      console.log('🚛 Creating vendor with data:', vendorData);
      const result = await VendorService.createVendor(vendorData);
      console.log('✅ Vendor creation result:', result);
      
      await loadVendors();
      setIsCreateDialogOpen(false);
      
      // Enhanced success message
      toast.success('Vendor created successfully!', {
        description: 'All vendor information has been saved to the database',
        duration: 4000,
      });
    } catch (error) {
      console.error('❌ Error creating vendor:', error);
      
      // Detailed error reporting
      let errorMessage = 'Failed to create vendor';
      let errorDescription = 'Please try again';
      
      if (error.code === 'permission-denied') {
        errorMessage = 'Permission denied';
        errorDescription = 'Please login and check Firestore security rules';
      } else if (error.code === 'unavailable') {
        errorMessage = 'Firebase service unavailable';
        errorDescription = 'Check your internet connection and try again';
      } else if (error.code === 'invalid-argument') {
        errorMessage = 'Invalid data format';
        errorDescription = 'Some form data contains unsupported values';
      } else if (error.message) {
        errorMessage = 'Database error';
        errorDescription = error.message;
      }
      
      toast.error(errorMessage, {
        description: errorDescription,
        duration: 5000,
      });
    }
  };

  // Handle vendor update
  const handleVendorUpdate = async (vendorData: any) => {
    if (!selectedVendor) return;
    
    try {
      await VendorService.updateVendor(selectedVendor.id, vendorData);
      await loadVendors();
      setIsEditDialogOpen(false);
      setSelectedVendor(null);
      toast.success('Vendor updated successfully');
    } catch (error) {
      console.error('Error updating vendor:', error);
      toast.error('Failed to update vendor');
    }
  };

  // Handle vendor deletion
  const handleDeleteVendor = async () => {
    if (!vendorToDelete) return;

    try {
      await VendorService.deleteVendor(vendorToDelete.id);
      await loadVendors();
      setIsDeleteDialogOpen(false);
      setVendorToDelete(null);
      toast.success('Vendor deleted successfully');
    } catch (error) {
      console.error('Error deleting vendor:', error);
      toast.error('Failed to delete vendor');
    }
  };

  // Handle status toggle
  const handleStatusToggle = async (vendor: Vendor) => {
    try {
      await VendorService.updateVendor(vendor.id, {
        ...vendor,
        activeStatus: !vendor.activeStatus
      });
      await loadVendors();
      toast.success(`Vendor ${!vendor.activeStatus ? 'activated' : 'deactivated'}`);
    } catch (error) {
      console.error('Error updating vendor status:', error);
      toast.error('Failed to update vendor status');
    }
  };

  // Handle view documents with useCallback to prevent re-renders
  const handleViewDocuments = useCallback((vendor: Vendor) => {
    setSelectedVendor(vendor);
    setIsViewDocumentsDialogOpen(true);
  }, []);

  // Filter vendors based on search term with memoization
  const filteredVendors = useMemo(() => {
    if (!searchTerm.trim()) return vendors;
    
    const searchLower = searchTerm.toLowerCase();
    return vendors.filter(vendor => {
      try {
        return (
          (vendor.vendorName || '').toLowerCase().includes(searchLower) ||
          (vendor.vendorCode || '').toLowerCase().includes(searchLower) ||
          (vendor.ownerName || '').toLowerCase().includes(searchLower)
        );
      } catch (error) {
        console.warn('Error filtering vendor:', vendor.id, error);
        return false;
      }
    });
  }, [vendors, searchTerm]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading vendors...</span>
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
            Vendor Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your vendor database and relationships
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
                Add Vendor
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="create-vendor-description">
              <VisuallyHidden>
                <DialogHeader>
                  <DialogTitle>Create New Vendor</DialogTitle>
                  <DialogDescription id="create-vendor-description">
                    Add a new vendor to your database
                  </DialogDescription>
                </DialogHeader>
              </VisuallyHidden>
              <CreateVendorForm 
                onSubmit={handleVendorCreated}
                onCancel={() => setIsCreateDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader className="vendor-table-header">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Vendors ({filteredVendors.length})
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search vendors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredVendors.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Building className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No vendors found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchTerm ? 'No vendors match your search criteria.' : 'Start by adding your first vendor.'}
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsCreateDialogOpen(true)} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add First Vendor
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="vendor-table-header">
                  <TableHead>Vendor Code</TableHead>
                  <TableHead>Vendor Name</TableHead>
                  <TableHead>Owner Name</TableHead>
                  <TableHead>TDS Declaration</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVendors.map((vendor) => (
                  <TableRow key={vendor.id} className="vendor-table-row">
                    <TableCell className="vendor-code-cell">
                      {vendor.vendorCode}
                    </TableCell>
                    <TableCell className="font-medium">
                      {vendor.vendorName}
                    </TableCell>
                    <TableCell>{vendor.ownerName}</TableCell>
                    <TableCell>{vendor.tdsDeclaration}</TableCell>
                    <TableCell>
                      {(() => {
                        const docCount = countVendorDocuments(vendor);
                        
                        return docCount > 0 ? (
                          <div className="flex items-center gap-2">
                            <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
                              {docCount} docs
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDocuments(vendor)}
                              className="h-6 w-6 p-0 text-blue-600 hover:text-blue-700"
                            >
                              <FileText className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-600 border-gray-200 text-xs">
                            No docs
                          </Badge>
                        );
                      })()}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={vendor.activeStatus}
                        onCheckedChange={() => handleStatusToggle(vendor)}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            className="vendor-action-button h-8 w-8 p-0"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedVendor(vendor);
                              setIsViewDialogOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleViewDocuments(vendor)}
                          >
                            <FileText className="h-4 w-4 mr-2" />
                            View Documents
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedVendor(vendor);
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Vendor
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setVendorToDelete(vendor);
                              setIsDeleteDialogOpen(true);
                            }}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Vendor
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

      {/* Edit Vendor Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-hidden form-container-responsive flex flex-col" aria-describedby="edit-vendor-description">
          <VisuallyHidden>
            <DialogHeader>
              <DialogTitle>Edit Vendor</DialogTitle>
              <DialogDescription id="edit-vendor-description">
                Update vendor information
              </DialogDescription>
            </DialogHeader>
          </VisuallyHidden>
          {selectedVendor && (
            <CreateVendorForm 
              initialData={selectedVendor}
              onSubmit={handleVendorUpdate}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setSelectedVendor(null);
              }}
              isEdit={true}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* View Vendor Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-[98vw] w-[98vw] max-h-[95vh] overflow-y-auto" aria-describedby="view-vendor-description">
          <DialogHeader>
            <DialogTitle>Vendor Details</DialogTitle>
            <DialogDescription id="view-vendor-description">
              Complete vendor information
            </DialogDescription>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Vendor Code</label>
                    <p className="text-sm font-medium">{selectedVendor.vendorCode}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Vendor Name</label>
                    <p className="text-sm font-medium">{selectedVendor.vendorName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Owner Name</label>
                    <p className="text-sm font-medium">{selectedVendor.ownerName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">TDS Declaration</label>
                    <p className="text-sm font-medium">{selectedVendor.tdsDeclaration}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Status</label>
                    <div className="mt-1">
                      <Badge 
                        className={
                          selectedVendor.vendorStatus === 'Approved' 
                            ? 'vendor-status-badge' 
                            : selectedVendor.vendorStatus === 'Pending'
                            ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                            : 'bg-red-100 text-red-700 border-red-200'
                        }
                      >
                        {selectedVendor.vendorStatus}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Active Status</label>
                    <p className="text-sm font-medium">
                      {selectedVendor.activeStatus ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Contact Number</label>
                    <p className="text-sm font-medium">{selectedVendor.contactNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Email</label>
                    <p className="text-sm font-medium">{selectedVendor.email || 'N/A'}</p>
                  </div>
                </div>
              </div>
              {selectedVendor.address && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Address</label>
                  <p className="text-sm font-medium">{selectedVendor.address}</p>
                </div>
              )}
              
              {/* Documents Summary */}
              <div className="border-t pt-4">
                <label className="text-sm font-medium text-gray-600">Documents</label>
                <div className="mt-2">
                  {(() => {
                    const docCount = countVendorDocuments(selectedVendor);
                    const documentTypes = getVendorDocumentTypes(selectedVendor);
                    
                    return docCount > 0 ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-green-100 text-green-700 border-green-200">
                            {docCount} Documents Uploaded
                          </Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setIsViewDialogOpen(false);
                              setIsViewDocumentsDialogOpen(true);
                            }}
                            className="flex items-center gap-1 text-xs"
                          >
                            <FileText className="h-3 w-3" />
                            View All
                          </Button>
                        </div>
                        <div className="text-xs text-gray-600">
                          {documentTypes.slice(0, 3).join(', ')}
                          {documentTypes.length > 3 && ` and ${documentTypes.length - 3} more...`}
                        </div>
                      </div>
                    ) : (
                      <Badge className="bg-gray-100 text-gray-600 border-gray-200">
                        No Documents Uploaded
                      </Badge>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsViewDialogOpen(false)}
            >
              Close
            </Button>
            {selectedVendor && (
              <Button 
                variant="outline"
                onClick={() => {
                  setIsViewDialogOpen(false);
                  setIsViewDocumentsDialogOpen(true);
                }}
                className="flex items-center gap-2"
              >
                <FileText className="h-4 w-4" />
                View Documents
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Documents Dialog */}
      <Dialog open={isViewDocumentsDialogOpen} onOpenChange={setIsViewDocumentsDialogOpen}>
        <DialogContent className="max-w-[90vw] w-[90vw] max-h-[85vh] overflow-y-auto p-0" aria-describedby="view-documents-description">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FolderOpen className="h-6 w-6 text-blue-600" />
              Documents - {selectedVendor?.vendorName}
            </DialogTitle>
            <DialogDescription id="view-documents-description" className="text-gray-600">
              View and download all uploaded documents for this vendor
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-4">
            {selectedVendor && (
              <div className="space-y-8">
                {/* Vendor Documents Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 pb-3 border-b border-gray-200">
                    <FileText className="h-5 w-5 text-blue-600" />
                    Vendor Documents
                  </h3>
                  
                  {/* PAN Card Document */}
                  {selectedVendor.panCardFile && (
                    <div className="pod-document-item-perfect">
                      <div className="pod-document-content">
                        <div className="pod-document-icon">
                          <div className="pod-icon-container">
                            <FileText className="h-4 w-4 text-white" />
                          </div>
                        </div>
                        <div className="pod-document-info">
                          <h4 className="pod-document-title">PAN Card</h4>
                          <div className="pod-document-status">
                            <span className="pod-status-badge available">
                              <Download className="h-3 w-3" />
                              Available
                            </span>
                            <span className="pod-hint-text">
                              {selectedVendor.panCardFile.fileName || 'PAN Card Document'}
                            </span>
                            {selectedVendor.panCardFile.fileSize && (
                              <span className="pod-hint-text">
                                Size: {(selectedVendor.panCardFile.fileSize / 1024 / 1024).toFixed(2)} MB
                              </span>
                            )}
                            {selectedVendor.panCardFile.uploadedAt && (
                              <span className="pod-hint-text">
                                Uploaded: {new Date(selectedVendor.panCardFile.uploadedAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="pod-document-action">
                        {selectedVendor.panCardFile.downloadURL && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              const fileName = selectedVendor.panCardFile.fileName || 'pan-card.pdf';
                              await downloadDocumentDirect(
                                selectedVendor.panCardFile.downloadURL,
                                fileName,
                                {
                                  showProgress: true,
                                  successMessage: `✅ PAN Card downloaded: ${fileName}`,
                                  errorMessage: 'Failed to download PAN Card document'
                                }
                              );
                            }}
                            className="pod-download-button"
                          >
                            <Download className="h-4 w-4" />
                            Download
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Other Vendor Documents */}
                  {!selectedVendor.panCardFile && (
                    <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                      <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No vendor documents uploaded</p>
                    </div>
                  )}
                </div>

                {/* Vehicle Documents Section */}
                {selectedVendor.vehicles && Array.isArray(selectedVendor.vehicles) && selectedVendor.vehicles.length > 0 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 pb-3 border-b border-gray-200">
                      <FileText className="h-5 w-5 text-green-600" />
                      Vehicle Documents
                    </h3>
                    
                    {selectedVendor.vehicles.map((vehicle, vehicleIndex) => {
                      try {
                        // Check if vehicle has any documents with downloadURL
                        const documentTypes = ['rcDocument', 'insurance', 'pucc', 'npDocument', 'fitness', 'tax', 'mpDocument'];
                        const hasDocuments = documentTypes.some(docType => vehicle[docType]?.downloadURL);
                        
                        if (!hasDocuments) return null;

                        return (
                          <div key={`vehicle-${vehicleIndex}-${vehicle.id || vehicle.vehicleNumber || vehicleIndex}`} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 className="font-semibold text-blue-900 mb-4 text-base flex items-center gap-2">
                              <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                              {vehicle.vehicleNumber || `Vehicle ${vehicleIndex + 1}`}
                              {vehicle.vehicleType && (
                                <span className="text-sm font-normal text-blue-700 bg-blue-100 px-2 py-1 rounded">
                                  {vehicle.vehicleType}
                                </span>
                              )}
                            </h4>
                            
                            <div className="space-y-3">
                              {documentTypes.map(docType => {
                                const document = vehicle[docType];
                                if (!document?.downloadURL) return null;
                                
                                const titleMap = {
                                  rcDocument: 'RC Document',
                                  insurance: 'Insurance',
                                  pucc: 'PUCC',
                                  npDocument: 'NP Document',
                                  fitness: 'Fitness Certificate',
                                  tax: 'Tax Document',
                                  mpDocument: 'MP Document'
                                };
                                
                                return (
                                  <div key={`${docType}-${vehicleIndex}`} className="pod-document-item-perfect bg-white">
                                    <div className="pod-document-content">
                                      <div className="pod-document-icon">
                                        <div className="pod-icon-container">
                                          <FileText className="h-4 w-4 text-white" />
                                        </div>
                                      </div>
                                      <div className="pod-document-info">
                                        <h4 className="pod-document-title">{titleMap[docType]}</h4>
                                        <div className="pod-document-status">
                                          <span className="pod-status-badge available">
                                            <Download className="h-3 w-3" />
                                            Available
                                          </span>
                                          <span className="pod-hint-text">
                                            {document.fileName || document.file?.name || `${titleMap[docType]} Document`}
                                          </span>
                                          {document.fileSize && (
                                            <span className="pod-hint-text">
                                              Size: {(document.fileSize / 1024 / 1024).toFixed(2)} MB
                                            </span>
                                          )}
                                          {document.uploadedAt && (
                                            <span className="pod-hint-text">
                                              Uploaded: {new Date(document.uploadedAt).toLocaleDateString()}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="pod-document-action">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={async () => {
                                          const fileName = document.fileName || `${titleMap[docType].toLowerCase().replace(/\s+/g, '-')}-document.pdf`;
                                          await downloadDocumentDirect(
                                            document.downloadURL,
                                            fileName,
                                            {
                                              showProgress: true,
                                              successMessage: `✅ ${titleMap[docType]} downloaded: ${fileName}`,
                                              errorMessage: `Failed to download ${titleMap[docType]} document`
                                            }
                                          );
                                        }}
                                        className="pod-download-button"
                                      >
                                        <Download className="h-4 w-4" />
                                        Download
                                      </Button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      } catch (error) {
                        console.warn('Error rendering vehicle documents:', error);
                        return null;
                      }
                    })}
                  </div>
                )}

                {/* No Documents Message */}
                {(() => {
                  try {
                    const hasPanCard = selectedVendor.panCardFile?.downloadURL;
                    const hasVehicleDocs = selectedVendor.vehicles && Array.isArray(selectedVendor.vehicles) && 
                      selectedVendor.vehicles.some((vehicle: any) => {
                        const documentTypes = ['rcDocument', 'insurance', 'pucc', 'npDocument', 'fitness', 'tax', 'mpDocument'];
                        return documentTypes.some(docType => vehicle[docType]?.downloadURL);
                      });
                    
                    if (!hasPanCard && !hasVehicleDocs) {
                      return (
                        <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                          <FolderOpen className="h-16 w-16 mx-auto mb-4 opacity-50" />
                          <h3 className="text-lg font-medium mb-2">No Documents Found</h3>
                          <p>This vendor hasn't uploaded any documents yet.</p>
                        </div>
                      );
                    }
                    return null;
                  } catch (error) {
                    console.warn('Error checking for documents:', error);
                    return (
                      <div className="text-center py-12 text-gray-500 bg-red-50 rounded-lg border-2 border-dashed border-red-300">
                        <FolderOpen className="h-16 w-16 mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-medium mb-2">Unable to Load Documents</h3>
                        <p>There was an error loading the document information.</p>
                      </div>
                    );
                  }
                })()}
              </div>
            )}
          </div>
          <DialogFooter className="px-6 py-4 border-t bg-gray-50">
            <Button 
              variant="outline" 
              onClick={() => setIsViewDocumentsDialogOpen(false)}
              className="w-full sm:w-auto"
            >
              <X className="h-4 w-4 mr-2" />
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Vendor</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{vendorToDelete?.vendorName}"? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setVendorToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteVendor}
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