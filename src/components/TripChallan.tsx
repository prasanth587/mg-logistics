import React, { useRef } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Printer, Download, X, FileText } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface TripChallanProps {
  tripData: any;
  isOpen: boolean;
  onClose: () => void;
}

export function TripChallan({ tripData, isOpen, onClose }: TripChallanProps) {
  const challanRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (challanRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        const challanHTML = challanRef.current.innerHTML;
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Trip Challan - ${tripData.tripCode}</title>
              <style>
                @page {
                  size: A4;
                  margin: 15mm;
                }
                * { 
                  margin: 0; 
                  padding: 0; 
                  box-sizing: border-box; 
                }
                body { 
                  font-family: 'Arial', 'Helvetica', sans-serif; 
                  font-size: 12px; 
                  line-height: 1.4;
                  background: white;
                  color: #000;
                  margin: 0;
                  padding: 0;
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }
                
                .challan-container { 
                  width: 100%; 
                  max-width: 190mm;
                  margin: 0 auto; 
                  padding: 10mm;
                  background: white;
                  border: 3px solid #000;
                  box-sizing: border-box;
                  font-family: 'Arial', sans-serif;
                  min-height: 297mm;
                  max-height: 297mm;
                  position: relative;
                  page-break-inside: avoid;
                }
                
                /* Header Section */
                .challan-header { 
                  text-align: center; 
                  margin-bottom: 10mm;
                  padding-bottom: 6mm;
                  border-bottom: 2px solid #000;
                }
                
                .company-name { 
                  font-size: 18px; 
                  font-weight: bold; 
                  margin-bottom: 3mm;
                  letter-spacing: 1.5px;
                  color: #dc2626;
                  text-transform: uppercase;
                }
                
                .company-address { 
                  font-size: 10px; 
                  margin-bottom: 4mm;
                  line-height: 1.2;
                  color: #000;
                  font-weight: normal;
                }
                
                .challan-title { 
                  font-size: 14px; 
                  font-weight: bold; 
                  text-decoration: underline;
                  margin-top: 4mm;
                  letter-spacing: 1px;
                  color: #000;
                }
                
                /* Month and S.NO Row */
                .header-info { 
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  margin-bottom: 10mm;
                  padding: 4mm 0;
                }
                
                .info-field {
                  display: inline-flex;
                  align-items: center;
                  gap: 4mm;
                }
                
                .info-label { 
                  font-weight: bold; 
                  font-size: 12px;
                }
                
                .info-value {
                  font-size: 11px;
                  font-weight: normal;
                  border-bottom: 1px dotted #000;
                  min-width: 40mm;
                  padding: 2mm 3mm;
                  text-align: center;
                }
                
                /* Form Fields */
                .form-section {
                  width: 100%;
                  margin-bottom: 8mm;
                }
                
                .form-row {
                  display: flex;
                  justify-content: flex-start;
                  align-items: center;
                  margin-bottom: 6mm;
                  min-height: 10mm;
                  gap: 6mm;
                }
                
                .form-field {
                  display: flex;
                  align-items: center;
                  gap: 3mm;
                  flex: 1;
                }
                
                .field-label {
                  font-weight: bold;
                  font-size: 11px;
                  white-space: nowrap;
                  min-width: fit-content;
                }
                
                .field-input {
                  border-bottom: 1px dotted #000;
                  min-width: 30mm;
                  padding: 2mm 3mm;
                  font-size: 10px;
                  text-align: left;
                  flex: 1;
                }
                
                .field-input-wide {
                  min-width: 50mm;
                }
                
                /* Office Section */
                .office-section {
                  border: 2px solid #000;
                  padding: 12mm;
                  margin: 12mm 0;
                  background: white;
                  page-break-inside: avoid;
                  min-height: 30mm;
                }
                
                .office-title {
                  font-weight: bold;
                  font-size: 13px;
                  margin-bottom: 8mm;
                  text-transform: uppercase;
                  text-align: center;
                  text-decoration: underline;
                }
                
                .office-grid {
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 6mm;
                  gap: 4mm;
                }
                
                .office-field {
                  display: flex;
                  align-items: center;
                  gap: 3mm;
                  flex: 1;
                }
                
                .office-label {
                  font-weight: bold;
                  font-size: 11px;
                  white-space: nowrap;
                }
                
                .office-input {
                  border-bottom: 1px dotted #000;
                  min-width: 30mm;
                  padding: 2mm;
                  font-size: 10px;
                  flex: 1;
                }
                
                .signature-row {
                  display: flex;
                  justify-content: space-between;
                  margin-top: 8mm;
                  gap: 6mm;
                }
                
                /* Notes Section */
                .notes-section {
                  margin-top: 10mm;
                }
                
                .notes-title {
                  font-weight: bold;
                  font-size: 12px;
                  margin-bottom: 4mm;
                }
                
                .notes-area {
                  border-bottom: 1px dotted #000;
                  min-height: 20mm;
                  width: 100%;
                  padding: 3mm;
                }
                
                /* Print optimizations */
                @media print {
                  body { 
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }
                  
                  .challan-container { 
                    border: 3px solid #000 !important;
                    box-shadow: none !important;
                    margin: 0 !important;
                    padding: 8mm !important;
                  }
                  
                  .company-name { 
                    color: #dc2626 !important; 
                  }
                  
                  .office-section {
                    border: 2px solid #000 !important;
                  }
                  
                  /* Ensure proper page breaks */
                  .office-section {
                    page-break-inside: avoid;
                  }
                  
                  .form-section {
                    page-break-inside: avoid;
                  }
                  
                  /* Remove any figma watermarks */
                  .figma-watermark,
                  .watermark,
                  [class*="figma"],
                  [data-figma],
                  [id*="figma"],
                  .figma-ui,
                  .figma-toolbar,
                  .figma-overlay,
                  .branding {
                    display: none !important;
                    visibility: hidden !important;
                    opacity: 0 !important;
                  }
                }
              </style>
            </head>
            <body>
              ${challanHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
            printWindow.close();
          }, 100);
        };
        toast.success('Print dialog opened', {
          description: 'Challan is ready for printing'
        });
      } else {
        toast.error('Unable to open print window', {
          description: 'Please check your browser\'s popup settings'
        });
      }
    } else {
      toast.error('Challan not ready', {
        description: 'Please wait for the challan to load completely'
      });
    }
  };

  const handleDownload = () => {
    handlePrint();
    toast.success('Challan prepared for download');
  };

  // Format current date for the challan
  const currentDate = new Date();
  const monthNames = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  const currentMonth = monthNames[currentDate.getMonth()];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] max-w-[95vw] h-[95vh] max-h-[95vh] p-0 bg-slate-50">
        <DialogHeader className="flex-shrink-0 p-4 bg-gradient-to-r from-blue-50 to-slate-50 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-bold gradient-text flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Trip Challan - {tripData.tripCode}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                onClick={handlePrint}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button
                onClick={handleDownload}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
              <Button
                onClick={onClose}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-600"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto p-6 bg-slate-50">
          <div className="max-w-5xl mx-auto">
            <div 
              ref={challanRef}
              className="challan-container bg-white shadow-lg mx-auto"
              style={{ 
                width: '100%',
                maxWidth: '900px',
                minHeight: 'auto',
                margin: '0 auto',
                padding: '2.5rem',
                boxSizing: 'border-box',
                fontFamily: 'Arial, sans-serif',
                fontSize: '14px',
                lineHeight: '1.4',
                position: 'relative',
                overflow: 'visible',
                border: '2px solid #000',
                borderRadius: '4px',
                backgroundColor: '#ffffff'
              }}
            >
            {/* Header Section */}
            <div className="challan-header" style={{ textAlign: 'center', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '2px solid #000' }}>
              <div className="company-name" style={{ fontSize: '1.75rem', fontWeight: 'bold', marginBottom: '0.75rem', letterSpacing: '2px', color: '#dc2626', textTransform: 'uppercase' }}>
                MG TRANSPORT
              </div>
              <div className="company-address" style={{ fontSize: '0.875rem', lineHeight: '1.4', marginBottom: '1rem', color: '#000', fontWeight: 'normal' }}>
                NO.5, SHANMUGA NAGAR, ATTANTHANGAL, REDHILLS, CHENNAI-600052.
              </div>
              <div className="challan-title" style={{ fontSize: '1.25rem', fontWeight: 'bold', textDecoration: 'underline', marginTop: '1rem', letterSpacing: '1px', color: '#000' }}>
                TRIP CHALLAN
              </div>
            </div>

            {/* Month and S.NO Row */}
            <div className="header-info" style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '1.5rem', padding: '0.5rem 0', gap: '3rem' }}>
              <div className="info-field" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="info-label" style={{ fontWeight: 'bold', fontSize: '0.875rem' }}>MONTH:</span>
                <span className="info-value" style={{ fontSize: '0.875rem', fontWeight: 'normal', borderBottom: '1px dotted #000', minWidth: '6rem', padding: '0.25rem 0.75rem', textAlign: 'left' }}>{currentMonth}</span>
              </div>
              <div className="info-field" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="info-label" style={{ fontWeight: 'bold', fontSize: '0.875rem' }}>S.NO:</span>
                <span className="info-value" style={{ fontSize: '0.875rem', fontWeight: 'normal', borderBottom: '1px dotted #000', minWidth: '6rem', padding: '0.25rem 0.75rem', textAlign: 'left' }}>{tripData.tripCode || 'TRIP-01'}</span>
              </div>
            </div>

            {/* Body Section */}
            <div className="form-section" style={{ width: '100%', marginBottom: '1.5rem' }}>
              
              {/* Row 1: Loading Date, Vehicle No, Size */}
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', alignItems: 'center', marginBottom: '1rem', gap: '1rem' }}>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Loading Date:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '8rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>{tripData.date || new Date().toLocaleDateString('en-IN')}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Vehicle No:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '8rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>{tripData.vehicleNumber || ''}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Size:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '6rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>{tripData.vehicleSize || ''}</span>
                </div>
              </div>

              {/* Row 2: From, To */}
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', alignItems: 'center', marginBottom: '1rem', gap: '1rem' }}>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>From:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '12rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>{tripData.loadingPoint || ''}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>To:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '12rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>{tripData.unloadingPoint || ''}</span>
                </div>
              </div>

              {/* Row 3: Driver Name */}
              <div className="form-row" style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Driver Name:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '15rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>{tripData.driverName || ''}</span>
                </div>
              </div>

              {/* Row 4: Contact No, Transport Name */}
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', alignItems: 'center', marginBottom: '1rem', gap: '1rem' }}>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Contact No:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '8rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>{tripData.driverContact || ''}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Transport Name:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '10rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>MG TRANSPORT</span>
                </div>
              </div>

              {/* Row 5: Vehicle Hire, Advance, Mamul, Balance */}
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', alignItems: 'center', marginBottom: '1rem', gap: '0.75rem' }}>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.8rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Vehicle Hire:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '5rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem', textAlign: 'left', flex: 1 }}>₹{tripData.billingHire || ''}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.8rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Advance:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '5rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem', textAlign: 'left', flex: 1 }}>₹{tripData.advance || ''}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.8rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Mamul:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '5rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem', textAlign: 'left', flex: 1 }}>₹{tripData.loadingMamul || ''}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.8rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Balance:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '5rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem', textAlign: 'left', flex: 1 }}>₹{tripData.customerBalanceAmount || ''}</span>
                </div>
              </div>

              {/* Row 6: Unloading Charges (-200), Halt, Balance */}
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', alignItems: 'center', marginBottom: '1rem', gap: '0.75rem' }}>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Unloading Charges (-200):</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '4rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', textAlign: 'left', flex: 1 }}>₹{tripData.unloadingMamul || '200'}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Halt:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '4rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', textAlign: 'left', flex: 1 }}>₹{tripData.loadingHaltAmount || ''}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Balance:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '4rem', padding: '0.25rem 0.5rem', fontSize: '0.75rem', textAlign: 'left', flex: 1 }}>₹{tripData.customerFinalSettlement || ''}</span>
                </div>
              </div>

              {/* Row 7: Issues By, Received Date, Company Name */}
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', alignItems: 'center', marginBottom: '1rem', gap: '0.75rem' }}>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.8rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Issues By:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '6rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem', textAlign: 'left', flex: 1 }}>MG TRANSPORT</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.8rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Received Date:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '6rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem', textAlign: 'left', flex: 1 }}>{new Date().toLocaleDateString('en-IN')}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.8rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Company Name:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '6rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem', textAlign: 'left', flex: 1 }}>{tripData.customerName || ''}</span>
                </div>
              </div>

              {/* Row 8: Vendor Name, Customer Name */}
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', alignItems: 'center', marginBottom: '1rem', gap: '1rem' }}>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Vendor Name:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '10rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>{tripData.vendorName || ''}</span>
                </div>
                <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontWeight: 'bold', fontSize: '0.875rem', whiteSpace: 'nowrap', minWidth: 'fit-content' }}>Customer Name:</span>
                  <span className="field-input" style={{ borderBottom: '1px dotted #000', minWidth: '10rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', textAlign: 'left', flex: 1 }}>{tripData.customerName || ''}</span>
                </div>
              </div>
            </div>

            {/* OFFICE USE - Perfect Rectangle Frame with Equal Spacing */}
            <div style={{ 
              border: '2px solid #000', 
              padding: '1.5rem', 
              margin: '1.5rem 0', 
              background: 'white',
              borderRadius: '0',
              boxSizing: 'border-box'
            }}>
              {/* OFFICE USE Label - Centered */}
              <div style={{ 
                fontWeight: 'bold', 
                fontSize: '0.875rem', 
                marginBottom: '1.5rem', 
                textTransform: 'uppercase', 
                textAlign: 'center', 
                textDecoration: 'underline', 
                color: '#000',
                letterSpacing: '0.05em'
              }}>
                OFFICE USE
              </div>
              
              {/* Row 1: Balance | Commission (-) | Total */}
              <table style={{ 
                width: '100%', 
                borderCollapse: 'collapse', 
                marginBottom: '1.5rem' 
              }}>
                <tr>
                  <td style={{ 
                    width: '33.333%', 
                    padding: '0.5rem', 
                    verticalAlign: 'middle',
                    boxSizing: 'border-box'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.25rem',
                      width: '100%'
                    }}>
                      <span style={{ 
                        fontWeight: 'bold', 
                        fontSize: '0.75rem', 
                        color: '#000',
                        whiteSpace: 'nowrap'
                      }}>Balance:</span>
                      <span style={{ 
                        fontSize: '0.75rem',
                        color: '#000'
                      }}>₹</span>
                      <div style={{ 
                        borderBottom: '1px dotted #000', 
                        flex: 1,
                        height: '1.25rem',
                        display: 'flex',
                        alignItems: 'flex-end',
                        paddingBottom: '0.125rem',
                        marginLeft: '0.25rem',
                        overflow: 'hidden'
                      }}>
                        <span style={{ 
                          fontSize: '0.75rem', 
                          color: '#000',
                          lineHeight: 1,
                          width: '100%',
                          textAlign: 'left'
                        }}>
                          {tripData.customerFinalSettlement || ''}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td style={{ 
                    width: '33.333%', 
                    padding: '0.5rem', 
                    verticalAlign: 'middle',
                    boxSizing: 'border-box'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.25rem',
                      width: '100%'
                    }}>
                      <span style={{ 
                        fontWeight: 'bold', 
                        fontSize: '0.75rem', 
                        color: '#000',
                        whiteSpace: 'nowrap'
                      }}>Commission (-):</span>
                      <span style={{ 
                        fontSize: '0.75rem',
                        color: '#000'
                      }}>₹</span>
                      <div style={{ 
                        borderBottom: '1px dotted #000', 
                        flex: 1,
                        height: '1.25rem',
                        display: 'flex',
                        alignItems: 'flex-end',
                        paddingBottom: '0.125rem',
                        marginLeft: '0.25rem',
                        overflow: 'hidden'
                      }}>
                        <span style={{ 
                          fontSize: '0.75rem', 
                          color: '#000',
                          lineHeight: 1,
                          width: '100%',
                          textAlign: 'left'
                        }}>
                          {tripData.commission || ''}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td style={{ 
                    width: '33.333%', 
                    padding: '0.5rem', 
                    verticalAlign: 'middle',
                    boxSizing: 'border-box'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.25rem',
                      width: '100%'
                    }}>
                      <span style={{ 
                        fontWeight: 'bold', 
                        fontSize: '0.75rem', 
                        color: '#000',
                        whiteSpace: 'nowrap'
                      }}>Total:</span>
                      <span style={{ 
                        fontSize: '0.75rem',
                        color: '#000'
                      }}>₹</span>
                      <div style={{ 
                        borderBottom: '1px dotted #000', 
                        flex: 1,
                        height: '1.25rem',
                        display: 'flex',
                        alignItems: 'flex-end',
                        paddingBottom: '0.125rem',
                        marginLeft: '0.25rem',
                        overflow: 'hidden'
                      }}>
                        <span style={{ 
                          fontSize: '0.75rem', 
                          color: '#000',
                          lineHeight: 1,
                          width: '100%',
                          textAlign: 'left'
                        }}>
                          {tripData.totalAmount || ''}
                        </span>
                      </div>
                    </div>
                  </td>
                </tr>
              </table>

              {/* Row 2: Approved By | Authorized By | MD Signature */}
              <table style={{ 
                width: '100%', 
                borderCollapse: 'collapse' 
              }}>
                <tr>
                  <td style={{ 
                    width: '33.333%', 
                    padding: '0.5rem', 
                    verticalAlign: 'middle',
                    boxSizing: 'border-box'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.25rem',
                      width: '100%'
                    }}>
                      <span style={{ 
                        fontWeight: 'bold', 
                        fontSize: '0.75rem', 
                        color: '#000',
                        whiteSpace: 'nowrap'
                      }}>Approved By:</span>
                      <div style={{ 
                        borderBottom: '1px dotted #000', 
                        flex: 1,
                        height: '1.5rem',
                        marginLeft: '0.25rem',
                        overflow: 'hidden'
                      }}></div>
                    </div>
                  </td>
                  <td style={{ 
                    width: '33.333%', 
                    padding: '0.5rem', 
                    verticalAlign: 'middle',
                    boxSizing: 'border-box'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.25rem',
                      width: '100%'
                    }}>
                      <span style={{ 
                        fontWeight: 'bold', 
                        fontSize: '0.75rem', 
                        color: '#000',
                        whiteSpace: 'nowrap'
                      }}>Authorized By:</span>
                      <div style={{ 
                        borderBottom: '1px dotted #000', 
                        flex: 1,
                        height: '1.5rem',
                        marginLeft: '0.25rem',
                        overflow: 'hidden'
                      }}></div>
                    </div>
                  </td>
                  <td style={{ 
                    width: '33.333%', 
                    padding: '0.5rem', 
                    verticalAlign: 'middle',
                    boxSizing: 'border-box'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.25rem',
                      width: '100%'
                    }}>
                      <span style={{ 
                        fontWeight: 'bold', 
                        fontSize: '0.75rem', 
                        color: '#000',
                        whiteSpace: 'nowrap'
                      }}>MD Signature:</span>
                      <div style={{ 
                        borderBottom: '1px dotted #000', 
                        flex: 1,
                        height: '1.5rem',
                        marginLeft: '0.25rem',
                        overflow: 'hidden'
                      }}></div>
                    </div>
                  </td>
                </tr>
              </table>
            </div>

            {/* Notes Section - Exact Professional Format */}
            <div className="notes-section" style={{ marginTop: '1.5rem', width: '100%' }}>
              {/* First line with NOTES: label */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: '0.75rem', 
                width: '100%',
                marginBottom: '0.75rem'
              }}>
                <span style={{ 
                  fontWeight: 'bold', 
                  fontSize: '0.875rem', 
                  whiteSpace: 'nowrap', 
                  paddingTop: '0.125rem', 
                  color: '#000',
                  minWidth: 'fit-content'
                }}>NOTES:</span>
                <div style={{ 
                  flex: 1, 
                  borderBottom: '1px dotted #000', 
                  minHeight: '1.5rem',
                  padding: '0.25rem 0',
                  fontSize: '0.875rem'
                }}></div>
              </div>
              
              {/* Additional dotted lines for writing space */}
              <div style={{ width: '100%' }}>
                <div style={{ 
                  width: '100%', 
                  borderBottom: '1px dotted #000', 
                  minHeight: '1.5rem',
                  padding: '0.25rem 0',
                  fontSize: '0.875rem',
                  marginBottom: '0.75rem'
                }}></div>
                <div style={{ 
                  width: '100%', 
                  borderBottom: '1px dotted #000', 
                  minHeight: '1.5rem',
                  padding: '0.25rem 0',
                  fontSize: '0.875rem',
                  marginBottom: '0.75rem'
                }}></div>
                <div style={{ 
                  width: '100%', 
                  borderBottom: '1px dotted #000', 
                  minHeight: '1.5rem',
                  padding: '0.25rem 0',
                  fontSize: '0.875rem',
                  marginBottom: '0.75rem'
                }}></div>
                <div style={{ 
                  width: '100%', 
                  borderBottom: '1px dotted #000', 
                  minHeight: '1.5rem',
                  padding: '0.25rem 0',
                  fontSize: '0.875rem'
                }}></div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}