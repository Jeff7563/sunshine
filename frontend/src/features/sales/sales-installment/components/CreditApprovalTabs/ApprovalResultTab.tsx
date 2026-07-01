import { FormField as Field, InputField } from '@/components/forms';
import DatePicker from "@/components/forms/DatePicker";

import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import {
  TbShieldCheck,
  TbShieldExclamation,
  TbCheck,
  TbAlertTriangle,
  TbBuildingStore,
  TbUsers,
} from 'react-icons/tb';
import type { RiskLevel, ProductSalesRequest } from '@/regionAPI/sl/pageHooks/checker-site-visit/types';

type ApprovalResultTabProps = {
  formState: any;
  request?: ProductSalesRequest;
  riskLevel?: RiskLevel | null;
  selectedStaffId?: string;
  eligibleStaff?: any[];
  eligibleBranches?: string[];
  saving?: boolean;
  onRiskChange?: (level: RiskLevel) => void;
  onSelectStaffId?: (id: string) => void;
  onConfirmAssignment?: () => void;
};

export const ApprovalResultTab = ({
  formState,
  request,
  riskLevel,
  selectedStaffId,
  eligibleStaff = [],
  eligibleBranches = [],
  saving = false,
  onRiskChange,
  onSelectStaffId,
  onConfirmAssignment,
}: ApprovalResultTabProps) => {
  const { formData, setField } = formState;
  const riskConfig = {
    low: {
      label: 'ความเสี่ยง',
      icon: TbShieldCheck,
      color: 'border-yellow-400 bg-yellow-50 text-yellow-700',
      badge: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      ring: 'ring-yellow-500/30',
      staffType: 'สาขา',
    },
    high: {
      label: 'ความเสี่ยงสูง',
      icon: TbShieldExclamation,
      color: 'border-red-400 bg-red-50 text-red-700',
      badge: 'bg-red-100 text-red-700 border-red-200',
      ring: 'ring-red-500/30',
      staffType: 'Checker',
    },
  } as const;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-6 pt-6 border-t border-slate-100">
        <SectionTitle as="h3" className="text-lg font-bold text-indigo-900 border-b border-indigo-100/50 pb-3 flex items-center gap-2">บันทึกผลการพิจารณาสินเชื่อ</SectionTitle>
        
        <div className="grid grid-cols-12 gap-4">
          <Field label="ผลพิจารณา" className="col-span-12 md:col-span-4" required>
            <select 
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
              value={formData.approvalStatus || ''}
              onChange={(e) => setField('approvalStatus', e.target.value)}
            >
              <option value="">เลือกผลการพิจารณา...</option>
              <option value="O">O = เปิดใบคำขอ</option>
              <option value="W">W = รอพิจารณา</option>
              <option value="L">L = กำลังพิจารณาสินเชื่อ</option>
              <option value="Y">Y = อนุมัติสินเชื่อ (ผ่านร้าน)</option>
              <option value="F">F = อนุมัติสินเชื่อ (ส่งไฟแนนซ์)</option>
              <option value="R">R = รอแก้ไขเปลี่ยนเงื่อนไข</option>
              <option value="N">N = ไม่อนุมัติ</option>
              <option value="C">C = ยกเลิกใบคำขอ</option>
              <option value="A">A = ทำสัญญาแล้ว</option>
            </select>
          </Field>
          
          <Field label="เลขที่อนุมัติ" className="col-span-12 md:col-span-4">
            <InputField hideLabel value={formData.approvalNo || ''} onChange={(e) => setField('approvalNo', e.target.value)} />
          </Field>
          
          <Field label="วันที่อนุมัติ" className="col-span-12 md:col-span-4">
            <DatePicker value={formData.approvalDate || ''} onChange={(val) => setField('approvalDate', val)} />
          </Field>
        </div>
      </div>

      {/* ── Assignment Steps (moved here) ── */}
      {request && (
        <div className="space-y-6 pt-6 border-t border-slate-100">
          {/* Step 1 */}
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <SectionTitle as="h2" className="text-base text-gray-800">
                ขั้นตอนที่ 1 — เลือกระดับความเสี่ยง
              </SectionTitle>
              <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                ระบบจะเลือกประเภทพนักงานให้อัตโนมัติตามระดับความเสี่ยง
              </BodyText>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(['low', 'high'] as RiskLevel[]).map((level) => {
                const cfg = riskConfig[level];
                const Icon = cfg.icon;
                const selected = riskLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onRiskChange?.(level)}
                    className={`relative flex flex-col items-start gap-3 p-5 rounded-2xl border-2 text-left transition-all duration-200 active:scale-[0.98]
                      ${selected ? `${cfg.color} ${cfg.ring} ring-4 shadow-md` : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'}`}
                  >
                    {selected && (
                      <span className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-white/80 shadow-sm">
                        <TbCheck size={14} className="text-emerald-600" />
                      </span>
                    )}
                    <Icon size={28} className={selected ? '' : 'text-gray-400'} />
                    <div>
                      <SectionTitle as="p" className={`text-base ${selected ? '' : 'text-gray-700'}`}>
                        {cfg.label}
                      </SectionTitle>
                    </div>
                    <span className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full border ${selected ? cfg.badge : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                      {cfg.staffType}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2 */}
          <div
            className={`rounded-2xl border shadow-sm overflow-hidden transition-all duration-300 ${
              riskLevel ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-60'
            }`}
          >
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <SectionTitle as="h2" className="text-base text-gray-800">
                ขั้นตอนที่ 2 — เลือกผู้รับผิดชอบ
              </SectionTitle>
              <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                {riskLevel === 'low'
                  ? 'เลือกสาขาที่จะรับผิดชอบการลงพื้นที่'
                  : riskLevel === 'high'
                    ? 'เลือกพนักงาน (Checker) ที่จะรับผิดชอบการลงพื้นที่'
                    : 'กรุณาเลือกระดับความเสี่ยงก่อน'}
              </BodyText>
            </div>
            <div className="p-6">
              {!riskLevel ? (
                <div className="flex items-center gap-3 text-gray-400 py-4">
                  <TbAlertTriangle size={20} />
                  <BodyText as="p" className="text-sm">กรุณาเลือกระดับความเสี่ยงในขั้นตอนที่ 1 ก่อน</BodyText>
                </div>
              ) : riskLevel === 'low' ? (
                eligibleBranches.length === 0 ? (
                  <div className="flex items-center gap-3 text-red-500 py-4">
                    <TbAlertTriangle size={20} />
                    <BodyText as="p" className="text-sm text-red-500">ไม่มีสาขาที่รองรับ</BodyText>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {eligibleBranches.map((branch) => {
                      const selected = selectedStaffId === branch;
                      return (
                        <button
                          key={branch}
                          type="button"
                          onClick={() => onSelectStaffId?.(branch)}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all active:scale-[0.99]
                            ${selected ? 'border-primary-400 bg-primary-50 shadow-md shadow-primary-100/50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
                        >
                          <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-medium ${selected ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                            <TbBuildingStore size={20} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <SectionTitle as="p" className={`text-sm ${selected ? 'text-primary-700' : 'text-gray-800'}`}>
                              {branch}
                            </SectionTitle>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border bg-blue-50 text-blue-600 border-blue-200">สาขา</span>
                            {selected && (
                              <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                                <TbCheck size={12} className="text-white" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )
              ) : eligibleStaff.length === 0 ? (
                <div className="flex items-center gap-3 text-red-500 py-4">
                  <TbAlertTriangle size={20} />
                  <BodyText as="p" className="text-sm text-red-500">ไม่มีพนักงานว่างในประเภทนี้</BodyText>
                </div>
              ) : (
                <div className="space-y-3">
                  {eligibleStaff.map((staff: any) => {
                    const selected = selectedStaffId === staff.id;
                    return (
                      <button
                        key={staff.id}
                        type="button"
                        onClick={() => onSelectStaffId?.(staff.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all active:scale-[0.99]
                          ${selected ? 'border-primary-400 bg-primary-50 shadow-md shadow-primary-100/50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
                      >
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm ${selected ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                          {String(staff.name || '?').charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <SectionTitle as="p" className={`text-sm ${selected ? 'text-primary-700' : 'text-gray-800'}`}>
                            {staff.name}
                          </SectionTitle>
                          <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                            {staff.branch}
                          </BodyText>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${staff.role === 'checker' ? 'bg-purple-50 text-purple-600 border-purple-200' : 'bg-blue-50 text-blue-600 border-blue-200'}`}>
                            {staff.role === 'checker' ? 'Checker' : 'Branch Staff'}
                          </span>
                          {selected && (
                            <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                              <TbCheck size={12} className="text-white" />
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Confirm */}
          <div className="flex items-center justify-end gap-4 pt-2">
            <button
              type="button"
              onClick={onConfirmAssignment}
              disabled={saving || !riskLevel || !selectedStaffId}
              className="inline-flex items-center gap-2 px-8 py-2.5 rounded-xl bg-primary-500 text-sm font-medium text-white shadow-lg shadow-primary-200/50 hover:bg-primary-600 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <TbUsers size={16} />
              )}
              ยืนยันมอบหมายงาน
            </button>
          </div>
        </div>
      )}

      <div className="space-y-6 pt-6 border-t border-slate-100">
        <SectionTitle as="h3" className="text-lg font-bold text-emerald-900 border-b border-emerald-100/50 pb-3 flex items-center gap-2">แยกคะแนนแต่ละประเภท</SectionTitle>
        
        <div className="grid grid-cols-12 gap-4">
          <Field label="คะแนนเฉลี่ยของลูกค้า" className="col-span-12 md:col-span-4">
            <InputField hideLabel value={formData.averageScore || ''} onChange={(e) => setField('averageScore', e.target.value)} />
          </Field>
          
          <Field label="ส่งประกัน (ฉ้อฉลหรือไม่ฉ้อฉล)" className="col-span-12 md:col-span-4">
            <select 
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
              value={formData.insuranceFraud || ''}
              onChange={(e) => setField('insuranceFraud', e.target.value)}
            >
              <option value="">เลือก...</option>
              <option value="ฉ้อฉล">ฉ้อฉล</option>
              <option value="ไม่ฉ้อฉล">ไม่ฉ้อฉล</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="หมายเหตุ" className="col-span-12">
            <textarea 
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white min-h-[80px]"
              value={formData.approvalRemarks || ''}
              onChange={(e) => setField('approvalRemarks', e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="ผู้ตรวจสินเชื่อ" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.creditChecker || ''} onChange={(e) => setField('creditChecker', e.target.value)} />
          </Field>
          
          <Field label="ผู้อนุมัติ" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.approver || ''} onChange={(e) => setField('approver', e.target.value)} />
          </Field>
        </div>
      </div>
    </div>
  );
};
