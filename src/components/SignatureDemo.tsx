import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Signature, 
  FileText, 
  User, 
  Truck, 
  Eye, 
  Download,
  CheckCircle,
  AlertCircle,
  Info,
  Sparkles
} from 'lucide-react';
import { toast } from "sonner@2.0.3";
import { DigitalSignature } from './DigitalSignature';
import { SignatureManagement } from './SignatureManagement';
import { EnhancedTripChallanWithSignature } from './EnhancedTripChallanWithSignature';

interface SignatureData {
  id: string;
  type: 'drawn' | 'typed' | 'uploaded';
  data: string;
  name: string;
  createdAt: string;
  createdBy: string;
  documentType?: string;
  isDefault?: boolean;
}

interface SignatureDemoProps {
  user?: any;
}

export function SignatureDemo({ user }: SignatureDemoProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSignature, setSelectedSignature] = useState<SignatureData | null>(null);
  const [demoData, setDemoData] = useState({
    signatureCount: 0,
    documentsCreated: 0,
    lastActivity: null as string | null
  });

  // Handle signature selection from management
  const handleSignatureSelect = (signature: SignatureData) => {
    setSelectedSignature(signature);
    toast.success(`Selected signature: ${signature.name}`);
  };

  // Handle signature creation
  const handleSignatureCreate = (signature: SignatureData) => {
    setDemoData(prev => ({
      ...prev,
      signatureCount: prev.signatureCount + 1,
      lastActivity: new Date().toISOString()
    }));
    toast.success('New signature created successfully');
  };

  // Handle document creation
  const handleDocumentSave = (data: any) => {
    setDemoData(prev => ({
      ...prev,
      documentsCreated: prev.documentsCreated + 1,
      lastActivity: new Date().toISOString()
    }));
    toast.success('Document saved with digital signature');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight gradient-text">
            Digital Signature System Demo
          </h1>
          <p className="text-sm text-muted-foreground">
            Complete digital signature solution for MG Logistics transport documents
          </p>
        </div>
        <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2">
          <Sparkles className="h-4 w-4 mr-2" />
          Enhanced Features
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Signatures Created</p>
                <p className="text-2xl font-bold">{demoData.signatureCount}</p>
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
                <p className="text-sm font-medium text-muted-foreground">Documents Signed</p>
                <p className="text-2xl font-bold">{demoData.documentsCreated}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <FileText className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active User</p>
                <p className="text-lg font-bold truncate">{user?.name || 'Demo User'}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <User className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Last Activity</p>
                <p className="text-sm font-bold">
                  {demoData.lastActivity 
                    ? new Date(demoData.lastActivity).toLocaleTimeString()
                    : 'No activity yet'
                  }
                </p>
              </div>
              <div className="p-3 bg-amber-100 rounded-full">
                <CheckCircle className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card className="glass-card border-0 shadow-xl">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border-b px-6 pt-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview" className="flex items-center gap-2">
                  <Info className="h-4 w-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="create" className="flex items-center gap-2">
                  <Signature className="h-4 w-4" />
                  Create Signature
                </TabsTrigger>
                <TabsTrigger value="manage" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Manage Signatures
                </TabsTrigger>
                <TabsTrigger value="document" className="flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  Enhanced Challan
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Overview Tab */}
            <TabsContent value="overview" className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold mb-4">Digital Signature System Features</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="border-2 border-blue-200 bg-blue-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Signature className="h-5 w-5 text-blue-600" />
                          Signature Creation
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Hand-drawn signatures with mouse or touch</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Typed signatures with custom fonts</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Upload existing signature images</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Multiple signatures per user</span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-2 border-green-200 bg-green-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FileText className="h-5 w-5 text-green-600" />
                          Document Integration
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Enhanced Trip Challan with signatures</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Multiple signature fields per document</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Print-ready formatted documents</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Secure signature storage</span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-2 border-purple-200 bg-purple-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Eye className="h-5 w-5 text-purple-600" />
                          Management Features
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Signature library management</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Usage tracking and analytics</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Default signature settings</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Export and backup options</span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-2 border-amber-200 bg-amber-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Truck className="h-5 w-5 text-amber-600" />
                          Transport Use Cases
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Consignor acknowledgment signatures</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Driver confirmation signatures</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Consignee delivery confirmations</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Company authorization signatures</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Current Signature Status */}
                {selectedSignature && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Currently Selected Signature</h3>
                    <Card className="border-2 border-green-200 bg-green-50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-20 h-10 bg-white rounded border flex items-center justify-center overflow-hidden">
                            <img 
                              src={selectedSignature.data} 
                              alt={selectedSignature.name}
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium">{selectedSignature.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              {selectedSignature.type === 'drawn' ? 'Hand Drawn' : 
                               selectedSignature.type === 'typed' ? 'Typed' : 'Uploaded'} • 
                              Created by {selectedSignature.createdBy}
                            </p>
                          </div>
                          <Badge className="bg-green-100 text-green-700 border-green-200">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Active
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Getting Started */}
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <p className="font-medium">Getting Started with Digital Signatures:</p>
                      <ol className="list-decimal list-inside text-sm space-y-1 ml-4">
                        <li>Navigate to the "Create Signature" tab to create your first digital signature</li>
                        <li>Use the "Manage Signatures" tab to organize and select your signatures</li>
                        <li>Try the "Enhanced Challan" tab to see signatures in action with transport documents</li>
                        <li>All signatures are stored securely and can be used across different documents</li>
                      </ol>
                    </div>
                  </AlertDescription>
                </Alert>
              </div>
            </TabsContent>

            {/* Create Signature Tab */}
            <TabsContent value="create" className="p-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Create New Digital Signature</h3>
                  <p className="text-sm text-muted-foreground">
                    Create a new digital signature using various methods. Your signature will be saved securely for future use.
                  </p>
                </div>
                <Separator />
                <DigitalSignature
                  onSignatureSave={handleSignatureCreate}
                  documentType="demo"
                  readOnly={false}
                  showManagement={false}
                  compact={false}
                  user={user}
                />
              </div>
            </TabsContent>

            {/* Manage Signatures Tab */}
            <TabsContent value="manage" className="p-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Signature Management</h3>
                  <p className="text-sm text-muted-foreground">
                    View, organize, and manage all your digital signatures. Set default signatures and track usage.
                  </p>
                </div>
                <Separator />
                <SignatureManagement 
                  user={user}
                  onSignatureSelect={handleSignatureSelect}
                  showStats={true}
                />
              </div>
            </TabsContent>

            {/* Enhanced Challan Tab */}
            <TabsContent value="document" className="p-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Enhanced Trip Challan with Digital Signatures</h3>
                  <p className="text-sm text-muted-foreground">
                    Complete transport document with integrated digital signature support for all parties involved.
                  </p>
                </div>
                <Separator />
                <EnhancedTripChallanWithSignature 
                  user={user}
                  onSave={handleDocumentSave}
                  readOnly={false}
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Footer Information */}
      <Card className="glass-card border-0 shadow-xl">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-full flex-shrink-0">
              <Info className="h-5 w-5 text-blue-600" />
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Digital Signature System Information</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p>• This digital signature system is designed specifically for transport and logistics operations</p>
                <p>• All signatures are stored locally in your browser for privacy and security</p>
                <p>• Signatures can be used across multiple documents and forms within the MG Logistics system</p>
                <p>• The system supports multiple signature methods to accommodate different user preferences</p>
                <p>• All signed documents maintain their integrity and can be printed or exported as needed</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}