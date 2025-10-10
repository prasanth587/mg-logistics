import React, { useRef } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { 
  Printer, 
  X,
  FileText,
} from 'lucide-react';

interface TripData {
  id?: string;
  tripCode?: string;
  vehicleNumber?: string;
  vehicleSize?: string;
  loadingPoint?: string;
  unloadingPoint?: string;
  driverName?: string;
  driverContact?: string;
  customerName?: string;
  vendorName?: string;
  tripDate?: string;
  vehicleHire?: string;
  advance?: string;
  mamul?: string;
  balance?: string;
  unloadingCharges?: string;
  halt?: string;
  issuedBy?: string;
  receivedDate?: string;
  officeBalance?: string;
  commission?: string;
  total?: string;
  approvedBy?: string;
  authorizedBy?: string;
  mdSignature?: string;
}

interface TripChallanModalProps {
  isOpen: boolean;
  onClose: () => void;
  tripData: TripData;
  onDebugData?: () => void;
}

export function TripChallanModal({ isOpen, onClose, tripData, onDebugData }: TripChallanModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>MG Logistics - Trip Challan ${tripData.tripCode || 'TC-001'}</title>
              <style>
                * { 
                  margin: 0; 
                  padding: 0; 
                  box-sizing: border-box; 
                }
                body { 
                  font-family: 'Arial', sans-serif;
                  font-size: 13px;
                  line-height: 1.4;
                  color: #000;
                  background: white;
                  padding: 15px;
                }
                .challan-container {
                  max-width: 220mm;
                  margin: 0 auto;
                  background: white;
                  padding: 0;
                  border: 2px solid #000;
                }
                .header-section {
                  padding: 15px;
                  border-bottom: 1px solid #000;
                }
                .company-header {
                  display: flex;
                  justify-content: space-between;
                  align-items: flex-start;
                  margin-bottom: 15px;
                  border: 1px solid #000;
                  padding: 12px;
                }
                .company-left {
                  flex: 1;
                  display: flex;
                  flex-direction: column;
                }
                .company-name-box {
                  font-size: 22px;
                  font-weight: bold;
                  color: #dc2626;
                  text-align: center;
                  padding: 10px 18px;
                  border: 2px solid #dc2626;
                  border-radius: 4px;
                  background-color: #ffffff;
                  box-shadow: 0 2px 4px rgba(220, 38, 38, 0.1);
                }
                .month-sno {
                  display: flex;
                  flex-direction: column;
                  gap: 12px;
                  margin-top: 20px;
                }
                .company-right {
                  flex: 1;
                  text-align: right;
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
                  align-items: flex-end;
                }
                .company-address {
                  font-size: 12px;
                  color: #000;
                  margin-bottom: 15px;
                  line-height: 1.4;
                  text-align: right;
                }
                .challan-title {
                  font-size: 18px;
                  font-weight: bold;
                  color: #000;
                  text-align: center;
                  padding: 8px 16px;
                  border: 1px solid #000;
                }
                .details-section {
                  padding: 15px 20px;
                }
                .detail-row {
                  display: flex;
                  align-items: center;
                  margin-bottom: 15px;
                  gap: 20px;
                }
                .detail-field {
                  display: flex;
                  align-items: center;
                  gap: 10px;
                  flex: 1;
                }
                .field-label {
                  font-weight: bold;
                  white-space: nowrap;
                  min-width: fit-content;
                }
                .field-value {
                  border-bottom: 1px dotted #000;
                  min-height: 20px;
                  flex: 1;
                  padding: 2px 5px;
                  display: inline-block;
                }
                .office-use {
                  margin: 20px;
                  border: 2px solid #000;
                  padding: 15px;
                }
                .office-title {
                  text-align: center;
                  font-weight: bold;
                  margin-bottom: 15px;
                  font-size: 14px;
                }
                .notes-section {
                  padding: 15px 20px;
                  border-top: 1px solid #000;
                }
                .notes-field {
                  display: flex;
                  align-items: center;
                  gap: 10px;
                }
                .notes-value {
                  border-bottom: 1px dotted #000;
                  min-height: 20px;
                  flex: 1;
                  padding: 2px 5px;
                }
                @page { 
                  size: A4; 
                  margin: 0.5in; 
                }
                @media print {
                  body { 
                    padding: 0; 
                  }
                  .challan-container { 
                    border: 2px solid #000; 
                    padding: 0;
                    box-shadow: none;
                    page-break-inside: avoid;
                  }
                }
              </style>
            </head>
            <body>
              ${printRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        
        printWindow.onload = () => {
          printWindow.print();
          printWindow.close();
        };
      }
    }
  };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-IN');
  };

  const getCurrentMonth = () => {
    return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  // Call debug function when modal opens
  React.useEffect(() => {
    if (isOpen && onDebugData) {
      onDebugData();
    }
  }, [isOpen, onDebugData]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="trip-challan-modal max-w-[99vw] w-[99vw] max-h-[98vh] overflow-auto p-0">
        <DialogHeader className="px-6 py-4 border-b bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-600 rounded-full">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-gray-800">
                  MG Logistics - Trip Challan {tripData.tripCode || 'TC-001'}
                </DialogTitle>
                <p className="text-sm text-gray-600">Professional transport challan for printing</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handlePrint}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <Printer className="h-4 w-4" />
                Print Challan
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="trip-challan-container p-6">
          <div 
            ref={printRef}
            className="trip-challan-content challan-container"
            style={{ 
              maxWidth: '220mm',
              margin: '0 auto',
              background: 'white',
              border: '2px solid #000',
              fontSize: '14px',
              lineHeight: '1.4'
            }}
          >
            {/* Header Section */}
            <div className="header-section" style={{ padding: '20px', borderBottom: '1px solid #000' }}>
              <div className="company-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                {/* Left Side - Month and S.NO Fields */}
                <div className="company-left" style={{ flex: '1' }}>
                  <div className="month-sno" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '14px' }}>MONTH :</span>
                      <span style={{ borderBottom: '1px dotted #000', minWidth: '180px', padding: '2px 5px', fontSize: '14px' }}>
                        {getCurrentMonth()}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '14px' }}>S.NO :</span>
                      <span style={{ borderBottom: '1px dotted #000', minWidth: '180px', padding: '2px 5px', fontSize: '14px' }}>
                        {tripData.tripCode || ''}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Right Side - Company Name in Red Box */}
                <div className="company-right" style={{ flex: '1', textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end' }}>
                  <div className="company-address" style={{ fontSize: '12px', color: '#000', marginBottom: '15px', lineHeight: '1.4', textAlign: 'right' }}>
                    NO.5, SHANMUGA NAGAR, ATTANTHANGAL, REDHILLS, CHENNAI-600052.
                  </div>
                  <div className="company-name-box" style={{ 
                    fontSize: '24px', 
                    fontWeight: 'bold', 
                    color: '#dc2626', 
                    textAlign: 'center', 
                    padding: '12px 20px', 
                    border: '2px solid #dc2626',
                    borderRadius: '4px',
                    backgroundColor: '#ffffff',
                    boxShadow: '0 2px 4px rgba(220, 38, 38, 0.1)'
                  }}>
                    MG LOGISTICS
                  </div>
                </div>
              </div>
            </div>

            {/* Details Section */}
            <div className="details-section" style={{ padding: '15px 20px' }}>
              {/* Row 1 */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>LOADING DATE :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.tripDate || getCurrentDate()}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>VEHICLE NO:</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.vehicleNumber || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '0.5' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>SIZE :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.vehicleSize || ''}
                  </span>
                </div>
              </div>

              {/* Row 2 */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>FROM :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.loadingPoint || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>TO :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.unloadingPoint || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>DRIVER NAME :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.driverName || ''}
                  </span>
                </div>
              </div>

              {/* Row 3 */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>CONTACT NO :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.driverContact || ''}
                  </span>
                </div>
              </div>

              {/* Row 4 */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>VEHICLE HIRE :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.vehicleHire || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>ADVANCE :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.advance || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>MAMUL (-) :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.mamul || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>BALANCE :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.balance || ''}
                  </span>
                </div>
              </div>

              {/* Row 5 */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>UNLOADING CHARGES (-200) :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.unloadingCharges || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>HALT :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.halt || ''}
                  </span>
                </div>
              </div>

              {/* Row 6 */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>RECEIVED DATE :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.receivedDate || getCurrentDate()}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>COMPANY NAME :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    MG LOGISTICS
                  </span>
                </div>
              </div>
            </div>

            {/* Office Use Section */}
            <div className="office-use" style={{ margin: '20px', border: '2px solid #000', padding: '15px' }}>
              <div className="office-title" style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: '15px', fontSize: '14px' }}>
                OFFICE USE :-
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>BALANCE :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.officeBalance || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>COMMISSION (-) :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.commission || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>TOTAL :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.total || ''}
                  </span>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>APPROVED BY :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.approvedBy || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>AUTHORIZED BY :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.authorizedBy || ''}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1' }}>
                  <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>MD SIGNATURE :</span>
                  <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                    {tripData.mdSignature || ''}
                  </span>
                </div>
              </div>
            </div>

            {/* Notes Section */}
            <div className="notes-section" style={{ padding: '15px 20px', borderTop: '1px solid #000' }}>
              <div className="notes-field" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>NOTES :</span>
                <span style={{ borderBottom: '1px dotted #000', minHeight: '20px', flex: '1', padding: '2px 5px' }}>
                  
                </span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default TripChallanModal;