import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { 
  Key, 
  ExternalLink, 
  CheckCircle, 
  AlertTriangle, 
  Copy,
  Eye,
  EyeOff,
  MapPin,
  Route,
  Navigation
} from 'lucide-react';
import { getGoogleMapsApiKey, setGoogleMapsApiKey, isGoogleMapsConfigured } from '../utils/environment';

export function GoogleMapsSetup() {
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isTestingApi, setIsTestingApi] = useState(false);

  const currentApiKey = getGoogleMapsApiKey();
  const hasValidApiKey = isGoogleMapsConfigured();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const saveApiKey = () => {
    if (apiKeyInput.trim()) {
      setGoogleMapsApiKey(apiKeyInput.trim());
      alert('✅ API Key saved successfully! The page will reload to apply changes.');
      window.location.reload();
    }
  };

  const testApiKey = async () => {
    setIsTestingApi(true);
    try {
      const testKey = apiKeyInput || currentApiKey;
      if (!testKey) {
        alert('❌ No API key to test');
        return;
      }

      // Test the API key with a simple geocoding request
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=Mumbai,India&key=${testKey}`
      );
      const data = await response.json();
      
      if (data.status === 'OK') {
        alert('✅ API Key is working correctly!');
        if (apiKeyInput.trim() && apiKeyInput !== currentApiKey) {
          const shouldSave = confirm('API Key is valid! Would you like to save it?');
          if (shouldSave) {
            saveApiKey();
          }
        }
      } else {
        alert(`❌ API Key test failed: ${data.status}\n${data.error_message || 'Unknown error'}`);
      }
    } catch (error) {
      alert(`❌ API Key test failed: ${error}`);
    } finally {
      setIsTestingApi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight gradient-text">
          🗺️ Google Maps API Setup
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure Google Maps API for real GPS tracking and location services
        </p>
      </div>

      {/* Current Status */}
      <Card className="glass-card border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            API Key Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            {hasValidApiKey ? (
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-green-700 font-medium">API Key Configured</span>
                <Badge className="bg-green-100 text-green-700 border-green-200">Active</Badge>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <span className="text-yellow-700 font-medium">API Key Not Configured</span>
                <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Required</Badge>
              </div>
            )}
          </div>

          {hasValidApiKey && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Current API Key:</span>
                {showApiKey ? (
                  <code className="text-sm bg-white px-2 py-1 rounded border">
                    {currentApiKey}
                  </code>
                ) : (
                  <code className="text-sm bg-white px-2 py-1 rounded border">
                    {'•'.repeat(30)}...{currentApiKey?.slice(-4)}
                  </code>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="h-7 w-7 p-0"
                >
                  {showApiKey ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(currentApiKey || '')}
                  className="h-7 w-7 p-0"
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Features Available */}
      <Card className="glass-card border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            GPS Tracking Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-lg border ${hasValidApiKey ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className={`h-4 w-4 ${hasValidApiKey ? 'text-green-600' : 'text-gray-400'}`} />
                <span className={`font-medium ${hasValidApiKey ? 'text-green-700' : 'text-gray-500'}`}>
                  Real Geocoding
                </span>
              </div>
              <p className="text-sm text-gray-600">
                Convert addresses to coordinates and vice versa
              </p>
            </div>

            <div className={`p-4 rounded-lg border ${hasValidApiKey ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                <Route className={`h-4 w-4 ${hasValidApiKey ? 'text-green-600' : 'text-gray-400'}`} />
                <span className={`font-medium ${hasValidApiKey ? 'text-green-700' : 'text-gray-500'}`}>
                  Route Planning
                </span>
              </div>
              <p className="text-sm text-gray-600">
                Calculate optimal routes between load/unload points
              </p>
            </div>

            <div className={`p-4 rounded-lg border ${hasValidApiKey ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                <Navigation className={`h-4 w-4 ${hasValidApiKey ? 'text-green-600' : 'text-gray-400'}`} />
                <span className={`font-medium ${hasValidApiKey ? 'text-green-700' : 'text-gray-500'}`}>
                  Live Tracking
                </span>
              </div>
              <p className="text-sm text-gray-600">
                Track vehicles with realistic movement simulation
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      <Card className="glass-card border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ExternalLink className="h-5 w-5" />
            Setup Instructions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-blue-200 bg-blue-50">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Important:</strong> To enable real GPS tracking with Google Maps, you need to set up a Google Maps API key.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-medium">Step 1: Get Google Maps API Key</h4>
              <p className="text-sm text-gray-600 mt-1">
                Visit Google Cloud Console and create a new API key with Google Maps Platform enabled.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => window.open('https://console.cloud.google.com/google/maps-apis/overview', '_blank')}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Google Cloud Console
              </Button>
            </div>

            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-medium">Step 2: Enable Required APIs</h4>
              <p className="text-sm text-gray-600 mt-1">
                Enable these APIs in your Google Cloud project:
              </p>
              <ul className="text-sm text-gray-600 mt-2 space-y-1">
                <li>• Geocoding API</li>
                <li>• Directions API</li>
                <li>• Maps JavaScript API</li>
                <li>• Static Maps API</li>
              </ul>
            </div>

            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-medium">Step 3: Configure API Key</h4>
              <p className="text-sm text-gray-600 mt-1">
                You can configure your API key in two ways:
              </p>
              <div className="mt-2 space-y-2">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="font-medium text-blue-800 text-sm">Option A: Use the form above ⬆️</p>
                  <p className="text-xs text-blue-600">Enter your API key in the test form above and click "Save API Key"</p>
                </div>
                
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <p className="font-medium text-gray-800 text-sm">Option B: Environment Variable</p>
                  <div className="mt-1 p-2 bg-gray-900 text-green-400 rounded font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span>REACT_APP_GOOGLE_MAPS_API_KEY=your_api_key_here</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard('REACT_APP_GOOGLE_MAPS_API_KEY=your_api_key_here')}
                        className="h-5 w-5 p-0 text-gray-400 hover:text-white"
                      >
                        <Copy className="h-2 w-2" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Add to .env file and restart the application
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test API Key */}
      <Card className="glass-card border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Test API Key
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            Test your Google Maps API key to ensure it's working correctly.
          </p>

          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter your Google Maps API key"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              {apiKeyInput.trim() && (
                <Button
                  onClick={saveApiKey}
                  className="bg-gradient-to-r from-green-600 to-blue-600"
                >
                  Save API Key
                </Button>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={testApiKey}
                disabled={isTestingApi || (!hasValidApiKey && !apiKeyInput)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 flex-1"
              >
                {isTestingApi ? 'Testing...' : 'Test API Key'}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-gray-500">
              {apiKeyInput ? 'Will test the entered API key' : hasValidApiKey ? 'Will test the configured API key' : 'Enter an API key to test'}
            </p>
            
            {hasValidApiKey && (
              <div className="p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700">
                ✅ API Key is currently configured and stored locally
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Without API Key Notice */}
      {!hasValidApiKey && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Currently Running in Fallback Mode:</strong> GPS tracking is using fallback coordinates for major Indian cities. 
            Configure Google Maps API for accurate geocoding and routing.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}