'use client'
import React, { useState } from 'react';
import useSWR from 'swr';
import { fetcher, buildApiUrl } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import Modal from '@/components/ui/modal';
import ZoneForm from '@/components/forms/ZoneForm';

interface Zone {
  id: number;
  name: string;
  description: string;
  location: string;
  area_hectares: number;
  status: string;
  ponds_count: number;
  ponds: Pond[];
}

interface Pond {
  id: number;
  name: string;
  status: string;
  fish_count: number;
}

interface ZonesPageProps {
  params: { farmer: string };
}

export default function ZonesPage({ params }: ZonesPageProps) {
  // Extract farmer ID from params (format: f2 -> 2)
  const farmerMatch = params.farmer.match(/^f(\d+)$/);
  const farmerId = farmerMatch ? farmerMatch[1] : null;
  const { user } = useAuth();

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);

  // Fetch farmer zones
  const { data: zones, error, isLoading, mutate } = useSWR<Zone[]>(
    farmerId ? buildApiUrl('/api/farmer/zones') : null,
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: true,
    }
  );

  const handleCreateZone = (newZone: Zone) => {
    mutate(); // Refresh the data
    setIsCreateModalOpen(false);
  };

  const handleEditZone = (updatedZone: Zone) => {
    mutate(); // Refresh the data
    setIsEditModalOpen(false);
    setSelectedZone(null);
  };

  const handleDeleteZone = async (zoneId: number) => {
    if (!confirm('Are you sure you want to delete this zone? This action cannot be undone.')) {
      return;
    }

    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      const response = await fetch(buildApiUrl(`/api/farmer/zones/${zoneId}`), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete zone');
      }

      mutate(); // Refresh the data
    } catch (error) {
      console.error('Error deleting zone:', error);
      alert('Failed to delete zone. Please try again.');
    }
  };

  const openEditModal = (zone: Zone) => {
    setSelectedZone(zone);
    setIsEditModalOpen(true);
  };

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
          <p className="mt-4 text-gray-600">Loading zones...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Error Loading Zones</div>
          <p className="text-gray-600">Unable to load zones data. Please try again.</p>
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
      case 'active': return 'bg-green-100 text-green-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPondStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      case 'maintenance': return 'bg-blue-100 text-blue-800';
      case 'empty': return 'bg-gray-100 text-gray-800';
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
                <h1 className="text-3xl font-bold text-gray-900">
                  {user?.name ? `${user.name} - Zones` : `Farmer ${farmerId} - Zones`}
                </h1>
                <p className="mt-2 text-gray-600">Manage aquaculture zones and ponds</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-500">
                  Total Zones: {zones?.length || 0}
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Add New Zone
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Zones Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {zones && zones.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {zones.map((zone) => (
              <div key={zone.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                {/* Zone Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{zone.name}</h3>
                      <p className="text-gray-600 mt-1">{zone.description}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(zone.status)}`}>
                      {zone.status}
                    </span>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Location:</span>
                      <span className="ml-2 text-gray-900">{zone.location}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Area:</span>
                      <span className="ml-2 text-gray-900">{zone.area_hectares} hectares</span>
                    </div>
                  </div>
                </div>

                {/* Ponds in Zone */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">
                      Ponds ({zone.ponds_count})
                    </h4>
                    <a
                      href={`/framer/${params.farmer}/z${zone.id}`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details →
                    </a>
                  </div>

                  {zone.ponds && zone.ponds.length > 0 ? (
                    <div className="space-y-3">
                      {zone.ponds.map((pond) => (
                        <div key={pond.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center">
                            <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                            <div>
                              <div className="font-medium text-gray-900">{pond.name}</div>
                              <div className="text-sm text-gray-500">
                                {pond.fish_count.toLocaleString()} fish
                              </div>
                            </div>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPondStatusColor(pond.status)}`}>
                            {pond.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <div className="text-4xl mb-2">🏞️</div>
                      <p>No ponds in this zone yet</p>
                    </div>
                  )}
                </div>

                {/* Zone Actions */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                  <div className="flex space-x-2">
                    <a
                      href={`/framer/${params.farmer}/z${zone.id}`}
                      className="flex-1 text-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                    >
                      Manage
                    </a>
                    <a
                      href={`/framer/${params.farmer}/z${zone.id}/ponds`}
                      className="flex-1 text-center px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                    >
                      Ponds
                    </a>
                    <button
                      onClick={() => openEditModal(zone)}
                      className="flex-1 px-3 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteZone(zone.id)}
                      className="flex-1 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏞️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Zones Found</h3>
            <p className="text-gray-600 mb-6">This farmer hasn't created any zones yet.</p>
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Create First Zone
            </button>
          </div>
        )}
      </div>

      {/* Back to Farmer Dashboard */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <a
          href={`/framer/${params.farmer}`}
          className="inline-flex items-center text-blue-600 hover:text-blue-800"
        >
          ← Back to {user?.name ? `${user.name}'s Dashboard` : 'Farmer Dashboard'}
        </a>
      </div>

      {/* Create Zone Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Zone"
        size="lg"
      >
        <ZoneForm
          onSubmit={handleCreateZone}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      {/* Edit Zone Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedZone(null);
        }}
        title="Edit Zone"
        size="lg"
      >
        {selectedZone && (
          <ZoneForm
            zone={selectedZone}
            onSubmit={handleEditZone}
            onCancel={() => {
              setIsEditModalOpen(false);
              setSelectedZone(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
