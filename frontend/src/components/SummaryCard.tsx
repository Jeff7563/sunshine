/**
 * SummaryCard — ERP-style summary metric card
 * McLaren Color System: White 70% / Orange 20% / Black 5% / Gray 5%
 *
 * Updated style to be completely borderless with pure white background for all cards
 *
 * Usage:
 *   <SummaryCard icon={TbTools} label="ทั้งหมด" value={12} unit="รายการ" color="orange" />
 *   <SummaryCard icon={TbTools} label="เสร็จสิ้น" value={8} unit="รายการ" color="emerald" isActive onClick={...} />
 */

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

// ─── Color Tokens ────────────────────────────────────────────────────────────
const colorMap = {
  orange: {
    iconText:     'text-orange-500',
    valueText:    'text-orange-600',
  },
  emerald: {
    iconText:     'text-emerald-500',
    valueText:    'text-emerald-700',
  },
  amber: {
    iconText:     'text-amber-500',
    valueText:    'text-amber-700',
  },
  blue: {
    iconText:     'text-blue-500',
    valueText:    'text-blue-700',
  },
  purple: {
    iconText:     'text-purple-500',
    valueText:    'text-purple-700',
  },
  gray: {
    iconText:     'text-gray-400',
    valueText:    'text-gray-600',
  },
  red: {
    iconText:     'text-red-500',
    valueText:    'text-red-700',
  },
  indigo: {
    iconText:     'text-indigo-500',
    valueText:    'text-indigo-700',
  },
  cyan: {
    iconText:     'text-cyan-500',
    valueText:    'text-cyan-700',
  },
  rose: {
    iconText:     'text-rose-500',
    valueText:    'text-rose-700',
  },
};

const SummaryCard: React.FC<SummaryCardProps> = ({
  icon: Icon,
  label,
  value,
  unit,
  color,
  isActive = false,
  onClick,
  isLoading = false,
}) => {
  const c = colorMap[color] ?? colorMap.orange;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`
        relative w-full text-left bg-white rounded-xl px-6 py-5 flex items-center gap-5
        transition-all duration-300 border-0 outline-none
        ${isActive
          ? 'shadow-md ring-1 ring-gray-100'
          : 'hover:shadow-md hover:ring-1 hover:ring-gray-100/50'
        }
        ${!onClick ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'}
      `}
    >
      {/* Icon Area - Clean raw outline layout matching user feature request */}
      <div className={`shrink-0 flex items-center justify-center ${c.iconText}`}>
        <Icon size={42} className="stroke-[1.6]" />
      </div>

      {/* Content Area */}
      <div className="flex-1 min-w-0">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-6 w-16 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-28 bg-gray-50 rounded animate-pulse" />
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Top Line: Metric Value + Unit */}
            <div className="flex items-baseline gap-1.5">
              <span className={`text-2xl font-bold tabular-nums leading-none tracking-tight ${isActive ? c.valueText : 'text-gray-900'}`}>
                {value}
              </span>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                {unit}
              </span>
            </div>

            {/* Bottom Line: Label / Description */}
            <p className="text-sm font-medium text-gray-500 mt-1.5 leading-snug truncate">
              {label}
            </p>
          </div>
        )}
      </div>
    </button>
  );
};

export default SummaryCard;
