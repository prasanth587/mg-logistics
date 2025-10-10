import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  Truck, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  LogIn,
  Shield,
  AlertCircle,
  CheckCircle,
  Loader2
} from "lucide-react";
import { authService } from "../services/auth.js";

interface LoginPageProps {
  onLogin: (user: any) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear errors when user starts typing
    if (error) setError("");
    if (success) setSuccess("");
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      setError("Email and password are required");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await authService.signIn(formData.email, formData.password);

      if (result.success) {
        setSuccess("Login successful! Welcome back.");
        setTimeout(() => {
          onLogin(result.user);
        }, 1000);
      } else {
        setError(result.error);
      }
    } catch (error: any) {
      console.error("Authentication error:", error);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="login-container-centered bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 particle-bg relative overflow-hidden">
      {/* Transport Road Animation */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-gray-400/20 to-transparent"></div>
        <div className="absolute bottom-8 left-0 w-full h-2 bg-gradient-to-r from-yellow-400/60 via-transparent to-yellow-400/60 road-lines"></div>
      </div>

      {/* Moving Transport Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Moving Truck 1 */}
        <div className="absolute bottom-16 truck-move-1">
          <Truck className="h-8 w-8 text-blue-600 opacity-30" />
        </div>
        
        {/* Moving Truck 2 */}
        <div className="absolute bottom-16 truck-move-2">
          <Truck className="h-6 w-6 text-purple-600 opacity-40" style={{ transform: 'scaleX(-1)' }} />
        </div>
        
        {/* Moving Truck 3 */}
        <div className="absolute bottom-16 truck-move-3">
          <Truck className="h-7 w-7 text-green-600 opacity-35" />
        </div>
      </div>

      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5 animate-pulse"></div>
      
      {/* Animated Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-400/10 to-purple-400/10 rounded-full filter blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-purple-400/10 to-pink-400/10 rounded-full filter blur-3xl animate-pulse delay-1000"></div>

      {/* Decorative Transport Elements */}
      <div className="absolute top-20 left-10 opacity-20 animate-pulse">
        <Truck className="h-12 w-12 text-blue-500 transform rotate-12" />
      </div>
      <div className="absolute top-32 right-16 opacity-15 animate-pulse delay-1000">
        <Truck className="h-10 w-10 text-purple-500 transform -rotate-12" />
      </div>
      <div className="absolute bottom-32 left-20 opacity-25 animate-pulse delay-2000">
        <Truck className="h-8 w-8 text-green-500 transform rotate-6" />
      </div>
      <div className="absolute bottom-40 right-12 opacity-20 animate-pulse delay-3000">
        <Truck className="h-14 w-14 text-orange-500 transform -rotate-6" />
      </div>

      {/* Main Content Container - Perfectly Centered */}
      <div className="login-form-wrapper">
        <Card className="login-form-card neon-glow morphing-card login-float">
          <CardHeader className="text-center space-y-4 pb-2">
            {/* Logo and Brand */}
            <div className="flex justify-center">
              <div className="relative transport-pulse-ring">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-xl transport-hub">
                  <Truck className="h-10 w-10 text-white" />
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <h1 className="text-3xl font-bold gradient-text tracking-tight">
                MG Logistics
              </h1>
              <p className="text-slate-600 flex items-center justify-center gap-2">
                <Truck className="h-4 w-4 text-blue-600" />
                Fleet Management System
                <Truck className="h-4 w-4 text-purple-600" />
              </p>
              <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium border-0 shadow-lg transport-loading">
                Admin Access Portal
              </Badge>
            </div>

            <CardTitle className="space-y-1">
              <div className="flex items-center justify-center gap-2">
                <LogIn className="h-5 w-5 text-blue-600" />
                <span className="font-semibold text-slate-800">
                  Welcome Back
                </span>
              </div>
              <p className="text-slate-600 font-normal">
                Sign in to access your dashboard
              </p>
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Error Alert */}
            {error && (
              <Alert className="border-red-200 bg-red-50 text-red-800">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="font-medium">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {/* Success Alert */}
            {success && (
              <Alert className="border-green-200 bg-green-50 text-green-800">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription className="font-medium">
                  {success}
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email" className="font-medium text-slate-700">
                  Email Address
                </Label>
                <div className="relative">
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="pl-10 h-12 bg-white/80 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
                    disabled={loading}
                    required
                  />
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <Label htmlFor="password" className="font-medium text-slate-700">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="pl-10 pr-10 h-12 bg-white/80 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
                    disabled={loading}
                    required
                  />
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>



              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full h-12 text-white font-semibold shadow-lg morphing-card transition-all duration-300 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing In...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </div>
                )}
              </Button>
            </form>



            {/* Admin Info */}
            <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-semibold text-slate-800">Admin Access</h4>
                  <p className="text-slate-600 leading-relaxed">
                    This portal is for MG Logistics administrators only. Sign in with your registered credentials.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 space-y-3">
          <div className="flex items-center justify-center gap-2 text-slate-500">
            <Truck className="h-4 w-4 text-blue-500" />
            <span className="text-sm">MG Logistics Fleet Management System v3.0</span>
            <Truck className="h-4 w-4 text-purple-500" />
          </div>
          <Badge variant="outline" className="border-slate-200 text-slate-600 transport-loading">
            🔒 Secured by Firebase Authentication
          </Badge>
          <div className="pt-2">
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 mx-auto rounded-full dynamic-road"></div>
          </div>
        </div>
        
        {/* Debug Panel - Remove in production */}
        <div className="mt-8">
          {/* Uncomment the line below to enable debug panel */}
          {/* <LoginDebugPanel /> */}
        </div>
      </div>
    </div>
  );
}