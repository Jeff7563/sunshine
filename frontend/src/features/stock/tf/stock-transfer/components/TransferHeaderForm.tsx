import { TbBuildingWarehouse, TbShieldCheck, TbFileDescription } from 'react-icons/tb';
<<<<<<< HEAD:frontend/src/features/stock/stock-transfer/components/TransferHeaderForm.tsx
import { FormInput, LookupInput } from '../../components/FormElements';
import type { TransferBranchFormData } from '../types';

import type { BranchItem } from '../../stock-branch/types';
import type { WarehouseItem } from '../../stock-warehouse/types';
=======
import { FormInput, LookupInput } from '@/features/stock/components/FormElements';


import type { BranchItem, WarehouseItem } from '@/features/stock/types';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/tf/stock-transfer/components/TransferHeaderForm.tsx

interface TransferHeaderFormProps {
  formData: any; // Using any to bridge transition between Omit types and full StockTransferItem
  handleInputChange: (key: any, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  fromWarehouses: WarehouseItem[];
  toWarehouses: WarehouseItem[];
  userName?: string;
}

const TransferHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  fromWarehouses,
  toWarehouses,
}: TransferHeaderFormProps) => {

  return (
    <div className="max-w-full space-y-10">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start relative z-10">

        {/* Main Document & Routing Section (8 cols) */}
        <div className="xl:col-span-8 bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
          <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100 shadow-sm">
              <TbBuildingWarehouse size={36} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดใบโอนย้ายรถ</h2>
            </div>
            <div className="ml-auto">
              <span className={`px-6 py-2.5 rounded-2xl text-base font-semibold border tracking-tight transition-all shadow-sm ${formData.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                formData.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                  'bg-gray-50 text-gray-500 border-gray-200'
                }`}>
                {formData.status === 'pending' ? 'รอดำเนินการ' : formData.status === 'approved' ? 'อนุมัติแล้ว' : formData.status || 'Draft'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
            <div className="space-y-2">
              <label className="text-base font-semibold text-slate-500 ml-1">เลขที่โอนย้าย</label>
              <div className="w-full px-5 py-3 rounded-xl border border-slate-100 bg-slate-50/50 text-base font-bold text-slate-900 shadow-sm">
                {formData.transfer_no || 'SYSTEM GENERATED'}
              </div>
            </div>

            <FormInput
              label="วันที่โอนย้าย"
              type="date"
              value={formData.transfer_date}
              onChange={e => handleInputChange('transfer_date', e.target.value)}
              required
            />

            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-10 bg-slate-50/30 p-8 rounded-[2rem] border border-slate-100/50 my-2">
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-4 bg-orange-400 rounded-full" />
                  <span className="text-base font-semibold text-slate-500">ต้นทาง</span>
                </div>
                <LookupInput
                  label="โอนจากสาขา"
                  value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''}
                  onClick={() => setModal('fromBranch', true)}
                  required
                  placeholder="เลือกสาขาต้นทาง..."
                  className="!bg-white"
                />
                <LookupInput
                  label="คลังที่ส่งออก"
                  value={fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''}
                  onClick={() => setModal('fromWarehouse', true)}
                  placeholder="เลือกคลังสินค้า..."
                  className="!bg-white"
                />
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-4 bg-emerald-400 rounded-full" />
                  <span className="text-base font-semibold text-slate-500">ปลายทาง</span>
                </div>
                <LookupInput
                  label="โอนไปสาขา"
                  value={activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? ''}
                  onClick={isReadOnly ? undefined : () => setModal('toBranch', true)}
                  required
                  placeholder="เลือกสาขาปลายทาง..."
                  className="!bg-white"
                  disabled={isReadOnly}
                />
                <LookupInput
                  label="คลังที่รับรถ"
                  value={toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''}
                  onClick={isReadOnly ? undefined : () => setModal('toWarehouse', true)}
                  placeholder="เลือกคลังรับรถ..."
                  className="!bg-white"
                  disabled={isReadOnly}
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-4 pt-4">
              <div className="flex items-center gap-2 ml-1">
                <TbFileDescription className="text-orange-500" size={18} />
                <label className="text-base font-semibold text-slate-500">หมายเหตุการโอนย้าย</label>
              </div>
              <textarea
                value={formData.remark}
                onChange={e => handleInputChange('remark', e.target.value)}
                className="w-full px-6 py-5 bg-white border border-slate-200 rounded-[2rem] text-base font-semibold text-slate-800 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all min-h-[120px] shadow-sm"
                placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้ายรถ..."
              />
            </div>

            {/* Approval Section Inside Main Card */}
            <div className="md:col-span-2 mt-4 pt-8 border-t border-slate-50">
              <div className="bg-orange-50/30 rounded-[2.5rem] p-8 border border-orange-100 relative overflow-hidden group/approval">
                <div className="flex items-center gap-3 mb-6 relative z-10">
                  <div className="p-3 bg-white text-orange-500 rounded-2xl border border-orange-100 shadow-sm transition-transform group-hover/approval:rotate-6">
                    <TbShieldCheck size={24} />
                  </div>
                  <h5 className="text-xl font-bold text-orange-900 tracking-tight">การอนุมัติโอนย้าย</h5>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                  <LookupInput
                    label="ผู้อนุมัติโอนย้าย"
                    value={formData.approver_id}
                    onClick={isReadOnly ? undefined : () => setModal('approver', true)}
                    placeholder="เลือกผู้อนุมัติ..."
                    className="!bg-white"
                    disabled={isReadOnly}
                  />
                  <div className="space-y-2">
                    <label className="text-base font-semibold text-orange-700 ml-1">วันที่อนุมัติ</label>
                    <div className="w-full px-5 py-3 rounded-xl border border-orange-100 bg-white text-base font-bold text-orange-600 shadow-inner">
                      {formData.approved_date || '- ยังไม่ได้อนุมัติ -'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Personnel & Logistics Section (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Staff Section */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-xl shadow-gray-200/20 relative overflow-hidden group/staff">
            <div className="flex items-center gap-3 mb-8 border-b border-gray-50 pb-6 relative z-10">
              <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl border border-blue-100 shadow-sm transition-transform group-hover/staff:rotate-6">
                <TbFileDescription size={24} />
              </div>
              <h5 className="text-xl font-bold text-gray-800 tracking-tight">บุคลากรที่เกี่ยวข้อง</h5>
            </div>

            <div className="space-y-6 relative z-10">
              <LookupInput
                label="พนักงานโอน"
                value={formData.transfer_staff_id}
                onClick={isReadOnly ? undefined : () => setModal('staff', true)}
                placeholder="เลือกพนักงานส่ง..."
                disabled={isReadOnly}
              />
              <LookupInput
                label="พนักงานรับโอน"
                value={formData.receiver_staff_id}
                onClick={isReadOnly ? undefined : () => setModal('receiver', true)}
                placeholder="เลือกพนักงานรับ..."
                disabled={isReadOnly}
              />
              <LookupInput
                label="ใบอ้างอิง Recall"
                value={formData.recall_no}
                onClick={isReadOnly ? undefined : () => setModal('recall', true)}
                placeholder="ระบุใบเรียกเก็บ (ถ้ามี)..."
                disabled={isReadOnly}
              />
            </div>
          </div>

          {/* Carrier Section */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-xl shadow-gray-200/20 relative overflow-hidden group/carrier">
            <div className="flex items-center gap-3 mb-8 border-b border-gray-50 pb-6 relative z-10">
              <div className="p-3 bg-slate-50 text-slate-500 rounded-2xl border border-slate-100 shadow-sm transition-transform group-hover/carrier:rotate-6">
                <TbBuildingWarehouse size={24} />
              </div>
              <h5 className="text-xl font-bold text-gray-800 tracking-tight">ผู้ขนส่งสินค้า</h5>
            </div>
            <div className="space-y-5 relative z-10">
              <FormInput
                label="ผู้ขนส่ง 1"
                value={formData.carrier_id1}
                onChange={e => handleInputChange('carrier_id1', e.target.value)}
                placeholder="ระบุชื่อผู้ขนส่ง..."
                disabled={isReadOnly}
              />
              <FormInput
                label="ผู้ขนส่ง 2"
                value={formData.carrier_id2}
                onChange={e => handleInputChange('carrier_id2', e.target.value)}
                placeholder="ระบุชื่อผู้ขนส่งร่วม..."
                disabled={isReadOnly}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferHeaderForm;
