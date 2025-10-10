/**
 * File Handling Utilities for Firebase Firestore
 * 
 * Firebase Firestore doesn't support storing File objects directly.
 * These utilities help clean data before saving to Firestore.
 */

export interface FileMetadata {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  isFileReference: true;
}

/**
 * Removes File objects from data and replaces them with metadata
 * @param data - The data object to clean
 * @returns Cleaned data safe for Firestore
 */
export function cleanFileObjects(data: any): any {
  if (data === null || data === undefined) {
    return data;
  }

  // Handle File objects
  if (data instanceof File) {
    console.log(`📁 Converting File object: ${data.name}`);
    return {
      name: data.name,
      size: data.size,
      type: data.type,
      lastModified: data.lastModified,
      isFileReference: true
    } as FileMetadata;
  }

  // Handle Date objects (keep as-is)
  if (data instanceof Date) {
    return data;
  }

  // Handle Arrays
  if (Array.isArray(data)) {
    return data.map(item => cleanFileObjects(item));
  }

  // Handle Objects
  if (typeof data === 'object') {
    const cleaned: any = {};
    for (const [key, value] of Object.entries(data)) {
      // Skip File objects completely for specific fields
      if (value instanceof File) {
        console.log(`📁 Found File object in field: ${key}`);
        
        // Store file metadata with _metadata suffix
        cleaned[`${key}_metadata`] = {
          name: value.name,
          size: value.size,
          type: value.type,
          lastModified: value.lastModified,
          isFileReference: true,
          originalField: key
        } as FileMetadata;
        
        // Skip the original file field
        continue;
      }
      
      // Skip functions
      if (typeof value === 'function') {
        console.log(`⚠️ Skipping function for field: ${key}`);
        continue;
      }

      // Recursively clean nested objects
      cleaned[key] = cleanFileObjects(value);
    }
    return cleaned;
  }

  return data;
}

/**
 * Validates that data is safe for Firestore storage
 * @param data - Data to validate
 * @returns Array of issues found
 */
export function validateFirestoreData(data: any): string[] {
  const issues: string[] = [];

  function checkValue(value: any, path: string = '') {
    if (value instanceof File) {
      issues.push(`File object found at ${path || 'root'}`);
    } else if (typeof value === 'function') {
      issues.push(`Function found at ${path || 'root'}`);
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        checkValue(item, `${path}[${index}]`);
      });
    } else if (value && typeof value === 'object' && !(value instanceof Date)) {
      Object.entries(value).forEach(([key, val]) => {
        checkValue(val, path ? `${path}.${key}` : key);
      });
    }
  }

  checkValue(data);
  return issues;
}

/**
 * Gets file information from cleaned data
 * @param data - Cleaned data object
 * @returns Array of file metadata objects
 */
export function getFileMetadata(data: any): FileMetadata[] {
  const files: FileMetadata[] = [];

  function extractFiles(obj: any) {
    if (obj && typeof obj === 'object') {
      Object.entries(obj).forEach(([key, value]) => {
        if (key.endsWith('_metadata') && value && typeof value === 'object' && value.isFileReference) {
          files.push(value as FileMetadata);
        } else if (Array.isArray(value)) {
          value.forEach(item => extractFiles(item));
        } else if (value && typeof value === 'object') {
          extractFiles(value);
        }
      });
    }
  }

  extractFiles(data);
  return files;
}

/**
 * Logs file handling information for debugging
 * @param originalData - Original data with files
 * @param cleanedData - Cleaned data
 */
export function logFileHandling(originalData: any, cleanedData: any) {
  const originalFiles = getFileCount(originalData);
  const fileMetadata = getFileMetadata(cleanedData);
  
  console.log(`📊 File Handling Summary:`);
  console.log(`   Original files found: ${originalFiles}`);
  console.log(`   Files converted to metadata: ${fileMetadata.length}`);
  
  if (fileMetadata.length > 0) {
    console.log(`   File details:`, fileMetadata.map(f => f.name));
  }
}

/**
 * Counts File objects in data
 * @param data - Data to count files in
 * @returns Number of File objects found
 */
function getFileCount(data: any): number {
  let count = 0;

  function countFiles(value: any) {
    if (value instanceof File) {
      count++;
    } else if (Array.isArray(value)) {
      value.forEach(item => countFiles(item));
    } else if (value && typeof value === 'object' && !(value instanceof Date)) {
      Object.values(value).forEach(val => countFiles(val));
    }
  }

  countFiles(data);
  return count;
}

/**
 * Safe data preparation for Firestore
 * @param data - Raw form data
 * @param options - Additional options
 * @returns Cleaned data ready for Firestore
 */
export function prepareForFirestore(data: any, options?: { 
  showToast?: boolean,
  entityType?: string 
}): any {
  console.log(`🧹 Preparing data for Firestore...`);
  
  // Count files before cleaning
  const originalFileCount = getFileCount(data);
  
  // Validate before cleaning
  const issues = validateFirestoreData(data);
  if (issues.length > 0) {
    console.log(`⚠️ Found ${issues.length} issues that will be fixed:`, issues);
  }

  // Clean the data
  const cleaned = cleanFileObjects(data);
  
  // Log the process
  logFileHandling(data, cleaned);
  
  // Validate after cleaning
  const remainingIssues = validateFirestoreData(cleaned);
  if (remainingIssues.length > 0) {
    console.error(`❌ Still have issues after cleaning:`, remainingIssues);
  } else {
    console.log(`✅ Data is now safe for Firestore`);
  }

  // Show toast notification if files were processed
  if (options?.showToast && originalFileCount > 0) {
    console.log(`📋 ${originalFileCount} files processed for ${options.entityType || 'record'}`);
  }

  return cleaned;
}