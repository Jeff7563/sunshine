import React from 'react';
import { LuAlignJustify, LuHash } from 'react-icons/lu';
import type { FormatConfig, Segment } from '../types';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface FormatConfigPanelProps {
  formatConfig: FormatConfig;
  segments: Segment[];
  onFormatConfigChange: <K extends keyof FormatConfig>(
    key: K,
    value: FormatConfig[K],
  ) => void;
}

const FormatConfigPanel: React.FC<FormatConfigPanelProps> = ({
  formatConfig,
  segments,
  onFormatConfigChange,
}) => {
  const { account } = useAuth();
  
  // Resolve branch code
  // 1. MUST ONLY use branch_code from account
  // 2. If missing, fallback to literal string 'BRANCH'
  let resolvedBranch = account?.branch_code;
  if (!resolvedBranch) resolvedBranch = 'BRANCH';

  const displayBranchCode = resolvedBranch;

  return (
    <div className="border-b border-gray-200 bg-gray-50 p-5">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-600">
          <LuAlignJustify size={16} className="text-primary-500" />
          <span>ตั้งค่ารูปแบบรหัสเอกสาร</span>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">รหัสสาขา (อิงจากผู้ใช้)</label>
            <input
              type="text"
              value={displayBranchCode}
              disabled
              title="รหัสสาขาจะถูกดึงอัตโนมัติตามสิทธิ์ผู้ใช้งาน"
              className="rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-sm font-normal uppercase text-gray-500 outline-none cursor-not-allowed"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">ตัวคั่น (Separator)</label>
            <select
              value={formatConfig.separator}
              onChange={(event: React.ChangeEvent<HTMLSelectElement>) =>
                onFormatConfigChange('separator', event.target.value as FormatConfig['separator'])
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-transparent focus:ring-2 focus:ring-primary-400"
            >
              <option value="-">- (dash)</option>
              <option value="/">/ (slash)</option>
              <option value=".">. (dot)</option>
              <option value="">ไม่มีตัวคั่น</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">รูปแบบปี</label>
            <div className="flex gap-2">
              {(['2', '4'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => onFormatConfigChange('yearFormat', option)}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition-all ${
                    formatConfig.yearFormat === option
                      ? 'border-primary-500 bg-primary-500 text-white'
                      : 'border-gray-300 bg-white text-gray-600 hover:border-primary-300'
                  }`}
                >
                  {option} หลัก
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500">จำนวนหลัก Running</label>
            <div className="flex gap-2">
              {[4, 5].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() =>
                    onFormatConfigChange('runningDigits', option as FormatConfig['runningDigits'])
                  }
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition-all ${
                    formatConfig.runningDigits === option
                      ? 'border-primary-500 bg-primary-500 text-white'
                      : 'border-gray-300 bg-white text-gray-600 hover:border-primary-300'
                  }`}
                >
                  {option} หลัก
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onFormatConfigChange('includeMonth', !formatConfig.includeMonth)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              formatConfig.includeMonth ? 'bg-primary-500' : 'bg-gray-300'
            }`}
            aria-label="toggle include month"
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                formatConfig.includeMonth ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <span className="text-sm text-gray-600">รวมเดือนในรหัสเอกสาร</span>
        </div>

        <div className="rounded-xl border border-dashed border-primary-300 bg-white p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
            <LuHash size={13} />
            โครงสร้างรหัสเอกสาร
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {segments.map((segment, index) => (
              <React.Fragment key={`${segment.label}-${index}`}>
                <div className="flex flex-col items-center gap-1">
                  <span
                    className={`rounded-md border px-3 py-1.5 font-mono text-sm font-bold ${segment.color}`}
                  >
                    {segment.value}
                  </span>
                  <span className="text-[10px] text-gray-400">{segment.label}</span>
                </div>
                {index < segments.length - 1 && formatConfig.separator && (
                  <span className="mb-4 text-lg font-bold text-gray-400">
                    {formatConfig.separator}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormatConfigPanel;
