'use client'
import React from 'react';
import useSWR from 'swr';
import { fetcher, buildApiUrl } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';

interface ZonePageProps {
  params: Promise<{ farmer: string; zone: string }>;
}

interface Zone {
  id: number;
  name: string;
  description: string;
  location: string;
  area_hectares: number;
  status: string;
  ponds: Pond[];
}

interface Pond {
  id: number;
  name: string;
  description: string;
  fish_species: string;
  fish_count: number;
  status: string;
  sensors: Sensor[];
}

interface Sensor {
  id: number;
  name: string;
  type: string;
  current_value: number;
  unit: string;
  status: string;
}

export default function ZonePage({ params }: ZonePageProps) {
  const [farmer, setFarmer] = React.useState<string>('');
  const [zone, setZone] = React.useState<string>('');
  const { user } = useAuth();

  React.useEffect(() => {
    params.then(({ farmer, zone }) => {
      setFarmer(farmer);
      setZone(zone);
    });
  }, [params]);

  // Validate farmer parameter (expecting format like "f2")
  const farmerMatch = farmer.match(/^f(\d+)$/);
  const farmerId = farmerMatch ? farmerMatch[1] : null;

  // Validate zone parameter (expecting format like "z2")
  const zoneMatch = zone.match(/^z(\d+)$/);
  const zoneId = zoneMatch ? zoneMatch[1] : null;

  // Fetch zone details
  const { data: zoneData, error, isLoading } = useSWR<Zone>(
    farmerId && zoneId ? buildApiUrl(`/api/farmer/zones/${zoneId}`) : null,
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: true,
    }
  );

  if (!farmerId || !zoneId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Invalid Route</div>
          <p className="text-gray-600">The farmer or zone parameter is not valid.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading zone details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Error Loading Zone</div>
          <p className="text-gray-600">Unable to load zone data. Please try again.</p>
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'healthy': return 'bg-green-100 text-green-800';
      case 'warning': case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'critical': case 'inactive': return 'bg-red-100 text-red-800';
      case 'online': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{zoneData?.name || `Zone ${zoneId}`}</h1>
                <p className="mt-2 text-gray-600">{zoneData?.description || 'Zone details and pond management'}</p>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(zoneData?.status || 'unknown')}`}>
                  {zoneData?.status || 'Unknown'}
                </span>
                <a
                  href={`/framer/${farmer}/zones`}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Back to Zones
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Zone Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Zone Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <span className="text-gray-500">Location:</span>
              <div className="font-medium text-gray-900">{zoneData?.location || 'Not specified'}</div>
            </div>
            <div>
              <span className="text-gray-500">Area:</span>
              <div className="font-medium text-gray-900">{zoneData?.area_hectares || 0} hectares</div>
            </div>
            <div>
              <span className="text-gray-500">Total Ponds:</span>
              <div className="font-medium text-gray-900">{zoneData?.ponds?.length || 0}</div>
            </div>
          </div>
        </div>

        {/* Ponds in Zone */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Ponds in this Zone</h2>
            <button
              onClick={() => {
                // TODO: Implement add pond functionality
                alert('Add Pond functionality will be implemented here');
              }}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Pond
            </button>
          </div>

          {zoneData?.ponds && zoneData.ponds.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {zoneData.ponds.map((pond) => (
                <div key={pond.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">{pond.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(pond.status)}`}>
                      {pond.status}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm mb-3">{pond.description}</p>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Species:</span>
                      <span className="text-gray-900">{pond.fish_species}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Fish Count:</span>
                      <span className="text-gray-900">{pond.fish_count.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Sensors:</span>
                      <span className="text-gray-900">{pond.sensors?.length || 0}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex space-x-2">
                    <a
                      href={`/framer/${farmer}/${zone}/p${pond.id}`}
                      className="flex-1 text-center px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                    >
                      View Details
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🏊‍♂️</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Ponds in this Zone</h3>
              <p className="text-gray-600 mb-6">This zone doesn't have any ponds yet.</p>
              <button
                onClick={() => {
                  // TODO: Implement add pond functionality
                  alert('Add Pond functionality will be implemented here');
                }}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center mx-auto"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add First Pond
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
