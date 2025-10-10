// Quick test for code generation
import { generateBranchCode, generateCustomerCode, generateVendorCode } from './codeGenerator.ts';

// Test with empty array (should return 01)
console.log('🧪 Testing code generation...');

console.log('🏢 Branch codes:');
console.log('  Empty array:', generateBranchCode([])); // Should be BRN-01
console.log('  With BRN-01:', generateBranchCode(['BRN-01'])); // Should be BRN-02
console.log('  With BRN-01, BRN-03:', generateBranchCode(['BRN-01', 'BRN-03'])); // Should be BRN-04
console.log('  With mixed codes:', generateBranchCode(['BRN-05', 'CUS-01', 'BRN-02'])); // Should be BRN-06

console.log('👥 Customer codes:');
console.log('  Empty array:', generateCustomerCode([])); // Should be CUS-01
console.log('  With CUS-01:', generateCustomerCode(['CUS-01'])); // Should be CUS-02

console.log('🚚 Vendor codes:');
console.log('  Empty array:', generateVendorCode([])); // Should be VEN-01
console.log('  With VEN-01:', generateVendorCode(['VEN-01'])); // Should be VEN-02

console.log('✅ Code generation test complete!');