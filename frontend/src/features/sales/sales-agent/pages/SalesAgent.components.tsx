/**
 * ============================================================
 * ส่วนประกอบที่นำมาใช้ซ้ำได้
 * ============================================================
 * Reusable UI components for SalesAgent
 */

import { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa6';
import { labelCls } from './SalesAgent.constants';

// ─── Field Component ──────────────────────────────────────

interface FieldProps {
  label: string;
  children: React.ReactNode;
}

/**
 * ส่วนประกอบฟิลด์พื้นฐานพร้อมป้ายกำกับ
 */
export const Field = ({ label, children }: FieldProps) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

// ─── Status Badge Component ───────────────────────────────

interface StatusBadgeProps {
  status: string;
}

/**
 * แสดงสถานะเป็นแบจสี
 */
export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const map: Record<string, { cls: string; label: string }> = {
    pending: { cls: 'bg-accent-100 text-accent-600 border-accent-200', label: 'รอดำเนินการ' },
    completed: { cls: 'bg-green-100 text-green-600 border-green-200', label: 'เสร็จสิ้น' },
    cancelled: { cls: 'bg-red-100 text-red-500 border-red-200', label: 'ยกเลิก' },
  };

  const { cls, label } = map[status] ?? {
    cls: 'bg-gray-100 text-gray-500 border-gray-200',
    label: status,
  };

  return (
    <span className={`px-3.5 py-1.5 rounded-full text-sm font-bold shadow-sm border ${cls}`}>
      {label}
    </span>
  );
};

// ─── Collapsible Section Component ────────────────────────

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/**
 * ส่วนที่มีการยุบได้พร้อมไอคอน ชื่อ และเนื้อหา
 */
export const CollapsibleSection = ({
  title,
  subtitle,
  icon,
  badge,
  defaultOpen = true,
  children,
}: CollapsibleSectionProps) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      {/* ปุ่มส่วนหัว */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-gray-50/70 transition-colors group"
      >
        <div className="flex items-center gap-3">
          {/* ไอคอน */}
          <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-gray-100 text-gray-500 group-hover:bg-gray-200 transition-colors text-sm">
            {icon}
          </span>

          {/* ชื่อและคำอธิบาย */}
          <div>
            <p className="text-sm font-bold text-gray-800">{title}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>

          {/* แบจ */}
          {badge && (
            <span className="ml-1 px-2 py-0.5 rounded-full bg-accent-100 text-accent-600 text-xs font-bold border border-accent-200">
              {badge}
            </span>
          )}
        </div>

        {/* ไอคอนลูกศร */}
        <FaChevronDown
          className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''
            }`}
        />
      </button>

      {/* เนื้อหา */}
      <div
        className={`transition-all duration-200 ease-in-out ${open ? 'opacity-100' : 'max-h-0 overflow-hidden opacity-0'
          }`}
      >
        <div className="border-t border-gray-100 px-5 py-5">{children}</div>
      </div>
    </div>
  );
};
