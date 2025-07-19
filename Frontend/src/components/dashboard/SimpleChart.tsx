'use client'
import React, { useState } from 'react';

interface LineData {
  key: string;
  name: string;
  color: string;
  unit: string;
}

interface DataPoint {
  name: string;
  [key: string]: number | string;
}

interface SimpleChartProps {
  data?: number[] | DataPoint[];
  color?: string;
  height?: number;
  // New props for multi-line chart
  lines?: LineData[];
}

const SimpleChart: React.FC<SimpleChartProps> = ({
  data,
  color = '#3b82f6',
  height = 80,
  lines
}) => {
  // Handle both old format (number[]) and new format (DataPoint[] with lines)
  if (lines && Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
    // New multi-line chart format with toggle functionality and animations
    const chartData = data as DataPoint[];
    const [selectedMetrics, setSelectedMetrics] = useState<string[]>(lines.map(line => line.key));

    const toggleMetric = (key: string) => {
      setSelectedMetrics(prev =>
        prev.includes(key)
          ? prev.filter(k => k !== key)
          : [...prev, key]
      );
    };

    const filteredLines = lines.filter(line => selectedMetrics.includes(line.key));

    // Create smooth curve path
    const createSmoothPath = (points: { x: number; y: number }[]) => {
      if (points.length < 2) return '';

      let path = `M ${points[0].x} ${points[0].y}`;

      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const next = points[i + 1];

        if (i === 1) {
          // First curve
          const cp1x = prev.x + (curr.x - prev.x) * 0.3;
          const cp1y = prev.y;
          const cp2x = curr.x - (curr.x - prev.x) * 0.3;
          const cp2y = curr.y;
          path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
        } else if (i === points.length - 1) {
          // Last curve
          const cp1x = prev.x + (curr.x - prev.x) * 0.3;
          const cp1y = prev.y;
          const cp2x = curr.x - (curr.x - prev.x) * 0.3;
          const cp2y = curr.y;
          path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
        } else {
          // Middle curves
          const prevPrev = points[i - 2];
          const cp1x = prev.x + (curr.x - prevPrev.x) * 0.15;
          const cp1y = prev.y + (curr.y - prevPrev.y) * 0.15;
          const cp2x = curr.x - (next.x - prev.x) * 0.15;
          const cp2y = curr.y - (next.y - prev.y) * 0.15;
          path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
        }
      }

      return path;
    };

    return (
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Water Quality Trends</h2>

        {/* Toggle Buttons */}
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

        {/* Full Width Chart */}
        <div className="h-96 w-full">
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 1000 400"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full"
          >
            {/* Grid lines */}
            <defs>
              {/* Grid pattern */}
              <pattern id="grid-simple" width="100" height="40" patternUnits="userSpaceOnUse">
                <path d="M 100 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" strokeWidth="1"/>
              </pattern>

              {/* Gradients for each line */}
              {filteredLines.map(line => (
                <linearGradient key={`gradient-simple-${line.key}`} id={`gradient-simple-${line.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={line.color} stopOpacity={0.4}/>
                  <stop offset="100%" stopColor={line.color} stopOpacity={0.05}/>
                </linearGradient>
              ))}
            </defs>

            <rect width="1000" height="400" fill="url(#grid-simple)" />

            {/* Animated lines for each selected parameter */}
            {filteredLines.map((line, lineIndex) => {
              // Get values for this parameter
              const values = chartData.map(d => Number(d[line.key]) || 0);
              const max = Math.max(...values);
              const min = Math.min(...values);
              const range = max - min || 1;

              // Create points with proper coordinates (full width)
              const points = values.map((value, index) => ({
                x: 80 + (index / (values.length - 1)) * 840,
                y: 350 - (((value - min) / range) * 280)
              }));

              const smoothPath = createSmoothPath(points);

              return (
                <g key={line.key}>
                  {/* Animated area fill */}
                  <path
                    d={`${smoothPath} L ${points[points.length - 1].x} 350 L 80 350 Z`}
                    fill={`url(#gradient-simple-${line.key})`}
                    style={{
                      animation: `fadeInUp 1s ease-out ${lineIndex * 0.2}s both`
                    }}
                  />

                  {/* Animated smooth line */}
                  <path
                    d={smoothPath}
                    fill="none"
                    stroke={line.color}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`line-animation-${lineIndex}`}
                  />

                  {/* Animated data points */}
                  {points.map((point, index) => (
                    <circle
                      key={index}
                      cx={point.x}
                      cy={point.y}
                      r="5"
                      fill="white"
                      stroke={line.color}
                      strokeWidth="3"
                      style={{
                        animation: `popIn 0.5s ease-out ${lineIndex * 0.2 + index * 0.1 + 1}s both`,
                        transform: 'scale(0)'
                      }}
                    />
                  ))}
                </g>
              );
            })}

            {/* X-axis labels */}
            {chartData.map((d, index) => {
              const x = 80 + (index / (chartData.length - 1)) * 840;
              return (
                <text
                  key={index}
                  x={x}
                  y="385"
                  textAnchor="middle"
                  className="fill-gray-600"
                  style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    animation: `fadeIn 0.5s ease-out ${index * 0.1 + 2}s both`,
                    opacity: 0
                  }}
                >
                  {d.name}
                </text>
              );
            })}
          </svg>
        </div>

        {/* CSS Animations */}
        <style jsx>{`
          ${filteredLines.map((_, index) => `
            .line-animation-${index} {
              stroke-dasharray: 2000;
              stroke-dashoffset: 2000;
              animation: drawLine${index} 2s ease-out ${index * 0.3}s forwards;
            }

            @keyframes drawLine${index} {
              to {
                stroke-dashoffset: 0;
              }
            }
          `).join('')}

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes popIn {
            from {
              transform: scale(0);
              opacity: 0;
            }
            to {
              transform: scale(1);
              opacity: 1;
            }
          }

          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
        `}</style>
      </div>
    );
  }

  // Original single-line chart format
  if (!data || !Array.isArray(data) || data.length === 0 || typeof data[0] !== 'number') {
    return <div>No data available</div>;
  }

  const numericData = data as number[];
  const max = Math.max(...numericData);
  const min = Math.min(...numericData);
  const range = max - min;

  const points = numericData.map((value, index) => {
    const x = (index / (numericData.length - 1)) * 100;
    const y = range === 0 ? 50 : ((max - value) / range) * 80 + 10;
    return `${x},${y}`;
  }).join(' ');

  const pathD = `M ${points.split(' ').map((point, index) => {
    const [x, y] = point.split(',');
    return index === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
  }).join(' ')}`;

  return (
    <div className="w-full" style={{ height }}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="overflow-visible"
      >
        {/* Background area */}
        <defs>
          <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        
        <path
          d={`${pathD} L 100 100 L 0 100 Z`}
          fill={`url(#gradient-${color.replace('#', '')})`}
        />

        {/* Line */}
        <path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        
        {/* Data points */}
        {numericData.map((value, index) => {
          const x = (index / (numericData.length - 1)) * 100;
          const y = range === 0 ? 50 : ((max - value) / range) * 80 + 10;

          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="1.5"
              fill={color}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </svg>
    </div>
  );
};

export default SimpleChart;
