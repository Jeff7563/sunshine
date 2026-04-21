import type { Dispatch, SetStateAction } from 'react';
import { FaMagnifyingGlass, FaXmark } from 'react-icons/fa6';
import type { StockReceiveFormData } from '../types';
import { LookupField } from '../../components';

type BranchOption = {
  id: number;
  branch_name: string;
};

type WarehouseOption = {
  id: number;
  warehouse_name: string;
};

type CreditorOption = {
  creditor_code: string;
  creditor_name: string;
};

type ReceiveFormErrors = {
  branch_id?: string;
  receive_date?: string;
  receive_code?: string;
};

type Props = {
  formData: StockReceiveFormData;
  setFormData: Dispatch<SetStateAction<StockReceiveFormData>>;
  activeBranches: BranchOption[];
  activeWarehouses: WarehouseOption[];
  creditorOptions: CreditorOption[];
  inputClass: string;
  labelClass: string;
  onOpenBranchModal: () => void;
  onOpenWarehouseModal: () => void;
  onCancel: () => void;
  onNext: () => void;
  errors: ReceiveFormErrors;
  onOpenCreditorModal: () => void;
  onClearError: (field: keyof ReceiveFormErrors) => void;
};

const ReceiveTabContent = ({
  formData,
  setFormData,
  activeBranches,
  activeWarehouses,
  creditorOptions,
  inputClass,
  labelClass,
  onOpenBranchModal,
  onOpenWarehouseModal,
  onCancel,
  onNext,
  errors,
  onOpenCreditorModal,
  onClearError,
}: Props) => {
  const normalizedCreditorCode = formData.creditor_code.trim().toLowerCase();
  const hasCreditorMatch = !normalizedCreditorCode || creditorOptions.some(
    (c) => c.creditor_code.toLowerCase() === normalizedCreditorCode
  );

  return (
    <div className="p-8 space-y-6">
      <div className="bg-accent-50/40 rounded-xl p-6 border border-accent-100">
        <h4 className="text-sm font-bold text-gray-700 mb-6 flex items-center gap-2">ใบรับรถเข้าสต็อก</h4>

        {/* เลขที่รับรถ */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 mb-6">
          <div className="flex items-center gap-2 mb-3 border-l-4 border-accent-400 pl-3">
            <span className="text-sm font-bold text-accent-600">เลขที่รับรถ</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <LookupField
              label="สาขาที่รับสินค้า"
              required
              value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''}
              placeholder="คลิกเพื่อเลือกสาขา..."
              onClick={() => {
                onOpenBranchModal();
                onClearError('branch_id');
              }}
            />
            {errors.branch_id && <p className="text-xs text-red-500">{errors.branch_id}</p>}
            <div className="space-y-2">
              <label className={labelClass}>วันรับ <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={formData.receive_date}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, receive_date: e.target.value }));
                  onClearError('receive_date');
                }}
                className={inputClass}
              />
              {errors.receive_date && <p className="text-xs text-red-500">{errors.receive_date}</p>}
            </div>
            <div className="space-y-2">
              <label className={labelClass}>เลขรับ <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={formData.receive_code}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, receive_code: e.target.value }));
                  onClearError('receive_code');
                }}
                className={inputClass}
                placeholder="เช่น DIRC-260400001"
              />
              {errors.receive_code && <p className="text-xs text-red-500">{errors.receive_code}</p>}
            </div>
          </div>
        </div>

        {/* เจ้าหนี้ */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 mb-6">
          <div className="flex items-center gap-2 mb-3 border-l-4 border-blue-400 pl-3">
            <span className="text-sm font-bold text-blue-600">เจ้าหนี้</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>รหัสเจ้าหนี้</label>
              <div className="flex">
                <input
                  type="text"
                  value={formData.creditor_code}
                  onChange={(e) => {
                    const inputCode = e.target.value;
                    const matched = creditorOptions.find(
                      (c) => c.creditor_code.toLowerCase() === inputCode.trim().toLowerCase()
                    );
                    setFormData((p) => ({
                      ...p,
                      creditor_code: inputCode,
                      creditor_name: matched?.creditor_name ?? p.creditor_name,
                    }));
                  }}
                  className={`${inputClass} rounded-r-none border-r-0`}
                  placeholder="เช่น CRD-001"
                />
                <button
                  type="button"
                  onClick={onOpenCreditorModal}
                  className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center"
                >
                  <FaMagnifyingGlass className="w-3 h-3" />
                </button>
              </div>
              {!hasCreditorMatch && (
                <p className="text-xs text-amber-600">ไม่พบรหัสเจ้าหนี้ในรายการค้นหา</p>
              )}
            </div>
            <div className="space-y-2">
              <label className={labelClass}>ชื่อบริษัทเจ้าหนี้</label>
              <input
                type="text"
                value={formData.creditor_name}
                onChange={(e) => setFormData((p) => ({ ...p, creditor_name: e.target.value }))}
                className={inputClass}
                placeholder="เช่น บริษัท เอ.พี.ฮอนด้า จำกัด"
              />
            </div>
            <div className="space-y-2">
              <label className={labelClass}>สถานะ</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value as StockReceiveFormData['status'] }))}
                className={`${inputClass} bg-white cursor-pointer`}
              >
                <option value="pending">รอรับ</option>
                <option value="received">รับแล้ว</option>
                <option value="cancelled">ยกเลิก</option>
              </select>
            </div>
          </div>
        </div>

        {/* ส่งมอบและเก็บรักษา */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 mb-6">
          <div className="flex items-center gap-2 mb-3 border-l-4 border-emerald-400 pl-3">
            <span className="text-sm font-bold text-emerald-600">ส่งมอบและเก็บรักษา</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>เลขที่ใบส่งสินค้า</label>
              <input
                type="text"
                value={formData.delivery_no}
                onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))}
                className={inputClass}
                placeholder="เลขที่ใบส่ง"
              />
            </div>
            <div className="space-y-2">
              <label className={labelClass}>วันส่งสินค้า</label>
              <input
                type="date"
                value={formData.delivery_date}
                onChange={(e) => setFormData((p) => ({ ...p, delivery_date: e.target.value }))}
                className={inputClass}
              />
            </div>
            <LookupField
              label="คลังกลางที่เก็บรถ"
              value={activeWarehouses.find((w) => w.id === formData.warehouse_id)?.warehouse_name ?? ''}
              placeholder={formData.branch_id === 0 ? 'เลือกสาขาก่อน...' : 'คลิกเพื่อเลือกคลัง...'}
              disabled={formData.branch_id === 0}
              onClick={onOpenWarehouseModal}
            />
          </div>
          {formData.branch_id === 0 && <p className="text-xs text-amber-600 -mt-2">เลือกสาขาก่อน</p>}
        </div>

        {/* หมายเหตุ */}
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <label className={labelClass}>หมายเหตุ</label>
          <textarea
            rows={2}
            value={formData.note}
            onChange={(e) => setFormData((p) => ({ ...p, note: e.target.value }))}
            className={`${inputClass} resize-none`}
            placeholder="ระบุรายละเอียดเพิ่มเติม..."
          />
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 border-t pt-6">
        <button
          onClick={onCancel}
          className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2"
        >
          <FaXmark className="w-3 h-3" />ยกเลิก
        </button>
        <button
          onClick={onNext}
          className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all"
        >
          ถัดไป → รายการเลขถัง
        </button>
      </div>
    </div>
  );
};

export default ReceiveTabContent;
