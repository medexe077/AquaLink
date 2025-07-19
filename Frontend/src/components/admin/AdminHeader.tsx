'use client'
import React from 'react';
import { motion } from 'motion/react';
import { Bell, User, Waves, Droplets, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdminHeaderProps {
  activeTab: string;
}

const AdminHeader: React.FC<AdminHeaderProps> = ({ activeTab }) => {
  const getTabInfo = (tab: string) => {
    switch (tab) {
      case 'overview':
        return {
          title: 'Admin Dashboard',
          description: 'Welcome back! Here\'s what\'s happening with your platform.',
          icon: Waves
        };
      case 'user-requests':
        return {
          title: 'User Requests',
          description: 'Manage farmer registration and document validation requests',
          icon: Droplets
        };
      case 'pond-owners':
        return {
          title: 'Pond Owners',
          description: 'Manage and monitor all registered farmers and their operations',
          icon: Waves
        };
      case 'settings':
        return {
          title: 'Platform Settings',
          description: 'Configure your platform preferences and security settings',
          icon: Settings
        };
      default:
        return {
          title: 'Admin Dashboard',
          description: 'Welcome back! Here\'s what\'s happening with your platform.',
          icon: Waves
        };
    }
  };

  const tabInfo = getTabInfo(activeTab);
  const IconComponent = tabInfo.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-r from-cyan-50 via-blue-50 to-indigo-50 border-b border-blue-100/50 px-8 py-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* Animated Water Icon */}
          <motion.div
            animate={{ 
              rotate: [0, 5, -5, 0],
              scale: [1, 1.05, 1]
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="relative"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <IconComponent className="h-6 w-6 text-white" />
            </div>
            {/* Water ripple effect */}
            <motion.div
              animate={{ 
                scale: [1, 1.5, 1],
                opacity: [0.3, 0, 0.3]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeOut"
              }}
              className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl"
            />
          </motion.div>
          
          <div>
            <motion.h1 
              key={activeTab}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="text-3xl font-bold bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent"
            >
              {tabInfo.title}
            </motion.h1>
            <motion.p 
              key={`${activeTab}-desc`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="text-slate-600 mt-1"
            >
              {tabInfo.description}
            </motion.p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Notifications Button */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white/70 backdrop-blur-sm border-blue-200/50 text-slate-700 hover:bg-white/90 hover:border-blue-300 transition-all duration-200"
            >
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Bell className="h-4 w-4 mr-2" />
              </motion.div>
              Notifications
            </Button>
          </motion.div>
          
          {/* User Profile */}
          <motion.div 
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.02 }}
          >
            <div className="text-right">
              <p className="text-sm font-medium text-slate-800">John Connors</p>
              <p className="text-xs text-slate-500">Platform Admin</p>
            </div>
            <div className="relative">
              <motion.div
                animate={{ 
                  boxShadow: [
                    "0 0 0 0 rgba(59, 130, 246, 0.4)",
                    "0 0 0 8px rgba(59, 130, 246, 0)",
                    "0 0 0 0 rgba(59, 130, 246, 0)"
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg"
              >
                <User className="h-5 w-5 text-white" />
              </motion.div>
              {/* Online indicator */}
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></div>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Floating water particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-300/30 rounded-full"
            style={{
              left: `${20 + i * 15}%`,
              top: `${30 + (i % 2) * 40}%`,
            }}
            animate={{
              y: [-10, 10, -10],
              opacity: [0.3, 0.7, 0.3],
              scale: [0.8, 1.2, 0.8]
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.3
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

export default AdminHeader;
