import React, { useRef } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Printer, Download, X, FileText, Calendar, MapPin, Truck } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface TripChallanProps {
  tripData: any;
  isOpen: boolean;
  onClose: () => void;
}

export function ProfessionalTripChallan({ tripData, isOpen, onClose }: TripChallanProps) {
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
                  margin: 10mm;
                }
                * { 
                  margin: 0; 
                  padding: 0; 
                  box-sizing: border-box; 
                }
                body { 
                  font-family: 'Arial', sans-serif; 
                  font-size: 12px; 
                  line-height: 1.4;
                  background: white;
                  color: #000;
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }
                
                .challan-container { 
                  width: 100%; 
                  max-width: 190mm;
                  margin: 0 auto; 
                  padding: 8mm;
                  background: white;
                  border: 2px solid #000;
                  box-sizing: border-box;
                  min-height: 270mm;
                  position: relative;
                }
                
                /* Header Section with Date/Time */
                .challan-header-top {
                  display: flex;
                  justify-content: space-between;
                  align-items: flex-start;
                  margin-bottom: 5mm;
                  padding-bottom: 3mm;
                  border-bottom: 1px solid #ccc;
                }
                
                .header-datetime {
                  font-size: 10px;
                  color: #666;
                  font-weight: normal;
                }
                
                .header-title {
                  font-size: 14px;
                  font-weight: bold;
                  color: #000;
                  text-align: center;
                  text-decoration: underline;
                }
                
                .header-right {
                  font-size: 10px;
                  color: #666;
                  text-align: right;
                }
                
                /* Company Header */
                .company-header { 
                  text-align: center; 
                  margin-bottom: 8mm;
                  padding-bottom: 5mm;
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
                  line-height: 1.3;
                  color: #000;
                  font-weight: normal;
                }
                
                .challan-subtitle { 
                  font-size: 14px; 
                  font-weight: bold; 
                  text-decoration: underline;
                  margin-top: 4mm;
                  letter-spacing: 1px;
                  color: #000;
                }
                
                /* Month and S.NO Section */
                .header-info { 
                  display: flex;
                  justify-content: flex-start;
                  align-items: center;
                  margin-bottom: 8mm;
                  padding: 3mm 0;
                  gap: 25mm;
                }
                
                .info-field {
                  display: inline-flex;
                  align-items: center;
                  gap: 3mm;
                }
                
                .info-label { 
                  font-weight: bold; 
                  font-size: 11px;
                }
                
                .info-value {
                  font-size: 10px;
                  font-weight: normal;
                  border-bottom: 1px dotted #000;
                  min-width: 35mm;
                  padding: 1.5mm 2mm;
                  text-align: left;
                }
                
                /* Form Fields */
                .form-section {
                  width: 100%;
                  margin-bottom: 6mm;
                }
                
                .form-row {
                  display: flex;
                  justify-content: flex-start;
                  align-items: center;
                  margin-bottom: 4mm;
                  min-height: 7mm;
                  gap: 4mm;
                }
                
                .form-field {
                  display: flex;
                  align-items: center;
                  gap: 2mm;
                  flex: 1;
                  min-width: 0;
                }
                
                .field-label {
                  font-weight: bold;
                  font-size: 10px;
                  white-space: nowrap;
                  min-width: fit-content;
                  color: #000;
                }
                
                .field-input {
                  border-bottom: 1px dotted #000;
                  min-width: 25mm;
                  padding: 1mm 2mm;
                  font-size: 9px;
                  text-align: left;
                  flex: 1;
                  color: #000;
                }
                
                /* Office Use Section */
                .office-section {
                  border: 2px solid #000;
                  padding: 8mm;
                  margin: 8mm 0 6mm 0;
                  background: white;
                  page-break-inside: avoid;
                }
                
                .office-title {
                  font-weight: bold;
                  font-size: 12px;
                  margin-bottom: 6mm;
                  text-transform: uppercase;
                  text-align: center;
                  text-decoration: underline;
                  color: #000;
                  letter-spacing: 0.5mm;
                }
                
                .office-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-bottom: 5mm;
                }
                
                .office-cell {
                  width: 33.333%;
                  padding: 2mm;
                  vertical-align: middle;
                  box-sizing: border-box;
                }
                
                .office-field-container {
                  display: flex;
                  align-items: center;
                  gap: 1mm;
                  width: 100%;
                }
                
                .office-label {
                  font-weight: bold;
                  font-size: 9px;
                  color: #000;
                  white-space: nowrap;
                  flex: none;
                }
                
                .office-input {
                  border-bottom: 1px dotted #000;
                  flex: 1;
                  height: 5mm;
                  display: flex;
                  align-items: flex-end;
                  padding-bottom: 1mm;
                  margin-left: 1mm;
                  overflow: hidden;
                  font-size: 8px;
                  color: #000;
                }
                
                .signature-field {
                  height: 7mm;
                }
                
                /* Notes Section */
                .notes-section {
                  margin-top: 6mm;
                  width: 100%;
                }
                
                .notes-row {
                  display: flex;
                  align-items: flex-start;
                  gap: 3mm;
                  width: 100%;
                  margin-bottom: 3mm;
                }
                
                .notes-label {
                  font-weight: bold;
                  font-size: 11px;
                  white-space: nowrap;
                  color: #000;
                  padding-top: 1mm;
                }
                
                .notes-line {
                  flex: 1;
                  border-bottom: 1px dotted #000;
                  min-height: 5mm;
                  padding: 1mm 0;
                }
                
                .additional-line {
                  width: 100%;
                  border-bottom: 1px dotted #000;
                  min-height: 5mm;
                  padding: 1mm 0;
                  margin-bottom: 3mm;
                }
                
                /* Print optimizations */
                @media print {
                  body { 
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }
                  
                  .challan-container { 
                    border: 2px solid #000 !important;
                    box-shadow: none !important;
                    margin: 0 !important;
                    padding: 6mm !important;
                  }
                  
                  .company-name { 
                    color: #dc2626 !important; 
                  }
                  
                  .office-section {
                    border: 2px solid #000 !important;
                  }
                  
                  /* Remove watermarks */
                  .figma-watermark,
                  .watermark,
                  [class*="figma"],
                  [data-figma] {
                    display: none !important;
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
        toast.success('Trip Challan Print Ready', {
          description: 'Professional A4 format opened for printing'
        });
      } else {
        toast.error('Print window blocked', {
          description: 'Please allow popups for printing'
        });
      }
    } else {
      toast.error('Challan not ready', {
        description: 'Please wait for the document to load'
      });
    }
  };

  const handleDownload = () => {
    handlePrint();
    toast.success('Trip Challan Download Ready', {
      description: 'Document prepared in A4 print format'
    });
  };

  // Format current date and time
  const now = new Date();
  const currentDateTime = now.toLocaleString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  const monthNames = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  const currentMonth = monthNames[now.getMonth()];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[98vw] max-w-[98vw] h-[95vh] max-h-[95vh] p-0 bg-slate-50">
        <DialogHeader className="flex-shrink-0 p-4 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-bold gradient-text flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Professional Trip Challan - {tripData.tripCode}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                onClick={handlePrint}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 transition-all duration-200"
              >
                <Printer className="h-4 w-4" />
                Print A4
              </Button>
              <Button
                onClick={handleDownload}
                variant="outline"
                size="sm"
                className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 border-green-200 transition-all duration-200"
              >
                <Download className="h-4 w-4" />
                PDF Ready
              </Button>
              <Button
                onClick={onClose}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-600 transition-all duration-200"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="text-sm text-slate-600 mt-2 flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {currentDateTime}
            </span>
            <span className="flex items-center gap-1">
              <Truck className="h-3 w-3" />
              {tripData.tripCode || 'TRP-02'}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {tripData.loadingPoint} → {tripData.unloadingPoint}
            </span>
            <span className="text-green-600 font-medium">A4 Professional Format</span>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto p-6 bg-slate-50">
          <div className="max-w-6xl mx-auto">
            <div 
              ref={challanRef}
              className="challan-container bg-white shadow-xl mx-auto"
              style={{ 
                width: '100%',
                maxWidth: '210mm',
                minHeight: '297mm',
                margin: '0 auto',
                padding: '15mm',
                boxSizing: 'border-box',
                fontFamily: 'Arial, sans-serif',
                fontSize: '14px',
                lineHeight: '1.4',
                position: 'relative',
                backgroundColor: '#ffffff',
                border: '2px solid #000',
                borderRadius: '4px'
              }}
            >
              {/* TOP HEADER - Date/Time, Title, Page Info */}
              <div className="challan-header-top" style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'flex-start', 
                marginBottom: '8mm', 
                paddingBottom: '4mm', 
                borderBottom: '1px solid #ccc' 
              }}>
                <div className="header-datetime" style={{ 
                  fontSize: '12px', 
                  color: '#666', 
                  fontWeight: 'normal' 
                }}>
                  {currentDateTime}
                </div>
                <div className="header-title" style={{ 
                  fontSize: '16px', 
                  fontWeight: 'bold', 
                  color: '#000', 
                  textAlign: 'center', 
                  textDecoration: 'underline',
                  letterSpacing: '1px'
                }}>
                  Trip Challan - {tripData.tripCode || 'TRP-02'}
                </div>
                <div className="header-right" style={{ 
                  fontSize: '12px', 
                  color: '#666', 
                  textAlign: 'right' 
                }}>
                  Page 1 of 1
                </div>
              </div>

              {/* COMPANY HEADER - MG TRANSPORT */}
              <div className="company-header" style={{ 
                textAlign: 'center', 
                marginBottom: '12mm', 
                paddingBottom: '6mm', 
                borderBottom: '2px solid #000' 
              }}>
                <div className="company-name" style={{ 
                  fontSize: '22px', 
                  fontWeight: 'bold', 
                  marginBottom: '4mm',
                  letterSpacing: '2px',
                  color: '#dc2626',
                  textTransform: 'uppercase'
                }}>
                  MG TRANSPORT
                </div>
                
                <div className="company-address" style={{ 
                  fontSize: '12px', 
                  lineHeight: '1.4', 
                  marginBottom: '5mm', 
                  color: '#000', 
                  fontWeight: 'normal'
                }}>
                  NO.5, SHANMUGA NAGAR, ATTANTHANGAL, REDHILLS, CHENNAI-600052.
                </div>
                
                <div className="challan-subtitle" style={{ 
                  fontSize: '16px', 
                  fontWeight: 'bold', 
                  textDecoration: 'underline',
                  marginTop: '5mm',
                  letterSpacing: '1.5px',
                  color: '#000'
                }}>
                  TRIP CHALLAN
                </div>
              </div>

              {/* MONTH & S.NO ROW */}
              <div className="header-info" style={{ 
                display: 'flex', 
                justifyContent: 'flex-start', 
                alignItems: 'center', 
                marginBottom: '10mm', 
                padding: '4mm 0',
                gap: '30mm'
              }}>
                <div className="info-field" style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '4mm' 
                }}>
                  <span className="info-label" style={{ 
                    fontWeight: 'bold', 
                    fontSize: '12px' 
                  }}>MONTH:</span>
                  <span className="info-value" style={{ 
                    fontSize: '11px', 
                    fontWeight: 'normal', 
                    borderBottom: '1px dotted #000', 
                    minWidth: '40mm', 
                    padding: '2mm 3mm', 
                    textAlign: 'left' 
                  }}>{currentMonth}</span>
                </div>
                <div className="info-field" style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '4mm' 
                }}>
                  <span className="info-label" style={{ 
                    fontWeight: 'bold', 
                    fontSize: '12px' 
                  }}>S.NO:</span>
                  <span className="info-value" style={{ 
                    fontSize: '11px', 
                    fontWeight: 'normal', 
                    borderBottom: '1px dotted #000', 
                    minWidth: '40mm', 
                    padding: '2mm 3mm', 
                    textAlign: 'left' 
                  }}>{tripData.tripCode || 'TRP-02'}</span>
                </div>
              </div>

              {/* TRIP CHALLAN FORM FIELDS */}
              <div className="form-section" style={{ width: '100%', marginBottom: '10mm' }}>
                
                {/* Row 1: Loading Date, Vehicle No, Size */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '6mm', 
                  gap: '6mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Loading Date:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '25mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.date || new Date().toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Vehicle No:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '25mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.vehicleNumber || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Size:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '20mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.vehicleSize || ''}</span>
                  </div>
                </div>

                {/* Row 2: From, To */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '6mm', 
                  gap: '8mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>From:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '50mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.loadingPoint || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>To:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '50mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.unloadingPoint || ''}</span>
                  </div>
                </div>

                {/* Row 3: Driver Name */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  marginBottom: '6mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    width: '100%' 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Driver Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '70mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.driverName || ''}</span>
                  </div>
                </div>

                {/* Row 4: Contact No, Transport Name */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '6mm', 
                  gap: '6mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Contact No:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '30mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.driverContact || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Transport Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '35mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>MG TRANSPORT</span>
                  </div>
                </div>

                {/* Row 5: Vehicle Hire, Advance, Mamul, Balance */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '6mm', 
                  gap: '4mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '1.5mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '10px', 
                      whiteSpace: 'nowrap' 
                    }}>Vehicle Hire:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '20mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.billingHire || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '1.5mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '10px', 
                      whiteSpace: 'nowrap' 
                    }}>Advance:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '20mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.advance || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '1.5mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '10px', 
                      whiteSpace: 'nowrap' 
                    }}>Mamul:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '20mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.loadingMamul || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '1.5mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '10px', 
                      whiteSpace: 'nowrap' 
                    }}>Balance:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '20mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.customerBalanceAmount || ''}</span>
                  </div>
                </div>

                {/* Row 6: Unloading Charges, Halt, Balance */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '6mm', 
                  gap: '4mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '1.5mm', 
                    flex: 1.2 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '9px', 
                      whiteSpace: 'nowrap' 
                    }}>Unloading Charges (-200):</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '18mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.unloadingMamul || '200'}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '1.5mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '9px', 
                      whiteSpace: 'nowrap' 
                    }}>Halt:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '18mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.loadingHaltAmount || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '1.5mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '9px', 
                      whiteSpace: 'nowrap' 
                    }}>Balance:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '18mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.customerFinalSettlement || ''}</span>
                  </div>
                </div>

                {/* Row 7: Issues By, Received Date, Company Name */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '6mm', 
                  gap: '4mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '10px', 
                      whiteSpace: 'nowrap' 
                    }}>Issues By:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '25mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>MG TRANSPORT</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '10px', 
                      whiteSpace: 'nowrap' 
                    }}>Received Date:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '25mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{new Date().toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '10px', 
                      whiteSpace: 'nowrap' 
                    }}>Company Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '25mm', 
                      padding: '1.5mm', 
                      fontSize: '9px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.customerName || ''}</span>
                  </div>
                </div>

                {/* Row 8: Vendor Name, Customer Name */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '8mm', 
                  gap: '6mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Vendor Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '40mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.vendorName || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Customer Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '40mm', 
                      padding: '1.5mm 2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.customerName || ''}</span>
                  </div>
                </div>
              </div>

              {/* OFFICE USE SECTION - Professional Rectangle Box */}
              <div className="office-section" style={{ 
                border: '2px solid #000', 
                padding: '10mm', 
                margin: '8mm 0 6mm 0', 
                background: 'white',
                pageBreakInside: 'avoid'
              }}>
                <div className="office-title" style={{ 
                  fontWeight: 'bold', 
                  fontSize: '14px', 
                  marginBottom: '8mm', 
                  textTransform: 'uppercase', 
                  textAlign: 'center', 
                  textDecoration: 'underline', 
                  color: '#000',
                  letterSpacing: '1mm'
                }}>
                  OFFICE USE
                </div>
                
                {/* Financial Fields Row: Balance | Commission (-) | Total */}
                <table className="office-table" style={{ 
                  width: '100%', 
                  borderCollapse: 'collapse', 
                  marginBottom: '6mm' 
                }}>
                  <tr>
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '2mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1.5mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '10px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Balance:</span>
                        <span style={{ 
                          fontSize: '10px',
                          color: '#000'
                        }}>₹</span>
                        <div className="office-input" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '6mm',
                          display: 'flex',
                          alignItems: 'flex-end',
                          paddingBottom: '1mm',
                          marginLeft: '1mm',
                          overflow: 'hidden'
                        }}>
                          <span style={{ 
                            fontSize: '9px', 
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
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '2mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1.5mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '10px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Commission (-):</span>
                        <span style={{ 
                          fontSize: '10px',
                          color: '#000'
                        }}>₹</span>
                        <div className="office-input" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '6mm',
                          display: 'flex',
                          alignItems: 'flex-end',
                          paddingBottom: '1mm',
                          marginLeft: '1mm',
                          overflow: 'hidden'
                        }}>
                          <span style={{ 
                            fontSize: '9px', 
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
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '2mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1.5mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '10px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Total:</span>
                        <span style={{ 
                          fontSize: '10px',
                          color: '#000'
                        }}>₹</span>
                        <div className="office-input" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '6mm',
                          display: 'flex',
                          alignItems: 'flex-end',
                          paddingBottom: '1mm',
                          marginLeft: '1mm',
                          overflow: 'hidden'
                        }}>
                          <span style={{ 
                            fontSize: '9px', 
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

                {/* Signature Fields Row: Approved By | Authorized By | MD Signature */}
                <table className="office-table" style={{ 
                  width: '100%', 
                  borderCollapse: 'collapse' 
                }}>
                  <tr>
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '2mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1.5mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '10px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Approved By:</span>
                        <div className="office-input signature-field" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '8mm',
                          marginLeft: '1.5mm',
                          overflow: 'hidden'
                        }}></div>
                      </div>
                    </td>
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '2mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1.5mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '10px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Authorized By:</span>
                        <div className="office-input signature-field" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '8mm',
                          marginLeft: '1.5mm',
                          overflow: 'hidden'
                        }}></div>
                      </div>
                    </td>
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '2mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1.5mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '10px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>MD Signature:</span>
                        <div className="office-input signature-field" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '8mm',
                          marginLeft: '1.5mm',
                          overflow: 'hidden'
                        }}></div>
                      </div>
                    </td>
                  </tr>
                </table>
              </div>

              {/* NOTES SECTION */}
              <div className="notes-section" style={{ 
                marginTop: '8mm', 
                width: '100%' 
              }}>
                <div className="notes-row" style={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: '4mm', 
                  width: '100%',
                  marginBottom: '4mm'
                }}>
                  <span className="notes-label" style={{ 
                    fontWeight: 'bold', 
                    fontSize: '12px', 
                    whiteSpace: 'nowrap', 
                    color: '#000',
                    paddingTop: '1mm'
                  }}>NOTES:</span>
                  <div className="notes-line" style={{ 
                    flex: 1, 
                    borderBottom: '1px dotted #000', 
                    minHeight: '6mm',
                    padding: '1mm 0'
                  }}></div>
                </div>
                
                {/* Additional lines for notes */}
                <div style={{ width: '100%' }}>
                  <div className="additional-line" style={{ 
                    width: '100%', 
                    borderBottom: '1px dotted #000', 
                    minHeight: '6mm',
                    padding: '1mm 0',
                    marginBottom: '4mm'
                  }}></div>
                  <div className="additional-line" style={{ 
                    width: '100%', 
                    borderBottom: '1px dotted #000', 
                    minHeight: '6mm',
                    padding: '1mm 0',
                    marginBottom: '4mm'
                  }}></div>
                  <div className="additional-line" style={{ 
                    width: '100%', 
                    borderBottom: '1px dotted #000', 
                    minHeight: '6mm',
                    padding: '1mm 0',
                    marginBottom: '4mm'
                  }}></div>
                  <div className="additional-line" style={{ 
                    width: '100%', 
                    borderBottom: '1px dotted #000', 
                    minHeight: '6mm',
                    padding: '1mm 0'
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