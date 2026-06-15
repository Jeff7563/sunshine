/**
 * StatusBadge — Global status badge component
 * ใช้สีแบบ muted/on-tone ไม่ฉูด เหมาะกับ ERP UI
 *
 * Usage:
 *   <StatusBadge status="pending" />
 *   <StatusBadge status="completed" label="สำเร็จแล้ว" />
 *   <StatusBadge status="cancelled" size="sm" />
 */

import React from 'react';

// ─── Status Config ───────────────────────────────────────────────────────────
// key ครอบคลุมทั้งภาษาไทยและอังกฤษเพื่อ compatibility กับ backend

type StatusKey =
  | 'pending' | 'รอดำเนินการ' | 'รออนุมัติ' | 'รอ'
  | 'completed' | 'recorded' | 'เสร็จสิ้น' | 'สำเร็จ' | 'ปิด'
  | 'approved' | 'อนุมัติแล้ว' | 'approved'
  | 'cancelled' | 'canceled' | 'ยกเลิก' | 'C'
  | 'draft' | 'แบบร่าง' | 'N'
  | 'inprogress' | 'in_progress' | 'กำลังดำเนินการ'
  | string; // fallback

interface StatusConfig {
  bg: string;
  text: string;
  border: string;
  label: string;
  dot: string;
}

const STATUS_MAP: Record<string, StatusConfig> = {
  // ── Pending ────────────────────────────────────────────────────────────────
  pending:         { bg: 'bg-amber-50',   text: 'text-amber-800',   border: 'border-amber-200',  label: 'รอดำเนินการ', dot: 'bg-amber-400' },
  'รอดำเนินการ':   { bg: 'bg-amber-50',   text: 'text-amber-800',   border: 'border-amber-200',  label: 'รอดำเนินการ', dot: 'bg-amber-400' },
  'รออนุมัติ':     { bg: 'bg-amber-50',   text: 'text-amber-800',   border: 'border-amber-200',  label: 'รออนุมัติ',   dot: 'bg-amber-400' },
  'รอ':            { bg: 'bg-amber-50',   text: 'text-amber-800',   border: 'border-amber-200',  label: 'รอดำเนินการ', dot: 'bg-amber-400' },

  // ── Completed ──────────────────────────────────────────────────────────────
  completed:       { bg: 'bg-primary-50', text: 'text-primary-800', border: 'border-primary-200', label: 'เสร็จสิ้น',    dot: 'bg-primary-500' },
  recorded:        { bg: 'bg-primary-50', text: 'text-primary-800', border: 'border-primary-200', label: 'บันทึกแล้ว',   dot: 'bg-primary-500' },
  'เสร็จสิ้น':     { bg: 'bg-primary-50', text: 'text-primary-800', border: 'border-primary-200', label: 'เสร็จสิ้น',    dot: 'bg-primary-500' },
  'สำเร็จ':        { bg: 'bg-primary-50', text: 'text-primary-800', border: 'border-primary-200', label: 'สำเร็จ',       dot: 'bg-primary-500' },
  'ปิด':           { bg: 'bg-primary-50', text: 'text-primary-800', border: 'border-primary-200', label: 'ปิดแล้ว',      dot: 'bg-primary-500' },

  // ── Approved ───────────────────────────────────────────────────────────────
  approved:        { bg: 'bg-blue-50',    text: 'text-blue-800',    border: 'border-blue-200',   label: 'อนุมัติแล้ว',  dot: 'bg-blue-500' },
  'อนุมัติแล้ว':   { bg: 'bg-blue-50',    text: 'text-blue-800',    border: 'border-blue-200',   label: 'อนุมัติแล้ว',  dot: 'bg-blue-500' },

  // ── Cancelled ──────────────────────────────────────────────────────────────
  cancelled:       { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',   label: 'ยกเลิกแล้ว',   dot: 'bg-rose-400' },
  canceled:        { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',   label: 'ยกเลิกแล้ว',   dot: 'bg-rose-400' },
  'ยกเลิก':        { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',   label: 'ยกเลิกแล้ว',   dot: 'bg-rose-400' },
  C:               { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',   label: 'ยกเลิก',        dot: 'bg-rose-400' },

  // ── Draft / N ──────────────────────────────────────────────────────────────
  draft:           { bg: 'bg-gray-100',   text: 'text-gray-600',    border: 'border-gray-300',   label: 'แบบร่าง',       dot: 'bg-gray-400' },
  'แบบร่าง':       { bg: 'bg-gray-100',   text: 'text-gray-600',    border: 'border-gray-300',   label: 'แบบร่าง',       dot: 'bg-gray-400' },
  N:               { bg: 'bg-gray-100',   text: 'text-gray-600',    border: 'border-gray-300',   label: 'ใหม่',           dot: 'bg-gray-400' },

  // ── In Progress ────────────────────────────────────────────────────────────
  inprogress:      { bg: 'bg-violet-50',  text: 'text-violet-800',  border: 'border-violet-200', label: 'กำลังดำเนินการ', dot: 'bg-violet-500' },
  in_progress:     { bg: 'bg-violet-50',  text: 'text-violet-800',  border: 'border-violet-200', label: 'กำลังดำเนินการ', dot: 'bg-violet-500' },
  'กำลังดำเนินการ': { bg: 'bg-violet-50', text: 'text-violet-800',  border: 'border-violet-200', label: 'กำลังดำเนินการ', dot: 'bg-violet-500' },
};

// Fallback สำหรับ status ที่ไม่อยู่ใน map
const FALLBACK_CONFIG: StatusConfig = {
  bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-200',
  label: 'ไม่ระบุ', dot: 'bg-gray-400',
};

// ─── Props ───────────────────────────────────────────────────────────────────
interface StatusBadgeProps {
  /** สถานะ — รองรับทั้ง string ภาษาไทยและอังกฤษ */
  status: StatusKey;
  /** Override label ที่แสดงผล (ถ้าไม่ระบุ จะใช้จาก STATUS_MAP) */
  label?: string;
  /** ขนาด badge */
  size?: 'xs' | 'sm' | 'md';
  /** แสดง dot indicator */
  showDot?: boolean;
  /** class เพิ่มเติม */
  className?: string;
}

const sizeClasses = {
  xs: 'px-2 py-0.5 text-[10px] gap-1',
  sm: 'px-2.5 py-0.5 text-xs gap-1.5',
  md: 'px-3 py-1 text-sm gap-1.5',
};

const dotSizes = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-1.5 h-1.5',
  md: 'w-2 h-2',
};

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  size = 'sm',
  showDot = true,
  className = '',
}) => {
  const config = STATUS_MAP[status] ?? FALLBACK_CONFIG;
  const displayLabel = label ?? config.label;

  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-md border
        ${config.bg} ${config.text} ${config.border}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {showDot && (
        <span className={`rounded-full shrink-0 ${config.dot} ${dotSizes[size]}`} />
      )}
      {displayLabel}
    </span>
  );
};

export default StatusBadge;
