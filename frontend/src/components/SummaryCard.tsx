/**
 * SummaryCard — ERP-style summary metric card
 * McLaren Color System: White 70% / Orange 20% / Black 5% / Gray 5%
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

// ─── Color Tokens (muted, ERP-friendly, ไม่ฉูด) ──────────────────────────────
const colorMap = {
  orange: {
    iconBg:       'bg-orange-100',
    iconText:     'text-orange-600',
    activeBar:    'border-l-orange-500',
    activeBorder: 'border-orange-300',
    valueText:    'text-orange-600',
  },
  emerald: {
    iconBg:       'bg-emerald-100',
    iconText:     'text-emerald-600',
    activeBar:    'border-l-emerald-500',
    activeBorder: 'border-emerald-300',
    valueText:    'text-emerald-700',
  },
  amber: {
    iconBg:       'bg-amber-100',
    iconText:     'text-amber-600',
    activeBar:    'border-l-amber-500',
    activeBorder: 'border-amber-300',
    valueText:    'text-amber-700',
  },
  blue: {
    iconBg:       'bg-blue-100',
    iconText:     'text-blue-600',
    activeBar:    'border-l-blue-500',
    activeBorder: 'border-blue-300',
    valueText:    'text-blue-700',
  },
  purple: {
    iconBg:       'bg-purple-100',
    iconText:     'text-purple-600',
    activeBar:    'border-l-purple-500',
    activeBorder: 'border-purple-300',
    valueText:    'text-purple-700',
  },
  gray: {
    iconBg:       'bg-gray-100',
    iconText:     'text-gray-500',
    activeBar:    'border-l-gray-500',
    activeBorder: 'border-gray-300',
    valueText:    'text-gray-700',
  },
  red: {
    iconBg:       'bg-red-100',
    iconText:     'text-red-600',
    activeBar:    'border-l-red-500',
    activeBorder: 'border-red-300',
    valueText:    'text-red-700',
  },
  indigo: {
    iconBg:       'bg-indigo-100',
    iconText:     'text-indigo-600',
    activeBar:    'border-l-indigo-500',
    activeBorder: 'border-indigo-300',
    valueText:    'text-indigo-700',
  },
  cyan: {
    iconBg:       'bg-cyan-100',
    iconText:     'text-cyan-600',
    activeBar:    'border-l-cyan-500',
    activeBorder: 'border-cyan-300',
    valueText:    'text-cyan-700',
  },
  rose: {
    iconBg:       'bg-rose-100',
    iconText:     'text-rose-600',
    activeBar:    'border-l-rose-500',
    activeBorder: 'border-rose-300',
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
        relative w-full text-left bg-white
        rounded-xl border-l-4 border
        px-5 py-4 flex items-center gap-4
        transition-all duration-150
        ${isActive
          ? `${c.activeBar} ${c.activeBorder} shadow-sm`
          : 'border-l-transparent border-gray-100 hover:border-gray-200 hover:shadow-sm'
        }
        ${!onClick ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'}
      `}
    >
      {/* Icon */}
      <div className={`p-2.5 rounded-lg shrink-0 ${c.iconBg} ${c.iconText}`}>
        <Icon size={20} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide leading-none mb-1.5 truncate">
          {label}
        </p>
        {isLoading ? (
          <div className="h-6 w-20 bg-gray-100 rounded animate-pulse" />
        ) : (
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl font-semibold tabular-nums leading-none ${isActive ? c.valueText : 'text-gray-900'}`}>
              {value}
            </span>
            <span className="text-xs font-medium text-gray-400 uppercase">
              {unit}
            </span>
          </div>
        )}
      </div>
    </button>
  );
};

export default SummaryCard;
