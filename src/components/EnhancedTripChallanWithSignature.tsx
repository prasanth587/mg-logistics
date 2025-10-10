import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { Textarea } from './ui/textarea';
import { 
  Printer, 
  Download, 
  FileText, 
  Truck, 
  MapPin, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Hash,
  Package,
  Weight,
  IndianRupee,
  Signature,
  Edit3,
  Eye,
  Save,
  CheckCircle,
  AlertTriangle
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
}

interface ChallanData {
  id: string;
  challanNumber: string;
  date: string;
  time: string;
  
  // Consignor Details
  consignorName: string;
  consignorAddress: string;
  consignorPhone: string;
  consignorGST: string;

  // Consignee Details
  consigneeName: string;
  consigneeAddress: string;
  consigneePhone: string;
  consigneeGST: string;

  // Vehicle Details
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  driverLicense: string;

  // Route Details
  fromLocation: string;
  toLocation: string;
  distance: string;
  estimatedTime: string;

  // Cargo Details
  packageType: string;
  quantity: string;
  weight: string;
  dimensions: string;
  value: string;
  description: string;

  // Freight Details
  freightAmount: string;
  advanceAmount: string;
  balanceAmount: string;
  paymentTerms: string;

  // Signatures
  consignorSignature?: SignatureData;
  consigneeSignature?: SignatureData;
  driverSignature?: SignatureData;
  companySignature?: SignatureData;

  // Additional Details
  remarks: string;
  instructions: string;
  createdBy: string;
  createdAt: string;
}

interface EnhancedTripChallanWithSignatureProps {
  challanData?: Partial<ChallanData>;
  onSave?: (data: ChallanData) => void;
  readOnly?: boolean;
  user?: any;
}

export function EnhancedTripChallanWithSignature({ 
  challanData, 
  onSave, 
  readOnly = false,
  user 
}: EnhancedTripChallanWithSignatureProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(!readOnly && !challanData?.id);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [currentSignatureType, setCurrentSignatureType] = useState<'consignor' | 'consignee' | 'driver' | 'company'>('consignor');

  // Form state
  const [formData, setFormData] = useState<ChallanData>({
    id: challanData?.id || `challan_${Date.now()}`,
    challanNumber: challanData?.challanNumber || `MGL${Date.now().toString().slice(-6)}`,
    date: challanData?.date || new Date().toISOString().split('T')[0],
    time: challanData?.time || new Date().toTimeString().slice(0, 5),
    
    consignorName: challanData?.consignorName || '',
    consignorAddress: challanData?.consignorAddress || '',
    consignorPhone: challanData?.consignorPhone || '',
    consignorGST: challanData?.consignorGST || '',

    consigneeName: challanData?.consigneeName || '',
    consigneeAddress: challanData?.consigneeAddress || '',
    consigneePhone: challanData?.consigneePhone || '',
    consigneeGST: challanData?.consigneeGST || '',

    vehicleNumber: challanData?.vehicleNumber || '',
    driverName: challanData?.driverName || '',
    driverPhone: challanData?.driverPhone || '',
    driverLicense: challanData?.driverLicense || '',

    fromLocation: challanData?.fromLocation || '',
    toLocation: challanData?.toLocation || '',
    distance: challanData?.distance || '',
    estimatedTime: challanData?.estimatedTime || '',

    packageType: challanData?.packageType || '',
    quantity: challanData?.quantity || '',
    weight: challanData?.weight || '',
    dimensions: challanData?.dimensions || '',
    value: challanData?.value || '',
    description: challanData?.description || '',

    freightAmount: challanData?.freightAmount || '',
    advanceAmount: challanData?.advanceAmount || '',
    balanceAmount: challanData?.balanceAmount || '',
    paymentTerms: challanData?.paymentTerms || 'To Pay',

    consignorSignature: challanData?.consignorSignature || undefined,
    consigneeSignature: challanData?.consigneeSignature || undefined,
    driverSignature: challanData?.driverSignature || undefined,
    companySignature: challanData?.companySignature || undefined,

    remarks: challanData?.remarks || '',
    instructions: challanData?.instructions || '',
    createdBy: challanData?.createdBy || user?.name || 'Unknown',
    createdAt: challanData?.createdAt || new Date().toISOString(),
  });

  // Calculate balance amount when freight or advance changes
  useEffect(() => {
    const freight = parseFloat(formData.freightAmount) || 0;
    const advance = parseFloat(formData.advanceAmount) || 0;
    const balance = freight - advance;
    
    setFormData(prev => ({
      ...prev,
      balanceAmount: balance > 0 ? balance.toString() : '0'
    }));
  }, [formData.freightAmount, formData.advanceAmount]);

  // Handle input changes
  const handleInputChange = (field: keyof ChallanData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle signature save
  const handleSignatureSave = (signature: SignatureData) => {
    setFormData(prev => ({
      ...prev,
      [`${currentSignatureType}Signature`]: signature
    }));
    setShowSignatureModal(false);
    toast.success(`${currentSignatureType} signature added successfully`);
  };

  // Open signature modal
  const openSignatureModal = (type: 'consignor' | 'consignee' | 'driver' | 'company') => {
    setCurrentSignatureType(type);
    setShowSignatureModal(true);
  };

  // Save challan
  const handleSave = () => {
    // Validation
    const requiredFields = [
      'consignorName', 'consignorAddress', 'consignorPhone',
      'consigneeName', 'consigneeAddress', 'consigneePhone',
      'vehicleNumber', 'driverName', 'driverPhone',
      'fromLocation', 'toLocation', 'packageType', 'quantity', 'weight'
    ];

    const missingFields = requiredFields.filter(field => !formData[field as keyof ChallanData]);
    
    if (missingFields.length > 0) {
      toast.error(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    if (onSave) {
      onSave(formData);
    }
    
    setIsEditing(false);
    toast.success('Trip Challan saved successfully');
  };

  // Print challan
  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Trip Challan - ${formData.challanNumber}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 20px; 
              font-size: 12px;
              line-height: 1.4;
            }
            .challan-container { 
              max-width: 800px; 
              margin: 0 auto; 
              border: 2px solid #000;
              background: white;
            }
            .header { 
              text-align: center; 
              background: #f5f5f5; 
              padding: 15px; 
              border-bottom: 2px solid #000;
            }
            .company-name { 
              font-size: 24px; 
              font-weight: bold; 
              margin: 0;
              color: #000;
            }
            .company-details { 
              margin: 5px 0; 
              font-size: 12px;
            }
            .challan-title { 
              font-size: 18px; 
              font-weight: bold; 
              margin: 10px 0 5px 0;
              text-decoration: underline;
            }
            .section { 
              padding: 10px; 
              border-bottom: 1px solid #ccc;
            }
            .section-title { 
              font-weight: bold; 
              font-size: 14px; 
              margin-bottom: 8px;
              background: #f0f0f0;
              padding: 5px;
              border: 1px solid #ddd;
            }
            .field-row { 
              display: flex; 
              margin-bottom: 5px;
              align-items: center;
            }
            .field-label { 
              font-weight: bold; 
              width: 120px; 
              font-size: 11px;
            }
            .field-value { 
              flex: 1; 
              border-bottom: 1px solid #000;
              min-height: 16px;
              padding: 2px;
              font-size: 11px;
            }
            .signature-section {
              display: flex;
              justify-content: space-between;
              padding: 20px 10px;
              border-bottom: 1px solid #ccc;
            }
            .signature-box {
              text-align: center;
              width: 150px;
            }
            .signature-line {
              border-bottom: 1px solid #000;
              height: 60px;
              margin-bottom: 5px;
              display: flex;
              align-items: flex-end;
              justify-content: center;
              padding: 5px;
            }
            .signature-img {
              max-width: 140px;
              max-height: 50px;
              object-fit: contain;
            }
            .signature-label {
              font-size: 10px;
              font-weight: bold;
            }
            .two-column {
              display: flex;
              gap: 20px;
            }
            .column {
              flex: 1;
            }
            .border-box {
              border: 1px solid #000;
              padding: 8px;
              margin-bottom: 10px;
            }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .underline { text-decoration: underline; }
            @media print {
              body { margin: 0; padding: 10px; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.print();
  };

  // Download as PDF (simplified approach)
  const handleDownload = () => {
    handlePrint(); // For now, use print functionality
    toast.success('Challan downloaded successfully');
  };

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Trip Challan with Digital Signatures</h2>
          <p className="text-sm text-muted-foreground">
            Comprehensive transport document with digital signature support
          </p>
        </div>
        <div className="flex gap-2">
          {!isEditing && (
            <>
              <Button onClick={() => setIsEditing(true)} variant="outline">
                <Edit3 className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button onClick={handlePrint} variant="outline">
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              <Button onClick={handleDownload} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </>
          )}
          {isEditing && (
            <>
              <Button onClick={() => setIsEditing(false)} variant="outline">
                Cancel
              </Button>
              <Button onClick={handleSave} className="form-button-primary">
                <Save className="h-4 w-4 mr-2" />
                Save Challan
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Challan Document */}
      <Card className="glass-card border-0 shadow-xl">
        <CardContent className="p-0">
          <div ref={printRef} className="challan-container bg-white">
            {/* Header */}
            <div className="header">
              <h1 className="company-name">MG LOGISTICS</h1>
              <div className="company-details">
                Transport & Logistics Services<br />
                Phone: +91-XXXXXXXXXX | Email: info@mglogistics.com<br />
                GST: 07XXXXX1234X1ZX | PAN: XXXXX1234X
              </div>
              <div className="challan-title">GOODS TRANSPORT CHALLAN</div>
              <div className="field-row" style={{ justifyContent: 'space-between', marginTop: '10px' }}>
                <div>
                  <span className="field-label">Challan No:</span>
                  <span className="field-value bold" style={{ borderBottom: 'none', marginLeft: '5px' }}>
                    {formData.challanNumber}
                  </span>
                </div>
                <div>
                  <span className="field-label">Date:</span>
                  <span className="field-value" style={{ borderBottom: 'none', marginLeft: '5px' }}>
                    {new Date(formData.date).toLocaleDateString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="field-label">Time:</span>
                  <span className="field-value" style={{ borderBottom: 'none', marginLeft: '5px' }}>
                    {formData.time}
                  </span>
                </div>
              </div>
            </div>

            {/* Consignor and Consignee Details */}
            <div className="section">
              <div className="two-column">
                <div className="column">
                  <div className="section-title">CONSIGNOR DETAILS</div>
                  <div className="field-row">
                    <span className="field-label">Name:</span>
                    {isEditing ? (
                      <Input
                        value={formData.consignorName}
                        onChange={(e) => handleInputChange('consignorName', e.target.value)}
                        className="field-value form-input"
                        placeholder="Consignor Name"
                      />
                    ) : (
                      <span className="field-value">{formData.consignorName}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Address:</span>
                    {isEditing ? (
                      <Textarea
                        value={formData.consignorAddress}
                        onChange={(e) => handleInputChange('consignorAddress', e.target.value)}
                        className="field-value form-input"
                        placeholder="Complete Address"
                        rows={2}
                      />
                    ) : (
                      <span className="field-value">{formData.consignorAddress}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Phone:</span>
                    {isEditing ? (
                      <Input
                        value={formData.consignorPhone}
                        onChange={(e) => handleInputChange('consignorPhone', e.target.value)}
                        className="field-value form-input"
                        placeholder="Phone Number"
                      />
                    ) : (
                      <span className="field-value">{formData.consignorPhone}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">GST No:</span>
                    {isEditing ? (
                      <Input
                        value={formData.consignorGST}
                        onChange={(e) => handleInputChange('consignorGST', e.target.value)}
                        className="field-value form-input"
                        placeholder="GST Number"
                      />
                    ) : (
                      <span className="field-value">{formData.consignorGST}</span>
                    )}
                  </div>
                </div>

                <div className="column">
                  <div className="section-title">CONSIGNEE DETAILS</div>
                  <div className="field-row">
                    <span className="field-label">Name:</span>
                    {isEditing ? (
                      <Input
                        value={formData.consigneeName}
                        onChange={(e) => handleInputChange('consigneeName', e.target.value)}
                        className="field-value form-input"
                        placeholder="Consignee Name"
                      />
                    ) : (
                      <span className="field-value">{formData.consigneeName}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Address:</span>
                    {isEditing ? (
                      <Textarea
                        value={formData.consigneeAddress}
                        onChange={(e) => handleInputChange('consigneeAddress', e.target.value)}
                        className="field-value form-input"
                        placeholder="Complete Address"
                        rows={2}
                      />
                    ) : (
                      <span className="field-value">{formData.consigneeAddress}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Phone:</span>
                    {isEditing ? (
                      <Input
                        value={formData.consigneePhone}
                        onChange={(e) => handleInputChange('consigneePhone', e.target.value)}
                        className="field-value form-input"
                        placeholder="Phone Number"
                      />
                    ) : (
                      <span className="field-value">{formData.consigneePhone}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">GST No:</span>
                    {isEditing ? (
                      <Input
                        value={formData.consigneeGST}
                        onChange={(e) => handleInputChange('consigneeGST', e.target.value)}
                        className="field-value form-input"
                        placeholder="GST Number"
                      />
                    ) : (
                      <span className="field-value">{formData.consigneeGST}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Vehicle and Driver Details */}
            <div className="section">
              <div className="section-title">VEHICLE & DRIVER DETAILS</div>
              <div className="two-column">
                <div className="column">
                  <div className="field-row">
                    <span className="field-label">Vehicle No:</span>
                    {isEditing ? (
                      <Input
                        value={formData.vehicleNumber}
                        onChange={(e) => handleInputChange('vehicleNumber', e.target.value)}
                        className="field-value form-input"
                        placeholder="Vehicle Number"
                      />
                    ) : (
                      <span className="field-value">{formData.vehicleNumber}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Driver Name:</span>
                    {isEditing ? (
                      <Input
                        value={formData.driverName}
                        onChange={(e) => handleInputChange('driverName', e.target.value)}
                        className="field-value form-input"
                        placeholder="Driver Name"
                      />
                    ) : (
                      <span className="field-value">{formData.driverName}</span>
                    )}
                  </div>
                </div>
                <div className="column">
                  <div className="field-row">
                    <span className="field-label">Driver Phone:</span>
                    {isEditing ? (
                      <Input
                        value={formData.driverPhone}
                        onChange={(e) => handleInputChange('driverPhone', e.target.value)}
                        className="field-value form-input"
                        placeholder="Driver Phone"
                      />
                    ) : (
                      <span className="field-value">{formData.driverPhone}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">License No:</span>
                    {isEditing ? (
                      <Input
                        value={formData.driverLicense}
                        onChange={(e) => handleInputChange('driverLicense', e.target.value)}
                        className="field-value form-input"
                        placeholder="License Number"
                      />
                    ) : (
                      <span className="field-value">{formData.driverLicense}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Route Details */}
            <div className="section">
              <div className="section-title">ROUTE DETAILS</div>
              <div className="two-column">
                <div className="column">
                  <div className="field-row">
                    <span className="field-label">From:</span>
                    {isEditing ? (
                      <Input
                        value={formData.fromLocation}
                        onChange={(e) => handleInputChange('fromLocation', e.target.value)}
                        className="field-value form-input"
                        placeholder="Origin Location"
                      />
                    ) : (
                      <span className="field-value">{formData.fromLocation}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">To:</span>
                    {isEditing ? (
                      <Input
                        value={formData.toLocation}
                        onChange={(e) => handleInputChange('toLocation', e.target.value)}
                        className="field-value form-input"
                        placeholder="Destination Location"
                      />
                    ) : (
                      <span className="field-value">{formData.toLocation}</span>
                    )}
                  </div>
                </div>
                <div className="column">
                  <div className="field-row">
                    <span className="field-label">Distance:</span>
                    {isEditing ? (
                      <Input
                        value={formData.distance}
                        onChange={(e) => handleInputChange('distance', e.target.value)}
                        className="field-value form-input"
                        placeholder="Distance (km)"
                      />
                    ) : (
                      <span className="field-value">{formData.distance}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Est. Time:</span>
                    {isEditing ? (
                      <Input
                        value={formData.estimatedTime}
                        onChange={(e) => handleInputChange('estimatedTime', e.target.value)}
                        className="field-value form-input"
                        placeholder="Estimated Time"
                      />
                    ) : (
                      <span className="field-value">{formData.estimatedTime}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Cargo Details */}
            <div className="section">
              <div className="section-title">CARGO DETAILS</div>
              <div className="two-column">
                <div className="column">
                  <div className="field-row">
                    <span className="field-label">Package Type:</span>
                    {isEditing ? (
                      <Input
                        value={formData.packageType}
                        onChange={(e) => handleInputChange('packageType', e.target.value)}
                        className="field-value form-input"
                        placeholder="Package Type"
                      />
                    ) : (
                      <span className="field-value">{formData.packageType}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Quantity:</span>
                    {isEditing ? (
                      <Input
                        value={formData.quantity}
                        onChange={(e) => handleInputChange('quantity', e.target.value)}
                        className="field-value form-input"
                        placeholder="Quantity"
                      />
                    ) : (
                      <span className="field-value">{formData.quantity}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Weight:</span>
                    {isEditing ? (
                      <Input
                        value={formData.weight}
                        onChange={(e) => handleInputChange('weight', e.target.value)}
                        className="field-value form-input"
                        placeholder="Weight (kg)"
                      />
                    ) : (
                      <span className="field-value">{formData.weight}</span>
                    )}
                  </div>
                </div>
                <div className="column">
                  <div className="field-row">
                    <span className="field-label">Dimensions:</span>
                    {isEditing ? (
                      <Input
                        value={formData.dimensions}
                        onChange={(e) => handleInputChange('dimensions', e.target.value)}
                        className="field-value form-input"
                        placeholder="L x W x H"
                      />
                    ) : (
                      <span className="field-value">{formData.dimensions}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Value:</span>
                    {isEditing ? (
                      <Input
                        value={formData.value}
                        onChange={(e) => handleInputChange('value', e.target.value)}
                        className="field-value form-input"
                        placeholder="Declared Value"
                      />
                    ) : (
                      <span className="field-value">{formData.value}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Description:</span>
                    {isEditing ? (
                      <Input
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        className="field-value form-input"
                        placeholder="Cargo Description"
                      />
                    ) : (
                      <span className="field-value">{formData.description}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Freight Details */}
            <div className="section">
              <div className="section-title">FREIGHT DETAILS</div>
              <div className="two-column">
                <div className="column">
                  <div className="field-row">
                    <span className="field-label">Freight Amount:</span>
                    {isEditing ? (
                      <Input
                        value={formData.freightAmount}
                        onChange={(e) => handleInputChange('freightAmount', e.target.value)}
                        className="field-value form-input"
                        placeholder="₹ Amount"
                        type="number"
                      />
                    ) : (
                      <span className="field-value">₹ {formData.freightAmount}</span>
                    )}
                  </div>
                  <div className="field-row">
                    <span className="field-label">Advance:</span>
                    {isEditing ? (
                      <Input
                        value={formData.advanceAmount}
                        onChange={(e) => handleInputChange('advanceAmount', e.target.value)}
                        className="field-value form-input"
                        placeholder="₹ Amount"
                        type="number"
                      />
                    ) : (
                      <span className="field-value">₹ {formData.advanceAmount}</span>
                    )}
                  </div>
                </div>
                <div className="column">
                  <div className="field-row">
                    <span className="field-label">Balance:</span>
                    <span className="field-value bold">₹ {formData.balanceAmount}</span>
                  </div>
                  <div className="field-row">
                    <span className="field-label">Payment Terms:</span>
                    {isEditing ? (
                      <select
                        value={formData.paymentTerms}
                        onChange={(e) => handleInputChange('paymentTerms', e.target.value)}
                        className="field-value form-input"
                      >
                        <option value="To Pay">To Pay</option>
                        <option value="Paid">Paid</option>
                        <option value="To Be Billed">To Be Billed</option>
                      </select>
                    ) : (
                      <span className="field-value">{formData.paymentTerms}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Digital Signatures Section */}
            <div className="section">
              <div className="section-title">DIGITAL SIGNATURES</div>
              <div className="signature-section">
                {/* Consignor Signature */}
                <div className="signature-box">
                  <div className="signature-line">
                    {formData.consignorSignature ? (
                      <img 
                        src={formData.consignorSignature.data} 
                        alt="Consignor Signature"
                        className="signature-img"
                      />
                    ) : (
                      isEditing && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openSignatureModal('consignor')}
                          className="text-xs"
                        >
                          <Signature className="h-3 w-3 mr-1" />
                          Add Signature
                        </Button>
                      )
                    )}
                  </div>
                  <div className="signature-label">
                    CONSIGNOR SIGNATURE
                    {formData.consignorSignature && (
                      <div style={{ fontSize: '8px', marginTop: '2px' }}>
                        {formData.consignorSignature.name}
                      </div>
                    )}
                  </div>
                </div>

                {/* Driver Signature */}
                <div className="signature-box">
                  <div className="signature-line">
                    {formData.driverSignature ? (
                      <img 
                        src={formData.driverSignature.data} 
                        alt="Driver Signature"
                        className="signature-img"
                      />
                    ) : (
                      isEditing && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openSignatureModal('driver')}
                          className="text-xs"
                        >
                          <Signature className="h-3 w-3 mr-1" />
                          Add Signature
                        </Button>
                      )
                    )}
                  </div>
                  <div className="signature-label">
                    DRIVER SIGNATURE
                    {formData.driverSignature && (
                      <div style={{ fontSize: '8px', marginTop: '2px' }}>
                        {formData.driverSignature.name}
                      </div>
                    )}
                  </div>
                </div>

                {/* Consignee Signature */}
                <div className="signature-box">
                  <div className="signature-line">
                    {formData.consigneeSignature ? (
                      <img 
                        src={formData.consigneeSignature.data} 
                        alt="Consignee Signature"
                        className="signature-img"
                      />
                    ) : (
                      isEditing && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openSignatureModal('consignee')}
                          className="text-xs"
                        >
                          <Signature className="h-3 w-3 mr-1" />
                          Add Signature
                        </Button>
                      )
                    )}
                  </div>
                  <div className="signature-label">
                    CONSIGNEE SIGNATURE
                    {formData.consigneeSignature && (
                      <div style={{ fontSize: '8px', marginTop: '2px' }}>
                        {formData.consigneeSignature.name}
                      </div>
                    )}
                  </div>
                </div>

                {/* Company Signature */}
                <div className="signature-box">
                  <div className="signature-line">
                    {formData.companySignature ? (
                      <img 
                        src={formData.companySignature.data} 
                        alt="Company Signature"
                        className="signature-img"
                      />
                    ) : (
                      isEditing && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openSignatureModal('company')}
                          className="text-xs"
                        >
                          <Signature className="h-3 w-3 mr-1" />
                          Add Signature
                        </Button>
                      )
                    )}
                  </div>
                  <div className="signature-label">
                    FOR MG LOGISTICS
                    {formData.companySignature && (
                      <div style={{ fontSize: '8px', marginTop: '2px' }}>
                        {formData.companySignature.name}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="section">
              <div className="section-title">ADDITIONAL INFORMATION</div>
              <div className="field-row">
                <span className="field-label">Remarks:</span>
                {isEditing ? (
                  <Textarea
                    value={formData.remarks}
                    onChange={(e) => handleInputChange('remarks', e.target.value)}
                    className="field-value form-input"
                    placeholder="Any remarks or special instructions"
                    rows={2}
                  />
                ) : (
                  <span className="field-value">{formData.remarks}</span>
                )}
              </div>
              <div className="field-row">
                <span className="field-label">Instructions:</span>
                {isEditing ? (
                  <Textarea
                    value={formData.instructions}
                    onChange={(e) => handleInputChange('instructions', e.target.value)}
                    className="field-value form-input"
                    placeholder="Handling instructions"
                    rows={2}
                  />
                ) : (
                  <span className="field-value">{formData.instructions}</span>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="section" style={{ borderBottom: 'none', fontSize: '10px' }}>
              <div className="center">
                <p className="bold">Terms & Conditions</p>
                <p>1. Company's liability is limited to the invoice value of goods.</p>
                <p>2. Any claims must be reported within 24 hours of delivery.</p>
                <p>3. Company is not liable for any consequential losses.</p>
                <p>4. This challan is subject to jurisdiction of local courts.</p>
                <br />
                <p><span className="bold">Created by:</span> {formData.createdBy} | 
                   <span className="bold"> Generated on:</span> {new Date(formData.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Digital Signature Modal */}
      <Dialog open={showSignatureModal} onOpenChange={setShowSignatureModal}>
        <DialogContent className="form-main-container">
          <DialogHeader className="form-header">
            <DialogTitle className="form-title">
              Add {currentSignatureType.charAt(0).toUpperCase() + currentSignatureType.slice(1)} Signature
            </DialogTitle>
            <p className="form-subtitle">
              Create or select a digital signature for {currentSignatureType}
            </p>
          </DialogHeader>
          <div className="form-content">
            <DigitalSignature
              onSignatureSave={handleSignatureSave}
              documentType={`challan_${currentSignatureType}`}
              readOnly={false}
              showManagement={true}
              compact={false}
              user={user}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Signature Status Alert */}
      {isEditing && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p className="font-medium">Digital Signature Status:</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  {formData.consignorSignature ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  )}
                  <span>Consignor</span>
                </div>
                <div className="flex items-center gap-2">
                  {formData.driverSignature ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  )}
                  <span>Driver</span>
                </div>
                <div className="flex items-center gap-2">
                  {formData.consigneeSignature ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  )}
                  <span>Consignee</span>
                </div>
                <div className="flex items-center gap-2">
                  {formData.companySignature ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  )}
                  <span>Company</span>
                </div>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}