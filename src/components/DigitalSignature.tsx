import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { 
  PenTool, 
  Type, 
  Upload, 
  Download, 
  Trash2, 
  Save, 
  RotateCcw,
  FileText,
  User,
  Calendar,
  CheckCircle,
  AlertCircle,
  Signature,
  Eye,
  Edit3
} from 'lucide-react';
import { toast } from "sonner@2.0.3";

interface SignatureData {
  id: string;
  type: 'drawn' | 'typed' | 'uploaded';
  data: string; // Base64 data
  name: string;
  createdAt: string;
  createdBy: string;
  documentType?: string;
  isDefault?: boolean;
}

interface DigitalSignatureProps {
  onSignatureSave?: (signature: SignatureData) => void;
  existingSignature?: SignatureData | null;
  documentType?: string;
  readOnly?: boolean;
  showManagement?: boolean;
  compact?: boolean;
  user?: any;
}

export function DigitalSignature({ 
  onSignatureSave, 
  existingSignature,
  documentType = 'general',
  readOnly = false,
  showManagement = true,
  compact = false,
  user 
}: DigitalSignatureProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatures, setSignatures] = useState<SignatureData[]>([]);
  const [currentSignature, setCurrentSignature] = useState<SignatureData | null>(existingSignature || null);
  const [typedSignature, setTypedSignature] = useState('');
  const [signatureName, setSignatureName] = useState('');
  const [activeTab, setActiveTab] = useState('draw');
  const [showPreview, setShowPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load saved signatures on component mount
  useEffect(() => {
    loadSavedSignatures();
  }, []);

  // Load signatures from localStorage (in real app, this would be from Firebase)
  const loadSavedSignatures = () => {
    try {
      const saved = localStorage.getItem('mg_logistics_signatures');
      if (saved) {
        const parsedSignatures = JSON.parse(saved);
        setSignatures(parsedSignatures);
        
        // Set default signature if exists
        const defaultSig = parsedSignatures.find((sig: SignatureData) => sig.isDefault);
        if (defaultSig && !currentSignature) {
          setCurrentSignature(defaultSig);
        }
      }
    } catch (error) {
      console.error('Error loading signatures:', error);
    }
  };

  // Save signatures to localStorage (in real app, this would be Firebase)
  const saveSignaturesToStorage = (updatedSignatures: SignatureData[]) => {
    try {
      localStorage.setItem('mg_logistics_signatures', JSON.stringify(updatedSignatures));
      setSignatures(updatedSignatures);
    } catch (error) {
      console.error('Error saving signatures:', error);
      toast.error('Failed to save signature');
    }
  };

  // Canvas drawing functions
  const startDrawing = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (readOnly) return;
    
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in event ? event.touches[0].clientX - rect.left : event.clientX - rect.left;
    const y = 'touches' in event ? event.touches[0].clientY - rect.top : event.clientY - rect.top;

    const context = canvas.getContext('2d');
    if (context) {
      context.beginPath();
      context.moveTo(x, y);
    }
  };

  const draw = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || readOnly) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in event ? event.touches[0].clientX - rect.left : event.clientX - rect.left;
    const y = 'touches' in event ? event.touches[0].clientY - rect.top : event.clientY - rect.top;

    const context = canvas.getContext('2d');
    if (context) {
      context.lineWidth = 2;
      context.lineCap = 'round';
      context.strokeStyle = '#1f2937';
      context.lineTo(x, y);
      context.stroke();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // Clear canvas
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const context = canvas.getContext('2d');
    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  // Save drawn signature
  const saveDrawnSignature = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !signatureName.trim()) {
      toast.error('Please provide a name for your signature');
      return;
    }

    setIsLoading(true);
    try {
      const dataURL = canvas.toDataURL('image/png');
      
      const newSignature: SignatureData = {
        id: `sig_${Date.now()}`,
        type: 'drawn',
        data: dataURL,
        name: signatureName.trim(),
        createdAt: new Date().toISOString(),
        createdBy: user?.name || 'Unknown',
        documentType,
        isDefault: signatures.length === 0
      };

      const updatedSignatures = [...signatures, newSignature];
      saveSignaturesToStorage(updatedSignatures);
      setCurrentSignature(newSignature);
      
      if (onSignatureSave) {
        onSignatureSave(newSignature);
      }

      clearCanvas();
      setSignatureName('');
      toast.success('Signature saved successfully');
    } catch (error) {
      console.error('Error saving signature:', error);
      toast.error('Failed to save signature');
    } finally {
      setIsLoading(false);
    }
  };

  // Save typed signature
  const saveTypedSignature = async () => {
    if (!typedSignature.trim() || !signatureName.trim()) {
      toast.error('Please provide both signature text and name');
      return;
    }

    setIsLoading(true);
    try {
      // Create canvas with typed signature
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 150;
      const context = canvas.getContext('2d');
      
      if (context) {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        context.font = '32px "Dancing Script", cursive, serif';
        context.fillStyle = '#1f2937';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(typedSignature, canvas.width / 2, canvas.height / 2);
      }

      const dataURL = canvas.toDataURL('image/png');
      
      const newSignature: SignatureData = {
        id: `sig_${Date.now()}`,
        type: 'typed',
        data: dataURL,
        name: signatureName.trim(),
        createdAt: new Date().toISOString(),
        createdBy: user?.name || 'Unknown',
        documentType,
        isDefault: signatures.length === 0
      };

      const updatedSignatures = [...signatures, newSignature];
      saveSignaturesToStorage(updatedSignatures);
      setCurrentSignature(newSignature);
      
      if (onSignatureSave) {
        onSignatureSave(newSignature);
      }

      setTypedSignature('');
      setSignatureName('');
      toast.success('Typed signature saved successfully');
    } catch (error) {
      console.error('Error saving typed signature:', error);
      toast.error('Failed to save typed signature');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !signatureName.trim()) {
      toast.error('Please select a file and provide a name');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Validate file size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size must be less than 2MB');
      return;
    }

    setIsLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataURL = e.target?.result as string;
        
        const newSignature: SignatureData = {
          id: `sig_${Date.now()}`,
          type: 'uploaded',
          data: dataURL,
          name: signatureName.trim(),
          createdAt: new Date().toISOString(),
          createdBy: user?.name || 'Unknown',
          documentType,
          isDefault: signatures.length === 0
        };

        const updatedSignatures = [...signatures, newSignature];
        saveSignaturesToStorage(updatedSignatures);
        setCurrentSignature(newSignature);
        
        if (onSignatureSave) {
          onSignatureSave(newSignature);
        }

        setSignatureName('');
        toast.success('Signature uploaded successfully');
        setIsLoading(false);
      };
      
      reader.onerror = () => {
        toast.error('Failed to read file');
        setIsLoading(false);
      };
      
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading signature:', error);
      toast.error('Failed to upload signature');
      setIsLoading(false);
    }
  };

  // Delete signature
  const deleteSignature = (signatureId: string) => {
    const updatedSignatures = signatures.filter(sig => sig.id !== signatureId);
    saveSignaturesToStorage(updatedSignatures);
    
    if (currentSignature?.id === signatureId) {
      setCurrentSignature(null);
    }
    
    toast.success('Signature deleted successfully');
  };

  // Set as default signature
  const setAsDefault = (signatureId: string) => {
    const updatedSignatures = signatures.map(sig => ({
      ...sig,
      isDefault: sig.id === signatureId
    }));
    saveSignaturesToStorage(updatedSignatures);
    toast.success('Default signature updated');
  };

  // Download signature
  const downloadSignature = (signature: SignatureData) => {
    const link = document.createElement('a');
    link.download = `${signature.name}_signature.png`;
    link.href = signature.data;
    link.click();
  };

  if (compact && currentSignature) {
    return (
      <div className="signature-compact">
        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <Signature className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-sm text-gray-900">{currentSignature.name}</p>
              <p className="text-xs text-gray-500">
                {currentSignature.type === 'drawn' ? 'Hand Drawn' : 
                 currentSignature.type === 'typed' ? 'Typed' : 'Uploaded'} • 
                {new Date(currentSignature.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(true)}
              className="h-8 px-3"
            >
              <Eye className="h-3 w-3 mr-1" />
              View
            </Button>
            {!readOnly && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 px-3">
                    <Edit3 className="h-3 w-3 mr-1" />
                    Change
                  </Button>
                </DialogTrigger>
                <DialogContent className="form-main-container">
                  <DialogHeader className="form-header">
                    <DialogTitle className="form-title">Digital Signature</DialogTitle>
                    <p className="form-subtitle">Create or select your digital signature</p>
                  </DialogHeader>
                  <div className="form-content">
                    {/* Full signature component content here */}
                    <DigitalSignature
                      onSignatureSave={onSignatureSave}
                      existingSignature={currentSignature}
                      documentType={documentType}
                      readOnly={false}
                      showManagement={true}
                      compact={false}
                      user={user}
                    />
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Preview Modal */}
        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Signature Preview</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <img 
                  src={currentSignature.data} 
                  alt={currentSignature.name}
                  className="max-w-full h-auto mx-auto"
                  style={{ maxHeight: '150px' }}
                />
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <p><span className="font-medium">Name:</span> {currentSignature.name}</p>
                <p><span className="font-medium">Type:</span> {currentSignature.type}</p>
                <p><span className="font-medium">Created:</span> {new Date(currentSignature.createdAt).toLocaleString()}</p>
                <p><span className="font-medium">Created By:</span> {currentSignature.createdBy}</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Signature Display */}
      {currentSignature && (
        <Card className="glass-card border-0 shadow-xl">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-full">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Active Signature</CardTitle>
                  <p className="text-sm text-muted-foreground">Currently selected signature</p>
                </div>
              </div>
              <Badge className="bg-green-100 text-green-700 border-green-200">
                Active
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
              <img 
                src={currentSignature.data} 
                alt={currentSignature.name}
                className="max-w-full h-auto mx-auto"
                style={{ maxHeight: '120px' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <Label className="text-gray-500">Name</Label>
                <p className="font-medium">{currentSignature.name}</p>
              </div>
              <div>
                <Label className="text-gray-500">Type</Label>
                <p className="font-medium capitalize">{currentSignature.type}</p>
              </div>
              <div>
                <Label className="text-gray-500">Created</Label>
                <p className="font-medium">{new Date(currentSignature.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <Label className="text-gray-500">Created By</Label>
                <p className="font-medium">{currentSignature.createdBy}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadSignature(currentSignature)}
                className="flex-1"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              {!readOnly && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentSignature(null)}
                  className="flex-1"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Change
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Signature Creation/Selection */}
      {(!currentSignature || showManagement) && !readOnly && (
        <Card className="glass-card border-0 shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-full">
                <Signature className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Digital Signature</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Create or select your digital signature for documents
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="draw" className="flex items-center gap-2">
                  <PenTool className="h-4 w-4" />
                  Draw
                </TabsTrigger>
                <TabsTrigger value="type" className="flex items-center gap-2">
                  <Type className="h-4 w-4" />
                  Type
                </TabsTrigger>
                <TabsTrigger value="upload" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Upload
                </TabsTrigger>
                <TabsTrigger value="saved" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Saved ({signatures.length})
                </TabsTrigger>
              </TabsList>

              {/* Draw Signature Tab */}
              <TabsContent value="draw" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="draw-name">Signature Name</Label>
                    <Input
                      id="draw-name"
                      placeholder="Enter signature name (e.g., John Doe - Official)"
                      value={signatureName}
                      onChange={(e) => setSignatureName(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Draw your signature below
                    </Label>
                    <canvas
                      ref={canvasRef}
                      width={600}
                      height={200}
                      className="border border-gray-300 rounded bg-white cursor-crosshair w-full"
                      style={{ maxWidth: '100%', height: 'auto', aspectRatio: '3/1' }}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Use your mouse or finger to draw your signature
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={clearCanvas}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Clear
                    </Button>
                    <Button
                      onClick={saveDrawnSignature}
                      disabled={isLoading || !signatureName.trim()}
                      className="flex-1 form-button-primary"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {isLoading ? 'Saving...' : 'Save Signature'}
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Type Signature Tab */}
              <TabsContent value="type" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="typed-name">Signature Name</Label>
                    <Input
                      id="typed-name"
                      placeholder="Enter signature name"
                      value={signatureName}
                      onChange={(e) => setSignatureName(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="typed-signature">Type Your Signature</Label>
                    <Input
                      id="typed-signature"
                      placeholder="Enter your full name or signature text"
                      value={typedSignature}
                      onChange={(e) => setTypedSignature(e.target.value)}
                      className="form-input text-2xl"
                      style={{ fontFamily: '"Dancing Script", cursive, serif' }}
                    />
                  </div>

                  {typedSignature && (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
                      <Label className="text-sm font-medium text-gray-700 mb-2 block">
                        Preview
                      </Label>
                      <div 
                        className="text-3xl text-center p-4 bg-white rounded border"
                        style={{ fontFamily: '"Dancing Script", cursive, serif' }}
                      >
                        {typedSignature}
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={saveTypedSignature}
                    disabled={isLoading || !signatureName.trim() || !typedSignature.trim()}
                    className="w-full form-button-primary"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {isLoading ? 'Saving...' : 'Save Typed Signature'}
                  </Button>
                </div>
              </TabsContent>

              {/* Upload Signature Tab */}
              <TabsContent value="upload" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="upload-name">Signature Name</Label>
                    <Input
                      id="upload-name"
                      placeholder="Enter signature name"
                      value={signatureName}
                      onChange={(e) => setSignatureName(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-700 mb-2">
                      Upload Signature Image
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                      PNG, JPG, or GIF up to 2MB
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      variant="outline"
                      disabled={isLoading || !signatureName.trim()}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      {isLoading ? 'Uploading...' : 'Choose File'}
                    </Button>
                  </div>

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      For best results, use a clear image with a transparent or white background.
                      Recommended size: 400x150 pixels.
                    </AlertDescription>
                  </Alert>
                </div>
              </TabsContent>

              {/* Saved Signatures Tab */}
              <TabsContent value="saved" className="space-y-4">
                {signatures.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-700">No Saved Signatures</p>
                    <p className="text-sm text-gray-500">
                      Create your first signature using the Draw, Type, or Upload tabs
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {signatures.map((signature) => (
                      <Card key={signature.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="w-24 h-12 bg-gray-50 rounded border flex items-center justify-center overflow-hidden">
                              <img 
                                src={signature.data} 
                                alt={signature.name}
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium">{signature.name}</h4>
                                {signature.isDefault && (
                                  <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                                    Default
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-500">
                                {signature.type === 'drawn' ? 'Hand Drawn' : 
                                 signature.type === 'typed' ? 'Typed' : 'Uploaded'} • 
                                {new Date(signature.createdAt).toLocaleDateString()} • 
                                by {signature.createdBy}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setCurrentSignature(signature)}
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
                                Set Default
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteSignature(signature.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card className="glass-card border-0 shadow-xl">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-100 rounded-full flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-amber-600" />
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Digital Signature Guidelines</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Your signature will be used to authenticate important transport documents</li>
                <li>• Keep your signature consistent across all documents</li>
                <li>• For uploaded signatures, use clear images with transparent backgrounds</li>
                <li>• You can have multiple signatures for different purposes</li>
                <li>• Default signature will be automatically used in new documents</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}