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
    <div className="space-y-5 bg-gray-50/60 p-6">
      {/* Import Button */}
      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => console.log('TODO: Import Excel/CSV')} className="px-4 py-2 rounded-xl text-sm font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all flex items-center gap-2">
          📥 Import Excel/CSV
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-accent-400 bg-accent-50/40 px-5 py-3">
          <h4 className="text-sm font-bold text-gray-700">เลขที่รับรถ</h4>
        </div>
        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-3">
          <div className="space-y-2">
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
          </div>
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

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-blue-400 bg-blue-50/40 px-5 py-3">
          <h4 className="text-sm font-bold text-gray-700">เจ้าหนี้</h4>
        </div>
        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 lg:grid-cols-3">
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
                className="flex items-center justify-center rounded-r-xl border border-gray-200 bg-accent-500 px-3 py-2.5 text-white transition-all hover:bg-accent-600"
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

      {/* ข้อมูลใบกำกับภาษี */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-purple-400 bg-purple-50/40 px-5 py-3">
          <h4 className="text-sm font-bold text-gray-700">ข้อมูลใบกำกับภาษี <span className="text-xs font-normal text-gray-400">(ไม่บังคับ)</span></h4>
        </div>
        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-3">
          <div className="space-y-2">
            <label className={labelClass}>เลขที่ใบกำกับภาษี</label>
            <input
              type="text"
              value={formData.invoice_no}
              onChange={(e) => setFormData((p) => ({ ...p, invoice_no: e.target.value }))}
              className={inputClass}
              placeholder="เลขที่ใบกำกับ"
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>วันที่ใบกำกับ</label>
            <input
              type="date"
              value={formData.invoice_date}
              onChange={(e) => setFormData((p) => ({ ...p, invoice_date: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>ชื่อผู้ออกใบกำกับ</label>
            <input
              type="text"
              value={formData.invoice_issuer_name}
              onChange={(e) => setFormData((p) => ({ ...p, invoice_issuer_name: e.target.value }))}
              className={inputClass}
              placeholder="ชื่อบริษัทผู้ออกใบกำกับ"
            />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-emerald-400 bg-emerald-50/40 px-5 py-3">
          <h4 className="text-sm font-bold text-gray-700">ส่งมอบและเก็บรักษา</h4>
        </div>
        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 lg:grid-cols-3">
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
          <div className="space-y-2">
            <LookupField
              label="คลังกลางที่เก็บรถ"
              value={activeWarehouses.find((w) => w.id === formData.warehouse_id)?.warehouse_name ?? ''}
              placeholder={formData.branch_id === 0 ? 'เลือกสาขาก่อน...' : 'คลิกเพื่อเลือกคลัง...'}
              disabled={formData.branch_id === 0}
              onClick={onOpenWarehouseModal}
            />
            {formData.branch_id === 0 && <p className="text-xs text-amber-600">เลือกสาขาก่อน</p>}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <label className={labelClass}>หมายเหตุ</label>
        <textarea
          rows={2}
          value={formData.note}
          onChange={(e) => setFormData((p) => ({ ...p, note: e.target.value }))}
          className={`${inputClass} resize-none`}
          placeholder="ระบุรายละเอียดเพิ่มเติม..."
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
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
