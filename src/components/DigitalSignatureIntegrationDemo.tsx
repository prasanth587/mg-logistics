import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { 
  Signature, 
  FileText, 
  User, 
  Truck, 
  CheckCircle,
  AlertCircle,
  Settings,
  Download,
  Eye,
  Plus,
  BarChart3,
  Clock,
  Users,
  Building
} from 'lucide-react';
import { toast } from "sonner@2.0.3";

interface DigitalSignatureIntegrationDemoProps {
  user?: any;
}

export function DigitalSignatureIntegrationDemo({ user }: DigitalSignatureIntegrationDemoProps) {
  const [stats, setStats] = useState({
    totalSignatures: 0,
    documentsWithSignatures: 0,
    activeUsers: 0,
    systemStatus: 'online'
  });

  const [recentActivity, setRecentActivity] = useState([
    {
      id: 1,
      action: 'New signature created',
      user: user?.name || 'Demo User',
      timestamp: new Date().toISOString(),
      type: 'signature'
    },
    {
      id: 2,
      action: 'Trip challan signed',
      user: 'Driver Ravi Kumar',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      type: 'document'
    },
    {
      id: 3,
      action: 'Vendor agreement signed',
      user: 'Admin Singh',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      type: 'document'
    }
  ]);

  useEffect(() => {
    // Simulate loading stats from localStorage or API
    const loadStats = () => {
      try {
        const signatures = localStorage.getItem('mg_logistics_signatures');
        const signatureCount = signatures ? JSON.parse(signatures).length : 0;
        
        setStats({
          totalSignatures: signatureCount,
          documentsWithSignatures: Math.floor(signatureCount * 1.5),
          activeUsers: signatureCount > 0 ? Math.max(1, Math.floor(signatureCount / 2)) : 0,
          systemStatus: 'online'
        });
      } catch (error) {
        console.error('Error loading signature stats:', error);
      }
    };

    loadStats();
    
    // Refresh stats every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'signature':
        return <Signature className="h-4 w-4 text-blue-600" />;
      case 'document':
        return <FileText className="h-4 w-4 text-green-600" />;
      default:
        return <CheckCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const quickActions = [
    {
      title: 'Create Signature',
      description: 'Add a new digital signature',
      icon: <Plus className="h-5 w-5" />,
      action: () => {
        toast.info('Navigate to Digital Signatures section to create signatures');
      },
      color: 'bg-blue-100 text-blue-700 border-blue-200'
    },
    {
      title: 'View Documents',
      description: 'Browse signed documents',
      icon: <Eye className="h-5 w-5" />,
      action: () => {
        toast.info('Navigate to Enhanced Challan section to view documents');
      },
      color: 'bg-green-100 text-green-700 border-green-200'
    },
    {
      title: 'Manage Users',
      description: 'User signature settings',
      icon: <Settings className="h-5 w-5" />,
      action: () => {
        toast.info('Navigate to Signature Management for user settings');
      },
      color: 'bg-purple-100 text-purple-700 border-purple-200'
    },
    {
      title: 'Download Reports',
      description: 'Export signature reports',
      icon: <Download className="h-5 w-5" />,
      action: () => {
        toast.success('Signature reports functionality coming soon');
      },
      color: 'bg-amber-100 text-amber-700 border-amber-200'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight gradient-text">
            Digital Signature System Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Comprehensive digital signature integration for MG Logistics transport operations
          </p>
        </div>
        <Badge 
          className={`px-3 py-1 ${
            stats.systemStatus === 'online' 
              ? 'bg-green-100 text-green-700 border-green-200' 
              : 'bg-red-100 text-red-700 border-red-200'
          }`}
        >
          <CheckCircle className="h-3 w-3 mr-1" />
          System {stats.systemStatus}
        </Badge>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Signatures</p>
                <p className="text-2xl font-bold">{stats.totalSignatures}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Signature className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Signed Documents</p>
                <p className="text-2xl font-bold">{stats.documentsWithSignatures}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <FileText className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold">{stats.activeUsers}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Current User</p>
                <p className="text-lg font-bold truncate">{user?.name || 'Demo User'}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-full">
                <User className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="glass-card border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Card 
                key={index}
                className={`border-2 cursor-pointer transition-all hover:shadow-lg hover:scale-105 ${action.color}`}
                onClick={action.action}
              >
                <CardContent className="p-4 text-center">
                  <div className="flex justify-center mb-3">
                    {action.icon}
                  </div>
                  <h3 className="font-semibold mb-1">{action.title}</h3>
                  <p className="text-xs opacity-80">{action.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity & System Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="glass-card border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                    <p className="text-xs text-gray-500">by {activity.user}</p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className="text-xs text-gray-500">{getTimeAgo(activity.timestamp)}</span>
                  </div>
                </div>
              ))}
              {recentActivity.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No recent activity</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* System Features */}
        <Card className="glass-card border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              System Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Signature className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-sm">Digital Signature Creation</p>
                    <p className="text-xs text-gray-600">Hand-drawn, typed, and uploaded signatures</p>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-700 border-green-200">Active</Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium text-sm">Document Integration</p>
                    <p className="text-xs text-gray-600">Enhanced trip challans with signatures</p>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-700 border-green-200">Active</Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="font-medium text-sm">Signature Management</p>
                    <p className="text-xs text-gray-600">User signature library and analytics</p>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-700 border-green-200">Active</Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-amber-600" />
                  <div>
                    <p className="font-medium text-sm">Transport Documents</p>
                    <p className="text-xs text-gray-600">Multi-party signature support</p>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-700 border-green-200">Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Information Panel */}
      <Card className="glass-card border-0 shadow-xl">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-full flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-blue-600" />
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Digital Signature System Integration</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p>✅ <strong>Navigation Integration:</strong> Digital signature options are now available in the Data Management section</p>
                <p>✅ <strong>User Access:</strong> All authenticated users can create and manage their digital signatures</p>
                <p>✅ <strong>Document Support:</strong> Enhanced trip challans now support multi-party digital signatures</p>
                <p>✅ <strong>Storage:</strong> Signatures are stored securely in browser localStorage (upgrade to Firebase/Supabase for production)</p>
                <p>✅ <strong>Responsive Design:</strong> Fully responsive interface optimized for all devices</p>
              </div>
              <Separator className="my-3" />
              <div className="text-sm text-blue-600 space-y-1">
                <p><strong>Navigation Path:</strong> Data Management → Digital Signatures / Enhanced Challan</p>
                <p><strong>User Roles:</strong> Available to Super Admin, Admin, and Supervisor users</p>
                <p><strong>Document Types:</strong> Currently supports Trip Challans with Consignor, Consignee, Driver, and Company signatures</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}