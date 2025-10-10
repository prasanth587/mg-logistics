/**
 * Code generation utilities for auto-incrementing codes
 * Starts from 01 for Customer, Vendor, and Branch codes
 * Starts from 0001 for Trip codes
 */

interface CodeConfig {
  prefix: string;
  existingCodes: string[];
}

/**
 * Generate next auto-increment code for 2-digit format
 * @param prefix - Code prefix (e.g., 'CUS', 'VEN', 'BRN')
 * @param existingCodes - Array of existing codes to determine next number
 * @returns Next auto-increment code (e.g., 'CUS-01', 'VEN-02', 'BRN-03')
 */
export function generateNextCode(prefix: string, existingCodes: string[]): string {
  // Filter codes that match the prefix pattern
  const matchingCodes = existingCodes.filter(code => 
    code.startsWith(`${prefix}-`) && /^[A-Z]+-\d{2}$/.test(code)
  );

  // Extract numbers from matching codes
  const existingNumbers = matchingCodes
    .map(code => {
      const match = code.match(/^[A-Z]+-(\d{2})$/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(num => num > 0);

  // Find the next available number
  let nextNumber = 1;
  if (existingNumbers.length > 0) {
    const maxNumber = Math.max(...existingNumbers);
    nextNumber = maxNumber + 1;
  }

  // Format with leading zero (01, 02, 03, etc.)
  const formattedNumber = nextNumber.toString().padStart(2, '0');
  
  return `${prefix}-${formattedNumber}`;
}

/**
 * Generate next customer code (CUS-01, CUS-02, etc.)
 */
export function generateCustomerCode(existingCodes: string[]): string {
  return generateNextCode('CUS', existingCodes);
}

/**
 * Generate next vendor code (VEN-01, VEN-02, etc.)
 */
export function generateVendorCode(existingCodes: string[]): string {
  return generateNextCode('VEN', existingCodes);
}

/**
 * Generate next branch code (BRN-01, BRN-02, etc.)
 */
export function generateBranchCode(existingCodes: string[]): string {
  return generateNextCode('BRN', existingCodes);
}

/**
 * Generate next trip code (TRP-0001, TRP-0002, etc.)
 */
export function generateTripCode(existingCodes: string[]): string {
  // Filter codes that match the trip prefix pattern with 4 digits
  const matchingCodes = existingCodes.filter(code => 
    code.startsWith('TRP-') && /^TRP-\d{4}$/.test(code)
  );

  // Extract numbers from matching codes
  const existingNumbers = matchingCodes
    .map(code => {
      const match = code.match(/^TRP-(\d{4})$/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(num => num > 0);

  // Find the next available number
  let nextNumber = 1;
  if (existingNumbers.length > 0) {
    const maxNumber = Math.max(...existingNumbers);
    nextNumber = maxNumber + 1;
  }

  // Format with leading zeros (0001, 0002, 0003, etc.)
  const formattedNumber = nextNumber.toString().padStart(4, '0');
  
  return `TRP-${formattedNumber}`;
}

/**
 * Validate code format
 * @param code - Code to validate
 * @param prefix - Expected prefix
 * @returns true if code matches expected format
 */
export function validateCodeFormat(code: string, prefix: string): boolean {
  if (prefix === 'TRP') {
    // Trip codes use 4-digit format
    const pattern = new RegExp(`^${prefix}-\\d{4}$`);
    return pattern.test(code);
  } else {
    // Other codes use 2-digit format
    const pattern = new RegExp(`^${prefix}-\\d{2}$`);
    return pattern.test(code);
  }
}

/**
 * Parse code number from formatted code
 * @param code - Formatted code (e.g., 'CUS-01', 'TRP-0001')
 * @returns Number portion or null if invalid
 */
export function parseCodeNumber(code: string): number | null {
  // Try 4-digit format first (for trip codes)
  let match = code.match(/^[A-Z]+-(\d{4})$/);
  if (match) {
    return parseInt(match[1], 10);
  }
  
  // Try 2-digit format (for other codes)
  match = code.match(/^[A-Z]+-(\d{2})$/);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Get all code prefixes
 */
export const CODE_PREFIXES = {
  CUSTOMER: 'CUS',
  VENDOR: 'VEN',
  BRANCH: 'BRN',
  TRIP: 'TRP'
} as const;

/**
 * Code generation examples and defaults
 */
export const DEFAULT_CODES = {
  CUSTOMER: 'CUS-01',
  VENDOR: 'VEN-01',
  BRANCH: 'BRN-01',
  TRIP: 'TRP-0001'
} as const;