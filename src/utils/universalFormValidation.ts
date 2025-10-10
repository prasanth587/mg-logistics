/**
 * MG Logistics - Universal Form Validation Hook
 * Ensures ALL forms across the application require complete field data before submission
 */

import { useState, useCallback } from 'react';
import { ValidationSchemas } from './formValidation';

export interface UniversalFormValidationOptions {
  schema: any;
  requiredFields?: string[];
  customValidation?: (data: any) => Record<string, string>;
  onValidationChange?: (isValid: boolean, completionPercentage: number) => void;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  completionPercentage: number;
  completedFields: number;
  totalRequiredFields: number;
  missingFields: string[];
}

export const useUniversalFormValidation = (options: UniversalFormValidationOptions) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());

  // Get all required fields from schema
  const getRequiredFields = useCallback(() => {
    if (options.requiredFields) {
      return options.requiredFields;
    }
    
    return Object.keys(options.schema).filter(key => options.schema[key]?.required);
  }, [options.schema, options.requiredFields]);

  // Validate a single field
  const validateField = useCallback((fieldName: string, value: any) => {
    const fieldSchema = options.schema[fieldName];
    if (!fieldSchema) return null;

    // Mark field as touched
    setTouchedFields(prev => new Set(prev).add(fieldName));

    // Required field validation
    if (fieldSchema.required && isEmpty(value)) {
      const error = `${formatFieldName(fieldName)} is required`;
      setErrors(prev => ({ ...prev, [fieldName]: error }));
      return error;
    }

    // Clear error if field is now valid
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });

    return null;
  }, [options.schema]);

  // Validate entire form
  const validateForm = useCallback((formData: Record<string, any>): FormValidationResult => {
    const newErrors: Record<string, string> = {};
    const requiredFields = getRequiredFields();
    const missingFields: string[] = [];

    // Check all required fields
    requiredFields.forEach(fieldName => {
      const value = formData[fieldName];
      
      if (isEmpty(value)) {
        const error = `${formatFieldName(fieldName)} is required`;
        newErrors[fieldName] = error;
        missingFields.push(fieldName);
      }
    });

    // Custom validation if provided
    if (options.customValidation) {
      const customErrors = options.customValidation(formData);
      Object.assign(newErrors, customErrors);
    }

    // Calculate completion stats
    const completedFields = requiredFields.filter(field => !isEmpty(formData[field])).length;
    const totalRequiredFields = requiredFields.length;
    const completionPercentage = totalRequiredFields > 0 
      ? Math.round((completedFields / totalRequiredFields) * 100) 
      : 100;

    const isValid = Object.keys(newErrors).length === 0 && completionPercentage === 100;

    setErrors(newErrors);

    // Notify parent component of validation changes
    if (options.onValidationChange) {
      options.onValidationChange(isValid, completionPercentage);
    }

    return {
      isValid,
      errors: newErrors,
      completionPercentage,
      completedFields,
      totalRequiredFields,
      missingFields
    };
  }, [options, getRequiredFields]);

  // Check if form is submittable (all required fields filled)
  const isSubmittable = useCallback((formData: Record<string, any>): boolean => {
    const result = validateForm(formData);
    return result.isValid && result.completionPercentage === 100;
  }, [validateForm]);

  // Get current validation state
  const getValidationState = useCallback((formData: Record<string, any>) => {
    return validateForm(formData);
  }, [validateForm]);

  // Clear all errors
  const clearErrors = useCallback(() => {
    setErrors({});
    setTouchedFields(new Set());
  }, []);

  // Mark field as touched
  const touchField = useCallback((fieldName: string) => {
    setTouchedFields(prev => new Set(prev).add(fieldName));
  }, []);

  // Get error for specific field
  const getFieldError = useCallback((fieldName: string) => {
    return errors[fieldName] || null;
  }, [errors]);

  // Check if field is touched
  const isFieldTouched = useCallback((fieldName: string) => {
    return touchedFields.has(fieldName);
  }, [touchedFields]);

  return {
    validateField,
    validateForm,
    isSubmittable,
    getValidationState,
    clearErrors,
    touchField,
    getFieldError,
    isFieldTouched,
    errors,
    touchedFields: Array.from(touchedFields)
  };
};

// Enhanced form submission handler with validation
export const useValidatedFormSubmission = (
  schema: any,
  onSubmit: (data: any) => Promise<void> | void,
  options?: {
    showProgressToast?: boolean;
    successMessage?: string;
    errorMessage?: string;
  }
) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastValidationResult, setLastValidationResult] = useState<FormValidationResult | null>(null);

  const validation = useUniversalFormValidation({ 
    schema,
    onValidationChange: (isValid, completionPercentage) => {
      // Optional: Show toast notifications for form completion progress
      if (options?.showProgressToast && completionPercentage < 100) {
        // Could implement progress toasts here
      }
    }
  });

  const handleSubmit = async (formData: Record<string, any>) => {
    setIsSubmitting(true);
    
    try {
      // Validate form before submission
      const validationResult = validation.validateForm(formData);
      setLastValidationResult(validationResult);

      if (!validationResult.isValid || validationResult.completionPercentage < 100) {
        const missingFieldsText = validationResult.missingFields
          .map(field => formatFieldName(field))
          .join(', ');
        
        throw new Error(
          `Please complete all required fields before submitting. Missing: ${missingFieldsText}`
        );
      }

      // Submit form if validation passes
      await onSubmit(formData);
      
      // Success notification
      if (options?.successMessage) {
        // Could implement success toast here
        console.log(options.successMessage);
      }
      
    } catch (error: any) {
      const errorMessage = options?.errorMessage || error.message || 'Submission failed';
      // Could implement error toast here
      console.error(errorMessage, error);
      throw error; // Re-throw for component to handle
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    ...validation,
    handleSubmit,
    isSubmitting,
    lastValidationResult
  };
};

// Utility functions
const isEmpty = (value: any): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  if (typeof value === 'boolean') return false; // booleans are never empty
  if (typeof value === 'number') return isNaN(value);
  return false;
};

const formatFieldName = (fieldName: string): string => {
  return fieldName
    .replace(/([A-Z])/g, ' $1') // Add space before capital letters
    .replace(/^./, str => str.toUpperCase()) // Capitalize first letter
    .replace(/_/g, ' ') // Replace underscores with spaces
    .replace(/\b\w/g, l => l.toUpperCase()); // Capitalize each word
};

// Pre-configured validation hooks for common forms
export const useVendorFormValidation = (onSubmit: (data: any) => Promise<void>) => {
  return useValidatedFormSubmission(
    ValidationSchemas.vendor,
    onSubmit,
    {
      successMessage: 'Vendor created successfully',
      errorMessage: 'Failed to create vendor'
    }
  );
};

export const useCustomerFormValidation = (onSubmit: (data: any) => Promise<void>) => {
  return useValidatedFormSubmission(
    ValidationSchemas.customer,
    onSubmit,
    {
      successMessage: 'Customer created successfully',
      errorMessage: 'Failed to create customer'
    }
  );
};

export const useTripFormValidation = (onSubmit: (data: any) => Promise<void>) => {
  return useValidatedFormSubmission(
    ValidationSchemas.trip,
    onSubmit,
    {
      successMessage: 'Trip created successfully',
      errorMessage: 'Failed to create trip'
    }
  );
};

export const useEmployeeFormValidation = (onSubmit: (data: any) => Promise<void>) => {
  return useValidatedFormSubmission(
    ValidationSchemas.employee,
    onSubmit,
    {
      successMessage: 'Employee created successfully',
      errorMessage: 'Failed to create employee'
    }
  );
};

export const useBranchFormValidation = (onSubmit: (data: any) => Promise<void>) => {
  return useValidatedFormSubmission(
    ValidationSchemas.branch,
    onSubmit,
    {
      successMessage: 'Branch created successfully',
      errorMessage: 'Failed to create branch'
    }
  );
};

export const useLoadPointFormValidation = (onSubmit: (data: any) => Promise<void>) => {
  const enhancedSchema = {
    ...ValidationSchemas.loadPoint,
    type: { required: true },
    contactPerson: { required: true, minLength: 2, maxLength: 50 },
    contactNumber: { required: true, phone: true },
    operatingHours: { required: true, minLength: 5 },
    pincode: { required: true, pattern: /^\d{6}$/, message: 'Pincode must be 6 digits' }
  };

  return useValidatedFormSubmission(
    enhancedSchema,
    onSubmit,
    {
      successMessage: 'Load point created successfully',
      errorMessage: 'Failed to create load point'
    }
  );
};

// Form completion percentage calculator
export const calculateFormCompletion = (formData: Record<string, any>, schema: any): number => {
  const requiredFields = Object.keys(schema).filter(key => schema[key]?.required);
  if (requiredFields.length === 0) return 100;

  const completedFields = requiredFields.filter(field => !isEmpty(formData[field])).length;
  return Math.round((completedFields / requiredFields.length) * 100);
};

// Form validation summary component helper
export const getFormValidationSummary = (formData: Record<string, any>, schema: any) => {
  const requiredFields = Object.keys(schema).filter(key => schema[key]?.required);
  const completedFields = requiredFields.filter(field => !isEmpty(formData[field]));
  const missingFields = requiredFields.filter(field => isEmpty(formData[field]));
  const completionPercentage = calculateFormCompletion(formData, schema);

  return {
    totalRequired: requiredFields.length,
    completed: completedFields.length,
    missing: missingFields.length,
    completionPercentage,
    missingFieldNames: missingFields.map(formatFieldName),
    isComplete: missingFields.length === 0
  };
};