'use client'
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Shield, 
  Key, 
  Smartphone, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SecurityFormData {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
  twoFactorEnabled?: boolean;
}

interface SecuritySettingsProps {
  formData: SecurityFormData;
  onInputChange: (field: string, value: string | boolean) => void;
}

const SecuritySettings: React.FC<SecuritySettingsProps> = ({ formData, onInputChange }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);

  const securityChecks = [
    {
      id: 'password_strength',
      label: 'Strong Password',
      status: 'good',
      description: 'Your password meets security requirements'
    },
    {
      id: 'two_factor',
      label: 'Two-Factor Authentication',
      status: formData.twoFactorEnabled ? 'good' : 'warning',
      description: formData.twoFactorEnabled ? 'Enabled and active' : 'Recommended for better security'
    },
    {
      id: 'recent_login',
      label: 'Recent Login Activity',
      status: 'good',
      description: 'No suspicious activity detected'
    },
    {
      id: 'session_management',
      label: 'Active Sessions',
      status: 'info',
      description: '3 active sessions across devices'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'good':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case 'danger':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good':
        return 'bg-green-50 border-green-200';
      case 'warning':
        return 'bg-amber-50 border-amber-200';
      case 'danger':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className="space-y-8">
      {/* Account Protection Notice */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4"
      >
        <div className="flex items-start space-x-3">
          <Shield className="h-5 w-5 text-amber-600 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-amber-800">Platform Owner Protection</h4>
            <p className="text-sm text-amber-700 mt-1">
              As the platform owner, your account has enhanced security features and cannot be deleted by anyone, including yourself.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Security Overview */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Security Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {securityChecks.map((check, index) => (
            <motion.div
              key={check.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border ${getStatusColor(check.status)}`}
            >
              <div className="flex items-start space-x-3">
                {getStatusIcon(check.status)}
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-slate-800">{check.label}</h4>
                  <p className="text-xs text-slate-600 mt-1">{check.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Change Password */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Change Password</h3>
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Current Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type={showCurrentPassword ? "text" : "password"}
              value={formData.currentPassword}
              onChange={(e) => onInputChange('currentPassword', e.target.value)}
              className="pl-10 pr-10 w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter current password"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">New Password</label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={formData.newPassword}
                onChange={(e) => onInputChange('newPassword', e.target.value)}
                className="pl-10 pr-10 w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Confirm Password</label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => onInputChange('confirmPassword', e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Confirm new password"
            />
          </div>
        </div>

        {/* Password Requirements */}
        <div className="bg-slate-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-slate-800 mb-2">Password Requirements</h4>
          <ul className="text-xs text-slate-600 space-y-1">
            <li>• At least 8 characters long</li>
            <li>• Contains uppercase and lowercase letters</li>
            <li>• Contains at least one number</li>
            <li>• Contains at least one special character</li>
          </ul>
        </div>
      </div>

      {/* Two-Factor Authentication */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Two-Factor Authentication</h3>
        
        <div className="border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Smartphone className="h-5 w-5 text-slate-600" />
              <div>
                <p className="font-medium text-slate-800">Authenticator App</p>
                <p className="text-sm text-slate-600">Use an authenticator app for additional security</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Badge className={formData.twoFactorEnabled ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200'}>
                {formData.twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </Badge>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onInputChange('twoFactorEnabled', !formData.twoFactorEnabled)}
                className={formData.twoFactorEnabled ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-green-200 text-green-600 hover:bg-green-50'}
              >
                {formData.twoFactorEnabled ? 'Disable' : 'Enable'}
              </Button>
            </div>
          </div>
        </div>

        {formData.twoFactorEnabled && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-green-50 border border-green-200 rounded-lg p-4"
          >
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-green-800">Two-Factor Authentication Active</h4>
                <p className="text-sm text-green-700 mt-1">
                  Your account is protected with two-factor authentication. You&apos;ll need your authenticator app to sign in.
                </p>
                <Button variant="outline" size="sm" className="mt-3 border-green-300 text-green-700 hover:bg-green-100">
                  View Backup Codes
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Active Sessions */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Active Sessions</h3>
        
        <div className="space-y-3">
          {[
            { device: 'MacBook Pro', location: 'San Francisco, CA', current: true, lastActive: 'Now' },
            { device: 'iPhone 15', location: 'San Francisco, CA', current: false, lastActive: '2 hours ago' },
            { device: 'Chrome Browser', location: 'San Francisco, CA', current: false, lastActive: '1 day ago' }
          ].map((session, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
              <div>
                <p className="font-medium text-slate-800">{session.device}</p>
                <p className="text-sm text-slate-600">{session.location} • {session.lastActive}</p>
              </div>
              <div className="flex items-center space-x-3">
                {session.current && (
                  <Badge className="bg-green-100 text-green-800 border-green-200">Current</Badge>
                )}
                {!session.current && (
                  <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                    Revoke
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SecuritySettings;
