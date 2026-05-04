import React from 'react';
import { IconType } from 'react-icons';

interface SummaryCardProps {
  icon: IconType;
  label: string;
  value: number | string;
  unit: string;
  color: 'orange' | 'emerald' | 'amber' | 'blue' | 'purple' | 'gray' | 'red' | 'indigo' | 'cyan' | 'rose';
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
      activeBorder: 'border-orange-500', 
      ring: 'ring-transparent',
      bar: 'bg-orange-500',
    },
    emerald: { 
      bg: 'bg-emerald-50', 
      text: 'text-emerald-600', 
      iconBg: 'bg-emerald-100', 
      iconText: 'text-emerald-500', 
      activeBorder: 'border-emerald-500', 
      ring: 'ring-transparent',
      bar: 'bg-emerald-500',
    },
    amber: { 
      bg: 'bg-amber-50', 
      text: 'text-amber-600', 
      iconBg: 'bg-amber-100', 
      iconText: 'text-amber-500', 
      activeBorder: 'border-amber-500', 
      ring: 'ring-transparent',
      bar: 'bg-amber-500',
    },
    blue: { 
      bg: 'bg-blue-50', 
      text: 'text-blue-600', 
      iconBg: 'bg-blue-100', 
      iconText: 'text-blue-500', 
      activeBorder: 'border-blue-500', 
      ring: 'ring-transparent',
      bar: 'bg-blue-500',
    },
    purple: { 
      bg: 'bg-purple-50', 
      text: 'text-purple-600', 
      iconBg: 'bg-purple-100', 
      iconText: 'text-purple-500', 
      activeBorder: 'border-purple-500', 
      ring: 'ring-transparent',
      bar: 'bg-purple-500',
    },
    gray: { 
      bg: 'bg-gray-50', 
      text: 'text-gray-700', 
      iconBg: 'bg-gray-100', 
      iconText: 'text-gray-500', 
      activeBorder: 'border-gray-500', 
      ring: 'ring-transparent',
      bar: 'bg-gray-500',
    },
    red: { 
      bg: 'bg-red-50', 
      text: 'text-red-600', 
      iconBg: 'bg-red-100', 
      iconText: 'text-red-500', 
      activeBorder: 'border-red-500', 
      ring: 'ring-transparent',
      bar: 'bg-red-500',
    },
    indigo: { 
      bg: 'bg-indigo-50', 
      text: 'text-indigo-600', 
      iconBg: 'bg-indigo-100', 
      iconText: 'text-indigo-500', 
      activeBorder: 'border-indigo-500', 
      ring: 'ring-transparent',
      bar: 'bg-indigo-500',
    },
    cyan: { 
      bg: 'bg-cyan-50', 
      text: 'text-cyan-600', 
      iconBg: 'bg-cyan-100', 
      iconText: 'text-cyan-500', 
      activeBorder: 'border-cyan-500', 
      ring: 'ring-transparent',
      bar: 'bg-cyan-500',
    },
    rose: { 
      bg: 'bg-rose-50', 
      text: 'text-rose-600', 
      iconBg: 'bg-rose-100', 
      iconText: 'text-rose-500', 
      activeBorder: 'border-rose-500', 
      ring: 'ring-transparent',
      bar: 'bg-rose-500',
    },
  };

  const colors = colorMap[color] || colorMap.orange;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`
        relative overflow-hidden
        bg-white rounded-[2rem] p-7
        flex items-center gap-6
        border-2
        ${isActive 
          ? `${colors.activeBorder} bg-white` 
          : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'
        }
        ${!onClick ? 'cursor-default' : 'cursor-pointer'}
      `}
    >
      {/* Icon Section */}
      <div className={`
        relative z-10 p-5 rounded-2xl shrink-0
        ${colors.iconBg} ${colors.iconText}
      `}>
        <Icon size={32} />
      </div>

      {/* Content Section */}
      <div className="relative z-10 text-left flex-1 min-w-0">
        <p className="text-[14px] font-bold text-gray-400 mb-1 whitespace-nowrap uppercase tracking-widest leading-none">
          {label}
        </p>
        <div className="flex items-baseline gap-2">
          {isLoading ? (
            <div className="h-9 w-20 bg-gray-100 rounded-xl mt-1" />
          ) : (
            <>
              <span className={`text-[36px] font-black tabular-nums tracking-tighter leading-none ${colors.text}`}>
                {value}
              </span>
              <span className="text-[13px] font-bold text-gray-300 uppercase tracking-wider">
                {unit}
              </span>
            </>
          )}
        </div>
      </div>
    </button>
  );
};

export default SummaryCard;
