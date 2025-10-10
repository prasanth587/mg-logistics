import React, { useRef } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Printer, Download, X, FileText, Calendar, Hash } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface TripChallanProps {
  tripData: any;
  isOpen: boolean;
  onClose: () => void;
}

export function EnhancedTripChallanPage({ tripData, isOpen, onClose }: TripChallanProps) {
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
                  margin: 12mm;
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
                  padding: 8mm;
                  background: white;
                  border: 3px solid #000;
                  box-sizing: border-box;
                  font-family: 'Arial', sans-serif;
                  min-height: 270mm;
                  position: relative;
                  page-break-inside: avoid;
                }
                
                /* Header Section - Professional Format */
                .challan-header { 
                  text-align: center; 
                  margin-bottom: 8mm;
                  padding-bottom: 5mm;
                  border-bottom: 2px solid #000;
                }
                
                .company-name { 
                  font-size: 20px; 
                  font-weight: bold; 
                  margin-bottom: 3mm;
                  letter-spacing: 2px;
                  color: #dc2626;
                  text-transform: uppercase;
                }
                
                .company-address { 
                  font-size: 11px; 
                  margin-bottom: 4mm;
                  line-height: 1.3;
                  color: #000;
                  font-weight: normal;
                }
                
                .challan-title { 
                  font-size: 16px; 
                  font-weight: bold; 
                  text-decoration: underline;
                  margin-top: 4mm;
                  letter-spacing: 1.5px;
                  color: #000;
                }
                
                /* Month and S.NO Row - Left Aligned */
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
                  font-size: 12px;
                }
                
                .info-value {
                  font-size: 11px;
                  font-weight: normal;
                  border-bottom: 1px dotted #000;
                  min-width: 35mm;
                  padding: 2mm;
                  text-align: left;
                }
                
                /* Form Fields - Enhanced Layout */
                .form-section {
                  width: 100%;
                  margin-bottom: 6mm;
                }
                
                .form-row {
                  display: flex;
                  justify-content: flex-start;
                  align-items: center;
                  margin-bottom: 5mm;
                  min-height: 8mm;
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
                  font-size: 11px;
                  white-space: nowrap;
                  min-width: fit-content;
                  color: #000;
                }
                
                .field-input {
                  border-bottom: 1px dotted #000;
                  min-width: 25mm;
                  padding: 1.5mm 2mm;
                  font-size: 10px;
                  text-align: left;
                  flex: 1;
                  color: #000;
                }
                
                .field-input-wide {
                  min-width: 45mm;
                }
                
                /* Office Use Section - Perfect Equal Spacing */
                .office-section {
                  border: 2px solid #000;
                  padding: 10mm;
                  margin: 8mm 0;
                  background: white;
                  page-break-inside: avoid;
                }
                
                .office-title {
                  font-weight: bold;
                  font-size: 13px;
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
                  margin-bottom: 6mm;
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
                  font-size: 10px;
                  color: #000;
                  white-space: nowrap;
                  flex: none;
                }
                
                .office-input {
                  border-bottom: 1px dotted #000;
                  flex: 1;
                  height: 6mm;
                  display: flex;
                  align-items: flex-end;
                  padding-bottom: 1mm;
                  margin-left: 1mm;
                  overflow: hidden;
                  font-size: 9px;
                  color: #000;
                }
                
                .signature-field {
                  height: 8mm;
                }
                
                /* Notes Section - Professional Format */
                .notes-section {
                  margin-top: 8mm;
                  width: 100%;
                }
                
                .notes-row {
                  display: flex;
                  align-items: flex-start;
                  gap: 3mm;
                  width: 100%;
                  margin-bottom: 4mm;
                }
                
                .notes-label {
                  font-weight: bold;
                  font-size: 12px;
                  white-space: nowrap;
                  color: #000;
                  padding-top: 1mm;
                }
                
                .notes-line {
                  flex: 1;
                  border-bottom: 1px dotted #000;
                  min-height: 6mm;
                  padding: 1mm 0;
                }
                
                .additional-line {
                  width: 100%;
                  border-bottom: 1px dotted #000;
                  min-height: 6mm;
                  padding: 1mm 0;
                  margin-bottom: 4mm;
                }
                
                /* Print Optimizations */
                @media print {
                  body { 
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }
                  
                  .challan-container { 
                    border: 3px solid #000 !important;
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
                  
                  /* Remove any unwanted elements */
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
          description: 'Professional Trip Challan ready for printing'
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
    toast.success('Trip Challan prepared for download', {
      description: 'A4 print-friendly format ready'
    });
  };

  // Auto-generate current month and trip details
  const currentDate = new Date();
  const monthNames = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  const currentMonth = monthNames[currentDate.getMonth()];
  const currentYear = currentDate.getFullYear();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[98vw] max-w-[98vw] h-[95vh] max-h-[95vh] p-0 bg-slate-50">
        <DialogHeader className="flex-shrink-0 p-4 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 border-b border-slate-200">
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
                Download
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
              {currentMonth} {currentYear}
            </span>
            <span className="flex items-center gap-1">
              <Hash className="h-3 w-3" />
              {tripData.tripCode || 'TRIP-01'}
            </span>
            <span className="text-green-600 font-medium">A4 Print-Ready Format</span>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto p-6 bg-slate-50">
          <div className="max-w-6xl mx-auto">
            <div 
              ref={challanRef}
              className="challan-container bg-white shadow-xl mx-auto border-2 border-black"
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
                border: '3px solid #000',
                borderRadius: '0'
              }}
            >
              {/* HEADER SECTION - MG TRANSPORT */}
              <div className="challan-header" style={{ 
                textAlign: 'center', 
                marginBottom: '20mm', 
                paddingBottom: '8mm', 
                borderBottom: '2px solid #000' 
              }}>
                {/* Company Name - MG TRANSPORT (bold, red) */}
                <div className="company-name" style={{ 
                  fontSize: '24px', 
                  fontWeight: 'bold', 
                  marginBottom: '5mm',
                  letterSpacing: '3px',
                  color: '#dc2626',
                  textTransform: 'uppercase',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
                }}>
                  MG TRANSPORT
                </div>
                
                {/* Address Line */}
                <div className="company-address" style={{ 
                  fontSize: '12px', 
                  lineHeight: '1.4', 
                  marginBottom: '6mm', 
                  color: '#000', 
                  fontWeight: 'normal',
                  letterSpacing: '0.5px'
                }}>
                  NO.5, SHANMUGA NAGAR, ATTANTHANGAL, REDHILLS, CHENNAI-600052.
                </div>
                
                {/* Trip Challan Title */}
                <div className="challan-title" style={{ 
                  fontSize: '18px', 
                  fontWeight: 'bold', 
                  textDecoration: 'underline',
                  marginTop: '6mm',
                  letterSpacing: '2px',
                  color: '#000'
                }}>
                  TRIP CHALLAN
                </div>
              </div>

              {/* MONTH & S.NO ROW - Left Side */}
              <div className="header-info" style={{ 
                display: 'flex', 
                justifyContent: 'flex-start', 
                alignItems: 'center', 
                marginBottom: '15mm', 
                padding: '5mm 0',
                gap: '40mm'
              }}>
                <div className="info-field" style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '5mm' 
                }}>
                  <span className="info-label" style={{ 
                    fontWeight: 'bold', 
                    fontSize: '14px' 
                  }}>MONTH:</span>
                  <span className="info-value" style={{ 
                    fontSize: '13px', 
                    fontWeight: 'normal', 
                    borderBottom: '1px dotted #000', 
                    minWidth: '50mm', 
                    padding: '3mm 5mm', 
                    textAlign: 'left' 
                  }}>{currentMonth}</span>
                </div>
                <div className="info-field" style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '5mm' 
                }}>
                  <span className="info-label" style={{ 
                    fontWeight: 'bold', 
                    fontSize: '14px' 
                  }}>S.NO:</span>
                  <span className="info-value" style={{ 
                    fontSize: '13px', 
                    fontWeight: 'normal', 
                    borderBottom: '1px dotted #000', 
                    minWidth: '50mm', 
                    padding: '3mm 5mm', 
                    textAlign: 'left' 
                  }}>{tripData.tripCode || 'TRIP-01'}</span>
                </div>
              </div>

              {/* BODY SECTION - Form Fields */}
              <div className="form-section" style={{ width: '100%', marginBottom: '12mm' }}>
                
                {/* Row 1: Loading Date, Vehicle No, Size */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '8mm', 
                  gap: '8mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>Loading Date:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '30mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.date || new Date().toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>Vehicle No:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '30mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.vehicleNumber || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>Size:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '20mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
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
                  marginBottom: '8mm', 
                  gap: '10mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>From:</span>
                    <span className="field-input field-input-wide" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '60mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.loadingPoint || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>To:</span>
                    <span className="field-input field-input-wide" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '60mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.unloadingPoint || ''}</span>
                  </div>
                </div>

                {/* Row 3: Driver Name */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  marginBottom: '8mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    width: '100%' 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>Driver Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '80mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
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
                  marginBottom: '8mm', 
                  gap: '8mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>Contact No:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '35mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.driverContact || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>Transport Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '40mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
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
                  marginBottom: '8mm', 
                  gap: '5mm' 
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
                    }}>Vehicle Hire:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '25mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.billingHire || ''}</span>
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
                    }}>Advance:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '25mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.advance || ''}</span>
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
                    }}>Mamul:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '25mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.loadingMamul || ''}</span>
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
                    }}>Balance:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '25mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.customerBalanceAmount || ''}</span>
                  </div>
                </div>

                {/* Row 6: Unloading Charges (-200), Halt, Balance */}
                <div className="form-row" style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '8mm', 
                  gap: '5mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '2mm', 
                    flex: 1.2 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '10px', 
                      whiteSpace: 'nowrap' 
                    }}>Unloading Charges (-200):</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '20mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.unloadingMamul || '200'}</span>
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
                    }}>Halt:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '20mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>₹{tripData.loadingHaltAmount || ''}</span>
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
                    }}>Balance:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '20mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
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
                  marginBottom: '8mm', 
                  gap: '5mm' 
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
                    }}>Issues By:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '30mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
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
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Received Date:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '30mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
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
                      fontSize: '11px', 
                      whiteSpace: 'nowrap' 
                    }}>Company Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '30mm', 
                      padding: '2mm', 
                      fontSize: '10px', 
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
                  marginBottom: '10mm', 
                  gap: '8mm' 
                }}>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>Vendor Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '50mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.vendorName || ''}</span>
                  </div>
                  <div className="form-field" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '3mm', 
                    flex: 1 
                  }}>
                    <span className="field-label" style={{ 
                      fontWeight: 'bold', 
                      fontSize: '12px', 
                      whiteSpace: 'nowrap' 
                    }}>Customer Name:</span>
                    <span className="field-input" style={{ 
                      borderBottom: '1px dotted #000', 
                      minWidth: '50mm', 
                      padding: '2mm 3mm', 
                      fontSize: '11px', 
                      textAlign: 'left', 
                      flex: 1 
                    }}>{tripData.customerName || ''}</span>
                  </div>
                </div>
              </div>

              {/* OFFICE USE SECTION - Perfect Rectangle Frame */}
              <div className="office-section" style={{ 
                border: '2px solid #000', 
                padding: '12mm', 
                margin: '10mm 0', 
                background: 'white',
                pageBreakInside: 'avoid'
              }}>
                {/* OFFICE USE Label - Centered */}
                <div className="office-title" style={{ 
                  fontWeight: 'bold', 
                  fontSize: '16px', 
                  marginBottom: '8mm', 
                  textTransform: 'uppercase', 
                  textAlign: 'center', 
                  textDecoration: 'underline', 
                  color: '#000',
                  letterSpacing: '1mm'
                }}>
                  OFFICE USE
                </div>
                
                {/* Row 1: Balance | Commission (-) | Total */}
                <table className="office-table" style={{ 
                  width: '100%', 
                  borderCollapse: 'collapse', 
                  marginBottom: '8mm' 
                }}>
                  <tr>
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '3mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '2mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '11px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Balance:</span>
                        <span style={{ 
                          fontSize: '11px',
                          color: '#000'
                        }}>₹</span>
                        <div className="office-input" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '6mm',
                          display: 'flex',
                          alignItems: 'flex-end',
                          paddingBottom: '1mm',
                          marginLeft: '2mm',
                          overflow: 'hidden'
                        }}>
                          <span style={{ 
                            fontSize: '10px', 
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
                      padding: '3mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '2mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '11px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Commission (-):</span>
                        <span style={{ 
                          fontSize: '11px',
                          color: '#000'
                        }}>₹</span>
                        <div className="office-input" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '6mm',
                          display: 'flex',
                          alignItems: 'flex-end',
                          paddingBottom: '1mm',
                          marginLeft: '2mm',
                          overflow: 'hidden'
                        }}>
                          <span style={{ 
                            fontSize: '10px', 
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
                      padding: '3mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '2mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '11px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Total:</span>
                        <span style={{ 
                          fontSize: '11px',
                          color: '#000'
                        }}>₹</span>
                        <div className="office-input" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '6mm',
                          display: 'flex',
                          alignItems: 'flex-end',
                          paddingBottom: '1mm',
                          marginLeft: '2mm',
                          overflow: 'hidden'
                        }}>
                          <span style={{ 
                            fontSize: '10px', 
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
                <table className="office-table" style={{ 
                  width: '100%', 
                  borderCollapse: 'collapse' 
                }}>
                  <tr>
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '3mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '2mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '11px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Approved By:</span>
                        <div className="office-input signature-field" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '8mm',
                          marginLeft: '2mm',
                          overflow: 'hidden'
                        }}></div>
                      </div>
                    </td>
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '3mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '2mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '11px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>Authorized By:</span>
                        <div className="office-input signature-field" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '8mm',
                          marginLeft: '2mm',
                          overflow: 'hidden'
                        }}></div>
                      </div>
                    </td>
                    <td className="office-cell" style={{ 
                      width: '33.333%', 
                      padding: '3mm', 
                      verticalAlign: 'middle',
                      boxSizing: 'border-box'
                    }}>
                      <div className="office-field-container" style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '2mm',
                        width: '100%'
                      }}>
                        <span className="office-label" style={{ 
                          fontWeight: 'bold', 
                          fontSize: '11px', 
                          color: '#000',
                          whiteSpace: 'nowrap'
                        }}>MD Signature:</span>
                        <div className="office-input signature-field" style={{ 
                          borderBottom: '1px dotted #000', 
                          flex: 1,
                          height: '8mm',
                          marginLeft: '2mm',
                          overflow: 'hidden'
                        }}></div>
                      </div>
                    </td>
                  </tr>
                </table>
              </div>

              {/* NOTES SECTION - Professional Format */}
              <div className="notes-section" style={{ 
                marginTop: '10mm', 
                width: '100%' 
              }}>
                {/* First line with NOTES: label */}
                <div className="notes-row" style={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: '5mm', 
                  width: '100%',
                  marginBottom: '5mm'
                }}>
                  <span className="notes-label" style={{ 
                    fontWeight: 'bold', 
                    fontSize: '14px', 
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
                
                {/* Additional dotted lines for writing space */}
                <div style={{ width: '100%' }}>
                  <div className="additional-line" style={{ 
                    width: '100%', 
                    borderBottom: '1px dotted #000', 
                    minHeight: '6mm',
                    padding: '1mm 0',
                    marginBottom: '5mm'
                  }}></div>
                  <div className="additional-line" style={{ 
                    width: '100%', 
                    borderBottom: '1px dotted #000', 
                    minHeight: '6mm',
                    padding: '1mm 0',
                    marginBottom: '5mm'
                  }}></div>
                  <div className="additional-line" style={{ 
                    width: '100%', 
                    borderBottom: '1px dotted #000', 
                    minHeight: '6mm',
                    padding: '1mm 0',
                    marginBottom: '5mm'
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