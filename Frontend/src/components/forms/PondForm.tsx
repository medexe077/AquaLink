'use client'
import React, { useState, useEffect } from 'react';
import { buildApiUrl } from '@/lib/api';

interface Zone {
  id: number;
  name: string;
}

interface Pond {
  id?: number;
  zone_id: number;
  name: string;
  description: string;
  capacity_liters?: number;
  depth_meters?: number;
  surface_area_sqm?: number;
  fish_species?: string;
  fish_count?: number;
  stocking_date?: string;
  expected_harvest_date?: string;
  status: 'healthy' | 'warning' | 'critical' | 'maintenance' | 'empty';
  water_quality_targets?: Record<string, any>;
  feeding_schedule?: Record<string, any>;
}

interface PondFormProps {
  pond?: Pond;
  onSubmit: (pond: Pond) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function PondForm({ pond, onSubmit, onCancel, isLoading = false }: PondFormProps) {
  const [formData, setFormData] = useState<Pond>({
    zone_id: pond?.zone_id || 0,
    name: pond?.name || '',
    description: pond?.description || '',
    capacity_liters: pond?.capacity_liters || undefined,
    depth_meters: pond?.depth_meters || undefined,
    surface_area_sqm: pond?.surface_area_sqm || undefined,
    fish_species: pond?.fish_species || '',
    fish_count: pond?.fish_count || 0,
    stocking_date: pond?.stocking_date || '',
    expected_harvest_date: pond?.expected_harvest_date || '',
    status: pond?.status || 'healthy',
  });

  const [zones, setZones] = useState<Zone[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch zones for dropdown
  useEffect(() => {
    const fetchZones = async () => {
      try {
        const token = document.cookie
          .split('; ')
          .find(row => row.startsWith('auth-token='))
          ?.split('=')[1];

        const response = await fetch(buildApiUrl('/api/farmer/zones'), {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
          },
        });

        if (response.ok) {
          const zonesData = await response.json();
          setZones(zonesData);
        }
      } catch (error) {
        console.error('Error fetching zones:', error);
      }
    };

    fetchZones();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['capacity_liters', 'depth_meters', 'surface_area_sqm', 'fish_count'].includes(name)
        ? parseFloat(value) || 0 
        : name === 'zone_id' 
        ? parseInt(value) || 0
        : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Pond name is required';
    }

    if (!formData.zone_id || formData.zone_id === 0) {
      newErrors.zone_id = 'Please select a zone';
    }

    if (formData.capacity_liters && formData.capacity_liters <= 0) {
      newErrors.capacity_liters = 'Capacity must be greater than 0';
    }

    if (formData.depth_meters && formData.depth_meters <= 0) {
      newErrors.depth_meters = 'Depth must be greater than 0';
    }

    if (formData.surface_area_sqm && formData.surface_area_sqm <= 0) {
      newErrors.surface_area_sqm = 'Surface area must be greater than 0';
    }

    if (formData.fish_count && formData.fish_count < 0) {
      newErrors.fish_count = 'Fish count cannot be negative';
    }

    if (formData.stocking_date && formData.expected_harvest_date) {
      const stockingDate = new Date(formData.stocking_date);
      const harvestDate = new Date(formData.expected_harvest_date);
      if (harvestDate <= stockingDate) {
        newErrors.expected_harvest_date = 'Harvest date must be after stocking date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      const url = pond?.id 
        ? buildApiUrl(`/api/farmer/ponds/${pond.id}`)
        : buildApiUrl('/api/farmer/ponds');

      const method = pond?.id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.errors) {
          setErrors(errorData.errors);
        } else {
          throw new Error(errorData.message || 'Failed to save pond');
        }
        return;
      }

      const result = await response.json();
      onSubmit(result.pond || result);
    } catch (error) {
      console.error('Error saving pond:', error);
      setErrors({ general: 'Failed to save pond. Please try again.' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errors.general && (
        <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
          {errors.general}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Pond Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.name ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Enter pond name"
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="zone_id" className="block text-sm font-medium text-gray-700 mb-1">
            Zone *
          </label>
          <select
            id="zone_id"
            name="zone_id"
            value={formData.zone_id}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.zone_id ? 'border-red-300' : 'border-gray-300'
            }`}
          >
            <option value={0}>Select a zone</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>
          {errors.zone_id && <p className="mt-1 text-sm text-red-600">{errors.zone_id}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter pond description"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="capacity_liters" className="block text-sm font-medium text-gray-700 mb-1">
            Capacity (Liters)
          </label>
          <input
            type="number"
            id="capacity_liters"
            name="capacity_liters"
            value={formData.capacity_liters || ''}
            onChange={handleChange}
            step="0.01"
            min="0"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.capacity_liters ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="0"
          />
          {errors.capacity_liters && <p className="mt-1 text-sm text-red-600">{errors.capacity_liters}</p>}
        </div>

        <div>
          <label htmlFor="depth_meters" className="block text-sm font-medium text-gray-700 mb-1">
            Depth (Meters)
          </label>
          <input
            type="number"
            id="depth_meters"
            name="depth_meters"
            value={formData.depth_meters || ''}
            onChange={handleChange}
            step="0.01"
            min="0"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.depth_meters ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="0.00"
          />
          {errors.depth_meters && <p className="mt-1 text-sm text-red-600">{errors.depth_meters}</p>}
        </div>

        <div>
          <label htmlFor="surface_area_sqm" className="block text-sm font-medium text-gray-700 mb-1">
            Surface Area (m²)
          </label>
          <input
            type="number"
            id="surface_area_sqm"
            name="surface_area_sqm"
            value={formData.surface_area_sqm || ''}
            onChange={handleChange}
            step="0.01"
            min="0"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.surface_area_sqm ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="0.00"
          />
          {errors.surface_area_sqm && <p className="mt-1 text-sm text-red-600">{errors.surface_area_sqm}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fish_species" className="block text-sm font-medium text-gray-700 mb-1">
            Fish Species
          </label>
          <input
            type="text"
            id="fish_species"
            name="fish_species"
            value={formData.fish_species || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Tilapia, Catfish"
          />
        </div>

        <div>
          <label htmlFor="fish_count" className="block text-sm font-medium text-gray-700 mb-1">
            Fish Count
          </label>
          <input
            type="number"
            id="fish_count"
            name="fish_count"
            value={formData.fish_count || ''}
            onChange={handleChange}
            min="0"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.fish_count ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="0"
          />
          {errors.fish_count && <p className="mt-1 text-sm text-red-600">{errors.fish_count}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="stocking_date" className="block text-sm font-medium text-gray-700 mb-1">
            Stocking Date
          </label>
          <input
            type="date"
            id="stocking_date"
            name="stocking_date"
            value={formData.stocking_date || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="expected_harvest_date" className="block text-sm font-medium text-gray-700 mb-1">
            Expected Harvest Date
          </label>
          <input
            type="date"
            id="expected_harvest_date"
            name="expected_harvest_date"
            value={formData.expected_harvest_date || ''}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.expected_harvest_date ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.expected_harvest_date && <p className="mt-1 text-sm text-red-600">{errors.expected_harvest_date}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="healthy">Healthy</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
          <option value="maintenance">Maintenance</option>
          <option value="empty">Empty</option>
        </select>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : pond?.id ? 'Update Pond' : 'Create Pond'}
        </button>
      </div>
    </form>
  );
}
