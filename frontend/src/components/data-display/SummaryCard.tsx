//   Card สำหรับแสดงข้อมูลสรุป (Summary / KPI)
//   เช่น จำนวนรายการ สถานะ หรือข้อมูลสถิติใน Dashboard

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
  noFrame?: boolean;
}

// ─── HSL Tailored Color Tokens ───────────────────────────────────────────────
const colorMap = {
  orange: {
    bg:           'bg-gradient-to-br from-primary-50/50 to-white/90',
    border:       'border-primary-150',
    hoverBorder:  'hover:border-primary-300',
    iconBg:       'bg-primary-50 text-primary-600 border-primary-200/50',
    valueText:    'text-primary-650',
  },
  emerald: {
    bg:           'bg-gradient-to-br from-emerald-50/50 to-white/90',
    border:       'border-emerald-150',
    hoverBorder:  'hover:border-emerald-300',
    iconBg:       'bg-emerald-50 text-emerald-600 border-emerald-200/50',
    valueText:    'text-emerald-650',
  },
  amber: {
    bg:           'bg-gradient-to-br from-amber-50/50 to-white/90',
    border:       'border-amber-150',
    hoverBorder:  'hover:border-amber-300',
    iconBg:       'bg-amber-50 text-amber-600 border-amber-200/50',
    valueText:    'text-amber-650',
  },
  blue: {
    bg:           'bg-gradient-to-br from-blue-50/50 to-white/90',
    border:       'border-blue-150',
    hoverBorder:  'hover:border-blue-300',
    iconBg:       'bg-blue-50 text-blue-600 border-blue-200/50',
    valueText:    'text-blue-650',
  },
  purple: {
    bg:           'bg-gradient-to-br from-purple-50/50 to-white/90',
    border:       'border-purple-150',
    hoverBorder:  'hover:border-purple-300',
    iconBg:       'bg-purple-50 text-purple-600 border-purple-200/50',
    valueText:    'text-purple-650',
  },
  gray: {
    bg:           'bg-gradient-to-br from-zinc-50/50 to-white/90',
    border:       'border-zinc-200/55',
    hoverBorder:  'hover:border-zinc-350',
    iconBg:       'bg-zinc-100/50 text-zinc-500 border-zinc-250/50',
    valueText:    'text-zinc-650',
  },
  red: {
    bg:           'bg-gradient-to-br from-red-50/50 to-white/90',
    border:       'border-red-150',
    hoverBorder:  'hover:border-red-300',
    iconBg:       'bg-red-50 text-red-650 border-red-200/50',
    valueText:    'text-red-700',
  },
  indigo: {
    bg:           'bg-gradient-to-br from-indigo-50/50 to-white/90',
    border:       'border-indigo-150',
    hoverBorder:  'hover:border-indigo-300',
    iconBg:       'bg-indigo-50 text-indigo-600 border-indigo-200/50',
    valueText:    'text-indigo-650',
  },
  cyan: {
    bg:           'bg-gradient-to-br from-cyan-50/50 to-white/90',
    border:       'border-cyan-150',
    hoverBorder:  'hover:border-cyan-300',
    iconBg:       'bg-cyan-50 text-cyan-600 border-cyan-200/50',
    valueText:    'text-cyan-650',
  },
  rose: {
    bg:           'bg-gradient-to-br from-rose-50/50 to-white/90',
    border:       'border-rose-150',
    hoverBorder:  'hover:border-rose-300',
    iconBg:       'bg-rose-50 text-rose-600 border-rose-200/50',
    valueText:    'text-rose-650',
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
  noFrame = false,
}) => {
  const c = colorMap[color] ?? colorMap.orange;

  const frameEnabled = !noFrame;
  const Component = frameEnabled ? 'button' : 'div';

  return (
    <Component
      type={frameEnabled ? 'button' : undefined}
      onClick={frameEnabled ? onClick : undefined}
      className={`
        relative w-full text-left flex items-center gap-4.5
        transition-all duration-300
        ${frameEnabled ? 'rounded-2xl px-5 py-4.5' : 'rounded-none px-0 py-0'}
        ${frameEnabled ? 'border backdrop-blur-sm outline-none shadow-sm' : ''}
        ${frameEnabled ? c.bg : 'bg-transparent'}
        ${frameEnabled ? c.border : ''} ${frameEnabled ? c.hoverBorder : ''}
        ${isActive && frameEnabled
          ? 'shadow-md border-opacity-100 ring-2 ring-primary-500/10'
          : frameEnabled ? 'hover:shadow-md' : ''
        }
        ${!frameEnabled ? 'cursor-default' : ''}
      `}
    >
      {/* Icon Area - Custom badge with optional border */}
      <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${frameEnabled ? 'border shadow-sm' : ''} ${c.iconBg}`}>
        <Icon size={22} className="stroke-[2]" />
      </div>

      {/* Content Area */}
      <div className="flex-1 min-w-0">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-6 w-16 bg-zinc-150 rounded animate-pulse" />
            <div className="h-4 w-28 bg-zinc-100 rounded animate-pulse" />
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Top Line: Metric Value + Unit */}
            <div className="flex items-baseline gap-1.5">
              <span className={`text-xl font-black tabular-nums tracking-tight leading-none ${c.valueText}`}>
                {value}
              </span>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                {unit}
              </span>
            </div>

            {/* Bottom Line: Label / Description */}
            <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mt-1 leading-snug truncate">
              {label}
            </p>
          </div>
        )}
      </div>
    </Component>
  );
};

export default SummaryCard;
