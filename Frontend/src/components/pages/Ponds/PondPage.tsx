'use client'
import React, { useState, useEffect } from 'react';
import {
  Thermometer,
  Droplets,
  Wind,
  Activity,
  Camera,
  Settings,
  History,
  AlertTriangle,
  Fish,
  Calendar,
  FileText,
  Bell,
  Download,
  Share2,
  Plus,
  Eye,
  ArrowLeft,
  Beaker,
  Waves,
  TrendingUp,
  TrendingDown,
  Minus,
  Battery,
  BatteryLow
} from 'lucide-react';
import useSWR from 'swr';
import { fetcher, buildApiUrl } from '@/lib/api';
import SimpleChart from '@/components/dashboard/SimpleChart';
import MultiLineChart from '@/components/dashboard/MultiLineChart';

interface PondPageProps {
  params: { farmer: string; zone: string; pond: string };
}

// Removed CountUp component to prevent animation loops

const PondDashboard: React.FC<PondPageProps> = ({ params }) => {
  const [farmer, setFarmer] = useState<string>('');
  const [zone, setZone] = useState<string>('');
  const [pond, setPond] = useState<string>('');
  const [farmerId, setFarmerId] = useState<string | null>(null);
  const [zoneId, setZoneId] = useState<string | null>(null);
  const [pondId, setPondId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'config' | 'history'>('dashboard');

  // Handle params if they're a Promise (Next.js 15+)
  useEffect(() => {
    const resolveParams = async () => {
      const resolvedParams = await Promise.resolve(params);
      setFarmer(resolvedParams.farmer);
      setZone(resolvedParams.zone);
      setPond(resolvedParams.pond);
      
      // Extract IDs from params
      const farmerMatch = resolvedParams.farmer.match(/^f(\d+)$/);
      const zoneMatch = resolvedParams.zone.match(/^z(\d+)$/);
      const pondMatch = resolvedParams.pond.match(/^p(\d+)$/);
      
      setFarmerId(farmerMatch ? farmerMatch[1] : null);
      setZoneId(zoneMatch ? zoneMatch[1] : null);
      setPondId(pondMatch ? pondMatch[1] : null);
    };
    
    resolveParams();
  }, [params]);

  // Removed currentTime to prevent re-renders

  // Fetch pond details
  const { data: pondData, error: pondError, isLoading: pondLoading } = useSWR(
    pondId ? buildApiUrl(`/api/farmer/ponds/${pondId}`) : null,
    fetcher,
    { refreshInterval: 30000 }
  );

  // Fetch zone details for parent zone name
  const { data: zoneData } = useSWR(
    zoneId ? buildApiUrl(`/api/farmer/zones/${zoneId}`) : null,
    fetcher
  );

  // Mock sensor data - categorized into Physical and Chemical
  const physicalSensors = {
    temperature: { value: 24.5, unit: '°C', status: 'normal', trend: 'stable', icon: Thermometer, color: 'red' },
    oxygen: { value: 8.2, unit: 'mg/L', status: 'good', trend: 'stable', icon: Wind, color: 'green' },
    turbidity: { value: 2.1, unit: 'NTU', status: 'normal', trend: 'falling', icon: Activity, color: 'purple' },
    conductivity: { value: 450, unit: 'μS/cm', status: 'normal', trend: 'stable', icon: Activity, color: 'yellow' }
  };

  const chemicalSensors = {
    ph: { value: 7.8, unit: 'pH', status: 'warning', trend: 'rising', icon: Droplets, color: 'blue' },
    nitrite: { value: 0.15, unit: 'mg/L', status: 'normal', trend: 'stable', icon: Beaker, color: 'orange' },
    nitrate: { value: 12.5, unit: 'mg/L', status: 'good', trend: 'falling', icon: Beaker, color: 'green' },
    ammonia: { value: 0.08, unit: 'mg/L', status: 'good', trend: 'stable', icon: Waves, color: 'cyan' }
  };

  const alerts = [
    { id: 1, type: 'warning', message: 'pH level slightly elevated', time: '2 hours ago' },
    { id: 2, type: 'info', message: 'Feeding scheduled in 30 minutes', time: '1 hour ago' }
  ];

  // Mock sensors data for sensor management with battery tracking
  const [sensors, setSensors] = useState([
    { id: 1, name: 'Temperature Sensor 1', type: 'temperature', dataSource: 'central_gateway', status: 'active', batteryLevel: 85, lastBatteryUpdate: '2024-01-15 14:30', batteryStatus: 'good' },
    { id: 2, name: 'pH Sensor 1', type: 'ph', dataSource: 'direct_connection', status: 'active', batteryLevel: 92, lastBatteryUpdate: '2024-01-15 14:25', batteryStatus: 'excellent' },
    { id: 3, name: 'Oxygen Sensor 1', type: 'oxygen', dataSource: 'central_gateway', status: 'inactive', batteryLevel: 78, lastBatteryUpdate: '2024-01-15 14:20', batteryStatus: 'good' },
    { id: 4, name: 'Water Level Sensor', type: 'level', dataSource: 'edge_device', status: 'maintenance', batteryLevel: 23, lastBatteryUpdate: '2024-01-15 13:45', batteryStatus: 'critical' },
    { id: 5, name: 'Turbidity Sensor', type: 'turbidity', dataSource: 'iot_sensor', status: 'active', batteryLevel: 67, lastBatteryUpdate: '2024-01-15 14:15', batteryStatus: 'good' },
    { id: 6, name: 'Ammonia Sensor', type: 'ammonia', dataSource: 'iot_sensor', status: 'active', batteryLevel: 45, lastBatteryUpdate: '2024-01-15 14:10', batteryStatus: 'warning' },
    { id: 7, name: 'Nitrite Sensor', type: 'nitrite', dataSource: 'edge_device', status: 'active', batteryLevel: 89, lastBatteryUpdate: '2024-01-15 14:35', batteryStatus: 'excellent' },
  ]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'good': return 'text-green-600 bg-green-50 border-green-200';
      case 'normal': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'danger': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch(trend) {
      case 'rising': return <TrendingUp className="w-4 h-4 text-red-500" />;
      case 'falling': return <TrendingDown className="w-4 h-4 text-green-500" />;
      case 'stable': return <Minus className="w-4 h-4 text-gray-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getColorClasses = (color: string) => {
    const colors = {
      red: 'text-red-500 bg-red-50',
      green: 'text-green-500 bg-green-50',
      blue: 'text-blue-500 bg-blue-50',
      purple: 'text-purple-500 bg-purple-50',
      yellow: 'text-yellow-500 bg-yellow-50',
      orange: 'text-orange-500 bg-orange-50',
      cyan: 'text-cyan-500 bg-cyan-50'
    };
    return colors[color as keyof typeof colors] || 'text-gray-500 bg-gray-50';
  };

  if (pondLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading pond details...</p>
        </div>
      </div>
    );
  }

  if (pondError || !pondId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 text-lg">Error loading pond details</p>
        </div>
      </div>
    );
  }

  // Dashboard Tab Component - Remove animations to prevent loops
  const DashboardTab = () => {
    // Enhanced chart data structure
    const lines = [
      { key: 'Ph', name: 'pH', color: '#3b82f6', unit: '' },
      { key: 'Temp', name: 'Temperature', color: '#ef4444', unit: '°C' },
      { key: 'Turbidity', name: 'Turbidity', color: '#f59e0b', unit: 'NTU' },
      { key: 'Nh3', name: 'Ammonia (NH3)', color: '#84cc16', unit: 'ppm' },
      { key: 'No2', name: 'Nitrite (NO2)', color: '#14b8a6', unit: 'ppm' },
      { key: 'No3', name: 'Nitrate (NO3)', color: '#a855f7', unit: 'ppm' },
      { key: 'O2', name: 'Oxygen (O2)', color: '#f97316', unit: 'mg/L' },
    ];

    const chartData = [
      { name: 'Mon', Ph: 7.2, Temp: 24, Turbidity: 30, Nh3: 0.1, No2: 0.05, No3: 10, O2: 8.5 },
      { name: 'Tue', Ph: 7.1, Temp: 24.2, Turbidity: 32, Nh3: 0.12, No2: 0.06, No3: 11, O2: 8.4 },
      { name: 'Wed', Ph: 7.3, Temp: 23.9, Turbidity: 28, Nh3: 0.09, No2: 0.04, No3: 9, O2: 8.6 },
      { name: 'Thu', Ph: 7.2, Temp: 24.5, Turbidity: 35, Nh3: 0.15, No2: 0.07, No3: 12, O2: 8.2 },
      { name: 'Fri', Ph: 7.4, Temp: 24.8, Turbidity: 33, Nh3: 0.11, No2: 0.05, No3: 10.5, O2: 8.7 },
      { name: 'Sat', Ph: 7.3, Temp: 25, Turbidity: 31, Nh3: 0.1, No2: 0.06, No3: 11.5, O2: 8.5 },
      { name: 'Sun', Ph: 8.1, Temp: 28, Turbidity: 29, Nh3: 0.13, No2: 0.05, No3: 10, O2: 8.6 },
    ];

    return (
      <>
        {/* Enhanced Charts */}
        <SimpleChart data={chartData} lines={lines} />

        {/* Physical Sensors */}
      <div className="mb-8">
        <div className="flex items-center mb-6">
          <div className="p-2 bg-blue-100 rounded-lg mr-3">
            <Thermometer className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Physical Parameters</h2>
            <p className="text-gray-600">Environmental conditions and water quality</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(physicalSensors).map(([key, data]) => (
            <div
              key={key}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-all duration-300 hover:scale-105"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg mr-3 ${getColorClasses(data.color)}`}>
                    <data.icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 capitalize">{key}</span>
                </div>
                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(data.status)}`}>
                  {data.status}
                </span>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold text-gray-900 mb-1">
                    {key === 'temperature' ? data.value.toFixed(1) : data.value}
                  </p>
                  <p className="text-sm text-gray-500 font-medium">{data.unit}</p>
                </div>
                <div className="text-right">
                  <div className="mb-1">{getTrendIcon(data.trend)}</div>
                  <p className="text-xs text-gray-500 capitalize">{data.trend}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chemical Sensors */}
      <div className="mb-8">
        <div className="flex items-center mb-6">
          <div className="p-2 bg-green-100 rounded-lg mr-3">
            <Beaker className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Chemical Parameters</h2>
            <p className="text-gray-600">Water chemistry and nutrient levels</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(chemicalSensors).map(([key, data]) => (
            <div
              key={key}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-all duration-300 hover:scale-105"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg mr-3 ${getColorClasses(data.color)}`}>
                    <data.icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 capitalize">{key}</span>
                </div>
                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(data.status)}`}>
                  {data.status}
                </span>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold text-gray-900 mb-1">
                    {data.value.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500 font-medium">{data.unit}</p>
                </div>
                <div className="text-right">
                  <div className="mb-1">{getTrendIcon(data.trend)}</div>
                  <p className="text-xs text-gray-500 capitalize">{data.trend}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
    );
  };

  // Config Tab Component
  const ConfigTab = () => {
    const [configActiveTab, setConfigActiveTab] = useState<'pond' | 'fish' | 'sensors' | 'battery'>('pond');
    const [showAddSensor, setShowAddSensor] = useState(false);
    const [newSensor, setNewSensor] = useState({
      name: '',
      type: 'temperature',
      dataSource: 'central_gateway'
    });

    const addSensor = () => {
      if (newSensor.name.trim()) {
        setSensors([...sensors, {
          id: sensors.length + 1,
          name: newSensor.name,
          type: newSensor.type,
          dataSource: newSensor.dataSource,
          status: 'active',
          batteryLevel: Math.floor(Math.random() * 40) + 60, // Random battery level between 60-100%
          lastBatteryUpdate: new Date().toISOString().slice(0, 16).replace('T', ' '),
          batteryStatus: 'good'
        }]);
        setNewSensor({ name: '', type: 'temperature', dataSource: 'central_gateway' });
        setShowAddSensor(false);
      }
    };

    const removeSensor = (id: number) => {
      setSensors(sensors.filter(sensor => sensor.id !== id));
    };

    return (
      <div className="space-y-6">
        {/* Config Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border p-2 inline-flex">
          {[
            { key: 'pond', label: 'Pond Config', icon: Settings },
            { key: 'fish', label: 'Fish Population', icon: Fish },
            { key: 'sensors', label: 'Sensor Management', icon: Activity },
            { key: 'battery', label: 'Battery Monitor', icon: Battery }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setConfigActiveTab(tab.key as 'pond' | 'fish' | 'sensors' | 'battery')}
              className={`flex items-center px-4 py-2 rounded-lg transition-all duration-200 hover:scale-105 ${
                configActiveTab === tab.key
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <tab.icon className="h-4 w-4 mr-2" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Pond Config */}
        {configActiveTab === 'pond' && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center mb-6">
              <div className="p-2 bg-blue-100 rounded-lg mr-3">
                <Settings className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Pond Configuration</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pond Name</label>
                <input
                  type="text"
                  defaultValue={pondData?.name || `Pond #${pondId}`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pond Type</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option>Tilapia Production</option>
                  <option>Catfish Production</option>
                  <option>Mixed Species</option>
                  <option>Nursery Pond</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Volume (L)</label>
                <input
                  type="number"
                  defaultValue="50000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Depth (m)</label>
                <input
                  type="number"
                  step="0.1"
                  defaultValue="2.5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="mt-6">
              <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors hover:scale-105">
                Save Configuration
              </button>
            </div>
          </div>
        )}

        {/* Fish Population */}
        {configActiveTab === 'fish' && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center mb-6">
              <div className="p-2 bg-green-100 rounded-lg mr-3">
                <Fish className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Fish Population Management</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fish Species</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option>Tilapia</option>
                  <option>Catfish</option>
                  <option>Carp</option>
                  <option>Bass</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Current Count</label>
                <input
                  type="number"
                  defaultValue="2450"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Average Weight (g)</label>
                <input
                  type="number"
                  defaultValue="180"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Stocking Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expected Harvest</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Survival Rate (%)</label>
                <input
                  type="number"
                  defaultValue="94"
                  min="0"
                  max="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="mt-6">
              <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors hover:scale-105">
                Update Population Data
              </button>
            </div>
          </div>
        )}

        {/* Sensor Management - Simplified for space */}
        {configActiveTab === 'sensors' && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg mr-3">
                  <Activity className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Sensor Management</h3>
              </div>
              <button
                onClick={() => setShowAddSensor(true)}
                className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors hover:scale-105"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Sensor
              </button>
            </div>

            {/* Sensors List */}
            <div className="space-y-4">
              {sensors.map((sensor, index) => (
                <div
                  key={sensor.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-lg ${
                      sensor.type === 'temperature' ? 'bg-red-100 text-red-600' :
                      sensor.type === 'ph' ? 'bg-blue-100 text-blue-600' :
                      sensor.type === 'oxygen' ? 'bg-green-100 text-green-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {sensor.type === 'temperature' && <Thermometer className="w-5 h-5" />}
                      {sensor.type === 'ph' && <Droplets className="w-5 h-5" />}
                      {sensor.type === 'oxygen' && <Wind className="w-5 h-5" />}
                      {sensor.type !== 'temperature' && sensor.type !== 'ph' && sensor.type !== 'oxygen' && <Activity className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{sensor.name}</h4>
                      <p className="text-sm text-gray-600 capitalize">{sensor.type} sensor</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900 capitalize">
                        {sensor.dataSource.replace('_', ' ')}
                      </p>
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-2 ${
                          sensor.status === 'active' ? 'bg-green-500' : 'bg-red-500'
                        }`}></div>
                        <span className={`text-xs ${
                          sensor.status === 'active' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {sensor.status}
                        </span>
                      </div>
                    </div>

                    {/* Battery Level */}
                    <div className="text-right">
                      <div className="flex items-center justify-end mb-1">
                        {sensor.batteryLevel > 75 ? (
                          <Battery className="w-4 h-4 text-green-600 mr-1" />
                        ) : sensor.batteryLevel > 25 ? (
                          <Battery className="w-4 h-4 text-yellow-600 mr-1" />
                        ) : (
                          <BatteryLow className="w-4 h-4 text-red-600 mr-1" />
                        )}
                        <span className={`text-sm font-medium ${
                          sensor.batteryLevel > 75 ? 'text-green-600' :
                          sensor.batteryLevel > 25 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {sensor.batteryLevel}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">
                        Updated: {sensor.lastBatteryUpdate.split(' ')[1]}
                      </p>
                    </div>
                    <button
                      onClick={() => removeSensor(sensor.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors hover:scale-110"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Battery Management */}
        {configActiveTab === 'battery' && (
          <div className="space-y-6">
            {/* Battery Overview */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center mb-6">
                <div className="p-2 bg-green-100 rounded-lg mr-3">
                  <Battery className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Battery Status Overview</h3>
                  <p className="text-gray-600">Monitor power levels across all sensors</p>
                </div>
              </div>

              {/* Battery Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <Battery className="w-8 h-8 text-green-600 mr-3" />
                    <div>
                      <p className="text-sm text-green-600 font-medium">Excellent</p>
                      <p className="text-2xl font-bold text-green-700">
                        {sensors.filter(s => s.batteryLevel > 75).length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <Battery className="w-8 h-8 text-yellow-600 mr-3" />
                    <div>
                      <p className="text-sm text-yellow-600 font-medium">Good</p>
                      <p className="text-2xl font-bold text-yellow-700">
                        {sensors.filter(s => s.batteryLevel > 25 && s.batteryLevel <= 75).length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <BatteryLow className="w-8 h-8 text-red-600 mr-3" />
                    <div>
                      <p className="text-sm text-red-600 font-medium">Critical</p>
                      <p className="text-2xl font-bold text-red-700">
                        {sensors.filter(s => s.batteryLevel <= 25).length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <Activity className="w-8 h-8 text-blue-600 mr-3" />
                    <div>
                      <p className="text-sm text-blue-600 font-medium">Avg Level</p>
                      <p className="text-2xl font-bold text-blue-700">
                        {Math.round(sensors.reduce((acc, s) => acc + s.batteryLevel, 0) / sensors.length)}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Battery List */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Sensor Battery Details</h4>
                {sensors.map((sensor) => (
                  <div key={sensor.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-lg mr-4 ${
                        sensor.type === 'temperature' ? 'bg-red-100 text-red-600' :
                        sensor.type === 'ph' ? 'bg-blue-100 text-blue-600' :
                        sensor.type === 'oxygen' ? 'bg-green-100 text-green-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {sensor.type === 'temperature' && <Thermometer className="w-5 h-5" />}
                        {sensor.type === 'ph' && <Droplets className="w-5 h-5" />}
                        {sensor.type === 'oxygen' && <Wind className="w-5 h-5" />}
                        {sensor.type !== 'temperature' && sensor.type !== 'ph' && sensor.type !== 'oxygen' && <Activity className="w-5 h-5" />}
                      </div>
                      <div>
                        <h5 className="font-semibold text-gray-900">{sensor.name}</h5>
                        <p className="text-sm text-gray-600">Last updated: {sensor.lastBatteryUpdate}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      {/* Battery Level Bar */}
                      <div className="w-32 bg-gray-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all duration-300 ${
                            sensor.batteryLevel > 75 ? 'bg-green-500' :
                            sensor.batteryLevel > 50 ? 'bg-yellow-500' :
                            sensor.batteryLevel > 25 ? 'bg-orange-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${sensor.batteryLevel}%` }}
                        ></div>
                      </div>

                      {/* Battery Percentage */}
                      <div className="flex items-center min-w-[80px]">
                        {sensor.batteryLevel > 75 ? (
                          <Battery className="w-5 h-5 text-green-600 mr-2" />
                        ) : sensor.batteryLevel > 25 ? (
                          <Battery className="w-5 h-5 text-yellow-600 mr-2" />
                        ) : (
                          <BatteryLow className="w-5 h-5 text-red-600 mr-2" />
                        )}
                        <span className={`font-bold ${
                          sensor.batteryLevel > 75 ? 'text-green-600' :
                          sensor.batteryLevel > 25 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {sensor.batteryLevel}%
                        </span>
                      </div>

                      {/* Battery Status Badge */}
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        sensor.batteryStatus === 'excellent' ? 'bg-green-100 text-green-800' :
                        sensor.batteryStatus === 'good' ? 'bg-yellow-100 text-yellow-800' :
                        sensor.batteryStatus === 'warning' ? 'bg-orange-100 text-orange-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {sensor.batteryStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // History Tab Component
  const HistoryTab = () => {
    const [historyPeriod, setHistoryPeriod] = useState<'24h' | '7d' | '30d'>('24h');

    // Mock historical data for MultiLineChart
    const chartData = [
      { name: '00:00', temperature: 24.2, ph: 7.6, oxygen: 8.1, ammonia: 0.08 },
      { name: '02:00', temperature: 24.0, ph: 7.5, oxygen: 8.2, ammonia: 0.07 },
      { name: '04:00', temperature: 23.8, ph: 7.7, oxygen: 8.3, ammonia: 0.09 },
      { name: '06:00', temperature: 24.1, ph: 7.6, oxygen: 8.1, ammonia: 0.08 },
      { name: '08:00', temperature: 24.5, ph: 7.8, oxygen: 8.2, ammonia: 0.06 },
      { name: '10:00', temperature: 24.8, ph: 7.9, oxygen: 8.0, ammonia: 0.07 },
      { name: '12:00', temperature: 25.1, ph: 7.9, oxygen: 7.9, ammonia: 0.08 },
      { name: '14:00', temperature: 25.3, ph: 8.0, oxygen: 7.8, ammonia: 0.09 },
      { name: '16:00', temperature: 25.0, ph: 7.9, oxygen: 7.9, ammonia: 0.07 },
      { name: '18:00', temperature: 24.7, ph: 7.8, oxygen: 8.0, ammonia: 0.08 },
      { name: '20:00', temperature: 24.8, ph: 7.8, oxygen: 8.0, ammonia: 0.08 },
      { name: '22:00', temperature: 24.5, ph: 7.7, oxygen: 8.1, ammonia: 0.07 },
    ];

    const chartLines = [
      { key: 'temperature', name: 'Temperature', color: '#ef4444', unit: '°C' },
      { key: 'ph', name: 'pH Level', color: '#3b82f6', unit: 'pH' },
      { key: 'oxygen', name: 'Dissolved Oxygen', color: '#10b981', unit: 'mg/L' },
      { key: 'ammonia', name: 'Ammonia', color: '#06b6d4', unit: 'mg/L' }
    ];

    // Mock historical data for table
    const mockHistoryData = [
      { time: '00:00', temperature: 24.2, ph: 7.6, oxygen: 8.1 },
      { time: '04:00', temperature: 23.8, ph: 7.7, oxygen: 8.3 },
      { time: '08:00', temperature: 24.5, ph: 7.8, oxygen: 8.2 },
      { time: '12:00', temperature: 25.1, ph: 7.9, oxygen: 7.9 },
      { time: '16:00', temperature: 25.3, ph: 8.0, oxygen: 7.8 },
      { time: '20:00', temperature: 24.8, ph: 7.8, oxygen: 8.0 },
    ];

    return (
      <div className="space-y-6">
        {/* Historical Trends Chart */}
        <MultiLineChart data={chartData} lines={chartLines} showFilters={true} />

        {/* Period Selection */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-100 rounded-lg mr-3">
                <History className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Historical Data</h3>
            </div>
            <div className="flex space-x-2">
              {[
                { key: '24h', label: '24 Hours' },
                { key: '7d', label: '7 Days' },
                { key: '30d', label: '30 Days' }
              ].map((period) => (
                <button
                  key={period.key}
                  onClick={() => setHistoryPeriod(period.key as '24h' | '7d' | '30d')}
                  className={`px-4 py-2 rounded-lg transition-colors hover:scale-105 ${
                    historyPeriod === period.key
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>
          </div>

          {/* Simple Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Time</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Temperature (°C)</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">pH</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Oxygen (mg/L)</th>
                </tr>
              </thead>
              <tbody>
                {mockHistoryData.map((row, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4 text-gray-900">{row.time}</td>
                    <td className="py-3 px-4 text-gray-900">{row.temperature}</td>
                    <td className="py-3 px-4 text-gray-900">{row.ph}</td>
                    <td className="py-3 px-4 text-gray-900">{row.oxygen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Events */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Events</h4>
          <div className="space-y-3">
            {[
              { time: '2 hours ago', event: 'pH level adjustment completed', type: 'maintenance' },
              { time: '4 hours ago', event: 'Temperature sensor calibrated', type: 'system' },
              { time: '6 hours ago', event: 'Feeding cycle completed', type: 'feeding' },
              { time: '8 hours ago', event: 'Water quality test performed', type: 'testing' },
              { time: '12 hours ago', event: 'Oxygen levels normalized', type: 'system' }
            ].map((event, index) => (
              <div
                key={index}
                className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className={`w-3 h-3 rounded-full mr-4 ${
                  event.type === 'maintenance' ? 'bg-blue-500' :
                  event.type === 'system' ? 'bg-green-500' :
                  event.type === 'feeding' ? 'bg-orange-500' :
                  event.type === 'testing' ? 'bg-purple-500' :
                  'bg-gray-500'
                }`}></div>
                <div className="flex-1">
                  <p className="text-gray-900">{event.event}</p>
                  <p className="text-sm text-gray-500">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => window.history.back()}
                className="p-2 rounded-lg bg-white shadow-sm border hover:shadow-md transition-shadow hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  {pondData?.name || `Pond #${pondId}`}
                </h1>
                <p className="text-gray-600 mt-1 flex items-center">
                  <span className="text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded-full mr-2">
                    {zoneData?.name || `Zone ${zoneId}`}
                  </span>
                  {pondData?.description || 'Aquaculture Production Pond'}
                </p>
              </div>
            </div>
            <div className="text-right bg-white rounded-lg p-4 shadow-sm border">
              <p className="text-sm text-gray-500">Last Updated</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Date().toLocaleTimeString()}
              </p>
              <div className="flex items-center mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                <span className="text-xs text-green-600">Live</span>
              </div>
            </div>
          </div>
        </div>

        {/* Alert Banner */}
        {alerts.length > 0 && (
          <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center">
              <div>
                <AlertTriangle className="h-5 w-5 text-yellow-600 mr-3" />
              </div>
              <div>
                <p className="text-yellow-800 font-medium">Active Alerts ({alerts.length})</p>
                <p className="text-yellow-700 text-sm mt-1">
                  {alerts[0].message} - {alerts[0].time}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="bg-white rounded-xl shadow-sm border p-2 inline-flex">
            {[
              { key: 'dashboard', icon: Eye, label: 'Dashboard' },
              { key: 'config', icon: Settings, label: 'Config' },
              { key: 'history', icon: History, label: 'History' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as 'dashboard' | 'config' | 'history')}
                className={`flex items-center px-6 py-3 rounded-lg transition-all duration-200 hover:scale-105 ${
                  activeTab === tab.key
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="transition-opacity duration-200">
          {activeTab === 'dashboard' && <DashboardTab />}
          {activeTab === 'config' && <ConfigTab />}
          {activeTab === 'history' && <HistoryTab />}
        </div>
      </div>
    </div>
  );
};

export default PondDashboard;
