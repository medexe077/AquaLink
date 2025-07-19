'use client'
import React from 'react';
import useSWR from 'swr';
import { fetcher, buildApiUrl } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';

interface FarmerPageProps {
  params: Promise<{ farmer: string }>
}

interface FarmerStats {
  total_zones: number;
  total_ponds: number;
  total_fish: number;
  active_sensors: number;
  healthy_ponds: number;
  warning_ponds: number;
  critical_ponds: number;
}

export default function FarmerPage({ params }: FarmerPageProps) {
  const [farmer, setFarmer] = React.useState<string>('');
  const [farmerId, setFarmerId] = React.useState<string | null>(null);
  const { user } = useAuth();

  React.useEffect(() => {
    params.then(({ farmer }) => {
      setFarmer(farmer);
      // Expecting params.farmer to be like "f2"
      const match = farmer.match(/^f(\d+)$/);
      setFarmerId(match ? match[1] : null);
    });
  }, [params]);

  // Fetch farmer dashboard stats
  const { data: stats, error, isLoading } = useSWR<FarmerStats>(
    farmerId ? buildApiUrl('/api/farmer/dashboard') : null,
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: true,
    }
  );

  if (!farmerId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Invalid Farmer Route</div>
          <p className="text-gray-600">The farmer parameter is not valid.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Error Loading Dashboard</div>
          <p className="text-gray-600">Unable to load dashboard data. Please try again.</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              {user?.name ? `${user.name}'s Dashboard` : `Farmer ${farmerId} Dashboard`}
            </h1>
            <p className="mt-2 text-gray-600">Monitor your aquaculture operations</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Zones */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">Z</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Zones</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.total_zones || 0}</p>
              </div>
            </div>
          </div>

          {/* Total Ponds */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">P</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Ponds</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.total_ponds || 0}</p>
              </div>
            </div>
          </div>

          {/* Total Fish */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">🐟</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Fish</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.total_fish?.toLocaleString() || 0}</p>
              </div>
            </div>
          </div>

          {/* Active Sensors */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">S</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Sensors</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.active_sensors || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Pond Health Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Pond Health Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Healthy Ponds */}
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-3xl font-bold text-green-600">{stats?.healthy_ponds || 0}</div>
              <div className="text-sm text-green-700">Healthy Ponds</div>
            </div>

            {/* Warning Ponds */}
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-3xl font-bold text-yellow-600">{stats?.warning_ponds || 0}</div>
              <div className="text-sm text-yellow-700">Warning Ponds</div>
            </div>

            {/* Critical Ponds */}
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-3xl font-bold text-red-600">{stats?.critical_ponds || 0}</div>
              <div className="text-sm text-red-700">Critical Ponds</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <a
              href={`/framer/${farmer}/zones`}
              className="flex items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-sm font-bold">Z</span>
              </div>
              <div>
                <div className="font-medium text-blue-900">View Zones</div>
                <div className="text-sm text-blue-700">Manage your zones</div>
              </div>
            </a>

            <a
              href={`/framer/${farmer}/alerts`}
              className="flex items-center p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            >
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-sm font-bold">🚨</span>
              </div>
              <div>
                <div className="font-medium text-red-900">View Alerts</div>
                <div className="text-sm text-red-700">Check notifications</div>
              </div>
            </a>

            <a
              href={`/framer/${farmer}/reports`}
              className="flex items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
            >
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-sm font-bold">📊</span>
              </div>
              <div>
                <div className="font-medium text-green-900">Reports</div>
                <div className="text-sm text-green-700">View analytics</div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}