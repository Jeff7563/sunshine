import React from 'react';

// --- Donut Chart ---
interface DonutChartProps {
  data: { label: string; value: number; color: string }[];
  size?: number;
}

export const DonutChart: React.FC<DonutChartProps> = ({ data, size = 160 }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = size * 0.4;
  const center = size / 2;
  const strokeWidth = size * 0.15;
  const circumference = 2 * Math.PI * radius;

  let currentOffset = 0;

  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {data.map((item, index) => {
          const percentage = (item.value / total) * 100;
          const strokeDasharray = `${(percentage * circumference) / 100} ${circumference}`;
          const strokeDashoffset = -currentOffset;
          currentOffset += (percentage * circumference) / 100;

          return (
            <circle
              key={index}
              cx={center}
              cy={center}
              r={radius}
              fill="transparent"
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-in-out"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black text-gray-800">{total}</span>
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Stock</span>
      </div>
    </div>
  );
};

// --- Mini Line Chart ---
interface MiniLineChartProps {
  data: number[];
  width?: number;
  height?: number;
}

export const MiniLineChart: React.FC<MiniLineChartProps> = ({ data, width = 200, height = 60 }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff6200" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#ff6200" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Area under line */}
      <path
        d={`M 0,${height} ${points} V ${height} Z`}
        fill="url(#lineGradient)"
        className="transition-all duration-1000"
      />
      {/* The Line */}
      <polyline
        fill="none"
        stroke="#ff6200"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        className="transition-all duration-1000"
      />
      {/* Data points */}
      {data.map((val, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((val - min) / range) * height;
        return (
          <circle 
            key={i} 
            cx={x} 
            cy={y} 
            r="4" 
            fill="white" 
            stroke="#ff6200" 
            strokeWidth="2" 
            className="hover:r-6 cursor-help transition-all"
          >
            <title>{val} units</title>
          </circle>
        );
      })}
    </svg>
  );
};
