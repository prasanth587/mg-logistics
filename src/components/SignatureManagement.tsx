import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  Signature, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  Edit3, 
  Eye, 
  Star, 
  Calendar, 
  User, 
  FileText, 
  TrendingUp,
  BarChart3,
  Settings,
  Plus,
  MoreVertical,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from "sonner@2.0.3";
import { DigitalSignature } from './DigitalSignature';

interface SignatureData {
  id: string;
  type: 'drawn' | 'typed' | 'uploaded';
  data: string;
  name: string;
  createdAt: string;
  createdBy: string;
  documentType?: string;
  isDefault?: boolean;
  usageCount?: number;
  lastUsed?: string;
}

interface SignatureUsageStats {
  totalSignatures: number;
  activeSignatures: number;
  totalUsage: number;
  mostUsedSignature?: SignatureData;
  recentActivity: Array<{
    date: string;
    action: string;
    signature: string;
    user: string;
  }>;
}

interface SignatureManagementProps {
  user?: any;
  onSignatureSelect?: (signature: SignatureData) => void;
  showStats?: boolean;
}

export function SignatureManagement({ user, onSignatureSelect, showStats = true }: SignatureManagementProps) {
  const [signatures, setSignatures] = useState<SignatureData[]>([]);
  const [filteredSignatures, setFilteredSignatures] = useState<SignatureData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'drawn' | 'typed' | 'uploaded'>('all');
  const [selectedSignature, setSelectedSignature] = useState<SignatureData | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [stats, setStats] = useState<SignatureUsageStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load signatures and stats on component mount
  useEffect(() => {
    loadSignatures();
    loadUsageStats();
  }, []);

  // Filter signatures based on search and type
  useEffect(() => {
    let filtered = signatures;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(sig => 
        sig.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sig.createdBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sig.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(sig => sig.type === filterType);
    }

    setFilteredSignatures(filtered);
  }, [signatures, searchTerm, filterType]);

  // Load signatures from storage
  const loadSignatures = () => {
    try {
      const saved = localStorage.getItem('mg_logistics_signatures');
      if (saved) {
        const parsedSignatures = JSON.parse(saved);
        setSignatures(parsedSignatures);
      }
    } catch (error) {
      console.error('Error loading signatures:', error);
      toast.error('Failed to load signatures');
    } finally {
      setIsLoading(false);
    }
  };

  // Load usage statistics
  const loadUsageStats = () => {
    try {
      const statsData = localStorage.getItem('mg_logistics_signature_stats');
      if (statsData) {
        setStats(JSON.parse(statsData));
      } else {
        // Generate initial stats
        const initialStats: SignatureUsageStats = {
          totalSignatures: 0,
          activeSignatures: 0,
          totalUsage: 0,
          recentActivity: []
        };
        setStats(initialStats);
      }
    } catch (error) {
      console.error('Error loading signature stats:', error);
    }
  };

  // Update signature usage
  const updateSignatureUsage = (signatureId: string) => {
    const updatedSignatures = signatures.map(sig => 
      sig.id === signatureId 
        ? { 
            ...sig, 
            usageCount: (sig.usageCount || 0) + 1,
            lastUsed: new Date().toISOString()
          }
        : sig
    );
    
    localStorage.setItem('mg_logistics_signatures', JSON.stringify(updatedSignatures));
    setSignatures(updatedSignatures);

    // Update activity log
    if (stats) {
      const activity = {
        date: new Date().toISOString(),
        action: 'Used signature',
        signature: signatures.find(s => s.id === signatureId)?.name || '',
        user: user?.name || 'Unknown'
      };

      const updatedStats = {
        ...stats,
        totalUsage: stats.totalUsage + 1,
        recentActivity: [activity, ...stats.recentActivity.slice(0, 9)]
      };

      localStorage.setItem('mg_logistics_signature_stats', JSON.stringify(updatedStats));
      setStats(updatedStats);
    }
  };

  // Delete signature
  const deleteSignature = (signatureId: string) => {
    const updatedSignatures = signatures.filter(sig => sig.id !== signatureId);
    localStorage.setItem('mg_logistics_signatures', JSON.stringify(updatedSignatures));
    setSignatures(updatedSignatures);
    
    if (selectedSignature?.id === signatureId) {
      setSelectedSignature(null);
    }
    
    toast.success('Signature deleted successfully');
  };

  // Set as default signature
  const setAsDefault = (signatureId: string) => {
    const updatedSignatures = signatures.map(sig => ({
      ...sig,
      isDefault: sig.id === signatureId
    }));
    
    localStorage.setItem('mg_logistics_signatures', JSON.stringify(updatedSignatures));
    setSignatures(updatedSignatures);
    toast.success('Default signature updated');
  };

  // Download signature
  const downloadSignature = (signature: SignatureData) => {
    const link = document.createElement('a');
    link.download = `${signature.name}_signature.png`;
    link.href = signature.data;
    link.click();
    
    updateSignatureUsage(signature.id);
  };

  // Handle signature selection
  const handleSignatureSelect = (signature: SignatureData) => {
    setSelectedSignature(signature);
    updateSignatureUsage(signature.id);
    
    if (onSignatureSelect) {
      onSignatureSelect(signature);
    }
    
    toast.success(`Selected signature: ${signature.name}`);
  };

  // Handle new signature creation
  const handleSignatureCreate = (newSignature: SignatureData) => {
    const updatedSignatures = [...signatures, newSignature];
    setSignatures(updatedSignatures);
    setShowCreateModal(false);
    toast.success('New signature created successfully');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading signatures...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Signature Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage and organize your digital signatures
          </p>
        </div>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="form-button-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Signature
        </Button>
      </div>

      {/* Statistics Cards */}
      {showStats && stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Signatures</p>
                  <p className="text-2xl font-bold">{signatures.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Signature className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Signatures</p>
                  <p className="text-2xl font-bold">{signatures.filter(s => s.isDefault || s.usageCount).length}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Usage</p>
                  <p className="text-2xl font-bold">{stats.totalUsage}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Most Used</p>
                  <p className="text-sm font-bold truncate">
                    {signatures.length > 0 
                      ? signatures.reduce((max, sig) => 
                          (sig.usageCount || 0) > (max.usageCount || 0) ? sig : max
                        ).name
                      : 'None'
                    }
                  </p>
                </div>
                <div className="p-3 bg-amber-100 rounded-full">
                  <Star className="h-5 w-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filter */}
      <Card className="glass-card border-0 shadow-xl">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search signatures by name, creator, or type..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 form-input"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterType === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('all')}
              >
                All
              </Button>
              <Button
                variant={filterType === 'drawn' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('drawn')}
              >
                Drawn
              </Button>
              <Button
                variant={filterType === 'typed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('typed')}
              >
                Typed
              </Button>
              <Button
                variant={filterType === 'uploaded' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('uploaded')}
              >
                Uploaded
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Signatures Grid */}
      <div className="grid gap-6">
        {filteredSignatures.length === 0 ? (
          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-8 text-center">
              <Signature className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {signatures.length === 0 ? 'No Signatures Found' : 'No Matching Signatures'}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {signatures.length === 0 
                  ? 'Create your first digital signature to get started'
                  : 'Try adjusting your search or filter criteria'
                }
              </p>
              {signatures.length === 0 && (
                <Button 
                  onClick={() => setShowCreateModal(true)}
                  className="form-button-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Signature
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredSignatures.map((signature) => (
              <Card key={signature.id} className="glass-card border-0 shadow-xl hover:shadow-2xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-6">
                    {/* Signature Preview */}
                    <div className="w-32 h-16 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                      <img 
                        src={signature.data} 
                        alt={signature.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>

                    {/* Signature Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900 truncate">
                          {signature.name}
                        </h3>
                        <div className="flex gap-2">
                          {signature.isDefault && (
                            <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                              <Star className="h-3 w-3 mr-1" />
                              Default
                            </Badge>
                          )}
                          <Badge 
                            className={`${
                              signature.type === 'drawn' ? 'bg-green-100 text-green-700 border-green-200' :
                              signature.type === 'typed' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                              'bg-orange-100 text-orange-700 border-orange-200'
                            }`}
                          >
                            {signature.type === 'drawn' ? 'Hand Drawn' : 
                             signature.type === 'typed' ? 'Typed' : 'Uploaded'}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span>{signature.createdBy}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(signature.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <BarChart3 className="h-4 w-4" />
                          <span>{signature.usageCount || 0} uses</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <span>
                            {signature.lastUsed 
                              ? `Last: ${new Date(signature.lastUsed).toLocaleDateString()}`
                              : 'Never used'
                            }
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedSignature(signature);
                          setShowPreviewModal(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSignatureSelect(signature)}
                        className="text-green-600 hover:text-green-700 border-green-200 hover:border-green-300"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Select
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadSignature(signature)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>

                      {!signature.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setAsDefault(signature.id)}
                        >
                          <Star className="h-4 w-4" />
                        </Button>
                      )}

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteSignature(signature.id)}
                        className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      {showStats && stats && stats.recentActivity.length > 0 && (
        <Card className="glass-card border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentActivity.slice(0, 5).map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-xs text-gray-500">
                        {activity.signature} • by {activity.user}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(activity.date).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Signature Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="form-main-container">
          <DialogHeader className="form-header">
            <DialogTitle className="form-title">Create New Signature</DialogTitle>
            <p className="form-subtitle">Add a new digital signature to your collection</p>
          </DialogHeader>
          <div className="form-content">
            <DigitalSignature
              onSignatureSave={handleSignatureCreate}
              documentType="general"
              readOnly={false}
              showManagement={false}
              compact={false}
              user={user}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Modal */}
      <Dialog open={showPreviewModal} onOpenChange={setShowPreviewModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Signature Preview</DialogTitle>
          </DialogHeader>
          {selectedSignature && (
            <div className="space-y-6">
              {/* Large Preview */}
              <div className="p-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <img 
                  src={selectedSignature.data} 
                  alt={selectedSignature.name}
                  className="max-w-full h-auto mx-auto"
                  style={{ maxHeight: '200px' }}
                />
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-gray-500">Name</Label>
                  <p className="font-medium">{selectedSignature.name}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Type</Label>
                  <p className="font-medium capitalize">{selectedSignature.type}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Created By</Label>
                  <p className="font-medium">{selectedSignature.createdBy}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Created</Label>
                  <p className="font-medium">{new Date(selectedSignature.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Usage Count</Label>
                  <p className="font-medium">{selectedSignature.usageCount || 0} times</p>
                </div>
                <div>
                  <Label className="text-gray-500">Last Used</Label>
                  <p className="font-medium">
                    {selectedSignature.lastUsed 
                      ? new Date(selectedSignature.lastUsed).toLocaleString()
                      : 'Never'
                    }
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  onClick={() => handleSignatureSelect(selectedSignature)}
                  className="flex-1 form-button-primary"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Select This Signature
                </Button>
                <Button
                  variant="outline"
                  onClick={() => downloadSignature(selectedSignature)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}