'use client'
import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
  count?: number;
}

interface TabNavigationProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
}

const TabNavigation: React.FC<TabNavigationProps> = ({
  tabs,
  activeTab,
  onTabChange,
  className = ''
}) => {
  return (
    <div className={`border-b border-blue-100/50 bg-gradient-to-r from-white via-cyan-50/30 to-blue-50/30 backdrop-blur-sm ${className}`}>
      <nav className="flex space-x-8 px-6" aria-label="Tabs">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <motion.button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative py-4 px-1 text-sm font-medium transition-all duration-300 focus:outline-none ${
                isActive
                  ? 'text-cyan-600 border-cyan-600'
                  : 'text-slate-500 hover:text-slate-700 border-transparent hover:text-cyan-600'
              }`}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ y: 0, scale: 0.98 }}
            >
              <div className="flex items-center space-x-2">
                <motion.div
                  animate={isActive ? {
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.1, 1]
                  } : {}}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <IconComponent className={`h-5 w-5 transition-colors duration-300 ${
                    isActive ? 'text-cyan-600' : 'text-slate-400 group-hover:text-cyan-500'
                  }`} />
                </motion.div>
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none rounded-full transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-100 to-blue-100 text-cyan-700 shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-cyan-50 hover:text-cyan-600'
                    }`}
                  >
                    {tab.count}
                  </motion.span>
                )}
              </div>
              
              {/* Active tab indicator with water wave effect */}
              {isActive && (
                <>
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 rounded-t-full"
                    initial={false}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 30
                    }}
                  />
                  {/* Water ripple effect */}
                  <motion.div
                    animate={{
                      scaleX: [1, 1.2, 1],
                      opacity: [0.3, 0.6, 0.3]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-t-full"
                  />
                </>
              )}
            </motion.button>
          );
        })}
      </nav>
    </div>
  );
};

export default TabNavigation;
