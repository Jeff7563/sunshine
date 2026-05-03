import React from 'react';
import { IconType } from 'react-icons';

interface SummaryCardProps {
  icon: IconType;
  label: string;
  value: number | string;
  unit: string;
  color: 'orange' | 'emerald' | 'amber' | 'blue' | 'purple' | 'gray' | 'red' | 'indigo';
  isActive?: boolean;
  onClick?: () => void;
  isLoading?: boolean;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  icon: Icon,
  label,
  value,
  unit,
  color,
  isActive,
  onClick,
  isLoading
}) => {
  const colorMap = {
    orange: { 
      bg: 'bg-orange-50', 
      text: 'text-orange-600', 
      iconBg: 'bg-orange-100', 
      iconText: 'text-orange-500', 
      activeBorder: 'border-orange-300', 
      ring: 'ring-orange-500/10',
      bar: 'via-orange-500'
    },
    emerald: { 
      bg: 'bg-emerald-50', 
      text: 'text-emerald-600', 
      iconBg: 'bg-emerald-100', 
      iconText: 'text-emerald-500', 
      activeBorder: 'border-emerald-300', 
      ring: 'ring-emerald-500/10',
      bar: 'via-emerald-500'
    },
    amber: { 
      bg: 'bg-amber-50', 
      text: 'text-amber-600', 
      iconBg: 'bg-amber-100', 
      iconText: 'text-amber-500', 
      activeBorder: 'border-amber-300', 
      ring: 'ring-amber-500/10',
      bar: 'via-amber-500'
    },
    blue: { 
      bg: 'bg-blue-50', 
      text: 'text-blue-600', 
      iconBg: 'bg-blue-100', 
      iconText: 'text-blue-500', 
      activeBorder: 'border-blue-300', 
      ring: 'ring-blue-500/10',
      bar: 'via-blue-500'
    },
    purple: { 
      bg: 'bg-purple-50', 
      text: 'text-purple-600', 
      iconBg: 'bg-purple-100', 
      iconText: 'text-purple-500', 
      activeBorder: 'border-purple-300', 
      ring: 'ring-purple-500/10',
      bar: 'via-purple-500'
    },
    gray: { 
      bg: 'bg-gray-50', 
      text: 'text-gray-700', 
      iconBg: 'bg-gray-100', 
      iconText: 'text-gray-500', 
      activeBorder: 'border-gray-300', 
      ring: 'ring-gray-500/10',
      bar: 'via-gray-500'
    },
    red: { 
      bg: 'bg-red-50', 
      text: 'text-red-600', 
      iconBg: 'bg-red-100', 
      iconText: 'text-red-500', 
      activeBorder: 'border-red-300', 
      ring: 'ring-red-500/10',
      bar: 'via-red-500'
    },
    indigo: { 
      bg: 'bg-orange-50', 
      text: 'text-orange-600', 
      iconBg: 'bg-orange-100', 
      iconText: 'text-orange-500', 
      activeBorder: 'border-orange-300', 
      ring: 'ring-orange-500/10',
      bar: 'via-orange-500'
    },
  };

  const colors = colorMap[color];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`
        relative overflow-hidden group
        bg-white rounded-[2rem] p-6
        flex items-center gap-5
        border-2 transition-all duration-200
        ${isActive 
          ? `${colors.activeBorder} ${colors.ring} ring-4 shadow-xl shadow-gray-200/50` 
          : 'border-gray-50 hover:border-gray-200 shadow-sm hover:shadow-lg hover:shadow-gray-200/40'
        }
        ${!onClick ? 'cursor-default' : 'cursor-pointer'}
      `}
    >
      {/* Glossy Background Accent */}
      <div className={`absolute -right-4 -top-4 w-24 h-24 ${colors.bg} rounded-full blur-3xl opacity-60 transition-transform duration-500`} />
      
      {/* Icon Section */}
      <div className={`
        relative z-10 p-4 rounded-2xl shrink-0
        ${colors.iconBg} ${colors.iconText}
        transition-all duration-300
      `}>
        <Icon size={28} />
      </div>

      {/* Content Section */}
      <div className="relative z-10 text-left">
        <p className="text-base font-semibold text-gray-600 mb-0.5 whitespace-nowrap">
          {label}
        </p>
        <div className="flex items-baseline gap-1.5">
          {isLoading ? (
            <div className="h-8 w-16 bg-gray-100 animate-pulse rounded-lg" />
          ) : (
            <>
              <span className={`text-3xl font-black tabular-nums tracking-tight ${colors.text}`}>
                {value}
              </span>
              <span className="text-sm font-bold text-gray-400">
                {unit}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Active Indicator Bar */}
      {isActive && (
        <div className="absolute bottom-0 left-0 right-0 h-1.5 overflow-hidden">
          <div className={`w-full h-full bg-gradient-to-r from-transparent ${colors.bar} to-transparent opacity-30`} />
        </div>
      )}
    </button>
  );
};

export default SummaryCard;
