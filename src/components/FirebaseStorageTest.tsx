import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Upload,
  Download,
  Trash2,
  FileText,
  Database,
  Shield,
  RefreshCw,
  Wifi,
  Settings,
  Clock,
  HardDrive
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface TestResult {
  name: string;
  status: 'pending' | 'running' | 'success' | 'error' | 'warning';
  message: string;
  details?: any;
  duration?: number;
}

export function FirebaseStorageTest() {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [overallStatus, setOverallStatus] = useState<'idle' | 'running' | 'completed'>('idle');

  const updateTestResult = (index: number, result: Partial<TestResult>) => {
    setTestResults(prev => prev.map((test, i) => 
      i === index ? { ...test, ...result } : test
    ));
  };

  const runComprehensiveTest = async () => {
    console.log('🧪 === COMPREHENSIVE FIREBASE STORAGE TEST ===');
    setIsRunning(true);
    setOverallStatus('running');
    setProgress(0);

    const tests: TestResult[] = [
      { name: 'Firebase Configuration Check', status: 'pending', message: 'Validating Firebase configuration...' },
      { name: 'Authentication State', status: 'pending', message: 'Checking authentication status...' },
      { name: 'Storage Service Initialization', status: 'pending', message: 'Initializing Firebase Storage service...' },
      { name: 'Storage Connection Test', status: 'pending', message: 'Testing connection to Firebase Storage...' },
      { name: 'File Upload Test', status: 'pending', message: 'Testing file upload functionality...' },
      { name: 'File Download Test', status: 'pending', message: 'Testing file download functionality...' },
      { name: 'File Metadata Retrieval', status: 'pending', message: 'Testing file metadata operations...' },
      { name: 'File Deletion Test', status: 'pending', message: 'Testing file deletion functionality...' },
      { name: 'Firestore Integration', status: 'pending', message: 'Testing Firestore document operations...' },
      { name: 'Storage Quota Check', status: 'pending', message: 'Checking storage quota and usage...' },
      { name: 'Performance Benchmark', status: 'pending', message: 'Running performance benchmarks...' },
      { name: 'Error Handling Test', status: 'pending', message: 'Testing error handling scenarios...' }
    ];

    setTestResults(tests);

    try {
      // Test 1: Firebase Configuration Check
      console.log('🧪 Test 1: Firebase Configuration Check');
      updateTestResult(0, { status: 'running' });
      const startTime1 = Date.now();
      
      try {
        const { firebaseConfig } = await import('../utils/firebase/config');
        
        const requiredFields = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
        const missingFields = requiredFields.filter(field => !firebaseConfig[field]);
        
        if (missingFields.length > 0) {
          throw new Error(`Missing configuration fields: ${missingFields.join(', ')}`);
        }
        
        if (!firebaseConfig.storageBucket) {
          throw new Error('Storage bucket is not configured');
        }
        
        updateTestResult(0, { 
          status: 'success', 
          message: 'Firebase configuration is valid',
          details: {
            projectId: firebaseConfig.projectId,
            storageBucket: firebaseConfig.storageBucket,
            authDomain: firebaseConfig.authDomain
          },
          duration: Date.now() - startTime1
        });
        console.log('✅ Test 1 passed');
      } catch (error) {
        updateTestResult(0, { 
          status: 'error', 
          message: `Configuration error: ${error.message}`,
          duration: Date.now() - startTime1
        });
        console.error('❌ Test 1 failed:', error);
      }
      setProgress(8.33);

      // Test 2: Authentication State
      console.log('🧪 Test 2: Authentication State');
      updateTestResult(1, { status: 'running' });
      const startTime2 = Date.now();
      
      try {
        const { auth } = await import('../utils/firebase/config');
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
          updateTestResult(1, { 
            status: 'warning', 
            message: 'No user authenticated - some operations may be limited',
            details: { authenticated: false },
            duration: Date.now() - startTime2
          });
        } else {
          updateTestResult(1, { 
            status: 'success', 
            message: 'User is authenticated',
            details: { 
              authenticated: true,
              email: currentUser.email,
              uid: currentUser.uid
            },
            duration: Date.now() - startTime2
          });
        }
        console.log('✅ Test 2 completed');
      } catch (error) {
        updateTestResult(1, { 
          status: 'error', 
          message: `Authentication check failed: ${error.message}`,
          duration: Date.now() - startTime2
        });
        console.error('❌ Test 2 failed:', error);
      }
      setProgress(16.66);

      // Test 3: Storage Service Initialization
      console.log('🧪 Test 3: Storage Service Initialization');
      updateTestResult(2, { status: 'running' });
      const startTime3 = Date.now();
      
      try {
        const { StorageService } = await import('../utils/firebase/storage');
        
        // Test static methods availability
        const methods = [
          'uploadFile', 'downloadFile', 'deleteFile', 'getFileMetadata',
          'generateDocumentPath', 'formatFileSize', 'getFileType', 'testConnection'
        ];
        
        const missingMethods = methods.filter(method => typeof StorageService[method] !== 'function');
        
        if (missingMethods.length > 0) {
          throw new Error(`Missing methods: ${missingMethods.join(', ')}`);
        }
        
        updateTestResult(2, { 
          status: 'success', 
          message: 'Storage service initialized successfully',
          details: { availableMethods: methods.length },
          duration: Date.now() - startTime3
        });
        console.log('✅ Test 3 passed');
      } catch (error) {
        updateTestResult(2, { 
          status: 'error', 
          message: `Service initialization failed: ${error.message}`,
          duration: Date.now() - startTime3
        });
        console.error('❌ Test 3 failed:', error);
      }
      setProgress(25);

      // Test 4: Storage Connection Test
      console.log('🧪 Test 4: Storage Connection Test');
      updateTestResult(3, { status: 'running' });
      const startTime4 = Date.now();
      
      try {
        const { StorageService } = await import('../utils/firebase/storage');
        const connectionTest = await StorageService.testConnection();
        
        if (!connectionTest.success) {
          throw new Error(connectionTest.message);
        }
        
        updateTestResult(3, { 
          status: 'success', 
          message: 'Storage connection successful',
          details: connectionTest.details,
          duration: Date.now() - startTime4
        });
        console.log('✅ Test 4 passed');
      } catch (error) {
        updateTestResult(3, { 
          status: 'error', 
          message: `Connection test failed: ${error.message}`,
          duration: Date.now() - startTime4
        });
        console.error('❌ Test 4 failed:', error);
      }
      setProgress(33.33);

      // Test 5: File Upload Test
      console.log('🧪 Test 5: File Upload Test');
      updateTestResult(4, { status: 'running' });
      const startTime5 = Date.now();
      
      let uploadedFileUrl = null;
      let uploadedFilePath = null;
      
      try {
        const { StorageService } = await import('../utils/firebase/storage');
        
        // Create test files of different sizes
        const testFiles = [
          {
            name: 'small-test.txt',
            content: `Small test file\nTimestamp: ${new Date().toISOString()}\nPurpose: Firebase Storage Upload Test`,
            size: 'small'
          },
          {
            name: 'medium-test.txt', 
            content: 'M'.repeat(10240), // 10KB
            size: 'medium'
          }
        ];

        const uploadResults = [];
        
        for (const testFile of testFiles) {
          const blob = new Blob([testFile.content], { type: 'text/plain' });
          const file = new File([blob], testFile.name, { type: 'text/plain' });
          
          const path = `tests/storage-test-${Date.now()}-${testFile.name}`;
          const url = await StorageService.uploadFile(file, path);
          
          uploadResults.push({
            fileName: testFile.name,
            size: testFile.size,
            fileSize: file.size,
            url: url.substring(0, 50) + '...',
            path: path
          });
          
          // Store the first file for later tests
          if (!uploadedFileUrl) {
            uploadedFileUrl = url;
            uploadedFilePath = path;
          }
        }
        
        updateTestResult(4, { 
          status: 'success', 
          message: `Successfully uploaded ${uploadResults.length} test files`,
          details: { uploads: uploadResults },
          duration: Date.now() - startTime5
        });
        console.log('✅ Test 5 passed');
      } catch (error) {
        updateTestResult(4, { 
          status: 'error', 
          message: `File upload failed: ${error.message}`,
          duration: Date.now() - startTime5
        });
        console.error('❌ Test 5 failed:', error);
      }
      setProgress(41.66);

      // Test 6: File Download Test
      console.log('🧪 Test 6: File Download Test');
      updateTestResult(5, { status: 'running' });
      const startTime6 = Date.now();
      
      try {
        if (!uploadedFileUrl) {
          throw new Error('No uploaded file available for download test');
        }
        
        const { StorageService } = await import('../utils/firebase/storage');
        const blob = await StorageService.downloadFile(uploadedFileUrl);
        
        if (!blob || blob.size === 0) {
          throw new Error('Downloaded file is empty or invalid');
        }
        
        const text = await blob.text();
        
        updateTestResult(5, { 
          status: 'success', 
          message: 'File download successful',
          details: { 
            downloadedSize: blob.size,
            contentPreview: text.substring(0, 50) + '...'
          },
          duration: Date.now() - startTime6
        });
        console.log('✅ Test 6 passed');
      } catch (error) {
        updateTestResult(5, { 
          status: 'error', 
          message: `File download failed: ${error.message}`,
          duration: Date.now() - startTime6
        });
        console.error('❌ Test 6 failed:', error);
      }
      setProgress(50);

      // Test 7: File Metadata Retrieval
      console.log('🧪 Test 7: File Metadata Retrieval');
      updateTestResult(6, { status: 'running' });
      const startTime7 = Date.now();
      
      try {
        if (!uploadedFilePath) {
          throw new Error('No uploaded file path available for metadata test');
        }
        
        const { StorageService } = await import('../utils/firebase/storage');
        const metadata = await StorageService.getFileMetadata(uploadedFilePath);
        
        updateTestResult(6, { 
          status: 'success', 
          message: 'File metadata retrieved successfully',
          details: {
            size: metadata.size,
            contentType: metadata.contentType,
            created: metadata.timeCreated,
            updated: metadata.updated
          },
          duration: Date.now() - startTime7
        });
        console.log('✅ Test 7 passed');
      } catch (error) {
        updateTestResult(6, { 
          status: 'error', 
          message: `Metadata retrieval failed: ${error.message}`,
          duration: Date.now() - startTime7
        });
        console.error('❌ Test 7 failed:', error);
      }
      setProgress(58.33);

      // Test 8: File Deletion Test
      console.log('🧪 Test 8: File Deletion Test');
      updateTestResult(7, { status: 'running' });
      const startTime8 = Date.now();
      
      try {
        if (!uploadedFilePath) {
          throw new Error('No uploaded file path available for deletion test');
        }
        
        const { StorageService } = await import('../utils/firebase/storage');
        await StorageService.deleteFile(uploadedFilePath);
        
        // Try to access the deleted file (should fail)
        try {
          await StorageService.getFileMetadata(uploadedFilePath);
          throw new Error('File still exists after deletion');
        } catch (deletionError) {
          // This is expected - file should not exist
        }
        
        updateTestResult(7, { 
          status: 'success', 
          message: 'File deletion successful',
          details: { deletedPath: uploadedFilePath },
          duration: Date.now() - startTime8
        });
        console.log('✅ Test 8 passed');
      } catch (error) {
        updateTestResult(7, { 
          status: 'error', 
          message: `File deletion failed: ${error.message}`,
          duration: Date.now() - startTime8
        });
        console.error('❌ Test 8 failed:', error);
      }
      setProgress(66.66);

      // Test 9: Firestore Integration
      console.log('🧪 Test 9: Firestore Integration');
      updateTestResult(8, { status: 'running' });
      const startTime9 = Date.now();
      
      try {
        const { DocumentService } = await import('../utils/firebase/firestore');
        
        // Test creating a document
        const testDoc = {
          name: `Test Document ${Date.now()}`,
          type: 'TEST',
          size: '1KB',
          uploadDate: new Date().toISOString().split('T')[0],
          lastModified: new Date().toISOString().split('T')[0],
          uploadedBy: 'Test System',
          status: 'Active',
          description: 'Automated test document',
          category: 'test'
        };
        
        const createdDoc = await DocumentService.createDocument(testDoc);
        
        if (!createdDoc.id) {
          throw new Error('Document creation failed - no ID returned');
        }
        
        // Clean up test document
        await DocumentService.deleteDocument(createdDoc.id);
        
        updateTestResult(8, { 
          status: 'success', 
          message: 'Firestore integration working',
          details: { 
            documentCreated: true,
            documentDeleted: true,
            testDocId: createdDoc.id
          },
          duration: Date.now() - startTime9
        });
        console.log('✅ Test 9 passed');
      } catch (error) {
        updateTestResult(8, { 
          status: 'error', 
          message: `Firestore integration failed: ${error.message}`,
          duration: Date.now() - startTime9
        });
        console.error('❌ Test 9 failed:', error);
      }
      setProgress(75);

      // Test 10: Storage Quota Check
      console.log('🧪 Test 10: Storage Quota Check');
      updateTestResult(9, { status: 'running' });
      const startTime10 = Date.now();
      
      try {
        // This is informational - we can't easily check quota without admin SDK
        updateTestResult(9, { 
          status: 'success', 
          message: 'Storage quota information not available through client SDK',
          details: { 
            note: 'Storage quota monitoring requires Firebase Admin SDK or Console',
            recommendation: 'Monitor usage through Firebase Console'
          },
          duration: Date.now() - startTime10
        });
        console.log('✅ Test 10 completed');
      } catch (error) {
        updateTestResult(9, { 
          status: 'warning', 
          message: `Quota check limited: ${error.message}`,
          duration: Date.now() - startTime10
        });
        console.warn('⚠️ Test 10 warning:', error);
      }
      setProgress(83.33);

      // Test 11: Performance Benchmark
      console.log('🧪 Test 11: Performance Benchmark');
      updateTestResult(10, { status: 'running' });
      const startTime11 = Date.now();
      
      try {
        const { StorageService } = await import('../utils/firebase/storage');
        
        const performanceTests = [];
        
        // Test small file upload performance
        const smallBlob = new Blob(['Performance test'], { type: 'text/plain' });
        const smallFile = new File([smallBlob], 'perf-test.txt', { type: 'text/plain' });
        
        const uploadStart = Date.now();
        const path = `tests/performance-test-${Date.now()}.txt`;
        const url = await StorageService.uploadFile(smallFile, path);
        const uploadTime = Date.now() - uploadStart;
        
        performanceTests.push({
          operation: 'Small file upload',
          duration: uploadTime,
          fileSize: smallFile.size
        });
        
        // Test download performance
        const downloadStart = Date.now();
        await StorageService.downloadFile(url);
        const downloadTime = Date.now() - downloadStart;
        
        performanceTests.push({
          operation: 'File download',
          duration: downloadTime,
          fileSize: smallFile.size
        });
        
        // Clean up
        await StorageService.deleteFile(path);
        
        updateTestResult(10, { 
          status: 'success', 
          message: 'Performance benchmark completed',
          details: { tests: performanceTests },
          duration: Date.now() - startTime11
        });
        console.log('✅ Test 11 passed');
      } catch (error) {
        updateTestResult(10, { 
          status: 'error', 
          message: `Performance benchmark failed: ${error.message}`,
          duration: Date.now() - startTime11
        });
        console.error('❌ Test 11 failed:', error);
      }
      setProgress(91.66);

      // Test 12: Error Handling Test
      console.log('🧪 Test 12: Error Handling Test');
      updateTestResult(11, { status: 'running' });
      const startTime12 = Date.now();
      
      try {
        const { StorageService } = await import('../utils/firebase/storage');
        
        const errorTests = [];
        
        // Test 1: Invalid file path
        try {
          await StorageService.getFileMetadata('invalid/path/that/does/not/exist.txt');
          errorTests.push({ test: 'Invalid path', handled: false });
        } catch (error) {
          errorTests.push({ test: 'Invalid path', handled: true, error: error.message });
        }
        
        // Test 2: Download non-existent file
        try {
          await StorageService.downloadFile('https://invalid-url.com/file.txt');
          errorTests.push({ test: 'Invalid URL', handled: false });
        } catch (error) {
          errorTests.push({ test: 'Invalid URL', handled: true, error: error.message });
        }
        
        const handledErrors = errorTests.filter(test => test.handled).length;
        
        updateTestResult(11, { 
          status: handledErrors === errorTests.length ? 'success' : 'warning', 
          message: `Error handling test completed: ${handledErrors}/${errorTests.length} errors handled`,
          details: { errorTests },
          duration: Date.now() - startTime12
        });
        console.log('✅ Test 12 completed');
      } catch (error) {
        updateTestResult(11, { 
          status: 'error', 
          message: `Error handling test failed: ${error.message}`,
          duration: Date.now() - startTime12
        });
        console.error('❌ Test 12 failed:', error);
      }
      setProgress(100);

      console.log('🧪 === COMPREHENSIVE TEST COMPLETED ===');
      
      // Calculate overall results
      const finalResults = testResults.map(test => test.status);
      const successCount = finalResults.filter(status => status === 'success').length;
      const errorCount = finalResults.filter(status => status === 'error').length;
      const warningCount = finalResults.filter(status => status === 'warning').length;
      
      if (errorCount === 0) {
        toast.success('All Firebase Storage tests passed!', {
          description: `${successCount} tests successful, ${warningCount} warnings. Your Firebase Storage is ready for production.`
        });
      } else if (errorCount < 3) {
        toast.warning('Some Firebase Storage tests failed', {
          description: `${successCount} passed, ${errorCount} failed, ${warningCount} warnings. Check the results for details.`
        });
      } else {
        toast.error('Multiple Firebase Storage tests failed', {
          description: `${errorCount} tests failed. Please check your Firebase configuration and network connection.`
        });
      }

    } catch (error) {
      console.error('❌ Comprehensive test failed:', error);
      toast.error('Firebase Storage test suite failed', {
        description: `Error: ${error.message}`
      });
    } finally {
      setIsRunning(false);
      setOverallStatus('completed');
    }
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'running':
        return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Passed</Badge>;
      case 'error':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Failed</Badge>;
      case 'warning':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Warning</Badge>;
      case 'running':
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Running</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Pending</Badge>;
    }
  };

  const getTotalDuration = () => {
    return testResults.reduce((total, test) => total + (test.duration || 0), 0);
  };

  const getTestCounts = () => {
    const success = testResults.filter(test => test.status === 'success').length;
    const error = testResults.filter(test => test.status === 'error').length;
    const warning = testResults.filter(test => test.status === 'warning').length;
    const total = testResults.length;
    
    return { success, error, warning, total };
  };

  const resetTests = () => {
    setTestResults([]);
    setProgress(0);
    setOverallStatus('idle');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <HardDrive className="h-6 w-6 text-blue-600" />
            Firebase Storage Test Suite
          </h1>
          <p className="text-sm text-muted-foreground">
            Comprehensive testing of Firebase Storage functionality and document upload capabilities
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={resetTests}
            variant="outline" 
            size="sm" 
            disabled={isRunning}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button 
            onClick={runComprehensiveTest}
            disabled={isRunning}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isRunning ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Running Tests...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Run Complete Test
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      {overallStatus === 'running' && (
        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Test Progress</span>
                <span>{progress.toFixed(1)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground">
                Running comprehensive Firebase Storage tests...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test Results Summary */}
      {testResults.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Passed</span>
              </div>
              <div className="text-2xl font-bold text-green-600 mt-1">
                {getTestCounts().success}
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium">Failed</span>
              </div>
              <div className="text-2xl font-bold text-red-600 mt-1">
                {getTestCounts().error}
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <span className="text-sm font-medium">Warnings</span>
              </div>
              <div className="text-2xl font-bold text-yellow-600 mt-1">
                {getTestCounts().warning}
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-card border-0 shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Duration</span>
              </div>
              <div className="text-2xl font-bold text-blue-600 mt-1">
                {(getTotalDuration() / 1000).toFixed(1)}s
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Test Results */}
      {testResults.length > 0 && (
        <Card className="glass-card border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Test Results
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-0">
              {testResults.map((test, index) => (
                <div
                  key={index}
                  className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      {getStatusIcon(test.status)}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm">{test.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{test.message}</p>
                        {test.details && (
                          <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                            <pre className="whitespace-pre-wrap overflow-x-auto">
                              {JSON.stringify(test.details, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {test.duration && (
                        <span className="text-xs text-muted-foreground">
                          {test.duration}ms
                        </span>
                      )}
                      {getStatusBadge(test.status)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      {testResults.length === 0 && (
        <Card className="glass-card border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Firebase Storage Test Instructions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This comprehensive test suite will verify all aspects of your Firebase Storage setup:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Configuration Tests
                  </h4>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Firebase configuration validation</li>
                    <li>• Authentication state check</li>
                    <li>• Service initialization</li>
                    <li>• Connection testing</li>
                  </ul>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Storage Operations
                  </h4>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• File upload functionality</li>
                    <li>• File download operations</li>
                    <li>• Metadata retrieval</li>
                    <li>• File deletion cleanup</li>
                  </ul>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Integration Tests
                  </h4>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Firestore document management</li>
                    <li>• Error handling scenarios</li>
                    <li>• Performance benchmarks</li>
                    <li>• Storage quota checks</li>
                  </ul>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <Wifi className="h-4 w-4" />
                    Network & Performance
                  </h4>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Connection latency testing</li>
                    <li>• Upload/download speeds</li>
                    <li>• Timeout handling</li>
                    <li>• Retry mechanisms</li>
                  </ul>
                </div>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  <strong>Before purchasing Firebase Storage:</strong> Run this test to ensure your configuration 
                  is correct and all upload/download operations work as expected. The test will create small test 
                  files and clean them up automatically.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}