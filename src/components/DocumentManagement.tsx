import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from './ui/tabs';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Eye,
  Search,
  Filter,
  Calendar,
  Building2,
  Shield,
  CheckCircle,
  AlertCircle,
  Clock,
  Users,
  Database,
  BarChart3,
  Plus,
  X,
  RefreshCw,
  FolderOpen,
  File,
  FileImage,
  FileText,
  FileSpreadsheet,
  FileVideo,
  Archive,
  Star,
  ScrollText,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

// Firebase imports
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject, 
  listAll 
} from 'firebase/storage';
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp 
} from 'firebase/firestore';
import { storage, db } from '../utils/firebase/config';

// Document categories
const DOCUMENT_CATEGORIES = [
  { id: 'legal', name: 'Legal Documents', icon: Shield, color: 'bg-red-100 text-red-700' },
  { id: 'financial', name: 'Financial Records', icon: BarChart3, color: 'bg-green-100 text-green-700' },
  { id: 'operational', name: 'Operational Documents', icon: Database, color: 'bg-blue-100 text-blue-700' },
  { id: 'compliance', name: 'Compliance & Certifications', icon: CheckCircle, color: 'bg-purple-100 text-purple-700' },
  { id: 'contracts', name: 'Contracts & Agreements', icon: Users, color: 'bg-orange-100 text-orange-700' },
  { id: 'insurance', name: 'Insurance Documents', icon: Shield, color: 'bg-indigo-100 text-indigo-700' },
  { id: 'permits', name: 'Permits & Licenses', icon: FileText, color: 'bg-teal-100 text-teal-700' },
  { id: 'other', name: 'Other Documents', icon: Archive, color: 'bg-gray-100 text-gray-700' },
];

// Document types
const DOCUMENT_TYPES = [
  'Registration Certificate',
  'License Agreement',
  'Insurance Policy',
  'Tax Document',
  'Audit Report',
  'Compliance Certificate',
  'Operating Permit',
  'Safety Certificate',
  'Quality Certificate',
  'Environmental Clearance',
  'Employment Contract',
  'Service Agreement',
  'Vendor Agreement',
  'Financial Statement',
  'Bank Statement',
  'Investment Document',
  'Property Document',
  'Vehicle Document',
  'Equipment Certificate',
  'Training Certificate',
  'Other'
];

// File type configurations
const FILE_CONFIG = {
  maxSize: 50 * 1024 * 1024, // 50MB
  allowedTypes: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    'image/gif',
    'text/plain',
    'application/zip',
    'application/x-rar-compressed'
  ],
  extensions: ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png', '.gif', '.txt', '.zip', '.rar']
};

interface Document {
  id: string;
  fileName: string;
  originalName: string;
  category: string;
  type: string;
  description: string;
  fileSize: number;
  mimeType: string;
  downloadURL: string;
  storagePath: string;
  uploadedBy: string;
  uploadedAt: Timestamp;
  expiryDate?: Timestamp;
  isImportant: boolean;
  tags: string[];
  version: number;
  status: 'active' | 'archived' | 'expired';
}

interface DocumentUpload {
  file: File;
  category: string;
  type: string;
  description: string;
  expiryDate?: Date;
  isImportant: boolean;
  tags: string[];
}

interface DocumentManagementProps {
  user?: {
    email: string;
    name: string;
    role: string;
  } | null;
}

export function DocumentManagement({ user }: DocumentManagementProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [filteredDocuments, setFilteredDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [currentUpload, setCurrentUpload] = useState<DocumentUpload>({
    file: null as any,
    category: '',
    type: '',
    description: '',
    expiryDate: undefined,
    isImportant: false,
    tags: []
  });
  const [newTag, setNewTag] = useState('');
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'category' | 'size'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [refreshing, setRefreshing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  // Load documents on component mount
  useEffect(() => {
    loadDocuments();
  }, []);

  // Filter and sort documents
  useEffect(() => {
    filterAndSortDocuments();
  }, [documents, searchTerm, selectedCategory, selectedStatus, sortBy, sortOrder]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const documentsRef = collection(db, 'companyDocuments');
      const q = query(documentsRef, orderBy('uploadedAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const docs: Document[] = [];
      querySnapshot.forEach((doc) => {
        docs.push({
          id: doc.id,
          ...doc.data()
        } as Document);
      });
      
      setDocuments(docs);
      toast.success(`Loaded ${docs.length} documents successfully`);
    } catch (error) {
      console.error('Error loading documents:', error);
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortDocuments = () => {
    let filtered = [...documents];

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(doc => 
        doc.originalName.toLowerCase().includes(term) ||
        doc.description.toLowerCase().includes(term) ||
        doc.type.toLowerCase().includes(term) ||
        doc.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }

    // Apply category filter
    if (selectedCategory && selectedCategory !== 'all') {
      filtered = filtered.filter(doc => doc.category === selectedCategory);
    }

    // Apply status filter
    if (selectedStatus && selectedStatus !== 'all') {
      filtered = filtered.filter(doc => doc.status === selectedStatus);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'name':
          aValue = a.originalName.toLowerCase();
          bValue = b.originalName.toLowerCase();
          break;
        case 'category':
          aValue = a.category;
          bValue = b.category;
          break;
        case 'size':
          aValue = a.fileSize;
          bValue = b.fileSize;
          break;
        case 'date':
        default:
          aValue = a.uploadedAt.toDate().getTime();
          bValue = b.uploadedAt.toDate().getTime();
          break;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredDocuments(filtered);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file: File) => {
    // Check file size
    if (file.size > FILE_CONFIG.maxSize) {
      toast.error(`File size must be less than ${FILE_CONFIG.maxSize / (1024 * 1024)}MB`);
      return;
    }

    // Check file type
    if (!FILE_CONFIG.allowedTypes.includes(file.type)) {
      toast.error(`File type not supported. Allowed types: ${FILE_CONFIG.extensions.join(', ')}`);
      return;
    }

    setCurrentUpload(prev => ({ ...prev, file }));
    setShowUploadModal(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const uploadDocument = async () => {
    if (!currentUpload.file || !currentUpload.category || !currentUpload.type) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      // Generate unique filename
      const timestamp = Date.now();
      const fileExtension = currentUpload.file.name.split('.').pop();
      const fileName = `${currentUpload.category}_${timestamp}.${fileExtension}`;
      const storagePath = `company-documents/${currentUpload.category}/${fileName}`;

      // Create storage reference
      const storageRef = ref(storage, storagePath);

      // Upload file with progress tracking
      const uploadTask = uploadBytesResumable(storageRef, currentUpload.file);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          console.error('Upload error:', error);
          toast.error('Upload failed: ' + error.message);
          setUploading(false);
        },
        async () => {
          try {
            // Get download URL
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

            // Save document metadata to Firestore
            const documentData = {
              fileName,
              originalName: currentUpload.file.name,
              category: currentUpload.category,
              type: currentUpload.type,
              description: currentUpload.description,
              fileSize: currentUpload.file.size,
              mimeType: currentUpload.file.type,
              downloadURL,
              storagePath,
              uploadedBy: user?.name || 'Unknown',
              uploadedAt: Timestamp.now(),
              expiryDate: currentUpload.expiryDate ? Timestamp.fromDate(currentUpload.expiryDate) : null,
              isImportant: currentUpload.isImportant,
              tags: currentUpload.tags,
              version: 1,
              status: 'active'
            };

            const docRef = await addDoc(collection(db, 'companyDocuments'), documentData);
            
            toast.success('Document uploaded successfully!');
            
            // Reset form and reload documents
            setCurrentUpload({
              file: null as any,
              category: '',
              type: '',
              description: '',
              expiryDate: undefined,
              isImportant: false,
              tags: []
            });
            setShowUploadModal(false);
            setUploading(false);
            setUploadProgress(0);
            
            // Reload documents
            loadDocuments();
            
          } catch (error) {
            console.error('Error saving document metadata:', error);
            toast.error('Failed to save document information');
            setUploading(false);
          }
        }
      );

    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error('Upload failed');
      setUploading(false);
    }
  };

  const downloadDocument = async (document: Document) => {
    try {
      // Create a temporary link and trigger download
      const link = window.document.createElement('a');
      link.href = document.downloadURL;
      link.download = document.originalName;
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
      
      toast.success('Download started');
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error('Failed to download document');
    }
  };

  const deleteDocument = async (document: Document) => {
    try {
      // Delete from Firebase Storage
      const storageRef = ref(storage, document.storagePath);
      await deleteObject(storageRef);

      // Delete from Firestore
      await deleteDoc(doc(db, 'companyDocuments', document.id));

      toast.success('Document deleted successfully');
      loadDocuments();
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Failed to delete document');
    }
  };

  const addTag = () => {
    if (newTag.trim() && !currentUpload.tags.includes(newTag.trim())) {
      setCurrentUpload(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setCurrentUpload(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return ScrollText;
    if (mimeType.includes('image')) return FileImage;
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return FileSpreadsheet;
    if (mimeType.includes('video')) return FileVideo;
    return File;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryInfo = (categoryId: string) => {
    return DOCUMENT_CATEGORIES.find(cat => cat.id === categoryId) || DOCUMENT_CATEGORIES[DOCUMENT_CATEGORIES.length - 1];
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Active</Badge>;
      case 'archived':
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Archived</Badge>;
      case 'expired':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Expired</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Unknown</Badge>;
    }
  };

  const refreshDocuments = async () => {
    setRefreshing(true);
    await loadDocuments();
    setRefreshing(false);
    toast.success('Documents refreshed');
  };

  // Calculate statistics
  const stats = {
    total: documents.length,
    active: documents.filter(d => d.status === 'active').length,
    expired: documents.filter(d => d.status === 'expired').length,
    important: documents.filter(d => d.isImportant).length,
    totalSize: documents.reduce((sum, d) => sum + d.fileSize, 0)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight gradient-text">
            Document Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage and organize company documents with secure cloud storage
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={refreshDocuments}
            variant="outline"
            size="sm"
            disabled={refreshing}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <Plus className="h-4 w-4" />
            Upload Document
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Database className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Documents</p>
                <p className="text-xl font-semibold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-xl font-semibold">{stats.active}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-xl font-semibold">{stats.expired}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Important</p>
                <p className="text-xl font-semibold">{stats.important}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <Archive className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Size</p>
                <p className="text-xl font-semibold">{formatFileSize(stats.totalSize)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="glass-card border-0 shadow-xl">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Category Filter */}
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {DOCUMENT_CATEGORIES.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Status Filter */}
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort Options */}
            <div className="flex gap-2">
              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="category">Category</SelectItem>
                  <SelectItem value="size">Size</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Documents Grid */}
      <div className="space-y-4">
        {loading ? (
          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-8 text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
              <p className="text-muted-foreground">Loading documents...</p>
            </CardContent>
          </Card>
        ) : filteredDocuments.length === 0 ? (
          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-8 text-center">
              <FolderOpen className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold mb-2">No documents found</h3>
              <p className="text-muted-foreground mb-4">
                {documents.length === 0 
                  ? "Upload your first document to get started" 
                  : "Try adjusting your search or filter criteria"
                }
              </p>
              <Button
                onClick={() => setShowUploadModal(true)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Upload Document
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredDocuments.map((document) => {
              const categoryInfo = getCategoryInfo(document.category);
              const FileIcon = getFileIcon(document.mimeType);
              
              return (
                <Card key={document.id} className="glass-card border-0 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-blue-100 flex-shrink-0">
                          <FileIcon className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-sm truncate group-hover:text-blue-600 transition-colors">
                            {document.originalName}
                          </h3>
                          <p className="text-xs text-muted-foreground">{document.type}</p>
                        </div>
                      </div>
                      {document.isImportant && (
                        <Star className="h-4 w-4 text-yellow-500 fill-current flex-shrink-0" />
                      )}
                    </div>

                    <div className="space-y-3">
                      {/* Category and Status */}
                      <div className="flex items-center justify-between">
                        <Badge className={`text-xs ${categoryInfo.color}`}>
                          {categoryInfo.name}
                        </Badge>
                        {getStatusBadge(document.status)}
                      </div>

                      {/* Description */}
                      {document.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {document.description}
                        </p>
                      )}

                      {/* Tags */}
                      {document.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {document.tags.slice(0, 3).map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {document.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{document.tags.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}

                      {/* Meta Information */}
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div className="flex justify-between">
                          <span>Size: {formatFileSize(document.fileSize)}</span>
                          <span>v{document.version}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Uploaded: {document.uploadedAt.toDate().toLocaleDateString()}</span>
                          <span>By: {document.uploadedBy}</span>
                        </div>
                        {document.expiryDate && (
                          <div className="flex justify-between">
                            <span>Expires: {document.expiryDate.toDate().toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadDocument(document)}
                          className="flex-1"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Document</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{document.originalName}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteDocument(document)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Upload Document
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Upload and organize your company documents
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowUploadModal(false)}
                  disabled={uploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* File Upload Area */}
              <div className="space-y-4">
                <Label>Document File *</Label>
                <div
                  ref={dropZoneRef}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  {currentUpload.file ? (
                    <div>
                      <p className="font-medium">{currentUpload.file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(currentUpload.file.size)}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-lg font-medium mb-2">
                        Drag and drop your document here
                      </p>
                      <p className="text-sm text-muted-foreground mb-4">
                        or click to browse files
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Supported: {FILE_CONFIG.extensions.join(', ')} (Max: {FILE_CONFIG.maxSize / (1024 * 1024)}MB)
                      </p>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={FILE_CONFIG.extensions.join(',')}
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Upload Progress */}
              {uploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Uploading...</span>
                    <span>{Math.round(uploadProgress)}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={currentUpload.category}
                    onValueChange={(value) => setCurrentUpload(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_CATEGORIES.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Document Type *</Label>
                  <Select
                    value={currentUpload.type}
                    onValueChange={(value) => setCurrentUpload(prev => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  className="w-full min-h-[80px] px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter document description..."
                  value={currentUpload.description}
                  onChange={(e) => setCurrentUpload(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expiryDate">Expiry Date (Optional)</Label>
                <Input
                  type="date"
                  value={currentUpload.expiryDate ? currentUpload.expiryDate.toISOString().split('T')[0] : ''}
                  onChange={(e) => setCurrentUpload(prev => ({ 
                    ...prev, 
                    expiryDate: e.target.value ? new Date(e.target.value) : undefined 
                  }))}
                />
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <Label>Tags</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add tag..."
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addTag()}
                  />
                  <Button type="button" variant="outline" onClick={addTag}>
                    Add
                  </Button>
                </div>
                {currentUpload.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {currentUpload.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="ml-1 hover:text-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Important Document Checkbox */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="important"
                  checked={currentUpload.isImportant}
                  onChange={(e) => setCurrentUpload(prev => ({ ...prev, isImportant: e.target.checked }))}
                  className="rounded border-gray-300 focus:ring-blue-500"
                />
                <Label htmlFor="important" className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-500" />
                  Mark as important document
                </Label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowUploadModal(false)}
                  disabled={uploading}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={uploadDocument}
                  disabled={uploading || !currentUpload.file || !currentUpload.category || !currentUpload.type}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {uploading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Document
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}