import React from 'react';
import { Label } from './label';
import { Input } from './input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Textarea } from './textarea';
import { Button } from './button';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from './utils';

export interface FormFieldProps {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'number' | 'date' | 'select' | 'textarea' | 'url';
  value: string | number;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string | null;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  options?: { value: string; label: string }[];
  rows?: number;
  className?: string;
  helpText?: string;
  showValidation?: boolean;
  isValid?: boolean;
}

export function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  required = false,
  placeholder,
  disabled = false,
  options = [],
  rows = 3,
  className,
  helpText,
  showValidation = true,
  isValid
}: FormFieldProps) {
  const hasError = !!error;
  const isEmpty = !value || (typeof value === 'string' && value.trim() === '');
  const showSuccess = showValidation && !hasError && !isEmpty && isValid;

  const renderInput = () => {
    const commonProps = {
      id,
      value: value?.toString() || '',
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
      onBlur,
      placeholder,
      disabled,
      className: cn(
        "transition-all duration-200",
        hasError && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
        showSuccess && "border-green-500 focus:border-green-500 focus:ring-green-500/20",
        required && isEmpty && "border-orange-300 focus:border-orange-500 focus:ring-orange-500/20"
      )
    };

    switch (type) {
      case 'textarea':
        return <Textarea {...commonProps} rows={rows} />;
      
      case 'select':
        return (
          <Select 
            value={value?.toString() || ''} 
            onValueChange={onChange}
            disabled={disabled}
          >
            <SelectTrigger 
              className={cn(
                "transition-all duration-200",
                hasError && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
                showSuccess && "border-green-500 focus:border-green-500 focus:ring-green-500/20",
                required && isEmpty && "border-orange-300 focus:border-orange-500 focus:ring-orange-500/20"
              )}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      
      default:
        return <Input {...commonProps} type={type} />;
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <Label 
          htmlFor={id} 
          className={cn(
            "text-sm font-medium transition-colors duration-200",
            hasError && "text-red-600",
            showSuccess && "text-green-600",
            required && "after:content-['*'] after:text-red-500 after:ml-1"
          )}
        >
          {label}
        </Label>
        
        {showValidation && (
          <div className="flex items-center">
            {hasError && (
              <AlertCircle className="h-4 w-4 text-red-500" />
            )}
            {showSuccess && (
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            )}
          </div>
        )}
      </div>
      
      <div className="relative">
        {renderInput()}
      </div>
      
      {/* Error message */}
      {hasError && (
        <div className="flex items-start gap-1 text-sm text-red-600">
          <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      
      {/* Help text */}
      {helpText && !hasError && (
        <p className="text-xs text-muted-foreground">{helpText}</p>
      )}
      
      {/* Required field indicator */}
      {required && isEmpty && !hasError && (
        <p className="text-xs text-orange-600">This field is required</p>
      )}
    </div>
  );
}

// Form Progress Component
export interface FormProgressProps {
  completionPercentage: number;
  totalFields: number;
  completedFields: number;
  className?: string;
}

export function FormProgress({ 
  completionPercentage, 
  totalFields, 
  completedFields, 
  className 
}: FormProgressProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">Form Completion</span>
        <span className="text-muted-foreground">
          {completedFields}/{totalFields} fields completed ({completionPercentage}%)
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div 
          className={cn(
            "h-full transition-all duration-300 ease-out",
            completionPercentage < 50 && "bg-gradient-to-r from-red-400 to-orange-400",
            completionPercentage >= 50 && completionPercentage < 80 && "bg-gradient-to-r from-orange-400 to-yellow-400",
            completionPercentage >= 80 && completionPercentage < 100 && "bg-gradient-to-r from-yellow-400 to-green-400",
            completionPercentage === 100 && "bg-gradient-to-r from-green-400 to-emerald-500"
          )}
          style={{ width: `${completionPercentage}%` }}
        />
      </div>
      
      {completionPercentage < 100 && (
        <p className="text-xs text-orange-600">
          Please complete all required fields before submitting
        </p>
      )}
      
      {completionPercentage === 100 && (
        <p className="text-xs text-green-600 flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3" />
          All required fields completed! Ready to submit.
        </p>
      )}
    </div>
  );
}

// Submit Button with validation state
export interface ValidatedSubmitButtonProps {
  isValid: boolean;
  isLoading?: boolean;
  completionPercentage: number;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export function ValidatedSubmitButton({
  isValid,
  isLoading = false,
  completionPercentage,
  onClick,
  children,
  className,
  variant = 'default',
  size = 'default'
}: ValidatedSubmitButtonProps) {
  const isDisabled = !isValid || isLoading;
  
  return (
    <div className="space-y-2">
      <Button
        type="button"
        onClick={onClick}
        disabled={isDisabled}
        variant={isDisabled ? "secondary" : "default"}
        size={size}
        className={cn(
          "transition-all duration-200",
          // Success state when valid
          isValid && !isLoading && "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105",
          // Loading state
          isLoading && "bg-gradient-to-r from-blue-600 to-purple-600 text-white cursor-wait",
          className
        )}
      >
        {isLoading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
            Processing...
          </>
        ) : (
          <>
            {children}
            {isValid && !isLoading && (
              <CheckCircle2 className="ml-2 h-4 w-4" />
            )}
          </>
        )}
      </Button>
      
      {!isValid && (
        <p className="text-xs text-red-600">
          Complete all required fields ({completionPercentage}% done)
        </p>
      )}
    </div>
  );
}