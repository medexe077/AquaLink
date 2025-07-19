'use client'
import React, { useState } from 'react';
import useSWR from 'swr';
import { fetcher, buildApiUrl } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import Modal from '@/components/ui/modal';
import PondForm from '@/components/forms/PondForm';
import { 
  Droplets, 
  Thermometer, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Fish, 
  MapPin, 
  Search, 
  Filter, 
  Plus,
  Grid3X3,
  List,
  Eye,
  Settings,
  BarChart3,
  Edit,
  Trash2
} from 'lucide-react';

interface Pond {
  id: number;
  name: string;
  description: string;
  zone_id: number;
  capacity_liters?: number;
  depth_meters?: number;
  surface_area_sqm?: number;
  fish_species?: string;
  fish_count: number;
  stocking_date?: string;
  expected_harvest_date?: string;
  status: string;
  zone?: { id: number; name: string };
  sensors?: Array<{ id: number; name: string; type: string; status: string }>;
}

interface PondsPageProps {
  params?: { farmer: string };
}

export default function PondsPage({ params }: PondsPageProps) {
  const [view, setView] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPond, setSelectedPond] = useState<Pond | null>(null);
  const { user } = useAuth();

  // Fetch ponds from API
  const { data: ponds, error, isLoading, mutate } = useSWR<Pond[]>(
    buildApiUrl('/api/farmer/ponds'),
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: true,
    }
  );

  const handleCreatePond = (newPond: Pond) => {
    mutate(); // Refresh the data
    setIsCreateModalOpen(false);
  };

  const handleEditPond = (updatedPond: Pond) => {
    mutate(); // Refresh the data
    setIsEditModalOpen(false);
    setSelectedPond(null);
  };

  const handleDeletePond = async (pondId: number) => {
    if (!confirm('Are you sure you want to delete this pond? This action cannot be undone.')) {
      return;
    }

    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      const response = await fetch(buildApiUrl(`/api/farmer/ponds/${pondId}`), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete pond');
      }

      mutate(); // Refresh the data
    } catch (error) {
      console.error('Error deleting pond:', error);
      alert('Failed to delete pond. Please try again.');
    }
  };

  const openEditModal = (pond: Pond) => {
    setSelectedPond(pond);
    setIsEditModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading ponds...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Error Loading Ponds</div>
          <p className="text-gray-600">Unable to load ponds data. Please try again.</p>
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

  // Filter ponds based on search and status
  const filteredPonds = (ponds || []).filter(pond => {
    const matchesSearch = pond.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pond.fish_species?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pond.zone?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || pond.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      case 'maintenance': return 'bg-blue-100 text-blue-800';
      case 'empty': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'critical': return <AlertTriangle className="h-4 w-4" />;
      case 'maintenance': return <Settings className="h-4 w-4" />;
      case 'empty': return <Clock className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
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
                  {user?.name ? `${user.name} - Ponds` : 'Ponds'}
                </h1>
                <p className="mt-2 text-gray-600">Manage your aquaculture ponds</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-500">
                  Total Ponds: {filteredPonds.length}
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add New Pond</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search ponds..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Status</option>
                <option value="healthy">Healthy</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
                <option value="maintenance">Maintenance</option>
                <option value="empty">Empty</option>
              </select>
            </div>
          </div>

          {/* View Toggle */}
          <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-md transition-colors ${
                view === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-md transition-colors ${
                view === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Ponds Display */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        {filteredPonds.length > 0 ? (
          view === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPonds.map((pond) => (
                <div key={pond.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  {/* Pond Header */}
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xl font-bold text-gray-900">{pond.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${getStatusColor(pond.status)}`}>
                        {getStatusIcon(pond.status)}
                        <span className="ml-1">{pond.status}</span>
                      </span>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3">{pond.description}</p>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Zone:</span>
                        <span className="ml-2 text-gray-900">{pond.zone?.name || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Species:</span>
                        <span className="ml-2 text-gray-900">{pond.fish_species || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Fish Count:</span>
                        <span className="ml-2 text-gray-900">{pond.fish_count?.toLocaleString() || 0}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Sensors:</span>
                        <span className="ml-2 text-gray-900">{pond.sensors?.length || 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pond Details */}
                  <div className="p-6">
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      {pond.capacity_liters && (
                        <div>
                          <span className="text-gray-500">Capacity:</span>
                          <span className="ml-2 text-gray-900">{pond.capacity_liters.toLocaleString()}L</span>
                        </div>
                      )}
                      {pond.depth_meters && (
                        <div>
                          <span className="text-gray-500">Depth:</span>
                          <span className="ml-2 text-gray-900">{pond.depth_meters}m</span>
                        </div>
                      )}
                      {pond.surface_area_sqm && (
                        <div>
                          <span className="text-gray-500">Area:</span>
                          <span className="ml-2 text-gray-900">{pond.surface_area_sqm}m²</span>
                        </div>
                      )}
                      {pond.expected_harvest_date && (
                        <div>
                          <span className="text-gray-500">Harvest:</span>
                          <span className="ml-2 text-gray-900">
                            {new Date(pond.expected_harvest_date).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Sensors Status */}
                    {pond.sensors && pond.sensors.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Sensors</h4>
                        <div className="flex flex-wrap gap-2">
                          {pond.sensors.slice(0, 3).map((sensor) => (
                            <span
                              key={sensor.id}
                              className={`px-2 py-1 rounded-full text-xs ${
                                sensor.status === 'online' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {sensor.type}
                            </span>
                          ))}
                          {pond.sensors.length > 3 && (
                            <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                              +{pond.sensors.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Pond Actions */}
                  <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {/* Navigate to pond details */}}
                        className="flex-1 text-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm flex items-center justify-center space-x-1"
                      >
                        <Eye className="h-4 w-4" />
                        <span>View</span>
                      </button>
                      <button
                        onClick={() => openEditModal(pond)}
                        className="flex-1 px-3 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors text-sm flex items-center justify-center space-x-1"
                      >
                        <Edit className="h-4 w-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeletePond(pond.id)}
                        className="flex-1 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm flex items-center justify-center space-x-1"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // List View
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Ponds List</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {filteredPonds.map((pond) => (
                  <div key={pond.id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4">
                          <div>
                            <h4 className="text-lg font-medium text-gray-900">{pond.name}</h4>
                            <p className="text-sm text-gray-600">{pond.zone?.name} • {pond.fish_species}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 ${getStatusColor(pond.status)}`}>
                            {getStatusIcon(pond.status)}
                            <span className="ml-1">{pond.status}</span>
                          </span>
                        </div>
                        <div className="mt-2 flex items-center space-x-6 text-sm text-gray-500">
                          <span>🐟 {pond.fish_count?.toLocaleString() || 0} fish</span>
                          <span>📊 {pond.sensors?.length || 0} sensors</span>
                          {pond.capacity_liters && <span>💧 {pond.capacity_liters.toLocaleString()}L</span>}
                          {pond.expected_harvest_date && (
                            <span>📅 Harvest: {new Date(pond.expected_harvest_date).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {/* Navigate to pond details */}}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(pond)}
                          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-md"
                          title="Edit Pond"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePond(pond.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                          title="Delete Pond"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏊‍♂️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Ponds Found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || filterStatus !== 'all' 
                ? 'No ponds match your current filters.' 
                : "You haven't created any ponds yet."}
            </p>
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create First Pond
            </button>
          </div>
        )}
      </div>

      {/* Create Pond Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Pond"
        size="lg"
      >
        <PondForm
          onSubmit={handleCreatePond}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      {/* Edit Pond Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedPond(null);
        }}
        title="Edit Pond"
        size="lg"
      >
        {selectedPond && (
          <PondForm
            pond={selectedPond}
            onSubmit={handleEditPond}
            onCancel={() => {
              setIsEditModalOpen(false);
              setSelectedPond(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
