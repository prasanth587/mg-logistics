import { useState, useRef } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import {
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Loader2, Upload, File, X, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface CreateEmployeeFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
  initialData?: any;
  isEditing?: boolean;
}

interface DocumentUpload {
  file: File | null;
  preview: string | null;
  name: string;
  type: string;
  size: string;
}

export function CreateEmployeeForm({ onSubmit, onCancel, initialData, isEditing = false }: CreateEmployeeFormProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('personal-details');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    // Personal Details
    employeeCode: initialData?.employeeCode || `EMP-${String(Date.now()).slice(-4)}`,
    firstName: initialData?.firstName || "",
    lastName: initialData?.lastName || "",
    email: initialData?.email || "",
    mobileNumber: initialData?.mobileNumber || "",
    alternateMobileNumber: initialData?.alternateMobileNumber || "",
    dateOfBirth: initialData?.dateOfBirth || "",
    gender: initialData?.gender || "",
    maritalStatus: initialData?.maritalStatus || "",
    bloodGroup: initialData?.bloodGroup || "",
    emergencyContactName: initialData?.emergencyContactName || "",
    emergencyContactNumber: initialData?.emergencyContactNumber || "",
    permanentAddress: initialData?.permanentAddress || "",
    currentAddress: initialData?.currentAddress || "",
    
    // Employment Details
    joiningDate: initialData?.joiningDate || "",
    department: initialData?.department || "",
    designation: initialData?.designation || "",
    employeeType: initialData?.employeeType || "",
    reportingManager: initialData?.reportingManager || "",
    workLocation: initialData?.workLocation || "",
    shiftTiming: initialData?.shiftTiming || "",
    salary: initialData?.salary || "",
    bankAccountNumber: initialData?.bankAccountNumber || "",
    ifscCode: initialData?.ifscCode || "",
    pfNumber: initialData?.pfNumber || "",
    esiNumber: initialData?.esiNumber || "",
    
    remarks: initialData?.remarks || "",
  });

  // Document upload state
  const [documents, setDocuments] = useState<Record<string, DocumentUpload>>({
    aadharCard: { file: null, preview: null, name: "", type: "", size: "" },
    panCard: { file: null, preview: null, name: "", type: "", size: "" },
    passport: { file: null, preview: null, name: "", type: "", size: "" },
    drivingLicense: { file: null, preview: null, name: "", type: "", size: "" },
    educationCertificate: { file: null, preview: null, name: "", type: "", size: "" },
    experienceCertificate: { file: null, preview: null, name: "", type: "", size: "" },
  });

  // File input refs
  const fileInputRefs = {
    aadharCard: useRef<HTMLInputElement>(null),
    panCard: useRef<HTMLInputElement>(null),
    passport: useRef<HTMLInputElement>(null),
    drivingLicense: useRef<HTMLInputElement>(null),
    educationCertificate: useRef<HTMLInputElement>(null),
    experienceCertificate: useRef<HTMLInputElement>(null),
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear validation error when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    // Personal Details validation
    if (!formData.firstName.trim()) errors.firstName = "First name is required";
    if (!formData.lastName.trim()) errors.lastName = "Last name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    if (!formData.mobileNumber.trim()) errors.mobileNumber = "Mobile number is required";
    if (!formData.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
    if (!formData.gender) errors.gender = "Gender is required";
    
    // Employment Details validation
    if (!formData.joiningDate) errors.joiningDate = "Joining date is required";
    if (!formData.department) errors.department = "Department is required";
    if (!formData.designation.trim()) errors.designation = "Designation is required";
    if (!formData.employeeType) errors.employeeType = "Employee type is required";
    if (!formData.workLocation) errors.workLocation = "Work location is required";
    
    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }
    
    // Mobile number validation
    if (formData.mobileNumber && !/^\d{10}$/.test(formData.mobileNumber.replace(/\D/g, ''))) {
      errors.mobileNumber = "Please enter a valid 10-digit mobile number";
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFileUpload = (documentType: string, file: File) => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload only PDF, JPG, JPEG, or PNG files');
      return;
    }

    // Validate file size (300MB limit)
    const maxSize = 300 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('File size must be less than 300MB');
      return;
    }

    // Create preview for images
    let preview = null;
    if (file.type.startsWith('image/')) {
      preview = URL.createObjectURL(file);
    }

    // Format file size
    const formatFileSize = (bytes: number) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    setDocuments(prev => ({
      ...prev,
      [documentType]: {
        file,
        preview,
        name: file.name,
        type: file.type,
        size: formatFileSize(file.size)
      }
    }));

    toast.success(`${file.name} uploaded successfully`);
  };

  const handleFileRemove = (documentType: string) => {
    // Clean up preview URL
    if (documents[documentType].preview) {
      URL.revokeObjectURL(documents[documentType].preview!);
    }

    setDocuments(prev => ({
      ...prev,
      [documentType]: { file: null, preview: null, name: "", type: "", size: "" }
    }));

    // Clear file input
    if (fileInputRefs[documentType as keyof typeof fileInputRefs]?.current) {
      fileInputRefs[documentType as keyof typeof fileInputRefs].current!.value = '';
    }

    toast.info('File removed');
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    setLoading(true);
    
    try {
      const employeeData = {
        ...formData,
        documents: Object.entries(documents).reduce((acc, [key, doc]) => {
          if (doc.file) {
            acc[key] = {
              name: doc.name,
              type: doc.type,
              size: doc.size,
              file: doc.file
            };
          }
          return acc;
        }, {} as Record<string, any>),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await onSubmit(employeeData);
      
      toast.success(isEditing ? "Employee updated successfully!" : "Employee created successfully!");
      
    } catch (error) {
      console.error('Error submitting employee form:', error);
      toast.error("Failed to save employee. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderDocumentUpload = (
    documentType: string, 
    label: string, 
    description: string = "PDF, JPG, PNG up to 300MB"
  ) => {
    const doc = documents[documentType];
    const inputRef = fileInputRefs[documentType as keyof typeof fileInputRefs];

    return (
      <Card className="border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors">
        <CardContent className="p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-gray-600 uppercase">{label}</Label>
              {doc.file && (
                <Badge variant="secondary" className="text-xs">
                  <Check className="h-3 w-3 mr-1" />
                  Uploaded
                </Badge>
              )}
            </div>

            {!doc.file ? (
              <div
                className="text-center py-6 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors"
                onClick={() => inputRef?.current?.click()}
              >
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500 mb-1">Click to upload or drag and drop</p>
                <p className="text-xs text-gray-400">{description}</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <File className="h-8 w-8 text-blue-600" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                    <p className="text-xs text-gray-500">{doc.size}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleFileRemove(documentType)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => inputRef?.current?.click()}
                  className="w-full"
                >
                  Replace File
                </Button>
              </div>
            )}

            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleFileUpload(documentType, file);
                }
              }}
            />
          </div>
        </CardContent>
      </Card>
    );
  };

  const getFieldError = (field: string) => {
    return validationErrors[field] ? (
      <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
        <AlertCircle className="h-3 w-3" />
        {validationErrors[field]}
      </div>
    ) : null;
  };

  return (
    <>
      <DialogHeader className="pb-4 shrink-0">
        <DialogTitle className="flex items-center gap-2">
          {isEditing ? "Edit Employee" : "Add New Employee"}
        </DialogTitle>
        <DialogDescription>
          {isEditing
            ? "Update employee profile with personal details, employment information, and document verification"
            : "Create a comprehensive employee profile with personal details, employment information, and document verification"
          }
        </DialogDescription>
      </DialogHeader>

      {/* Tab Navigation - Fixed */}
      <div className="flex w-full mb-6 shrink-0">
        <div className="w-full bg-gray-100 rounded-lg p-1 flex">
          <button 
            onClick={() => setActiveTab('personal-details')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'personal-details' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            PERSONAL DETAILS
          </button>
          <button 
            onClick={() => setActiveTab('employment-details')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'employment-details' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            EMPLOYMENT DETAILS
          </button>
          <button 
            onClick={() => setActiveTab('documents')}
            className={`flex-1 px-4 py-2 text-center rounded-md font-medium transition-all ${
              activeTab === 'documents' 
                ? 'bg-white shadow-sm text-gray-700' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            DOCUMENTS
          </button>
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-auto min-h-0">
        {/* PERSONAL DETAILS Tab */}
        {activeTab === 'personal-details' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Personal Information</h3>
            
            {/* Basic Information */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employeeCode" className="text-xs font-medium text-gray-600 uppercase">EMPLOYEE CODE</Label>
                <Input
                  id="employeeCode"
                  value={formData.employeeCode}
                  onChange={(e) => handleInputChange("employeeCode", e.target.value)}
                  className="h-11 bg-gray-50"
                  readOnly
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-xs font-medium text-gray-600 uppercase">
                  FIRST NAME <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange("firstName", e.target.value)}
                  placeholder="Enter first name"
                  className={`h-11 ${validationErrors.firstName ? 'border-red-500' : ''}`}
                />
                {getFieldError('firstName')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-xs font-medium text-gray-600 uppercase">
                  LAST NAME <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange("lastName", e.target.value)}
                  placeholder="Enter last name"
                  className={`h-11 ${validationErrors.lastName ? 'border-red-500' : ''}`}
                />
                {getFieldError('lastName')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-medium text-gray-600 uppercase">
                  EMAIL <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="Enter email address"
                  className={`h-11 ${validationErrors.email ? 'border-red-500' : ''}`}
                />
                {getFieldError('email')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="mobileNumber" className="text-xs font-medium text-gray-600 uppercase">
                  MOBILE NUMBER <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="mobileNumber"
                  type="tel"
                  value={formData.mobileNumber}
                  onChange={(e) => handleInputChange("mobileNumber", e.target.value)}
                  placeholder="Enter mobile number"
                  className={`h-11 ${validationErrors.mobileNumber ? 'border-red-500' : ''}`}
                />
                {getFieldError('mobileNumber')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="alternateMobileNumber" className="text-xs font-medium text-gray-600 uppercase">ALTERNATE MOBILE</Label>
                <Input
                  id="alternateMobileNumber"
                  type="tel"
                  value={formData.alternateMobileNumber}
                  onChange={(e) => handleInputChange("alternateMobileNumber", e.target.value)}
                  placeholder="Enter alternate mobile"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth" className="text-xs font-medium text-gray-600 uppercase">
                  DATE OF BIRTH <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                  className={`h-11 ${validationErrors.dateOfBirth ? 'border-red-500' : ''}`}
                />
                {getFieldError('dateOfBirth')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="gender" className="text-xs font-medium text-gray-600 uppercase">
                  GENDER <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) => handleInputChange("gender", value)}
                >
                  <SelectTrigger className={`h-11 ${validationErrors.gender ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {getFieldError('gender')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maritalStatus" className="text-xs font-medium text-gray-600 uppercase">MARITAL STATUS</Label>
                <Select
                  value={formData.maritalStatus}
                  onValueChange={(value) => handleInputChange("maritalStatus", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Single">Single</SelectItem>
                    <SelectItem value="Married">Married</SelectItem>
                    <SelectItem value="Divorced">Divorced</SelectItem>
                    <SelectItem value="Widowed">Widowed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="bloodGroup" className="text-xs font-medium text-gray-600 uppercase">BLOOD GROUP</Label>
                <Select
                  value={formData.bloodGroup}
                  onValueChange={(value) => handleInputChange("bloodGroup", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select Blood Group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A+">A+</SelectItem>
                    <SelectItem value="A-">A-</SelectItem>
                    <SelectItem value="B+">B+</SelectItem>
                    <SelectItem value="B-">B-</SelectItem>
                    <SelectItem value="AB+">AB+</SelectItem>
                    <SelectItem value="AB-">AB-</SelectItem>
                    <SelectItem value="O+">O+</SelectItem>
                    <SelectItem value="O-">O-</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="emergencyContactName" className="text-xs font-medium text-gray-600 uppercase">EMERGENCY CONTACT NAME</Label>
                <Input
                  id="emergencyContactName"
                  value={formData.emergencyContactName}
                  onChange={(e) => handleInputChange("emergencyContactName", e.target.value)}
                  placeholder="Emergency contact name"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="emergencyContactNumber" className="text-xs font-medium text-gray-600 uppercase">EMERGENCY CONTACT NUMBER</Label>
                <Input
                  id="emergencyContactNumber"
                  type="tel"
                  value={formData.emergencyContactNumber}
                  onChange={(e) => handleInputChange("emergencyContactNumber", e.target.value)}
                  placeholder="Emergency contact number"
                  className="h-11"
                />
              </div>
            </div>

            {/* Addresses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="permanentAddress" className="text-xs font-medium text-gray-600 uppercase">PERMANENT ADDRESS</Label>
                <Textarea
                  id="permanentAddress"
                  value={formData.permanentAddress}
                  onChange={(e) => handleInputChange("permanentAddress", e.target.value)}
                  placeholder="Enter permanent address"
                  rows={3}
                  className="resize-none"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="currentAddress" className="text-xs font-medium text-gray-600 uppercase">CURRENT ADDRESS</Label>
                <Textarea
                  id="currentAddress"
                  value={formData.currentAddress}
                  onChange={(e) => handleInputChange("currentAddress", e.target.value)}
                  placeholder="Enter current address"
                  rows={3}
                  className="resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* EMPLOYMENT DETAILS Tab */}
        {activeTab === 'employment-details' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Employment Information</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="joiningDate" className="text-xs font-medium text-gray-600 uppercase">
                  JOINING DATE <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="joiningDate"
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => handleInputChange("joiningDate", e.target.value)}
                  className={`h-11 ${validationErrors.joiningDate ? 'border-red-500' : ''}`}
                />
                {getFieldError('joiningDate')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="department" className="text-xs font-medium text-gray-600 uppercase">
                  DEPARTMENT <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => handleInputChange("department", value)}
                >
                  <SelectTrigger className={`h-11 ${validationErrors.department ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Operations">Operations</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="HR">Human Resources</SelectItem>
                    <SelectItem value="IT">Information Technology</SelectItem>
                    <SelectItem value="Sales">Sales</SelectItem>
                    <SelectItem value="Marketing">Marketing</SelectItem>
                    <SelectItem value="Customer Service">Customer Service</SelectItem>
                  </SelectContent>
                </Select>
                {getFieldError('department')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="designation" className="text-xs font-medium text-gray-600 uppercase">
                  DESIGNATION <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="designation"
                  value={formData.designation}
                  onChange={(e) => handleInputChange("designation", e.target.value)}
                  placeholder="Enter designation"
                  className={`h-11 ${validationErrors.designation ? 'border-red-500' : ''}`}
                />
                {getFieldError('designation')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="employeeType" className="text-xs font-medium text-gray-600 uppercase">
                  EMPLOYEE TYPE <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.employeeType}
                  onValueChange={(value) => handleInputChange("employeeType", value)}
                >
                  <SelectTrigger className={`h-11 ${validationErrors.employeeType ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                    <SelectItem value="Intern">Intern</SelectItem>
                    <SelectItem value="Consultant">Consultant</SelectItem>
                  </SelectContent>
                </Select>
                {getFieldError('employeeType')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reportingManager" className="text-xs font-medium text-gray-600 uppercase">REPORTING MANAGER</Label>
                <Input
                  id="reportingManager"
                  value={formData.reportingManager}
                  onChange={(e) => handleInputChange("reportingManager", e.target.value)}
                  placeholder="Enter reporting manager"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="workLocation" className="text-xs font-medium text-gray-600 uppercase">
                  WORK LOCATION <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.workLocation}
                  onValueChange={(value) => handleInputChange("workLocation", value)}
                >
                  <SelectTrigger className={`h-11 ${validationErrors.workLocation ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Head Office">Head Office</SelectItem>
                    <SelectItem value="Chennai Branch">Chennai Branch</SelectItem>
                    <SelectItem value="Mumbai Branch">Mumbai Branch</SelectItem>
                    <SelectItem value="Delhi Branch">Delhi Branch</SelectItem>
                    <SelectItem value="Bangalore Branch">Bangalore Branch</SelectItem>
                    <SelectItem value="Remote">Remote</SelectItem>
                  </SelectContent>
                </Select>
                {getFieldError('workLocation')}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="shiftTiming" className="text-xs font-medium text-gray-600 uppercase">SHIFT TIMING</Label>
                <Select
                  value={formData.shiftTiming}
                  onValueChange={(value) => handleInputChange("shiftTiming", value)}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select Shift" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="9:00 AM - 6:00 PM">9:00 AM - 6:00 PM</SelectItem>
                    <SelectItem value="10:00 AM - 7:00 PM">10:00 AM - 7:00 PM</SelectItem>
                    <SelectItem value="6:00 AM - 3:00 PM">6:00 AM - 3:00 PM</SelectItem>
                    <SelectItem value="3:00 PM - 12:00 AM">3:00 PM - 12:00 AM</SelectItem>
                    <SelectItem value="12:00 AM - 9:00 AM">12:00 AM - 9:00 AM</SelectItem>
                    <SelectItem value="Flexible">Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="salary" className="text-xs font-medium text-gray-600 uppercase">SALARY</Label>
                <Input
                  id="salary"
                  value={formData.salary}
                  onChange={(e) => handleInputChange("salary", e.target.value)}
                  placeholder="Enter salary amount"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="bankAccountNumber" className="text-xs font-medium text-gray-600 uppercase">BANK ACCOUNT NUMBER</Label>
                <Input
                  id="bankAccountNumber"
                  value={formData.bankAccountNumber}
                  onChange={(e) => handleInputChange("bankAccountNumber", e.target.value)}
                  placeholder="Enter account number"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="ifscCode" className="text-xs font-medium text-gray-600 uppercase">IFSC CODE</Label>
                <Input
                  id="ifscCode"
                  value={formData.ifscCode}
                  onChange={(e) => handleInputChange("ifscCode", e.target.value)}
                  placeholder="Enter IFSC code"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="pfNumber" className="text-xs font-medium text-gray-600 uppercase">PF NUMBER</Label>
                <Input
                  id="pfNumber"
                  value={formData.pfNumber}
                  onChange={(e) => handleInputChange("pfNumber", e.target.value)}
                  placeholder="Enter PF number"
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="esiNumber" className="text-xs font-medium text-gray-600 uppercase">ESI NUMBER</Label>
                <Input
                  id="esiNumber"
                  value={formData.esiNumber}
                  onChange={(e) => handleInputChange("esiNumber", e.target.value)}
                  placeholder="Enter ESI number"
                  className="h-11"
                />
              </div>
            </div>

            {/* Remarks */}
            <div className="space-y-2">
              <Label htmlFor="remarks" className="text-xs font-medium text-gray-600 uppercase">REMARKS</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => handleInputChange("remarks", e.target.value)}
                placeholder="Additional notes..."
                rows={3}
                className="resize-none"
              />
            </div>
          </div>
        )}

        {/* DOCUMENTS Tab */}
        {activeTab === 'documents' && (
          <div className="space-y-6 p-2">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Document Upload</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {renderDocumentUpload("aadharCard", "AADHAR CARD")}
                {renderDocumentUpload("panCard", "PAN CARD")}
                {renderDocumentUpload("passport", "PASSPORT")}
              </div>
              
              <div className="space-y-4">
                {renderDocumentUpload("drivingLicense", "DRIVING LICENSE")}
                {renderDocumentUpload("educationCertificate", "EDUCATION CERTIFICATE")}
                {renderDocumentUpload("experienceCertificate", "EXPERIENCE CERTIFICATE")}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fixed Footer - Always Visible Outside Scroll Area */}
      <div className="border-t bg-gray-50/50 px-6 py-4 flex justify-end items-center gap-3 shrink-0 mt-auto">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
          className="min-w-24 bg-red-100 hover:bg-red-200 text-red-700"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="min-w-32 bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEditing ? "Update Employee" : "Create Employee"}
        </Button>
      </div>
    </>
  );
}