import React from 'react';

interface OfficeUseSectionProps {
  balance?: string;
  commission?: string;
  total?: string;
  approvedBy?: string;
  authorizedBy?: string;
  mdSignature?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const OfficeUseSection: React.FC<OfficeUseSectionProps> = ({
  balance = '',
  commission = '',
  total = '',
  approvedBy = '',
  authorizedBy = '',
  mdSignature = '',
  className = '',
  style = {}
}) => {
  return (
    <div 
      className={`office-use-frame ${className}`}
      style={{
        border: '2px solid #000',
        borderRadius: '0.5rem',
        padding: '1.5rem',
        margin: '1rem 0',
        background: 'white',
        minHeight: '160px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        ...style
      }}
    >
      {/* Office Use Title */}
      <div 
        style={{
          textAlign: 'center',
          fontWeight: 'bold',
          fontSize: '1rem',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          marginBottom: '1.5rem',
          textDecoration: 'underline',
          color: '#000',
          paddingBottom: '0.5rem',
          borderBottom: '1px solid #e5e7eb'
        }}
      >
        OFFICE USE
      </div>

      {/* Financial Fields Row */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '1.5rem',
          marginBottom: '1.5rem',
          alignItems: 'center'
        }}
      >
        {/* Balance Field */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span 
            style={{ 
              fontWeight: 'bold', 
              fontSize: '0.875rem', 
              color: '#000',
              minWidth: '65px',
              whiteSpace: 'nowrap'
            }}
          >
            Balance:
          </span>
          <div style={{ flex: 1, position: 'relative' }}>
            <span 
              style={{ 
                fontSize: '0.875rem',
                color: '#374151',
                fontWeight: '500'
              }}
            >
              ₹
            </span>
            <span 
              style={{
                borderBottom: '1px dotted #000',
                minWidth: '80px',
                padding: '0.375rem 0.5rem',
                fontSize: '0.875rem',
                display: 'inline-block',
                marginLeft: '0.25rem',
                minHeight: '1.5rem',
                width: 'calc(100% - 20px)'
              }}
            >
              {balance}
            </span>
          </div>
        </div>

        {/* Commission Field */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span 
            style={{ 
              fontWeight: 'bold', 
              fontSize: '0.875rem', 
              color: '#000',
              minWidth: '95px',
              whiteSpace: 'nowrap'
            }}
          >
            Commission (-):
          </span>
          <div style={{ flex: 1, position: 'relative' }}>
            <span 
              style={{ 
                fontSize: '0.875rem',
                color: '#374151',
                fontWeight: '500'
              }}
            >
              ₹
            </span>
            <span 
              style={{
                borderBottom: '1px dotted #000',
                minWidth: '80px',
                padding: '0.375rem 0.5rem',
                fontSize: '0.875rem',
                display: 'inline-block',
                marginLeft: '0.25rem',
                minHeight: '1.5rem',
                width: 'calc(100% - 20px)'
              }}
            >
              {commission}
            </span>
          </div>
        </div>

        {/* Total Field */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span 
            style={{ 
              fontWeight: 'bold', 
              fontSize: '0.875rem', 
              color: '#000',
              minWidth: '45px',
              whiteSpace: 'nowrap'
            }}
          >
            Total:
          </span>
          <div style={{ flex: 1, position: 'relative' }}>
            <span 
              style={{ 
                fontSize: '0.875rem',
                color: '#374151',
                fontWeight: '500'
              }}
            >
              ₹
            </span>
            <span 
              style={{
                borderBottom: '1px dotted #000',
                minWidth: '80px',
                padding: '0.375rem 0.5rem',
                fontSize: '0.875rem',
                display: 'inline-block',
                marginLeft: '0.25rem',
                minHeight: '1.5rem',
                width: 'calc(100% - 20px)'
              }}
            >
              {total}
            </span>
          </div>
        </div>
      </div>

      {/* Signature Fields Row */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '1.5rem',
          alignItems: 'center'
        }}
      >
        {/* Approved By Field */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span 
            style={{ 
              fontWeight: 'bold', 
              fontSize: '0.875rem', 
              color: '#000',
              minWidth: '85px',
              whiteSpace: 'nowrap'
            }}
          >
            Approved By:
          </span>
          <span 
            style={{
              borderBottom: '1px dotted #000',
              minWidth: '100px',
              padding: '0.75rem 0.5rem',
              fontSize: '0.875rem',
              flex: 1,
              minHeight: '2.5rem',
              display: 'inline-block'
            }}
          >
            {approvedBy}
          </span>
        </div>

        {/* Authorized By Field */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span 
            style={{ 
              fontWeight: 'bold', 
              fontSize: '0.875rem', 
              color: '#000',
              minWidth: '95px',
              whiteSpace: 'nowrap'
            }}
          >
            Authorized By:
          </span>
          <span 
            style={{
              borderBottom: '1px dotted #000',
              minWidth: '100px',
              padding: '0.75rem 0.5rem',
              fontSize: '0.875rem',
              flex: 1,
              minHeight: '2.5rem',
              display: 'inline-block'
            }}
          >
            {authorizedBy}
          </span>
        </div>

        {/* MD Signature Field */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span 
            style={{ 
              fontWeight: 'bold', 
              fontSize: '0.875rem', 
              color: '#000',
              minWidth: '90px',
              whiteSpace: 'nowrap'
            }}
          >
            MD Signature:
          </span>
          <span 
            style={{
              borderBottom: '1px dotted #000',
              minWidth: '100px',
              padding: '0.75rem 0.5rem',
              fontSize: '0.875rem',
              flex: 1,
              minHeight: '2.5rem',
              display: 'inline-block'
            }}
          >
            {mdSignature}
          </span>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .office-use-frame {
            border: 2px solid #000 !important;
            background: white !important;
            box-shadow: none !important;
            page-break-inside: avoid;
            margin: 15mm 0 !important;
            padding: 12mm !important;
            min-height: 35mm !important;
          }
          
          .office-use-frame div {
            color: #000 !important;
          }
          
          .office-use-frame span {
            color: #000 !important;
          }
        }
        
        @media (max-width: 1024px) {
          .office-use-frame > div:nth-child(2),
          .office-use-frame > div:nth-child(3) {
            grid-template-columns: 1fr !important;
            gap: 1rem !important;
          }
          
          .office-use-frame > div:nth-child(2) > div,
          .office-use-frame > div:nth-child(3) > div {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 0.5rem !important;
          }
          
          .office-use-frame > div:nth-child(2) > div > span:first-child,
          .office-use-frame > div:nth-child(3) > div > span:first-child {
            min-width: auto !important;
          }
        }
        
        @media (max-width: 768px) {
          .office-use-frame {
            padding: 1rem !important;
            margin: 0.5rem 0 !important;
          }
          
          .office-use-frame > div:first-child {
            font-size: 0.875rem !important;
            margin-bottom: 1rem !important;
          }
          
          .office-use-frame > div:nth-child(2),
          .office-use-frame > div:nth-child(3) {
            gap: 0.75rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default OfficeUseSection;