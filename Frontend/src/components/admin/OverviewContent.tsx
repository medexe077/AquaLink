'use client'
import React from 'react';
import { motion } from 'motion/react';
import { Users, Waves, Activity, AlertTriangle } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import SimpleChart from '@/components/dashboard/SimpleChart';

interface OverviewContentProps {
  stats?: {
    total_farmers: number;
    active_farmers: number;
    pending_documents: number;
    pending_review: number;
    rejected_farmers: number;
    banned_farmers: number;
    pending_documents_count: number;
  };
  isLoading?: boolean;
  error?: any;
}

const OverviewContent: React.FC<OverviewContentProps> = ({ stats, isLoading, error }) => {
  // Handle loading state
  if (isLoading) {
    return (
      <div className="p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Dashboard</h3>
          <p className="text-red-600">Failed to load dashboard statistics. Please try again.</p>
        </div>
      </div>
    );
  }

  // Sample data for charts (you can enhance this with real historical data later)
  const farmerGrowthData = [
    stats?.total_farmers ? Math.max(0, stats.total_farmers - 200) : 0,
    stats?.total_farmers ? Math.max(0, stats.total_farmers - 150) : 0,
    stats?.total_farmers ? Math.max(0, stats.total_farmers - 100) : 0,
    stats?.total_farmers ? Math.max(0, stats.total_farmers - 50) : 0,
    stats?.total_farmers ? Math.max(0, stats.total_farmers - 20) : 0,
    stats?.total_farmers || 0
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="p-8 space-y-8"
    >

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Farmers"
          value={stats?.total_farmers || 0}
          icon={Users}
          trend={{
            value: 12.5,
            isPositive: true
          }}
          chart={<SimpleChart data={farmerGrowthData} color="#3b82f6" />}
        />

        <StatCard
          title="Active Farmers"
          value={stats?.active_farmers || 0}
          icon={Activity}
          trend={{
            value: 8.3,
            isPositive: true
          }}
          chart={<SimpleChart data={[stats?.active_farmers || 0]} color="#10b981" />}
        />

        <StatCard
          title="Pending Review"
          value={stats?.pending_review || 0}
          icon={AlertTriangle}
          trend={{
            value: 0,
            isPositive: false
          }}
          chart={<SimpleChart data={[stats?.pending_review || 0]} color="#f59e0b" />}
        />

        <StatCard
          title="Rejected Farmers"
          value={stats?.rejected_farmers || 0}
          icon={AlertTriangle}
          trend={{
            value: 0,
            isPositive: false
          }}
          chart={<SimpleChart data={[stats?.rejected_farmers || 0]} color="#ef4444" />}
        />
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Farmer Status Overview</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-600">Active</span>
              </div>
              <span className="font-medium">{stats?.active_farmers || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-gray-600">Pending Documents</span>
              </div>
              <span className="font-medium">{stats?.pending_documents || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600">Pending Review</span>
              </div>
              <span className="font-medium">{stats?.pending_review || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-600">Rejected</span>
              </div>
              <span className="font-medium">{stats?.rejected_farmers || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Document Reviews</h3>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {stats?.pending_documents_count || 0}
            </div>
            <p className="text-gray-600">Documents awaiting review</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <button className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
              Review Pending Documents
            </button>
            <button className="w-full text-left px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors">
              View Active Farmers
            </button>
            <button className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              Export Reports
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default OverviewContent;
