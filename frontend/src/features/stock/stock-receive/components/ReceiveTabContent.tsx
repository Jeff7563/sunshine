import type { Dispatch, SetStateAction } from 'react';
import { FaXmark } from 'react-icons/fa6';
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

type Props = {
  formData: StockReceiveFormData;
  setFormData: Dispatch<SetStateAction<StockReceiveFormData>>;
  activeBranches: BranchOption[];
  activeWarehouses: WarehouseOption[];
  inputClass: string;
  labelClass: string;
  onOpenBranchModal: () => void;
  onOpenWarehouseModal: () => void;
  onCancel: () => void;
  onNext: () => void;
};

const ReceiveTabContent = ({
  formData,
  setFormData,
  activeBranches,
  activeWarehouses,
  inputClass,
  labelClass,
  onOpenBranchModal,
  onOpenWarehouseModal,
  onCancel,
  onNext,
}: Props) => {
  return (
    <div className="p-8">
      <div className="bg-accent-50/40 rounded-xl p-6 border border-accent-100">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <LookupField
            label="สาขาที่รับสินค้า"
            required
            value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''}
            placeholder="คลิกเพื่อเลือกสาขา..."
            onClick={onOpenBranchModal}
          />
          <div className="space-y-2">
            <label className={labelClass}>วันรับ <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={formData.receive_date}
              onChange={(e) => setFormData((p) => ({ ...p, receive_date: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>เลขรับ <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.receive_code}
              onChange={(e) => setFormData((p) => ({ ...p, receive_code: e.target.value }))}
              className={inputClass}
              placeholder="เช่น DIRC-260400001"
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>รหัสเจ้าหนี้</label>
            <input
              type="text"
              value={formData.creditor_code}
              onChange={(e) => setFormData((p) => ({ ...p, creditor_code: e.target.value }))}
              className={inputClass}
              placeholder="เช่น HONDA"
            />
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
            placeholder="คลิกเพื่อเลือกคลัง..."
            onClick={onOpenWarehouseModal}
          />
          <div className="space-y-2 lg:col-span-3">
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
      </div>
      <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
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
