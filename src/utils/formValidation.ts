/**
 * MG Logistics - Universal Form Validation System
 * Ensures all required fields are filled before form submission
 */

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  email?: boolean;
  phone?: boolean;
  url?: boolean;
  number?: boolean;
  positive?: boolean;
  custom?: (value: any) => boolean;
  message?: string;
}

export interface ValidationSchema {
  [fieldName: string]: ValidationRule;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  touchedFields: Set<string>;
}

export class FormValidator {
  private schema: ValidationSchema;
  private errors: Record<string, string> = {};
  private touchedFields: Set<string> = new Set();

  constructor(schema: ValidationSchema) {
    this.schema = schema;
  }

  // Validate a single field
  validateField(fieldName: string, value: any): string | null {
    const rule = this.schema[fieldName];
    if (!rule) return null;

    // Required validation
    if (rule.required && this.isEmpty(value)) {
      return rule.message || `${this.formatFieldName(fieldName)} is required`;
    }

    // Skip other validations if field is empty and not required
    if (this.isEmpty(value) && !rule.required) {
      return null;
    }

    // String-based validations
    if (typeof value === 'string') {
      // Minimum length
      if (rule.minLength && value.length < rule.minLength) {
        return rule.message || `${this.formatFieldName(fieldName)} must be at least ${rule.minLength} characters`;
      }

      // Maximum length
      if (rule.maxLength && value.length > rule.maxLength) {
        return rule.message || `${this.formatFieldName(fieldName)} must not exceed ${rule.maxLength} characters`;
      }

      // Pattern validation
      if (rule.pattern && !rule.pattern.test(value)) {
        return rule.message || `${this.formatFieldName(fieldName)} format is invalid`;
      }

      // Email validation
      if (rule.email && !this.isValidEmail(value)) {
        return rule.message || `${this.formatFieldName(fieldName)} must be a valid email address`;
      }

      // Phone validation
      if (rule.phone && !this.isValidPhone(value)) {
        return rule.message || `${this.formatFieldName(fieldName)} must be a valid phone number`;
      }

      // URL validation
      if (rule.url && !this.isValidURL(value)) {
        return rule.message || `${this.formatFieldName(fieldName)} must be a valid URL`;
      }
    }

    // Number validations
    if (rule.number) {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;
      if (isNaN(numValue)) {
        return rule.message || `${this.formatFieldName(fieldName)} must be a valid number`;
      }

      if (rule.positive && numValue <= 0) {
        return rule.message || `${this.formatFieldName(fieldName)} must be a positive number`;
      }
    }

    // Custom validation
    if (rule.custom && !rule.custom(value)) {
      return rule.message || `${this.formatFieldName(fieldName)} is invalid`;
    }

    return null;
  }

  // Validate entire form
  validateForm(formData: Record<string, any>): ValidationResult {
    this.errors = {};
    
    // Validate all fields in schema
    Object.keys(this.schema).forEach(fieldName => {
      const error = this.validateField(fieldName, formData[fieldName]);
      if (error) {
        this.errors[fieldName] = error;
      }
    });

    // Check for required fields that might not be in formData
    Object.keys(this.schema).forEach(fieldName => {
      if (this.schema[fieldName].required && !(fieldName in formData)) {
        this.errors[fieldName] = `${this.formatFieldName(fieldName)} is required`;
      }
    });

    return {
      isValid: Object.keys(this.errors).length === 0,
      errors: { ...this.errors },
      touchedFields: new Set(this.touchedFields)
    };
  }

  // Mark field as touched
  touchField(fieldName: string) {
    this.touchedFields.add(fieldName);
  }

  // Get current errors
  getErrors(): Record<string, string> {
    return { ...this.errors };
  }

  // Get error for specific field
  getFieldError(fieldName: string): string | null {
    return this.errors[fieldName] || null;
  }

  // Check if field is touched
  isFieldTouched(fieldName: string): boolean {
    return this.touchedFields.has(fieldName);
  }

  // Clear errors
  clearErrors() {
    this.errors = {};
    this.touchedFields.clear();
  }

  // Utility methods
  private isEmpty(value: any): boolean {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim() === '';
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'object') return Object.keys(value).length === 0;
    return false;
  }

  private formatFieldName(fieldName: string): string {
    return fieldName
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .replace(/_/g, ' ');
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidPhone(phone: string): boolean {
    // Indian phone number validation
    const phoneRegex = /^(\+91[-\s]?)?[0]?(91)?[6789]\d{9}$/;
    return phoneRegex.test(phone.replace(/\s+/g, ''));
  }

  private isValidURL(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}

// Predefined validation schemas for common form types
export const ValidationSchemas = {
  // Vendor Management Schema
  vendor: {
    vendorName: { required: true, minLength: 2, maxLength: 100 },
    ownerName: { required: true, minLength: 2, maxLength: 50 },
    operatingRoutes: { required: true, minLength: 2, maxLength: 200 },
    completeAddress: { required: true, minLength: 10, maxLength: 200 },
    city: { required: true, minLength: 2, maxLength: 50 },
    state: { required: true },
    tdsDeclaration: { required: true, minLength: 1 },
    gstNumber: { required: true, minLength: 15, maxLength: 15, pattern: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, message: 'Invalid GST number format' },
    panNumber: { required: true, pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, message: 'Invalid PAN number format' }
  },

  // Customer Management Schema - Updated to match actual form fields
  customer: {
    customerName: { required: true, minLength: 2, maxLength: 100 },
    companyType: { required: true },
    paymentTerms: { required: true },
    gstNumber: { required: true, minLength: 15, maxLength: 15, pattern: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, message: 'Invalid GST number format' },
    panNumber: { required: false, pattern: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, message: 'Invalid PAN number format' },
    address: { required: true, minLength: 10, maxLength: 300 },
    city: { required: true, minLength: 2, maxLength: 50 },
    state: { required: true },
    pincode: { required: true, pattern: /^\d{6}$/, message: 'Pincode must be 6 digits' },
    branch: { required: true }
  },

  // Trip Management Schema
  trip: {
    date: { required: true },
    invoiceNumber: { required: true, minLength: 1 },
    vehicleNumber: { required: true, minLength: 6 },
    vehicleSize: { required: true, minLength: 1 },
    driverName: { required: true, minLength: 2 },
    customerId: { required: true },
    loadingPointId: { required: true },
    unloadingPointId: { required: true },
    billingHire: { required: true, minLength: 1 },
    vendorId: { required: true },
    vendorHire: { required: true, minLength: 1 }
  },

  // Load Points Schema
  loadPoint: {
    branch: { required: true },
    cityCode: { required: true, minLength: 2, maxLength: 10 },
    cityName: { required: true, minLength: 2, maxLength: 50 },
    mapLink: { required: true, url: true },
    address: { required: true, minLength: 10, maxLength: 200 },
    state: { required: true },
    country: { required: true },
    type: { required: true }
  },

  // Employee Management Schema
  employee: {
    employeeId: { required: true, minLength: 2 },
    firstName: { required: true, minLength: 2, maxLength: 50 },
    lastName: { required: true, minLength: 2, maxLength: 50 },
    email: { required: true, email: true },
    phone: { required: true, phone: true },
    department: { required: true },
    designation: { required: true },
    dateOfJoining: { required: true },
    salary: { required: true, number: true, positive: true },
    address: { required: true, minLength: 10 },
    city: { required: true, minLength: 2 },
    state: { required: true },
    pincode: { required: true, pattern: /^\d{6}$/, message: 'Pincode must be 6 digits' }
  },

  // Branch Management Schema
  branch: {
    branchCode: { required: true, minLength: 2, maxLength: 10 },
    branchName: { required: true, minLength: 2, maxLength: 100 },
    managerName: { required: true, minLength: 2, maxLength: 50 },
    email: { required: true, email: true },
    phone: { required: true, phone: true },
    address: { required: true, minLength: 10, maxLength: 200 },
    city: { required: true, minLength: 2, maxLength: 50 },
    state: { required: true },
    pincode: { required: true, pattern: /^\d{6}$/, message: 'Pincode must be 6 digits' }
  },

  // User Management Schema
  user: {
    username: { required: true, minLength: 3, maxLength: 50 },
    email: { required: true, email: true },
    firstName: { required: true, minLength: 2, maxLength: 50 },
    lastName: { required: true, minLength: 2, maxLength: 50 },
    phone: { required: true, phone: true },
    role: { required: true },
    department: { required: true },
    branch: { required: true }
  },

  // Job Role Schema
  jobRole: {
    roleId: { required: true, minLength: 2 },
    roleName: { required: true, minLength: 2, maxLength: 50 },
    department: { required: true },
    description: { required: true, minLength: 10, maxLength: 500 },
    responsibilities: { required: true, minLength: 10 },
    requiredSkills: { required: true, minLength: 5 }
  }
};

// Hook for using form validation in React components
export const useFormValidation = (schema: ValidationSchema) => {
  const validator = new FormValidator(schema);

  const validateField = (fieldName: string, value: any) => {
    validator.touchField(fieldName);
    return validator.validateField(fieldName, value);
  };

  const validateForm = (formData: Record<string, any>) => {
    return validator.validateForm(formData);
  };

  const getFieldError = (fieldName: string) => {
    return validator.getFieldError(fieldName);
  };

  const isFieldTouched = (fieldName: string) => {
    return validator.isFieldTouched(fieldName);
  };

  const clearErrors = () => {
    validator.clearErrors();
  };

  return {
    validateField,
    validateForm,
    getFieldError,
    isFieldTouched,
    clearErrors,
    validator
  };
};

// Utility function to check if form is complete
export const isFormComplete = (formData: Record<string, any>, schema: ValidationSchema): boolean => {
  const validator = new FormValidator(schema);
  const result = validator.validateForm(formData);
  return result.isValid;
};

// Utility function to get form completion percentage
export const getFormCompletionPercentage = (formData: Record<string, any>, schema: ValidationSchema): number => {
  const totalFields = Object.keys(schema).filter(key => schema[key].required).length;
  if (totalFields === 0) return 100;

  const completedFields = Object.keys(schema).filter(key => {
    if (!schema[key].required) return true;
    const value = formData[key];
    return value !== null && value !== undefined && value !== '';
  }).length;

  return Math.round((completedFields / totalFields) * 100);
};