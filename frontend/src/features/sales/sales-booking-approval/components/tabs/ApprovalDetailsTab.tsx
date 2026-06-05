import React, { useState } from 'react';
import { BookingApprovalItem } from '../../mocks/approval.mock';
import { InputField, SelectField } from '@/components/forms';
import { TbUser, TbCar, TbCheck, TbX, TbSearch } from 'react-icons/tb';
import { StockSelectionModal } from '../StockSelectionModal';

interface ApprovalDetailsTabProps {
  data: BookingApprovalItem;
  onUpdate: (field: keyof BookingApprovalItem, value: any) => void;
}

export const ApprovalDetailsTab: React.FC<ApprovalDetailsTabProps> = ({ data, onUpdate }) => {
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);

  const handleSelectStock = (chassisNo: string, warehouse: string) => {
    onUpdate('chassis_no', chassisNo);
    onUpdate('warehouse', warehouse);
    onUpdate('approval_status', 'approved'); // Auto approve when stock is found
  };

  return (
    <div className="space-y-6">
      {/* 1. ข้อมูลผู้จอง */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50 rounded-t-2xl">
          <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
            <TbUser className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-gray-900">รายละเอียดผู้จอง</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputField 
            label="รหัสลูกค้า" 
            value={data.customer_code} 
            disabled 
          />
          <InputField 
            label="ชื่อ-นามสกุลลูกค้า (สามารถแก้ไขได้)" 
            value={data.customer_name} 
            onChange={(e) => onUpdate('customer_name', e.target.value)}
          />
          <InputField 
            label="รหัสผู้รับจอง" 
            value={data.salesperson_code} 
            disabled 
          />
          <InputField 
            label="วันนัดรับรถ" 
            type="date"
            value={data.appointment_date} 
            onChange={(e) => onUpdate('appointment_date', e.target.value)}
          />
        </div>
      </div>

      {/* 2. ข้อมูลรถที่จอง */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <TbCar className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900">รายละเอียดตัวรถและสต็อก</h3>
          </div>
          <button 
            onClick={() => setIsStockModalOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
          >
            <TbSearch className="w-4 h-4" />
            ค้นหาสต็อก
          </button>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <InputField label="ยี่ห้อ" value={data.brand} disabled />
          <InputField label="รุ่น" value={data.model} disabled />
          <InputField label="แบบ" value={data.style} disabled />
          <InputField label="สี" value={data.color} disabled />
          <InputField label="ขนาด" value={data.size} disabled />
          <InputField label="สภาพสินค้า" value={data.condition} disabled />
          
          {data.chassis_no ? (
            <>
              <div className="col-span-1 md:col-span-2 lg:col-span-3 p-4 bg-green-50 rounded-xl border border-green-100 mt-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                      <TbCheck className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-green-900 mb-1">ระบุตัวรถเรียบร้อยแล้ว</h4>
                      <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm mt-2">
                        <div><span className="text-gray-500">หมายเลขตัวถัง:</span> <span className="font-medium text-gray-900">{data.chassis_no}</span></div>
                        <div><span className="text-gray-500">สาขาที่รถอยู่:</span> <span className="font-medium text-gray-900">{data.branch_id}</span></div>
                        <div><span className="text-gray-500">คลังสินค้า:</span> <span className="font-medium text-gray-900">{data.warehouse}</span></div>
                        <div><span className="text-gray-500">สถานะ:</span> <span className="font-medium text-green-700">จองเพื่อขาย</span></div>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      onUpdate('chassis_no', undefined);
                      onUpdate('warehouse', undefined);
                      onUpdate('approval_status', 'pending');
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors shrink-0"
                  >
                    <TbX className="w-4 h-4" />
                    ยกเลิกการเลือก
                  </button>
                </div>
              </div>
            </>
          ) : (
             <div className="col-span-1 md:col-span-2 lg:col-span-3 p-4 bg-orange-50 rounded-xl border border-orange-100 mt-2 flex flex-col items-center justify-center text-center">
               <TbCar className="w-8 h-8 text-orange-300 mb-2" />
               <p className="text-sm text-orange-800 font-medium">ยังไม่ได้ระบุตัวรถ</p>
               <p className="text-xs text-orange-600 mt-1">กรุณากดปุ่ม "ค้นหาสต็อก" เพื่อเลือกตัวรถ</p>
             </div>
          )}
        </div>
      </div>

      {/* 3. การอนุมัติ */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50 rounded-t-2xl">
          <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
            <TbCheck className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-gray-900">ผลการพิจารณาอนุมัติ</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <SelectField
            label="สถานะอนุมัติ"
            value={data.approval_status}
            onChange={(e) => onUpdate('approval_status', e.target.value)}
            options={[
              { value: 'pending', label: 'รออนุมัติ' },
              { value: 'wait_order', label: 'รอสั่งสินค้า' },
              { value: 'approved', label: 'อนุมัติ / มีสินค้า' },
              { value: 'rejected', label: 'ไม่อนุมัติ' },
            ]}
          />
          
          {data.approval_status === 'rejected' && (
            <InputField 
              label="เหตุผลการไม่อนุมัติ" 
              value={data.remark} 
              onChange={(e) => onUpdate('remark', e.target.value)}
              placeholder="ระบุเหตุผลที่ไม่อนุมัติ..."
              className="col-span-1 md:col-span-2"
            />
          )}

          {data.approval_status === 'wait_order' && (
            <InputField 
              label="หมายเหตุ (รอสั่งสินค้า)" 
              value={data.remark} 
              onChange={(e) => onUpdate('remark', e.target.value)}
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              className="col-span-1 md:col-span-2"
            />
          )}
        </div>
      </div>

      <StockSelectionModal 
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        brand={data.brand}
        model={data.model}
        style={data.style}
        color={data.color}
        size={data.size}
        onSelect={handleSelectStock}
      />
    </div>
  );
};
