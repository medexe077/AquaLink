'use client'
import React, { useState } from 'react';
import useSWR from 'swr';
import { fetcher, buildApiUrl } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';

interface AnalyticsOverview {
  period: {
    days: number;
    start_date: string;
    end_date: string;
  };
  zones: {
    total: number;
    active: number;
    maintenance: number;
  };
  ponds: {
    total: number;
    healthy: number;
    warning: number;
    critical: number;
    total_fish: number;
    average_fish_per_pond: number;
  };
  sensors: {
    total: number;
    online: number;
    offline: number;
  };
  readings: {
    total_last_30_days: number;
    critical_readings: number;
  };
}

interface PondPerformance {
  pond_id: number;
  pond_name: string;
  zone_name: string;
  fish_count: number;
  fish_species: string;
  status: string;
  sensor_data: Record<string, any>;
  health_score: number;
}

interface WaterQualityData {
  pond_id: number;
  pond_name: string;
  parameters: Record<string, {
    current_value: number;
    unit: string;
    min_threshold: number;
    max_threshold: number;
    avg_value: number;
    trend: 'increasing' | 'decreasing' | 'stable';
    status: 'normal' | 'warning' | 'critical';
    readings: Array<{
      value: number;
      recorded_at: string;
      status: string;
    }>;
  }>;
}

export default function ReportsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState(30);
  const [selectedReport, setSelectedReport] = useState<'overview' | 'performance' | 'water-quality'>('overview');
  const { user } = useAuth();

  // Fetch analytics overview
  const { data: overview, error: overviewError, isLoading: overviewLoading } = useSWR<AnalyticsOverview>(
    buildApiUrl(`/api/farmer/analytics/overview?days=${selectedPeriod}`),
    fetcher,
    {
      refreshInterval: 60000,
    }
  );

  // Fetch pond performance
  const { data: performanceData, error: performanceError, isLoading: performanceLoading } = useSWR<{
    ponds: PondPerformance[];
  }>(
    selectedReport === 'performance' ? buildApiUrl(`/api/farmer/analytics/pond-performance?days=${selectedPeriod}`) : null,
    fetcher,
    {
      refreshInterval: 60000,
    }
  );

  // Fetch water quality data
  const { data: waterQualityData, error: waterQualityError, isLoading: waterQualityLoading } = useSWR<{
    water_quality: WaterQualityData[];
  }>(
    selectedReport === 'water-quality' ? buildApiUrl(`/api/farmer/analytics/water-quality?days=${selectedPeriod}`) : null,
    fetcher,
    {
      refreshInterval: 60000,
    }
  );

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    if (score >= 40) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': case 'healthy': return 'bg-green-100 text-green-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return '📈';
      case 'decreasing': return '📉';
      case 'stable': return '➡️';
      default: return '❓';
    }
  };

  if (overviewLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  if (overviewError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Error Loading Reports</div>
          <p className="text-gray-600">Unable to load reports data. Please try again.</p>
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
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {user?.name ? `${user.name} - Reports & Analytics` : 'Reports & Analytics'}
                </h1>
                <p className="mt-2 text-gray-600">Comprehensive insights into your aquaculture operations</p>
              </div>
              <div className="flex items-center space-x-4">
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                  className="px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value={7}>Last 7 days</option>
                  <option value={30}>Last 30 days</option>
                  <option value={90}>Last 90 days</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Report Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setSelectedReport('overview')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedReport === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setSelectedReport('performance')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedReport === 'performance'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Pond Performance
              </button>
              <button
                onClick={() => setSelectedReport('water-quality')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedReport === 'water-quality'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Water Quality
              </button>
            </nav>
          </div>
        </div>

        {/* Overview Report */}
        {selectedReport === 'overview' && overview && (
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">Z</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Zones</p>
                    <p className="text-2xl font-bold text-gray-900">{overview.zones.total}</p>
                    <p className="text-xs text-green-600">{overview.zones.active} active</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">P</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Ponds</p>
                    <p className="text-2xl font-bold text-gray-900">{overview.ponds.total}</p>
                    <p className="text-xs text-green-600">{overview.ponds.healthy} healthy</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">🐟</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Fish</p>
                    <p className="text-2xl font-bold text-gray-900">{overview.ponds.total_fish.toLocaleString()}</p>
                    <p className="text-xs text-gray-600">Avg: {overview.ponds.average_fish_per_pond}/pond</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">S</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Active Sensors</p>
                    <p className="text-2xl font-bold text-gray-900">{overview.sensors.online}</p>
                    <p className="text-xs text-gray-600">{overview.sensors.offline} offline</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Pond Health Distribution */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pond Health Distribution</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">{overview.ponds.healthy}</div>
                  <div className="text-sm text-green-700">Healthy Ponds</div>
                  <div className="text-xs text-gray-600">
                    {overview.ponds.total > 0 ? Math.round((overview.ponds.healthy / overview.ponds.total) * 100) : 0}%
                  </div>
                </div>

                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-3xl font-bold text-yellow-600">{overview.ponds.warning}</div>
                  <div className="text-sm text-yellow-700">Warning Ponds</div>
                  <div className="text-xs text-gray-600">
                    {overview.ponds.total > 0 ? Math.round((overview.ponds.warning / overview.ponds.total) * 100) : 0}%
                  </div>
                </div>

                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-3xl font-bold text-red-600">{overview.ponds.critical}</div>
                  <div className="text-sm text-red-700">Critical Ponds</div>
                  <div className="text-xs text-gray-600">
                    {overview.ponds.total > 0 ? Math.round((overview.ponds.critical / overview.ponds.total) * 100) : 0}%
                  </div>
                </div>
              </div>
            </div>

            {/* Sensor Activity */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Sensor Activity ({selectedPeriod} days)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{overview.readings.total_last_30_days.toLocaleString()}</div>
                  <div className="text-sm text-gray-600">Total Readings</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-600">{overview.readings.critical_readings}</div>
                  <div className="text-sm text-gray-600">Critical Readings</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Performance Report */}
        {selectedReport === 'performance' && (
          <div className="space-y-6">
            {performanceLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading performance data...</p>
              </div>
            ) : performanceData?.ponds ? (
              performanceData.ponds.map((pond) => (
                <div key={pond.pond_id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{pond.pond_name}</h3>
                      <p className="text-sm text-gray-600">{pond.zone_name} • {pond.fish_species} • {pond.fish_count.toLocaleString()} fish</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(pond.status)}`}>
                        {pond.status}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getHealthScoreColor(pond.health_score)}`}>
                        Health: {pond.health_score}%
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {Object.entries(pond.sensor_data).map(([sensorType, data]: [string, any]) => (
                      <div key={sensorType} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-gray-900 capitalize">{sensorType}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            data.critical_readings > 0 ? 'bg-red-100 text-red-800' :
                            data.warning_readings > 0 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {data.critical_readings > 0 ? 'Critical' :
                             data.warning_readings > 0 ? 'Warning' : 'Normal'}
                          </span>
                        </div>
                        <div className="text-lg font-bold text-gray-900">
                          {data.avg_value} {data.unit}
                        </div>
                        <div className="text-xs text-gray-600">
                          Range: {data.min_value} - {data.max_value} {data.unit}
                        </div>
                        <div className="text-xs text-gray-600">
                          {data.readings_count} readings
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-500">No performance data available</div>
              </div>
            )}
          </div>
        )}

        {/* Water Quality Report */}
        {selectedReport === 'water-quality' && (
          <div className="space-y-6">
            {waterQualityLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading water quality data...</p>
              </div>
            ) : waterQualityData?.water_quality ? (
              waterQualityData.water_quality.map((pond) => (
                <div key={pond.pond_id} className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">{pond.pond_name}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Object.entries(pond.parameters).map(([parameter, data]) => (
                      <div key={parameter} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-gray-900 capitalize">{parameter}</h4>
                          <div className="flex items-center space-x-1">
                            <span>{getTrendIcon(data.trend)}</span>
                            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(data.status)}`}>
                              {data.status}
                            </span>
                          </div>
                        </div>
                        
                        <div className="text-lg font-bold text-gray-900 mb-1">
                          {data.current_value} {data.unit}
                        </div>
                        
                        <div className="text-sm text-gray-600 mb-2">
                          Avg: {data.avg_value} {data.unit}
                        </div>
                        
                        <div className="text-xs text-gray-500">
                          Range: {data.min_threshold} - {data.max_threshold} {data.unit}
                        </div>
                        
                        <div className="text-xs text-gray-500">
                          Trend: {data.trend}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-500">No water quality data available</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
