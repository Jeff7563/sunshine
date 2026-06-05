import React from 'react';
import { FormSection } from '@/components/forms';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import DatePickerField from '@/components/forms/DatePicker';
import SelectField from '@/components/forms/SelectField';
import Button from '@/components/forms/Button';
import { TbCar, TbCheck, TbX, TbFileSearch, TbCurrencyBaht } from 'react-icons/tb';

export const VehicleDetailsTab = ({ formData, set, setModal }: any) => {
  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Vehicle Info */}
        <div className="space-y-6">
          <FormSection title="รายละเอียดรถที่จอง" cols={1}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectField
                label="ประเภทสินค้า"
                value={formData.product_type || ''}
                onChange={(e) => set('product_type', e.target.value)}
                options={[
                  { value: 'MC', label: 'รถจักรยานยนต์ (MC)' },
                  { value: 'SP', label: 'อะไหล่ (SP)' }
                ]}
              />
              <LookupField
                label="ยี่ห้อ"
                value={formData.brand_code || ''}
                onClick={() => setModal('brand', true)}
                placeholder="เลือกยี่ห้อ"
              />
              <LookupField
                label="รุ่น"
                value={formData.model_code || ''}
                onClick={() => setModal('model', true)}
                placeholder="เลือกรุ่น"
              />
              <LookupField
                label="แบบ"
                value={formData.type_code || ''}
                onClick={() => setModal('type', true)}
                placeholder="เลือกแบบ"
              />
              <LookupField
                label="สี"
                value={formData.color_code || ''}
                onClick={() => setModal('color', true)}
                placeholder="เลือกสี"
              />
              <LookupField
                label="ขนาด"
                value={formData.size_code || ''}
                onClick={() => setModal('size', true)}
                placeholder="เลือกขนาด"
              />
              <SelectField
                label="สถานะ (สภาพสินค้า)"
                value={formData.vehicle_condition || 'N'}
                onChange={(e) => set('vehicle_condition', e.target.value)}
                options={[
                  { value: 'N', label: 'N: ใหม่' },
                  { value: 'O', label: 'O: เก่า/มือสอง' }
                ]}
              />
            </div>
            
            <div className="mt-6 p-4 border border-blue-100 rounded-lg bg-blue-50/30 space-y-4">
              <LookupField
                label="เลขตัวถัง"
                value={formData.chassis_no || ''}
                onClick={() => setModal('chassis', true)}
                placeholder="ระบุเลขตัวถังรถ"
              />
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" icon={TbCheck} className="text-xs py-1.5 px-3">
                  ระบุเลขตัวถัง
                </Button>
                <Button variant="danger" icon={TbX} className="text-xs py-1.5 px-3">
                  ยกเลิกการระบุ
                </Button>
                <Button variant="outline" icon={TbFileSearch} className="text-xs py-1.5 px-3">
                  ระบุจาก PO
                </Button>
              </div>
              <LookupField
                label="รหัสคลังสินค้า"
                value={formData.warehouse_code || ''}
                onClick={() => setModal('warehouse', true)}
                placeholder="เลือกคลังสินค้า"
              />
            </div>
          </FormSection>
        </div>

        {/* Right Column: Financial & Dates */}
        <div className="space-y-6">
          <FormSection title="ข้อมูลราคาและการเงิน" cols={1}>
            <div className="space-y-3">
              <InputField
                label="ราคารถมาตรฐาน"
                type="number"
                value={formData.standard_price || ''}
                onChange={(e) => set('standard_price', Number(e.target.value))}
                className="text-right"
              />
              <InputField
                label="ราคาอุปกรณ์"
                type="number"
                value={formData.accessory_price || ''}
                onChange={(e) => set('accessory_price', Number(e.target.value))}
                className="text-right"
              />
              <InputField
                label="ส่วนลดเงินสด"
                type="number"
                value={formData.cash_discount || ''}
                onChange={(e) => set('cash_discount', Number(e.target.value))}
                className="text-right"
              />
              <InputField
                label="ราคาขาย+อุปกรณ์รวมภาษี"
                type="number"
                value={formData.total_selling_price || ''}
                onChange={(e) => set('total_selling_price', Number(e.target.value))}
                className="text-right bg-gray-50 font-medium text-blue-700"
              />
              <InputField
                label="เงินจองรวมภาษี"
                type="number"
                value={formData.booking_amount || ''}
                onChange={(e) => set('booking_amount', Number(e.target.value))}
                className="text-right font-bold text-orange-600 border-orange-200 bg-orange-50"
              />
              <InputField
                label="ยอดคงเหลือ"
                type="number"
                value={formData.balance_amount || ''}
                readOnly
                className="text-right bg-gray-50 font-medium text-gray-600"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-100">
              <DatePickerField
                label="วันนัดรับรถ"
                value={formData.expected_delivery_date}
                onChange={(date) => set('expected_delivery_date', date)}
              />
              <DatePickerField
                label="วันรับรถจริง"
                value={formData.actual_delivery_date}
                onChange={(date) => set('actual_delivery_date', date)}
              />
              <InputField
                label="ชำระเงินจองแล้วเลขที่"
                value={formData.paid_receipt_no || ''}
                readOnly
                placeholder="เลขที่ใบเสร็จ"
              />
              <InputField
                label="ยอดค้างชำระ"
                type="number"
                value={formData.unpaid_balance || ''}
                readOnly
                className="text-right text-red-600 bg-red-50"
              />
            </div>
          </FormSection>
        </div>
      </div>

      {/* Info Section */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
        <div className="bg-amber-100 text-amber-600 p-2 rounded-full mt-0.5 shrink-0">
          <TbFileSearch className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-amber-800">คำแนะนำการกรอกข้อมูลรถ</h4>
          <p className="text-sm text-amber-700 mt-1">
            กรณีจองใหม่และระบุเลขตัวถัง ไม่จำเป็นต้อง Key ยี่ห้อ รุ่น แบบ สี ขนาด ระบบจะ Popup มาแสดงให้เองโดยอัตโนมัติ
          </p>
        </div>
      </div>
    </div>
  );
};
