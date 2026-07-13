import { useEffect } from 'react';
import { LookupField, FormField, DocDatePicker, FormSection } from '@/components';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { getStockLoginUserDisplay } from '@/regionAPI/st/st_excel_utils/utils/loginUser';
import { formatDateCE } from '@/regionAPI/shared/formatDate';
import type { TransferBranchFormData } from '@/regionAPI/st/st_stock_transfer/types';
import type { BranchItem, WarehouseItem } from '@/regionAPI/st/st_stock_shared/types';

interface TransferHeaderFormProps {
  formData: TransferBranchFormData;
  handleInputChange: (key: keyof TransferBranchFormData, value: unknown) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  fromWarehouses: WarehouseItem[];
  toWarehouses: WarehouseItem[];
  fromWarehouseSummary?: string;
  onOpenVehiclePicker?: () => void;
  isReadOnly?: boolean;
}

const branchLabel = (branches: BranchItem[], id: number | undefined) => {
  if (!id) return '';
  const b = branches.find((x) => x.id === id);
  if (!b) return '';
  return b.og_branch_code ? `${b.og_branch_code} - ${b.og_branch_name}` : b.og_branch_name;
};

const warehouseLabel = (warehouses: WarehouseItem[], id: number | undefined) => {
  if (!id) return '';
  const w = warehouses.find((x) => x.id === id);
  if (!w) return '';
  return w.warehouse_code ? `${w.warehouse_code} - ${w.warehouse_name}` : w.warehouse_name ?? '';
};

const TransferHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  toWarehouses,
  fromWarehouseSummary = '',
  onOpenVehiclePicker,
  isReadOnly = false,
}: TransferHeaderFormProps) => {
  const auth = useAuth();
  const employeeName = getStockLoginUserDisplay(auth?.account ?? null);
  const employeeId = auth?.account?.acc_id || '';

  useEffect(() => {
    if (!formData.transfer_staff_id && employeeId) {
      handleInputChange('transfer_staff_id', employeeId);
    }
  }, [formData.transfer_staff_id, employeeId, handleInputChange]);

  const fromBranchName = branchLabel(activeBranches, formData.from_branch_id);
  const toBranchName = branchLabel(activeBranches, formData.to_branch_id);
  const toWarehouseName = warehouseLabel(toWarehouses, formData.to_warehouse_id);
  const openModal = (key: string) => {
    if (isReadOnly) return;
    setModal(key, true);
  };

  const approvedDateDisplay = formData.approved_date
    ? formatDateCE(formData.approved_date)
    : '- ยังไม่ได้อนุมัติ -';

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="relative z-10 space-y-6 pt-2">
        <div className={isReadOnly ? 'pointer-events-none' : ''}>
          <FormSection title="ข้อมูลการโอนย้าย" cols={4} showDivider={false}>
            <FormField label="เลขที่โอนย้ายรถออกจากสาขา">
              <input
                type="text"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
                value={formData.transfer_no || 'ระบบจะรันเลขให้อัตโนมัติ'}
                readOnly
              />
            </FormField>

            <FormField label="วันที่โอนย้ายรถออกจากสาขา" required>
              <DocDatePicker
                value={formData.transfer_date || ''}
                onChange={(val: string) => handleInputChange('transfer_date', val)}
                disabled={isReadOnly}
              />
            </FormField>

            <LookupField
              label="เลขที่เรียกเก็บ"
              value={formData.recall_no ?? ''}
              onClick={() => openModal('recall')}
              placeholder="ระบุเลขที่เรียกเก็บ (ถ้ามี)..."
              disabled={isReadOnly}
              compact
            />

            <div className="hidden lg:block" aria-hidden />

            <LookupField
              label="สาขาที่โอน"
              value={fromBranchName}
              onClick={() => openModal('fromBranch')}
              placeholder="เลือกสาขาต้นทาง..."
              disabled={isReadOnly}
              compact
            />

            <FormField label="คลังที่โอน">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  readOnly
                  value={fromWarehouseSummary || 'ยังไม่ได้เลือกรถ'}
                  placeholder="เลือกรถจากคลังในสาขา..."
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 text-sm cursor-default"
                />
                <button
                  type="button"
                  disabled={isReadOnly || !formData.from_branch_id || !onOpenVehiclePicker}
                  onClick={onOpenVehiclePicker}
                  className="shrink-0 px-4 py-2 text-sm font-semibold rounded-lg border border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  เลือกรถจากคลัง
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">1 สาขาเลือกได้หลายคลัง — เลือกคลังทีละคลังแล้วกดเสร็จสิ้น</p>
            </FormField>

            <LookupField
              label="สาขาที่รับ"
              value={toBranchName}
              onClick={() => openModal('toBranch')}
              placeholder="เลือกสาขาปลายทาง..."
              disabled={isReadOnly}
              compact
            />

            <LookupField
              label="คลังที่รับ"
              value={toWarehouseName}
              onClick={() => openModal('toWarehouse')}
              placeholder={formData.to_branch_id ? 'เลือกคลังรับรถ...' : 'เลือกสาขาที่รับก่อน...'}
              disabled={isReadOnly || !formData.to_branch_id}
              compact
            />
          </FormSection>

          <FormSection title="เจ้าหน้าที่และผู้ขนส่ง" cols={4}>
            <FormField label="พนักงานที่โอน">
              <input
                type="text"
                readOnly
                value={employeeName}
                placeholder={employeeName ? '' : 'ระบบกำลังดึงข้อมูลพนักงาน...'}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
              />
            </FormField>

            <FormField label="ชื่อผู้ขนส่ง (1)">
              <input
                type="text"
                value={formData.carrier_id1 || ''}
                onChange={(e) => handleInputChange('carrier_id1', e.target.value)}
                placeholder="ระบุชื่อผู้ขนส่ง..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all bg-white shadow-sm"
                disabled={isReadOnly}
              />
            </FormField>

            <FormField label="ชื่อผู้ขนส่ง (2) (ถ้ามี)">
              <input
                type="text"
                value={formData.carrier_id2 || ''}
                onChange={(e) => handleInputChange('carrier_id2', e.target.value)}
                placeholder="ระบุชื่อผู้ขนส่งร่วม..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all bg-white shadow-sm"
                disabled={isReadOnly}
              />
            </FormField>

            <div className="hidden lg:block" aria-hidden />

            <FormField label="ผู้อนุมัติโอนย้าย">
              <input
                type="text"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
                value={formData.approver_id || '-'}
                readOnly
              />
            </FormField>

            <FormField label="วันที่อนุมัติ">
              <input
                type="text"
                className="w-full px-3 py-2 rounded-lg border border-primary-200 bg-primary-50/50 text-primary-600 text-sm font-normal cursor-default select-none shadow-sm"
                value={approvedDateDisplay}
                readOnly
              />
            </FormField>
          </FormSection>

          <FormSection title="หมายเหตุ" cols={1}>
            <FormField label="หมายเหตุการโอนย้าย">
              <textarea
                value={formData.remark}
                onChange={(e) => handleInputChange('remark', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all bg-white min-h-[80px] shadow-sm disabled:bg-slate-50 disabled:text-slate-400"
                placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้ายรถ..."
                disabled={isReadOnly}
              />
            </FormField>
          </FormSection>
        </div>
      </div>
    </div>
  );
};

export default TransferHeaderForm;

