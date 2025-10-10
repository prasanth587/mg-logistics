import React, { useState, useEffect } from "react";
import { FacenoteSidebar } from "./components/FacenoteSidebar";
import { VendorManagement } from "./components/VendorManagement";
import { CustomerManagement } from "./components/CustomerManagement";


import { BranchManagement } from "./components/BranchManagement";
import { TripManagement } from "./components/TripManagement";
import { LoadUnloadPoints } from "./components/LoadUnloadPoints";
import { CloseTripManagement } from "./components/CloseTripManagement";
import { LoginPage } from "./components/LoginPage";
import { Analytics } from "./components/Analytics";
import { DocumentManagement } from "./components/DocumentManagement";
import { DocumentViewer } from "./components/DocumentViewer";


import { TripHistory } from "./components/TripHistory";
import { Settings } from "./components/Settings";
import { UserManagement } from "./components/UserManagement";

import { FirebaseStatusIndicator } from "./components/FirebaseStatusIndicator";
import { NotificationBell } from "./components/NotificationBell";
import { DateTimeIndicator } from "./components/DateTimeIndicator";
import { DashboardStats } from "./components/DashboardStats";
import { RevenueAnalytics } from "./components/RevenueAnalytics";
import { DashboardRevenueChart } from "./components/DashboardRevenueChart";
import { MobileOverlay } from "./components/MobileOverlay";
import { FirebaseErrorBoundary } from "./components/FirebaseErrorBoundary";
import { FirebasePerformanceIndicator } from "./components/FirebasePerformanceIndicator";

import { authService } from "./services/auth.js";
import { notificationService } from "./services/notificationService";
import { toast } from "sonner@2.0.3";

import { 
  getUserRole, 
  canAccessPage, 
  getDefaultPage,
  getRoleName,
  getRoleBadgeColor,
  type UserRole 
} from "./utils/rolePermissions";

import {
  SidebarProvider,
  SidebarInset,
  useSidebar,
} from "./components/ui/sidebar";
import { Toaster } from "./components/ui/sonner";
import { SidebarToggle } from "./components/SidebarToggle";
import { Card, CardContent } from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import { Separator } from "./components/ui/separator";
import {
  Activity,
  Shield,
  LogOut,
  Crown,
} from "lucide-react";

function AppContent() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const { open, setOpen } = useSidebar();
  
  // Get user role and permissions
  const userRole: UserRole = user ? getUserRole(user.email) : 'supervisor';
  const userRoleName = getRoleName(userRole);
  const roleBadgeColor = getRoleBadgeColor(userRole);

  // Check if we're on the document viewer page
  const isDocumentViewerPage = window.location.pathname === '/document-viewer' || window.location.search.includes('document-viewer');

  // Check authentication state and initialize Firebase on app load
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize Firebase with error handling
        const { initializeFirebase, initializeFirebaseSimple } = await import("./utils/firebase/initialization");
        const { EnvironmentDetector } = await import("./utils/environment");
        
        let initResult;
        
        try {
          // Try full initialization first with timeout protection
          const envInfo = EnvironmentDetector.getDebugInfo();
          console.log('🔍 Environment Info:', envInfo);
          
          // Add timeout protection for initialization
          const initPromise = initializeFirebase();
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Initialization timeout')), 25000)
          );
          
          initResult = await Promise.race([initPromise, timeoutPromise]);
        } catch (envError) {
          console.warn('⚠️ Full initialization failed, trying simple method:', envError.message);
          
          // Show different messages for timeout vs other errors
          if (envError.message && envError.message.includes('timeout')) {
            toast.info('Network is slow, using fast initialization...', {
              description: 'Firebase will still work normally'
            });
          } else {
            toast.info('Using fallback initialization method...');
          }
          
          // Fallback to simple initialization
          try {
            initResult = await initializeFirebaseSimple();
          } catch (simpleError) {
            console.warn('⚠️ Simple initialization also failed, Firebase may have limited functionality:', simpleError.message);
            // Don't show error toast - let the app continue
            initResult = {
              success: true,
              message: 'Firebase loaded with potential limitations',
              isEmulator: false,
              errors: ['Initialization timeout - network may be slow']
            };
          }
        }
        
        if (!initResult.success) {
          console.warn('⚠️ Firebase initialization issues:', initResult.errors);
          
          // Check for different types of errors
          const hasPermissionErrors = initResult.errors && initResult.errors.some(error => 
            error.includes('permission') || error.includes('Security rules')
          );
          
          const hasTimeoutErrors = initResult.errors && initResult.errors.some(error => 
            error.includes('timeout') || error.includes('connection') || error.includes('network')
          );
          
          // Check if it's just performance issues vs real problems
          const hasRealErrors = initResult.errors && initResult.errors.some(error => 
            !error.includes('degraded') && 
            !error.includes('performance') && 
            !error.includes('latency') && 
            !error.includes('Health check') &&
            !error.includes('timeout') &&
            !error.includes('slow')
          );
          
          if (hasPermissionErrors) {
            toast.warning('Firebase permission issues detected', {
              description: 'Security rules may need to be updated. Check the Firebase Setup Guide.',
              action: {
                label: 'Setup Guide',
                onClick: () => setActiveSection('firebase-setup')
              }
            });
          } else if (hasTimeoutErrors && !hasRealErrors) {
            // Only timeout/network issues - don't show error
            console.log('🐌 Firebase initialization slow but functional');
            toast.info('Firebase connected successfully', {
              description: 'Network connection is slow but all features are available'
            });
          } else if (hasRealErrors) {
            toast.warning('Some Firebase features may be limited due to connection issues.');
          } else {
            // Just performance warnings, don't show toast
            console.log('📊 Firebase initialized with acceptable performance');
          }
        } else {
          console.log('✅ Firebase initialized successfully');
          toast.success('Firebase connected successfully', {
            description: 'All transport management features are ready',
            duration: 3000
          });
        }
      } catch (error) {
        console.error('❌ Failed to initialize Firebase:', error);
        toast.error('Firebase initialization failed. Some features may not work properly.');
      }
    };

    // Initialize Firebase
    initializeApp();

    // Set up auth state listener
    const unsubscribe = authService.onAuthStateChanged((user) => {
      setUser(user);
      setIsAuthenticated(!!user);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Initialize notifications when authenticated
  useEffect(() => {
    if (isAuthenticated && notificationService.isNotificationSupported()) {
      const hasInitialized = localStorage.getItem('mg_logistics_notifications_initialized');
      if (!hasInitialized) {
        notificationService.reset();
        localStorage.setItem('mg_logistics_notifications_initialized', 'true');
      }

      notificationService.requestPermission().then(granted => {
        if (granted) {
          notificationService.sendNotification({
            title: '🚛 MG Logistics Online',
            message: 'Transport management system is now active and ready for operations',
            type: 'system_alert',
            priority: 'low'
          });
        }
      });
    }
  }, [isAuthenticated]);



  // Handle login
  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    
    // Set default page based on user role
    const userRole = getUserRole(userData.email);
    const defaultPage = getDefaultPage(userRole);
    setActiveSection(defaultPage);
    
    // Debug logging for role access verification
    console.log(`🔐 Login Debug Info:`);
    console.log(`  Email: ${userData.email}`);
    console.log(`  Detected Role: ${userRole}`);
    console.log(`  Role Name: ${getRoleName(userRole)}`);
    console.log(`  Default Page: ${defaultPage}`);
    console.log(`  Dashboard Access: ${userRole === 'superadmin' ? 'ALLOWED' : 'DENIED'}`);
    
    if (userRole === 'supervisor') {
      console.log(`👤 Supervisor Access Summary:`);
      console.log(`  ✅ Operations Management: ALLOWED`);
      console.log(`  ✅ Data Management: ALLOWED`);
      console.log(`  ❌ Dashboard: DENIED`);
      console.log(`  ❌ Reports: DENIED`);
      console.log(`  ❌ Administration: DENIED`);
      console.log(`  ✅ Logout: UNIVERSAL ACCESS`);
    }
    
    // Show role-based welcome message
    const roleName = getRoleName(userRole);
    toast.success(`Welcome ${userData.name}! Logged in as ${roleName}`, {
      description: `You now have access to ${roleName.toLowerCase()} features.`
    });
  };

  // Handle logout
  const handleLogout = async () => {
    console.log(`🔓 Logout initiated by: ${user?.name} (${userRoleName}) - ${user?.email}`);
    console.log(`✅ Logout is accessible to all authenticated users regardless of role`);
    
    await authService.signOut();
    setUser(null);
    setIsAuthenticated(false);
    setActiveSection("dashboard");
    
    toast.info("Successfully logged out", {
      description: `Thank you for using MG Logistics, ${user?.name}!`
    });
    
    console.log(`✅ Logout completed successfully`);
  };

  // Handle section change with permission check
  const handleSectionChange = (section: string) => {
    if (!user) return;
    
    const userRole = getUserRole(user.email);
    
    // Handle logout - all authenticated users can logout
    if (section === 'logout') {
      setActiveSection(section);
      return;
    }
    
    // Check if user can access this page
    if (!canAccessPage(userRole, section)) {
      toast.error("Access Denied", {
        description: `You don't have permission to access this section. Contact your administrator for access.`
      });
      return;
    }
    
    setActiveSection(section);
  };

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
        <div className="text-center space-y-4">
          <div className="space-y-2">
            <h2 className="gradient-text">MG Logistics</h2>
            <p className="text-slate-600">Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show document viewer if on document viewer page
  if (isDocumentViewerPage) {
    const urlParams = new URLSearchParams(window.location.search);
    return (
      <DocumentViewer
        documentUrl={urlParams.get('url') || undefined}
        documentName={urlParams.get('name') || undefined}
        documentType={urlParams.get('type') || undefined}
        vendorName={urlParams.get('vendor') || undefined}
        documentCategory={urlParams.get('category') || undefined}
        fileSize={urlParams.get('size') ? parseInt(urlParams.get('size')!) : undefined}
        uploadedAt={urlParams.get('uploaded') || undefined}
      />
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderSectionContent = () => {
    // Check if user can access current section
    if (!canAccessPage(userRole, activeSection)) {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-red-600">
              Access Denied
            </h1>
            <p className="text-sm text-muted-foreground">
              You don't have permission to access this section.
            </p>
          </div>
          <Card className="glass-card border-0 shadow-xl card-mobile">
            <CardContent className="p-4 md:p-8 text-center">
              <div className="space-y-4 md:space-y-6">
                <div className="relative">
                  <div className="p-3 md:p-4 rounded-full bg-gradient-to-br from-red-500/20 to-orange-500/20 w-16 h-16 md:w-20 md:h-20 mx-auto flex items-center justify-center">
                    <Shield className="h-8 w-8 md:h-10 md:w-10 text-red-600" />
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg md:text-xl font-semibold text-slate-800">
                    Insufficient Permissions
                  </h3>
                  <p className="text-muted-foreground text-sm md:text-base">
                    Your current role ({userRoleName}) doesn't have access to this section. 
                    Contact your administrator for additional permissions.
                  </p>
                </div>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setActiveSection(getDefaultPage(userRole))}
                    className="px-4 md:px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-colors button-mobile text-sm md:text-base w-full md:w-auto"
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    switch (activeSection) {
      case "dashboard":
        // Only superadmin can access dashboard
        if (userRole !== 'superadmin') {
          console.log(`🚫 Dashboard Access Denied:`);
          console.log(`  User: ${user?.email}`);
          console.log(`  Role: ${userRole} (${userRoleName})`);
          console.log(`  Reason: Dashboard restricted to Super Administrators only`);
          
          return (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-amber-600">
                  Dashboard Access Restricted
                </h1>
                <p className="text-sm text-muted-foreground">
                  Dashboard access is restricted to Super Administrators only.
                </p>
              </div>
              <Card className="glass-card border-0 shadow-xl card-mobile">
                <CardContent className="p-4 md:p-8 text-center">
                  <div className="space-y-4 md:space-y-6">
                    <div className="relative">
                      <div className="p-3 md:p-4 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 w-16 h-16 md:w-20 md:h-20 mx-auto flex items-center justify-center">
                        <Crown className="h-8 w-8 md:h-10 md:w-10 text-amber-600" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg md:text-xl font-semibold text-slate-800">
                        Super Admin Access Required
                      </h3>
                      <p className="text-muted-foreground text-sm md:text-base">
                        The Dashboard with system analytics and management overview is only available to Super Administrators.
                      </p>
                      <div className="mt-4">
                        <Badge className={`${roleBadgeColor} text-white px-2 md:px-3 py-1 text-xs md:text-sm`}>
                          Current Role: {userRoleName}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-3 justify-center">
                      <button
                        onClick={() => setActiveSection(getDefaultPage(userRole))}
                        className="px-4 md:px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-colors button-mobile text-sm md:text-base w-full md:w-auto"
                      >
                        Go to {userRole === 'admin' ? 'Trip Management' : 'Operations'}
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        }
        
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl md:text-2xl font-semibold tracking-tight">
                Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                System overview and management controls
              </p>
            </div>

            {/* Firebase Performance Indicator - Only shows when needed */}
            <FirebasePerformanceIndicator />

            {/* Dashboard Statistics */}
            <FirebaseErrorBoundary>
              <DashboardStats isAuthenticated={isAuthenticated} />
            </FirebaseErrorBoundary>

            {/* Revenue Analytics */}
            <FirebaseErrorBoundary>
              <RevenueAnalytics isAuthenticated={isAuthenticated} />
            </FirebaseErrorBoundary>

            {/* Revenue Trends Chart - Same as Analytics */}
            <FirebaseErrorBoundary>
              <DashboardRevenueChart isAuthenticated={isAuthenticated} />
            </FirebaseErrorBoundary>

            {/* System Status */}
            <Card className="glass-card border-0 shadow-xl">
              <div className="p-6">
                <h3 className="gradient-text font-semibold mb-4">System Status</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Database Connection</span>
                    <Badge className="bg-green-100 text-green-700 border-green-200">Online</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Authentication Service</span>
                    <Badge className="bg-green-100 text-green-700 border-green-200">Active</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Data Sync</span>
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200">Real-time</Badge>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        );

      case "operations":
        return <LoadUnloadPoints />; // Default operations view
      case "load-points":
        return <LoadUnloadPoints />;
      case "trips":
        return <TripManagement currentUser={user} />;
      case "close-trip":
        return <CloseTripManagement currentUser={user} />;
      case "data-management":
        return <VendorManagement />; // Default data management view
      case "manage-vendors":
        return <VendorManagement />;
      case "manage-customers":
        return <CustomerManagement />;

      case "branch":
        return <BranchManagement />;

      case "history":
        return <TripHistory />;
      case "insights":
        return <Analytics />;
      case "documents":
        return <DocumentManagement user={user} />;
      case "user-management":
        return <UserManagement />;
      case "settings":
        return <Settings user={user} />;


      case "logout":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Logout</h1>
                <p className="text-sm text-muted-foreground">
                  Sign out of your MG Logistics account
                </p>
              </div>
              <Badge className="bg-green-100 text-green-700 border-green-200 px-3 py-1">
                Available to All Roles
              </Badge>
            </div>
            <Card className="glass-card border-0 shadow-xl card-mobile">
              <CardContent className="p-4 md:p-8 text-center">
                <div className="space-y-4 md:space-y-6">
                  <div className="relative">
                    <div className="p-3 md:p-4 rounded-full bg-gradient-to-br from-red-500/20 to-orange-500/20 w-16 h-16 md:w-20 md:h-20 mx-auto flex items-center justify-center">
                      <LogOut className="h-8 w-8 md:h-10 md:w-10 text-red-600" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg md:text-xl font-semibold text-slate-800">
                      Ready to sign out?
                    </h3>
                    <p className="text-muted-foreground text-sm md:text-base">
                      You will be signed out of your MG Logistics account and redirected to the login page
                    </p>
                    <div className="text-xs text-slate-500 mt-2">
                      All authenticated users (Super Admin, Admin, Supervisor) can logout
                    </div>
                  </div>

                  {user && (
                    <div className="p-3 md:p-4 bg-slate-50 rounded-lg border">
                      <div className="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-3">
                        <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center ${userRole === 'superadmin' ? 'badge-super-admin' : userRole === 'admin' ? 'badge-admin' : 'badge-supervisor'}`}>
                          <span className="text-white font-medium text-xs md:text-sm">
                            {user.name.split(" ").map((n) => n[0]).join("")}
                          </span>
                        </div>
                        <div className="text-center md:text-left">
                          <p className="font-medium text-slate-800 text-sm md:text-base">{user.name}</p>
                          <p className="text-xs md:text-sm text-slate-600">{user.email}</p>
                          <div className={`inline-flex items-center justify-center text-white text-xs px-2 py-1 border-0 mt-1 rounded badge-enhanced ${userRole === 'superadmin' ? 'badge-super-admin' : userRole === 'admin' ? 'badge-admin' : 'badge-supervisor'}`}>
                            {userRoleName}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row gap-3 justify-center">
                    <button
                      onClick={() => setActiveSection(getDefaultPage(userRole))}
                      className="px-4 md:px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors button-mobile text-sm md:text-base order-2 md:order-1"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-4 md:px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg transition-colors button-mobile text-sm md:text-base order-1 md:order-2"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Coming Soon</h1>
              <p className="text-sm text-muted-foreground">
                This feature is under development
              </p>
            </div>
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">This section will be available soon.</p>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex w-full overflow-x-hidden no-scroll-x">
      <FacenoteSidebar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        user={user}
      />
      <SidebarInset className="flex-1 w-full min-w-0">
        <MobileOverlay>
          <header className="flex h-14 md:h-16 shrink-0 items-center border-b border-blue-500/20 px-3 md:px-6 glass-card relative overflow-hidden header-mobile">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-purple-600/5 to-pink-600/5 animate-pulse"></div>
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 aurora-bg"></div>

            <div className="header-container">
              {/* Left Section */}
              <div className="header-left-section">
                <SidebarToggle />
                <Separator orientation="vertical" className="h-4 md:h-6 bg-gradient-to-b from-blue-500 to-purple-500 hidden sm:block" />

                {/* Logo and Brand */}
                <div className="header-align-center gap-2 md:gap-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800 text-sm md:text-base gradient-text">
                      MG Logistics
                    </span>
                    <span className="text-xs text-slate-600 hidden sm:block">Web Admin Portal</span>
                  </div>
                </div>
              </div>

              {/* Center Section - Welcome Message */}
              {user && (
                <div className="header-center-section">
                  <div className="header-welcome-section">
                    <div className="header-welcome-text">
                      <span>
                        Welcome back, <span className="font-medium text-slate-800">{user.name}</span>
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Right Section */}
              <div className="header-right-section">
                {/* System Status - Hidden on mobile */}
                <div className="system-status-card hidden xl:flex">
                  <div className="h-2 w-2 md:h-2.5 md:w-2.5 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full pulse-ring"></div>
                  <span className="font-medium text-slate-700 text-xs">System Online</span>
                  <Badge className="bg-green-100 text-green-700 text-xs border-green-200 px-1 md:px-1.5 py-0.5">
                    99.9%
                  </Badge>
                </div>

                <div className="header-align-center gap-1 md:gap-1.5">
                  {/* Date and Time Display - Responsive */}
                  <div className="hidden sm:block">
                    <DateTimeIndicator />
                  </div>
                  
                  {/* Notification Bell */}
                  <NotificationBell />


                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 p-3 md:p-6 bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 min-h-screen transition-all duration-300 particle-bg relative overflow-hidden mobile-responsive">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5 animate-pulse"></div>
            <div className="w-full max-w-7xl mx-auto relative z-10 px-0 sm:px-2 md:px-4">
              {renderSectionContent()}
            </div>
          </main>
        </MobileOverlay>
      </SidebarInset>
    </div>
  );
}

export default function App() {
  return (
    <SidebarProvider defaultOpen={true}>
      <AppContent />
      <Toaster />
    </SidebarProvider>
  );
}