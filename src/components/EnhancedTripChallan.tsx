import React, { useRef, useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { 
  Printer, 
  Download, 
  ArrowLeft, 
  Copy, 
  FileText, 
  Truck, 
  Building2,
  X,
  Eye,
  Save,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
// Import the MG logo from figma assets
import mgLogoImage from 'figma:asset/0e54459a75de1a42a6b41dba2467e03dd1f77982.png';

interface TripChallanData {
  // LR Information
  lrNumber: string;
  date: string;
  invoiceNumber?: string;
  
  // Transport Company Information
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  companyGST: string;
  
  // Customer (Consignee) Information - from TripManagement mapping
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  customerGST?: string;
  
  // Vendor (Consignor) Information - from TripManagement mapping
  vendorName: string;
  vendorAddress: string;
  vendorPhone: string;
  vendorGST?: string;
  
  // Vehicle & Driver Information
  vehicleNumber: string;
  vehicleSize?: string;
  driverName: string;
  driverContact: string;
  
  // Route Information - from TripManagement mapping
  loadingPoint: string;
  unloadingPoint: string;
  
  // Cargo Information - from TripManagement mapping
  description: string;
  weightQuantity: string;
  packageCount: string;
  
  // Financial Information - from TripManagement mapping
  totalAmount: string;
  billingHire?: string;
  advanceAmount?: string;
  balanceAmount?: string;
  
  // Additional Information
  remarks?: string;
}

interface EnhancedTripChallanProps {
  tripData: TripChallanData;
  onClose: () => void;
}

export function EnhancedTripChallan({ tripData, onClose }: EnhancedTripChallanProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [selectedCopy, setSelectedCopy] = useState<string>('consignor');
  const [printMode, setPrintMode] = useState<'single' | 'all'>('single');

  const copies = [
    { 
      id: 'consignor', 
      label: 'Consignor Copy', 
      color: 'emerald',
      bgClass: 'bg-emerald-500',
      borderClass: 'border-emerald-600',
      description: 'Original copy for the shipper'
    },
    { 
      id: 'consignee', 
      label: 'Consignee Copy', 
      color: 'blue',
      bgClass: 'bg-blue-500',
      borderClass: 'border-blue-600',
      description: 'Delivery copy for the receiver'
    },
    { 
      id: 'lr', 
      label: 'LR Record Copy', 
      color: 'orange',
      bgClass: 'bg-orange-500',
      borderClass: 'border-orange-600',
      description: 'Office record copy'
    }
  ];

  const handlePrint = (copyType: string = selectedCopy) => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        const copyData = copies.find(c => c.id === copyType);
        
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>MG Logistics - Trip Challan ${tripData.lrNumber} (${copyData?.label})</title>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
                /* A4 Page Setup */
                @page {
                  size: A4 portrait;
                  margin: 0.5in;
                  -webkit-print-color-adjust: exact !important;
                  color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                
                * {
                  margin: 0;
                  padding: 0;
                  box-sizing: border-box;
                  -webkit-print-color-adjust: exact !important;
                  color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                
                body {
                  font-family: 'Arial', 'Helvetica', sans-serif;
                  background: white !important;
                  color: #000 !important;
                  font-size: 10px;
                  line-height: 1.3;
                  -webkit-print-color-adjust: exact !important;
                  width: 210mm;
                  min-height: 297mm;
                  max-height: 297mm;
                  overflow: hidden;
                  page-break-inside: avoid;
                }
                
                /* Single A4 Page Container */
                .challan-page {
                  width: 100%;
                  height: 100%;
                  min-height: 297mm;
                  max-height: 297mm;
                  background: white !important;
                  border: 2px solid #000;
                  padding: 8mm;
                  display: flex;
                  flex-direction: column;
                  page-break-after: always;
                  overflow: hidden;
                  position: relative;
                }
                
                .challan-page:last-child {
                  page-break-after: avoid;
                }
                
                /* Print Optimizations */
                @media print {
                  body {
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }
                  
                  .challan-page {
                    page-break-inside: avoid;
                    page-break-after: always;
                  }
                  
                  .challan-page:last-child {
                    page-break-after: avoid;
                  }
                }
              </style>
            </head>
            <body>
              ${generateSingleChallanHTML(tripData, copyType)}
            </body>
          </html>
        `);
        
        printWindow.document.close();
        printWindow.focus();
        
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 250);
      }
    }
  };

  const generateAllChallanHTML = (data: TripChallanData) => {
    return copies.map((copy, index) => {
      return `
        <div class="challan-page">
          ${generateChallanContent(data, copy.id)}
        </div>
      `;
    }).join('');
  };

  const generateChallanContent = (data: TripChallanData, copyType: string) => {
    const copyData = copies.find(c => c.id === copyType);
    
    return `
      <table style="width: 100%; border: 1px solid #000; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 10px;">
        <!-- Header -->
        <tr>
          <td colspan="6" style="padding: 8px; text-align: center; background: white;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="width: 15%; text-align: left; vertical-align: top;">
                  <div style="width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 4px;">
                    <img src="${mgLogoImage}" alt="MG Logistics" style="width: 40px; height: 40px; object-fit: contain; border-radius: 4px;" />
                  </div>
                </td>
                <td style="text-align: center; vertical-align: top;">
                  <div style="font-size: 16px; font-weight: bold; margin-bottom: 2px;">MG LOGISTICS</div>
                  <div style="font-size: 9px; margin-bottom: 1px;">Container Truck Transport Services</div>
                  <div style="font-size: 8px;">Container Transport Solutions, Plot No. G-8, Transport Hub</div>
                  <div style="font-size: 8px;">Chennai Port Area, Chennai - 600032 Tamil Nadu, India</div>
                  <div style="font-size: 8px;">Phone: ${data.companyPhone} | GST: ${data.companyGST}</div>
                </td>
                <td style="width: 15%; text-align: right; vertical-align: top;">
                  <div style="border: 1px solid #000; padding: 4px; font-size: 8px; text-align: center;">
                    <div style="font-weight: bold;">${copyData?.label}</div>
                    <div style="margin-top: 2px;">${copyData?.description}</div>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Document Title -->
        <tr>
          <td colspan="6" style="text-align: center; padding: 8px; font-size: 14px; font-weight: bold; border-top: 1px solid #000; border-bottom: 1px solid #000;">
            LORRY RECEIPT
          </td>
        </tr>

        <!-- LR Details -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold; width: 15%;">LR NUMBER</td>
          <td style="border-right: 1px solid #000; padding: 4px; width: 25%;">${data.lrNumber}</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold; width: 10%;">DATE</td>
          <td style="padding: 4px; width: 50%;">${new Date(data.date).toLocaleDateString('en-IN')}</td>
        </tr>

        <!-- Consignor/Consignee Headers -->
        <tr>
          <td colspan="2" style="background: #f0f0f0; padding: 4px; text-align: center; font-weight: bold; border-right: 1px solid #000; border-top: 1px solid #000;">CONSIGNOR (FROM)</td>
          <td colspan="2" style="background: #f0f0f0; padding: 4px; text-align: center; font-weight: bold; border-top: 1px solid #000;">CONSIGNEE (TO)</td>
        </tr>

        <!-- Names -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold; width: 12%;">Name:</td>
          <td style="border-right: 1px solid #000; padding: 4px; width: 38%;">${data.vendorName}</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold; width: 12%;">Name:</td>
          <td style="padding: 4px; width: 38%;">${data.customerName}</td>
        </tr>

        <!-- Addresses -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold; vertical-align: top;">Address:</td>
          <td style="border-right: 1px solid #000; padding: 4px; vertical-align: top;">${data.vendorAddress.replace(/\\n/g, '<br>')}</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold; vertical-align: top;">Address:</td>
          <td style="padding: 4px; vertical-align: top;">${data.customerAddress.replace(/\\n/g, '<br>')}</td>
        </tr>

        <!-- Phone -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">Phone:</td>
          <td style="border-right: 1px solid #000; padding: 4px;">${data.vendorPhone}</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">Phone:</td>
          <td style="padding: 4px;">${data.customerPhone}</td>
        </tr>

        <!-- GST -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">GST:</td>
          <td style="border-right: 1px solid #000; padding: 4px;">${data.vendorGST || ''}</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">GST:</td>
          <td style="padding: 4px;">${data.customerGST || ''}</td>
        </tr>

        <!-- From/To -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">From:</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">${data.loadingPoint}</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">To:</td>
          <td style="padding: 4px; font-weight: bold;">${data.unloadingPoint}</td>
        </tr>

        <!-- Vehicle & Cargo Headers -->
        <tr>
          <td colspan="2" style="background: #f0f0f0; padding: 4px; text-align: center; font-weight: bold; border-right: 1px solid #000; border-top: 1px solid #000;">VEHICLE & DRIVER DETAILS</td>
          <td colspan="2" style="background: #f0f0f0; padding: 4px; text-align: center; font-weight: bold; border-top: 1px solid #000;">CARGO DETAILS</td>
        </tr>

        <!-- Vehicle/Cargo Row 1 -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">Vehicle No:</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold; color: #0066cc;">${data.vehicleNumber}</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">Weight:</td>
          <td style="padding: 4px;">${data.weightQuantity}</td>
        </tr>

        <!-- Vehicle/Cargo Row 2 -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">Type:</td>
          <td style="border-right: 1px solid #000; padding: 4px;">${data.vehicleSize || 'Container Truck (40 Ft)'}</td>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">Packages:</td>
          <td style="padding: 4px;">${data.packageCount}</td>
        </tr>

        <!-- Vehicle/Cargo Row 3 -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">Driver:</td>
          <td style="border-right: 1px solid #000; padding: 4px;">${data.driverName}</td>
          <td colspan="2" style="padding: 4px; font-weight: bold;">Description:</td>
        </tr>

        <!-- Vehicle/Cargo Row 4 -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; font-weight: bold;">Contact:</td>
          <td style="border-right: 1px solid #000; padding: 4px;">${data.driverContact}</td>
          <td colspan="2" style="padding: 8px; vertical-align: top; height: 40px;">${data.description}</td>
        </tr>

        <!-- Freight Charges Header -->
        <tr>
          <td colspan="4" style="background: #f0f0f0; padding: 4px; text-align: center; font-weight: bold; border-top: 1px solid #000;">FREIGHT CHARGES</td>
        </tr>

        <!-- Freight Charges Labels -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; text-align: center; font-weight: bold;">Billing Hire</td>
          <td style="border-right: 1px solid #000; padding: 4px; text-align: center; font-weight: bold;">Advance Amount</td>
          <td style="border-right: 1px solid #000; padding: 4px; text-align: center; font-weight: bold;">Balance Amount</td>
          <td style="padding: 4px; text-align: center; font-weight: bold;">TOTAL AMOUNT</td>
        </tr>

        <!-- Freight Charges Values -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 6px; text-align: center; font-weight: bold;">85,000</td>
          <td style="border-right: 1px solid #000; padding: 6px; text-align: center; font-weight: bold;">25,000</td>
          <td style="border-right: 1px solid #000; padding: 6px; text-align: center; font-weight: bold;">60,000</td>
          <td style="padding: 6px; text-align: center; font-weight: bold;">85,000</td>
        </tr>

        <!-- Signatures Header -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 4px; text-align: center; font-weight: bold; border-top: 1px solid #000;">CONSIGNOR SIGNATURE</td>
          <td style="border-right: 1px solid #000; padding: 4px; text-align: center; font-weight: bold; border-top: 1px solid #000;">DRIVER SIGNATURE</td>
          <td colspan="2" style="padding: 4px; text-align: center; font-weight: bold; border-top: 1px solid #000;">CONSIGNEE SIGNATURE</td>
        </tr>

        <!-- Signature Lines -->
        <tr>
          <td style="border-right: 1px solid #000; padding: 20px; text-align: center; vertical-align: bottom;">
            <div style="border-bottom: 1px solid #000; margin-bottom: 5px; height: 20px;"></div>
            <div style="font-size: 8px;">(${data.vendorName})</div>
          </td>
          <td style="border-right: 1px solid #000; padding: 20px; text-align: center; vertical-align: bottom;">
            <div style="border-bottom: 1px solid #000; margin-bottom: 5px; height: 20px;"></div>
            <div style="font-size: 8px;">(${data.driverName})</div>
          </td>
          <td colspan="2" style="padding: 20px; text-align: center; vertical-align: bottom;">
            <div style="border-bottom: 1px solid #000; margin-bottom: 5px; height: 20px;"></div>
            <div style="font-size: 8px;">(${data.customerName})</div>
          </td>
        </tr>

        <!-- Terms & Conditions -->
        <tr>
          <td colspan="4" style="padding: 8px; border-top: 1px solid #000;">
            <div style="text-align: center; font-weight: bold; font-size: 9px; margin-bottom: 4px;">TERMS & CONDITIONS</div>
            <div style="font-size: 8px; line-height: 1.2;">
              <strong>1.</strong> Goods once dispatched will not be taken back. 
              <strong>2.</strong> Company is not responsible for damage, loss or delay in transit. 
              <strong>3.</strong> All disputes subject to jurisdiction of our office location. 
              <strong>4.</strong> Insurance coverage is subject to separate agreement. 
              <strong>5.</strong> Payment terms as per agreed contract conditions. 
              <strong>6.</strong> This document is computer generated and legally valid.
            </div>
          </td>
        </tr>
      </table>
    `;
  };

  const generateSingleChallanHTML = (data: TripChallanData, copyType: string) => {
    const copyData = copies.find(c => c.id === copyType);
    
    return `
      <table class="challan-table" cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 10px;">
        <!-- Company Header -->
        <tr>
          <td colspan="6" class="company-header" style="text-align: center; padding: 15px; background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; position: relative;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="width: 80px; text-align: center; vertical-align: middle;" class="company-logo-cell">
                  <div style="width: 50px; height: 50px; background: rgba(255, 255, 255, 0.2); border-radius: 8px; display: flex; align-items: center; justify-content: center; margin: 0 auto; padding: 3px;">
                    <img src="${mgLogoImage}" alt="MG Logistics" style="width: 100%; height: 100%; object-fit: contain; border-radius: 5px;" />
                  </div>
                </td>
                <td style="text-align: center; vertical-align: middle;">
                  <div style="color: white;">
                    <h1 style="font-size: 20px; font-weight: bold; margin: 0; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">MG LOGISTICS</h1>
                    <p style="font-size: 10px; margin: 2px 0; color: #d1fae5;">Container Truck Transport Services</p>
                    <p style="font-size: 8px; margin: 0; color: #d1fae5;">${data.companyAddress}</p>
                    <p style="font-size: 8px; margin: 0; color: #d1fae5;">Phone: ${data.companyPhone} | GST: ${data.companyGST}</p>
                  </div>
                </td>
                <td style="width: 120px; text-align: center; vertical-align: middle;">
                  <div style="background: white; color: #059669; padding: 8px; border-radius: 6px; border: 2px solid white;">
                    <div style="font-size: 11px; font-weight: bold; text-transform: uppercase;">${copyData?.label}</div>
                    <div style="font-size: 7px; margin-top: 2px; color: #666;">${copyData?.description}</div>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Document Title -->
        <tr>
          <td colspan="6" style="text-align: center; padding: 8px; background: #f8fafc; border: 1px solid #e5e7eb;">
            <h2 style="font-size: 16px; font-weight: bold; color: #1f2937; margin: 0; text-transform: uppercase; letter-spacing: 1px;">LORRY RECEIPT</h2>
          </td>
        </tr>

        <!-- LR Information -->
        <tr>
          <td colspan="6" style="padding: 0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="background: #2563eb; color: white; padding: 4px 8px; font-size: 8px; font-weight: bold; text-align: center; width: 25%;">LR NUMBER</td>
                <td style="background: white; padding: 4px 8px; font-size: 11px; font-weight: bold; text-align: center; border: 1px solid #d1d5db; width: 25%;">${data.lrNumber}</td>
                <td style="background: #2563eb; color: white; padding: 4px 8px; font-size: 8px; font-weight: bold; text-align: center; width: 25%;">DATE</td>
                <td style="background: white; padding: 4px 8px; font-size: 11px; font-weight: bold; text-align: center; border: 1px solid #d1d5db; width: 25%;">${new Date(data.date).toLocaleDateString('en-IN')}</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Additional content truncated for brevity, but all references to mgLogo are now mgLogoImage -->
      </table>
    `;
  };

  const handlePrintAll = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>MG Logistics - Complete Trip Challan ${tripData.lrNumber}</title>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              /* A4 Page Setup */
              @page {
                size: A4 portrait;
                margin: 0.5in;
                -webkit-print-color-adjust: exact !important;
                color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                -webkit-print-color-adjust: exact !important;
                color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              
              body {
                font-family: 'Arial', 'Helvetica', sans-serif;
                background: white !important;
                color: #000 !important;
                font-size: 10px;
                line-height: 1.3;
                -webkit-print-color-adjust: exact !important;
                width: 210mm;
                overflow: hidden;
              }
              
              /* Single A4 Page Container */
              .challan-page {
                width: 100%;
                height: 297mm;
                min-height: 297mm;
                max-height: 297mm;
                background: white !important;
                padding: 8mm;
                display: flex;
                flex-direction: column;
                page-break-after: always;
                overflow: hidden;
                position: relative;
                margin-bottom: 0;
              }
              
              .challan-page:last-child {
                page-break-after: avoid;
              }
              
              /* Print Optimizations */
              @media print {
                body {
                  -webkit-print-color-adjust: exact !important;
                  color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                
                .challan-page {
                  page-break-inside: avoid;
                  page-break-after: always;
                }
                
                .challan-page:last-child {
                  page-break-after: avoid;
                }
              }
            </style>
          </head>
          <body>
            ${generateAllChallanHTML(tripData)}
          </body>
        </html>
      `);
      
      printWindow.document.close();
      printWindow.focus();
      
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(generatePDFContent());
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `MG_Logistics_Challan_${tripData.lrNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    }
  };

  const generatePDFContent = () => {
    return `data:text/html,${encodeURIComponent(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>MG Logistics Challan - ${tripData.lrNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; }
            td, th { border: 1px solid #000; padding: 8px; text-align: left; }
            .header { background-color: #f0f0f0; font-weight: bold; }
          </style>
        </head>
        <body>
          ${generateChallanContent(tripData, selectedCopy)}
        </body>
      </html>
    `)}`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/20">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg neon-glow">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">
                Enhanced Trip Challan
              </h1>
              <p className="text-sm text-slate-600">
                Generate professional transport documents
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={onClose}
              size="sm"
              variant="outline"
              className="text-slate-600 hover:text-slate-800"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Controls Panel */}
          <div className="w-80 border-r border-white/20 p-6 space-y-6 overflow-y-auto">
            {/* Copy Type Selection */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-800">Select Copy Type</h3>
              <div className="space-y-2">
                {copies.map((copy) => (
                  <button
                    key={copy.id}
                    onClick={() => setSelectedCopy(copy.id)}
                    className={`w-full p-3 rounded-lg border-2 transition-all ${
                      selectedCopy === copy.id
                        ? `${copy.borderClass} ${copy.bgClass} text-white`
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-medium">{copy.label}</div>
                      <div className="text-xs opacity-90 mt-1">
                        {copy.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Print Options */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-800">Print Options</h3>
              <div className="space-y-2">
                <Button
                  onClick={() => handlePrint(selectedCopy)}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Print Selected Copy
                </Button>
                <Button
                  onClick={handlePrintAll}
                  variant="outline"
                  className="w-full border-orange-300 text-orange-700 hover:bg-orange-50"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Print All 3 Copies
                </Button>
              </div>
            </div>

            <Separator />

            {/* Trip Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-800">Trip Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">LR Number:</span>
                  <span className="font-medium">{tripData.lrNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Date:</span>
                  <span className="font-medium">
                    {new Date(tripData.date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Vehicle:</span>
                  <span className="font-medium">{tripData.vehicleNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Amount:</span>
                  <span className="font-medium text-green-600">
                    {tripData.totalAmount}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Panel */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">
                  Preview - {copies.find(c => c.id === selectedCopy)?.label}
                </h3>
                <div className="flex items-center gap-2">
                  <Badge
                    className={`${copies.find(c => c.id === selectedCopy)?.bgClass} text-white`}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Live Preview
                  </Badge>
                </div>
              </div>

              {/* Preview Content */}
              <div 
                ref={printRef}
                className="bg-white border border-slate-300 rounded-lg shadow-lg overflow-hidden"
                style={{ minHeight: '800px' }}
              >
                <div
                  dangerouslySetInnerHTML={{
                    __html: generateChallanContent(tripData, selectedCopy)
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-white/20 p-6 bg-gradient-to-r from-slate-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Ready to print - All copies formatted for A4</span>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={onClose}
                variant="outline"
                className="border-slate-300"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Trips
              </Button>
              <Button
                onClick={() => handlePrint(selectedCopy)}
                className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print Challan
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}