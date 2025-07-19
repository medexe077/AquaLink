'use client'
import React, { useState } from 'react';
import useSWR from 'swr';
import { fetcher, buildApiUrl } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';

interface Alert {
  id: number;
  type: 'sensor' | 'pond' | 'system' | 'maintenance';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  pond_id?: number;
  zone_id?: number;
  sensor_id?: number;
  sensor_type?: string;
  sensor_value?: number;
  threshold_min?: number;
  threshold_max?: number;
  is_read: boolean;
  is_resolved: boolean;
  resolved_at?: string;
  created_at: string;
  updated_at: string;
  pond?: { id: number; name: string };
  zone?: { id: number; name: string };
  sensor?: { id: number; name: string; type: string };
}

interface AlertStats {
  total: number;
  unread: number;
  unresolved: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  recent_24h: number;
}

export default function AlertsPage() {
  const [filter, setFilter] = useState<'all' | 'unread' | 'unresolved'>('all');
  const { user } = useAuth();

  // Fetch notifications (alerts)
  const { data: notificationsData, error, isLoading, mutate } = useSWR(
    buildApiUrl('/api/farmer/notifications'),
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: true,
    }
  );

  // Fetch notification stats
  const { data: stats } = useSWR<AlertStats>(
    buildApiUrl('/api/farmer/notifications/stats'),
    fetcher,
    {
      refreshInterval: 30000,
    }
  );

  const alerts: Alert[] = notificationsData?.data || [];

  const handleMarkAsRead = async (alertId: number) => {
    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      const response = await fetch(buildApiUrl(`/api/farmer/notifications/${alertId}/read`), {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        mutate(); // Refresh the data
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAsResolved = async (alertId: number) => {
    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      const response = await fetch(buildApiUrl(`/api/farmer/notifications/${alertId}/resolve`), {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        mutate(); // Refresh the data
      }
    } catch (error) {
      console.error('Error marking notification as resolved:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      const response = await fetch(buildApiUrl('/api/farmer/notifications/read-all'), {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        mutate(); // Refresh the data
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const handleDeleteAlert = async (alertId: number) => {
    if (!confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      const response = await fetch(buildApiUrl(`/api/farmer/notifications/${alertId}`), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        mutate(); // Refresh the data
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  // Filter alerts based on current filter
  const filteredAlerts = alerts.filter(alert => {
    switch (filter) {
      case 'unread':
        return !alert.is_read;
      case 'unresolved':
        return !alert.is_resolved;
      default:
        return true;
    }
  });

  const activeAlerts = filteredAlerts.filter(alert => !alert.is_resolved);
  const resolvedAlerts = filteredAlerts.filter(alert => alert.is_resolved);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return '🚨';
      case 'high': return '⚠️';
      case 'medium': return '⚡';
      case 'low': return 'ℹ️';
      default: return '📢';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'sensor': return '📊';
      case 'pond': return '🏊‍♂️';
      case 'system': return '⚙️';
      default: return '📢';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)} hours ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)} days ago`;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading alerts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Error Loading Alerts</div>
          <p className="text-gray-600">Unable to load alerts data. Please try again.</p>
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
                  {user?.name ? `${user.name} - Alerts & Notifications` : 'Alerts & Notifications'}
                </h1>
                <p className="mt-2 text-gray-600">Monitor system alerts and pond conditions</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-sm text-red-600 font-medium">
                  {stats?.unresolved || 0} Active Alerts
                </div>
                <div className="flex space-x-2">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value as 'all' | 'unread' | 'unresolved')}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="all">All Alerts</option>
                    <option value="unread">Unread Only</option>
                    <option value="unresolved">Unresolved Only</option>
                  </select>
                  <button
                    onClick={handleMarkAllAsRead}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Mark All Read
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alert Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-sm">🚨</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {stats?.critical || 0}
                </div>
                <div className="text-sm text-gray-600">Critical</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-sm">⚠️</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {stats?.high || 0}
                </div>
                <div className="text-sm text-gray-600">High</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-sm">⚡</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {stats?.medium || 0}
                </div>
                <div className="text-sm text-gray-600">Medium</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white text-sm">ℹ️</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {stats?.low || 0}
                </div>
                <div className="text-sm text-gray-600">Low</div>
              </div>
            </div>
          </div>
        </div>

        {/* Active Alerts */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Active Alerts</h2>
          {activeAlerts.length > 0 ? (
            <div className="space-y-4">
              {activeAlerts.map((alert) => (
                <div key={alert.id} className={`bg-white rounded-lg shadow border-l-4 p-6 ${getSeverityColor(alert.severity)}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 mr-4">
                        <div className="text-2xl">
                          {getSeverityIcon(alert.severity)}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{alert.title}</h3>
                          <span className="ml-2 text-sm">{getTypeIcon(alert.type)}</span>
                          <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                            {alert.severity}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-2">{alert.message}</p>
                        <div className="flex items-center text-sm text-gray-500 space-x-4">
                          {alert.pond && (
                            <span>🏊‍♂️ {alert.pond.name}</span>
                          )}
                          {alert.zone && (
                            <span>🏞️ {alert.zone.name}</span>
                          )}
                          {alert.sensor_type && (
                            <span>📊 {alert.sensor_type} sensor</span>
                          )}
                          {alert.sensor_value && (
                            <span>📈 {alert.sensor_value}</span>
                          )}
                          <span>⏰ {formatTimeAgo(alert.created_at)}</span>
                          {!alert.is_read && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">Unread</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {!alert.is_read && (
                        <button
                          onClick={() => handleMarkAsRead(alert.id)}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                        >
                          Mark Read
                        </button>
                      )}
                      {!alert.is_resolved && (
                        <button
                          onClick={() => handleMarkAsResolved(alert.id)}
                          className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                        >
                          Resolve
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteAlert(alert.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Alerts</h3>
              <p className="text-gray-600">All systems are running normally.</p>
            </div>
          )}
        </div>

        {/* Resolved Alerts */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recently Resolved</h2>
          {resolvedAlerts.length > 0 ? (
            <div className="space-y-4">
              {resolvedAlerts.map((alert) => (
                <div key={alert.id} className="bg-white rounded-lg shadow p-6 opacity-75">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 mr-4">
                        <div className="text-2xl opacity-50">
                          {getSeverityIcon(alert.severity)}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <h3 className="text-lg font-semibold text-gray-700">{alert.title}</h3>
                          <span className="ml-2 text-sm opacity-50">{getTypeIcon(alert.type)}</span>
                          <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Resolved
                          </span>
                        </div>
                        <p className="text-gray-600 mb-2">{alert.message}</p>
                        <div className="flex items-center text-sm text-gray-500 space-x-4">
                          {alert.pond && (
                            <span>🏊‍♂️ {alert.pond.name}</span>
                          )}
                          {alert.zone && (
                            <span>🏞️ {alert.zone.name}</span>
                          )}
                          {alert.sensor_type && (
                            <span>📊 {alert.sensor_type} sensor</span>
                          )}
                          <span>⏰ {formatTimeAgo(alert.created_at)}</span>
                          <span>✅ Resolved {alert.resolved_at ? formatTimeAgo(alert.resolved_at) : ''}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Recent Activity</h3>
              <p className="text-gray-600">No alerts have been resolved recently.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
