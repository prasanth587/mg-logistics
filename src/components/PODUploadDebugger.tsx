import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { StorageService } from '../utils/firebase/storage';
import { toast } from 'sonner@2.0.3';
import { 
  Upload, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  FileText,
  Camera,
  AlertTriangle 
} from 'lucide-react';

export function PODUploadDebugger() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState<Array<{
    fileName: string;
    status: 'success' | 'error';
    message: string;
    downloadURL?: string;
    firebasePath?: string;
    error?: any;
  }>>([]);
  const [testTripCode, setTestTripCode] = useState(`TEST-${Date.now()}`);

  // Test Firebase Storage Connection
  const testStorageConnection = async () => {
    try {
      setIsUploading(true);
      toast.info('Testing Firebase Storage connection...');
      
      const result = await StorageService.testConnection();
      
      if (result.success) {
        toast.success('✅ Firebase Storage connection successful!');
        setUploadResults(prev => [...prev, {
          fileName: 'CONNECTION_TEST',
          status: 'success',
          message: result.message,
          downloadURL: result.details?.downloadURL
        }]);
      } else {
        toast.error('❌ Firebase Storage connection failed!');
        setUploadResults(prev => [...prev, {
          fileName: 'CONNECTION_TEST',
          status: 'error',
          message: result.message,
          error: result.details
        }]);
      }
    } catch (error: any) {
      console.error('Connection test error:', error);
      toast.error(`Connection test failed: ${error.message}`);
      setUploadResults(prev => [...prev, {
        fileName: 'CONNECTION_TEST',
        status: 'error',
        message: error.message,
        error: error
      }]);
    } finally {
      setIsUploading(false);
    }
  };

  // Test POD Document Upload
  const testPODUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const fileArray = Array.from(files);
    const results: any[] = [];

    try {
      toast.info(`Testing upload of ${fileArray.length} POD document(s)...`);

      for (const file of fileArray) {
        console.log(`🧪 Testing POD upload: ${file.name}`);
        
        try {
          // Validate file size (50MB limit for POD)
          if (file.size > 50 * 1024 * 1024) {
            throw new Error(`File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB (max 50MB)`);
          }

          // Generate POD path exactly like CloseTripModal
          const timestamp = new Date().getTime();
          const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
          const firebasePath = `trip-documents/${testTripCode}/pod/${timestamp}_${sanitizedFileName}`;

          console.log(`📁 POD Upload Path: ${firebasePath}`);
          console.log(`📄 File Details:`, {
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
          });

          // Upload to Firebase Storage
          const downloadURL = await StorageService.uploadFile(file, firebasePath);

          console.log(`✅ POD Upload Success:`, {
            fileName: file.name,
            firebasePath: firebasePath,
            downloadURL: downloadURL
          });

          results.push({
            fileName: file.name,
            status: 'success',
            message: 'POD document uploaded successfully',
            downloadURL: downloadURL,
            firebasePath: firebasePath
          });

          toast.success(`✅ ${file.name} uploaded successfully!`);

        } catch (error: any) {
          console.error(`❌ POD Upload Failed: ${file.name}`, error);
          
          results.push({
            fileName: file.name,
            status: 'error',
            message: error.message || 'Upload failed',
            error: {
              code: error.code,
              message: error.message,
              stack: error.stack
            }
          });

          toast.error(`❌ ${file.name}: ${error.message}`);
        }
      }

      // Test listing files in the trip-documents folder
      try {
        console.log(`📂 Testing file listing for trip: ${testTripCode}`);
        const tripPath = `trip-documents/${testTripCode}`;
        const listedFiles = await StorageService.listFiles(tripPath);
        
        console.log(`📂 Files found in ${tripPath}:`, listedFiles);
        
        results.push({
          fileName: 'FILE_LISTING_TEST',
          status: 'success',
          message: `Found ${listedFiles.length} files in trip folder`,
          downloadURL: `${listedFiles.length} files listed`
        });

      } catch (listError: any) {
        console.warn('File listing test failed:', listError);
        results.push({
          fileName: 'FILE_LISTING_TEST',
          status: 'error',
          message: `File listing failed: ${listError.message}`,
          error: listError
        });
      }

    } catch (error: any) {
      console.error('POD Upload process failed:', error);
      toast.error(`Upload process failed: ${error.message}`);
    } finally {
      setUploadResults(prev => [...prev, ...results]);
      setIsUploading(false);
    }
  };

  // Clear results
  const clearResults = () => {
    setUploadResults([]);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            POD Upload Debugger
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Test POD document uploads to identify Firebase Storage issues
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Test Trip Code */}
          <div>
            <Label htmlFor="testTripCode">Test Trip Code</Label>
            <Input
              id="testTripCode"
              value={testTripCode}
              onChange={(e) => setTestTripCode(e.target.value)}
              placeholder="Enter test trip code"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              onClick={testStorageConnection}
              disabled={isUploading}
              variant="outline"
            >
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
              Test Connection
            </Button>

            <Button 
              onClick={clearResults}
              variant="outline"
            >
              Clear Results
            </Button>
          </div>

          {/* File Upload */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <input
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              onChange={(e) => testPODUpload(e.target.files)}
              className="hidden"
              id="pod-file-upload"
              disabled={isUploading}
            />
            <label 
              htmlFor="pod-file-upload" 
              className="cursor-pointer flex flex-col items-center gap-2"
            >
              <Upload className="h-8 w-8 text-gray-500" />
              <div className="text-center">
                <div className="font-medium">Upload POD Documents</div>
                <div className="text-sm text-gray-500">
                  Click to select files or drag and drop
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Images, PDF, Word documents (max 50MB each)
                </div>
              </div>
            </label>
          </div>

          {isUploading && (
            <div className="flex items-center justify-center p-4 bg-blue-50 rounded-lg">
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              <span>Testing upload...</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload Results */}
      {uploadResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Test Results ({uploadResults.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {uploadResults.map((result, index) => (
                <div 
                  key={index}
                  className={`p-4 rounded-lg border ${
                    result.status === 'success' 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {result.status === 'success' ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <div>
                        <div className="font-medium">{result.fileName}</div>
                        <div className="text-sm text-gray-600">{result.message}</div>
                      </div>
                    </div>
                    <Badge variant={result.status === 'success' ? 'default' : 'destructive'}>
                      {result.status}
                    </Badge>
                  </div>

                  {result.downloadURL && (
                    <div className="mt-2 text-xs text-gray-500">
                      <strong>Download URL:</strong> {result.downloadURL.substring(0, 80)}...
                    </div>
                  )}

                  {result.firebasePath && (
                    <div className="mt-1 text-xs text-gray-500">
                      <strong>Firebase Path:</strong> {result.firebasePath}
                    </div>
                  )}

                  {result.error && (
                    <div className="mt-2 p-2 bg-red-100 rounded text-xs">
                      <strong>Error Details:</strong>
                      <pre className="mt-1 whitespace-pre-wrap">
                        {JSON.stringify(result.error, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Debugging Instructions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>1. Test Connection:</strong> Click "Test Connection" to verify Firebase Storage is working</p>
            <p><strong>2. Upload Test Files:</strong> Select POD documents to test the exact same upload process as CloseTripModal</p>
            <p><strong>3. Check Firebase Console:</strong> Go to Firebase Console → Storage to see if files appear</p>
            <p><strong>4. Review Results:</strong> Check the test results for any error messages or authentication issues</p>
            <p><strong>5. Check Browser Console:</strong> Open browser dev tools to see detailed upload logs</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}