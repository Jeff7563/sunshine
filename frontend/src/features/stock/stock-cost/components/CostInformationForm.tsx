import { FaMagnifyingGlass, FaXmark } from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription } from 'react-icons/tb';
import { LookupField } from '../../components';
import type { StockCostFormData } from '../types';

interface CostInformationFormProps {
  formData: StockCostFormData;
  setFormData: React.Dispatch<React.SetStateAction<StockCostFormData>>;
  branches: any[];
  mockEmployees: any[];
  handleLookupReceive: () => void;
  setBranchModalOpen: (open: boolean) => void;
  setEmployeeModalOpen: (open: boolean) => void;
  setCreditorModalOpen: (open: boolean) => void;
  dueDate: string;
  editingId: number | null;
  items: any[];
  resetForm: () => void;
  setIsFormOpen: (open: boolean) => void;
  setActiveTab: (tab: 'cost' | 'vehicles') => void;
}

const CostInformationForm = ({
  formData,
  setFormData,
  branches,
  mockEmployees,
  handleLookupReceive,
  setBranchModalOpen,
  setEmployeeModalOpen,
  setCreditorModalOpen,
  dueDate,
  editingId,
  items,
  resetForm,
  setIsFormOpen,
  setActiveTab,
}: CostInformationFormProps) => {
  const inputClass =
    'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';
  const labelClass = 'text-sm font-semibold text-gray-600';

  return (
    <div className="p-6 space-y-5 bg-gray-50/60">
      {/* Card 1: เลขที่เอกสาร */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="border-l-4 border-gray-400 px-5 py-3 bg-gray-50/40">
          <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <TbFileDescription className="w-4 h-4 text-gray-500" />เลขที่เอกสาร
          </h4>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>เลขที่เอกสาร</label>
              <input
                type="text"
                value={formData.cost_code}
                onChange={(e) => setFormData((p) => ({ ...p, cost_code: e.target.value }))}
                className={inputClass}
                placeholder="เช่น CST-260400001"
              />
            </div>
            <div className="space-y-2">
              <label className={labelClass}>
                อ้างอิงเลขใบรับสินค้า <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.receive_code}
                  onChange={(e) => setFormData((p) => ({ ...p, receive_code: e.target.value }))}
                  className={`${inputClass} flex-1`}
                  placeholder="เช่น RCV-2026-0001"
                />
                <button
                  onClick={handleLookupReceive}
                  className="px-4 py-2.5 bg-accent-50 text-accent-600 rounded-xl hover:bg-accent-100 transition-all text-sm font-bold flex items-center gap-1 whitespace-nowrap"
                >
                  <FaMagnifyingGlass className="w-3 h-3" />ค้นหา
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className={labelClass}>
                วันที่ทำรายการในระบบ <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.cost_date}
                onChange={(e) => setFormData((p) => ({ ...p, cost_date: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelClass}>เลขที่ใบส่งสินค้า</label>
              <input
                type="text"
                value={formData.delivery_no}
                onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))}
                className={inputClass}
                placeholder="เช่น DLV-2604001"
              />
            </div>
            <div className="space-y-2">
              <label className={labelClass}>วันที่ส่งของ</label>
              <input
                type="date"
                value={formData.delivery_date}
                onChange={(e) => setFormData((p) => ({ ...p, delivery_date: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: เจ้าหนี้ */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="border-l-4 border-blue-400 px-5 py-3 bg-blue-50/40">
          <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <TbCurrencyBaht className="w-4 h-4 text-blue-500" />เจ้าหนี้
          </h4>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <LookupField
              label="สาขา"
              value={branches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''}
              placeholder="-- เลือกสาขา --"
              onClick={() => setBranchModalOpen(true)}
            />
          </div>
          <div className="space-y-2">
            <LookupField
              label="รหัสพนักงานรับสินค้า"
              value={formData.receiver_code}
              placeholder="-- เลือกพนักงาน --"
              onClick={() => setEmployeeModalOpen(true)}
            />
          </div>
          <div className="space-y-2">
            <LookupField
              label="รหัสเจ้าหนี้"
              value={formData.creditor_code}
              placeholder="-- เลือกเจ้าหนี้ --"
              onClick={() => setCreditorModalOpen(true)}
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>ชื่อบริษัทเจ้าหนี้</label>
            <input
              type="text"
              value={formData.creditor_name}
              className={`${inputClass} bg-gray-50 text-gray-600 cursor-default`}
              placeholder="ชื่อบริษัทเจ้าหนี้"
              readOnly
            />
          </div>
        </div>
      </div>

      {/* Card 3: การชำระเงิน */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="border-l-4 border-violet-400 px-5 py-3 bg-violet-50/40">
          <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <TbCurrencyBaht className="w-4 h-4 text-violet-500" />การชำระเงิน
          </h4>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <label className={labelClass}>ประเภทการชำระเงิน</label>
            <select
              value={formData.payment_type}
              onChange={(e) =>
                setFormData((p) => ({ ...p, payment_type: e.target.value as 'cash' | 'credit' }))
              }
              className={`${inputClass} bg-white cursor-pointer`}
            >
              <option value="cash">เงินสด</option>
              <option value="credit">เครดิต</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className={labelClass}>จำนวนวันเครดิต</label>
            <input
              type="number"
              value={formData.credit_days || ''}
              onChange={(e) => setFormData((p) => ({ ...p, credit_days: Number(e.target.value) }))}
              className={`${inputClass} ${
                formData.payment_type === 'cash' ? 'bg-gray-50 text-gray-400 cursor-not-allowed' : ''
              }`}
              placeholder="0"
              disabled={formData.payment_type === 'cash'}
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>วันที่ครบกำหนดชำระ</label>
            <input
              type="text"
              value={dueDate}
              readOnly
              className={`${inputClass} bg-gray-50 text-gray-500 cursor-not-allowed`}
              placeholder="คำนวณอัตโนมัติ"
            />
          </div>
        </div>
      </div>

      {/* Card 4: ใบกำกับภาษี */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="border-l-4 border-amber-400 px-5 py-3 bg-amber-50/40">
          <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <TbFileDescription className="w-4 h-4 text-amber-500" />ใบกำกับภาษี
          </h4>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className={labelClass}>เลขที่ใบกำกับภาษี</label>
            <input
              type="text"
              value={formData.tax_invoice_no}
              onChange={(e) => setFormData((p) => ({ ...p, tax_invoice_no: e.target.value }))}
              className={inputClass}
              placeholder="TAX-2026-00001"
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>วันที่ใบกำกับภาษี</label>
            <input
              type="date"
              value={formData.tax_invoice_date}
              onChange={(e) => setFormData((p) => ({ ...p, tax_invoice_date: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>วันที่รับใบกำกับภาษี</label>
            <input
              type="date"
              value={formData.tax_receive_date}
              onChange={(e) => setFormData((p) => ({ ...p, tax_receive_date: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>อัตราภาษี (%)</label>
            <input
              type="number"
              value={formData.vat_rate}
              onChange={(e) => setFormData((p) => ({ ...p, vat_rate: Number(e.target.value) }))}
              className={inputClass}
              placeholder="7"
            />
          </div>
        </div>
      </div>

      {/* Card 5: สถานะและหมายเหตุ */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className={labelClass}>สถานะ</label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData((p) => ({ ...p, status: e.target.value as StockCostFormData['status'] }))
              }
              className={`${inputClass} bg-white cursor-pointer`}
            >
              <option value="pending">รอบันทึก</option>
              <option value="recorded">บันทึกแล้ว</option>
              <option value="cancelled">ยกเลิก</option>
            </select>
          </div>
          <div className="space-y-2 md:col-span-3">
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

        {editingId && (
          <div className="mt-5 pt-5 border-t border-gray-100 flex flex-col sm:flex-row gap-4 sm:gap-10 text-xs text-gray-400">
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-500 underline underline-offset-4 decoration-gray-200">
                ผู้บันทึก:
              </span>
              <span>{items.find((i) => i.id === editingId)?.created_by || 'Admin'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-500 underline underline-offset-4 decoration-gray-200">
                วันที่บันทึก:
              </span>
              <span>
                {(() => {
                  const item = items.find((i) => i.id === editingId);
                  return item?.created_date
                    ? new Date(item.created_date).toLocaleString('th-TH')
                    : new Date().toLocaleString('th-TH');
                })()}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
        <button
          onClick={() => {
            resetForm();
            setIsFormOpen(false);
          }}
          className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-200 transition-all flex items-center gap-2"
        >
          <FaXmark className="w-3 h-3" />ยกเลิก
        </button>
        <button
          onClick={() => setActiveTab('vehicles')}
          className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all"
        >
          ถัดไป → รายการรถ + ราคาต้นทุน
        </button>
      </div>
    </div>
  );
};

export default CostInformationForm;
