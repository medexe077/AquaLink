'use client'
import React, { useState, useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface DataPoint {
  name: string;
  [key: string]: number | string;
}

interface LineData {
  key: string;
  name: string;
  color: string;
  unit: string;
}

interface MultiLineChartProps {
  data: DataPoint[];
  lines: LineData[];
  showFilters?: boolean;
}

interface Payload {
  name: string;
  value: number;
  color: string;
  payload: {
    unit: string;
  }
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Payload[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-bold text-gray-800">{label}</p>
        {payload.map((pld, index) => (
          <div key={index} style={{ color: pld.color }}>
            {pld.name}: {pld.value} {pld.payload.unit}
          </div>
        ))}
      </div>
    );
  }

  return null;
};

const MultiLineChart: React.FC<MultiLineChartProps> = ({ data, lines, showFilters = true }) => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(lines.map(line => line.key));

  const toggleMetric = (key: string) => {
    setSelectedMetrics(prev =>
      prev.includes(key)
        ? prev.filter(k => k !== key)
        : [...prev, key]
    );
  };

  const filteredLines = useMemo(() =>
    lines.filter(line => selectedMetrics.includes(line.key)),
    [lines, selectedMetrics]
  );

  const gradientDefs = useMemo(() =>
    filteredLines.map((line) => (
      <defs key={`defs-${line.key}`}>
        <linearGradient id={`color${line.key}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={line.color} stopOpacity={0.8}/>
          <stop offset="95%" stopColor={line.color} stopOpacity={0}/>
        </linearGradient>
      </defs>
    )),
    [filteredLines]
  );

  const areas = useMemo(() =>
    filteredLines.map((line) => (
      <Area
        key={`area-${line.key}`}
        type="monotone"
        dataKey={line.key}
        stroke={line.color}
        fillOpacity={1}
        fill={`url(#color${line.key})`}
      />
    )),
    [filteredLines]
  );

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Sensor Trends</h2>

      {showFilters && (
        <div className="flex flex-wrap gap-2 mb-4">
          {lines.map(line => (
            <button
              key={line.key}
              onClick={() => toggleMetric(line.key)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all border-2 ${
                selectedMetrics.includes(line.key)
                  ? 'bg-blue-100 text-blue-700 border-blue-200'
                  : 'bg-gray-100 text-gray-600 border-transparent hover:bg-gray-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: line.color }} />
                {line.name}
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {gradientDefs}
            {areas}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MultiLineChart;