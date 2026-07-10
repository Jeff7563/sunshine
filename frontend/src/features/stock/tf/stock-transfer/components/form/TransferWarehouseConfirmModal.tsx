import React from 'react';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import type { TransferWarehouseFormData } from '@/regionAPI/st/st_stock_transfer/types';
import type { BranchItem, WarehouseItem } from '@/regionAPI/st/st_stock_shared/types';
import type { TransferVehicle } from '@/regionAPI/st/st_stock_transfer/types';

interface ConfirmModalData {
  formData: TransferWarehouseFormData;
  vehicles: TransferVehicle[];
  branches: BranchItem[];
  warehouses: WarehouseItem[];
  userName: string;
}

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  data: ConfirmModalData;
}

const TransferWarehouseConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  data
}) => {
  if (!isOpen) return null;

  const { formData, vehicles, branches, warehouses, userName } = data;

  const fromBranchName = branches?.find(b => String(b.og_branch_id) === String(formData.from_branch_id))?.og_branch_name || '-';
  const fromWarehouseName = warehouses?.find(w => w.st_warehouses_id === formData.from_warehouse_id)?.warehouse_name || '-';
  const toWarehouseName = warehouses?.find(w => w.st_warehouses_id === formData.to_warehouse_id)?.warehouse_name || '-';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-slate-50 w-full max-w-4xl rounded-[24px] shadow-2xl flex flex-col overflow-hidden max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">

        <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center shrink-0">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight m-0">ตรวจสอบและยืนยันการบันทึก</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <SectionTitle className="text-[15px] mb-4 border-b border-slate-200 pb-2 flex items-center gap-2">
              รายละเอียดการโอนย้าย
            </SectionTitle>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <BodyText as="div" className="text-slate-400 text-[11px] mb-1">สาขาต้นทาง</BodyText>
                <BodyText as="div" className="font-bold text-[13px] text-slate-700">{fromBranchName}</BodyText>
              </div>
              <div>
                <BodyText as="div" className="text-slate-400 text-[11px] mb-1">คลังส่งออก</BodyText>
                <BodyText as="div" className="font-bold text-[13px] text-slate-700">{fromWarehouseName}</BodyText>
              </div>
              <div>
                <BodyText as="div" className="text-slate-400 text-[11px] mb-1">คลังรับรถปลายทาง</BodyText>
                <BodyText as="div" className="font-bold text-[13px] text-slate-700">{toWarehouseName}</BodyText>
              </div>
              <div>
                <BodyText as="div" className="text-slate-400 text-[11px] mb-1">ผู้บันทึก</BodyText>
                <BodyText as="div" className="font-bold text-[13px] text-slate-700">{formData.created_by || userName}</BodyText>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-5 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <SectionTitle className="text-[15px] m-0">รถที่ต้องการโอนย้าย</SectionTitle>
              <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-xs font-bold">
                {vehicles?.length || 0} คัน
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px] text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-slate-500">
                    <th className="py-3 px-4 font-semibold">ยี่ห้อ / รุ่น</th>
                    <th className="py-3 px-4 font-semibold">เลขตัวถัง</th>
                    <th className="py-3 px-4 font-semibold">สี</th>
                    <th className="py-3 px-4 font-semibold text-center">CC</th>
                    <th className="py-3 px-4 font-semibold text-center">สภาพรถ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vehicles?.map((v, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800">{v.brand || '-'}</div>
                        <div className="text-[11px] text-slate-500">{v.model_desc || v.model_name || '-'}</div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold">{v.chassis_no || '-'}</td>
                      <td className="py-3 px-4 font-semibold">{v.color || '-'}</td>
                      <td className="py-3 px-4 text-center font-mono text-slate-500">{v.engine_size || '-'}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[11px] font-semibold">{v.condition || '-'}</span>
                      </td>
                    </tr>
                  ))}
                  {(!vehicles || vehicles.length === 0) && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">ยังไม่ได้เลือกรถ</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 font-bold text-sm transition-all"
          >
            กลับไปแก้ไข
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm shadow-lg shadow-primary-500/30 transition-all active:scale-95 flex items-center gap-2"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            ข้อมูลถูกต้อง ยืนยันโอนย้าย
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransferWarehouseConfirmModal;
