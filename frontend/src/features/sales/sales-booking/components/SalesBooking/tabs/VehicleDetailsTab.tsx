import React, { useState } from 'react';
import { FormSection } from '@/components/forms';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import DatePickerField from '@/components/forms/DatePicker';
import SelectField from '@/components/forms/SelectField';
import Button from '@/components/forms/Button';
import SegmentedControl from '@/components/forms/SegmentedControl';
import { VehicleDetailModal, SectionTitle } from '@/components';
import { TbCheck, TbX, TbFileSearch, TbCar } from 'react-icons/tb';

export const VehicleDetailsTab = ({ formData, set, setModal }: any) => {
  const [isVehicleDetailOpen, setIsVehicleDetailOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex justify-end">
        <Button 
          variant="primary" 
          icon={TbFileSearch} 
          onClick={() => setModal('stock', true)}
          className="bg-teal-600 hover:bg-teal-700"
        >
          ค้นหา / แสดงสต็อก
        </Button>
      </div>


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
                label="สภาพสินค้า (สภาพสินค้า)"
                value={formData.vehicle_condition || 'N'}
                onChange={(e) => set('vehicle_condition', e.target.value)}
                options={[
                  { value: 'N', label: 'N: ใหม่' },
                  { value: 'O', label: 'O: เก่า/มือสอง' }
                ]}
              />
            </div>

            {/* Premium Chassis Info Block Card */}
            <div className="mt-5 p-5 border border-zinc-200 bg-gradient-to-br from-zinc-50/40 to-white rounded-2xl shadow-sm hover:shadow transition-all duration-300 space-y-5">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider px-0.5">ระบุข้อมูลเลขตัวถัง</label>
                  <button
                    type="button"
                    onClick={() => setIsVehicleDetailOpen(true)}
                    className="h-7 px-3 bg-primary-50 border border-primary-200/60 rounded-lg text-xs font-bold text-primary-700 hover:bg-primary-100 flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                  >
                    <TbCar size={14} />
                    รายละเอียดตัวถัง
                  </button>
                </div>
                <LookupField
                  hideLabel
                  value={formData.chassis_no || ''}
                  onClick={() => setModal('chassis', true)}
                  placeholder="ระบุเลขตัวถังรถ"
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-100">
                <Button variant="primary" icon={TbCheck} className="text-xs py-1.5 px-3 bg-primary-550 border-primary-600 hover:bg-primary-600 shadow-sm active:scale-95">
                  ระบุเลขตัวถัง
                </Button>
                <Button variant="danger" icon={TbX} className="text-xs py-1.5 px-3 bg-red-50 border-red-200 hover:bg-red-100 text-red-650 active:scale-95 shadow-sm">
                  ยกเลิกการระบุ
                </Button>
                <Button variant="outline" icon={TbFileSearch} className="text-xs py-1.5 px-3 border-zinc-300 text-zinc-650 hover:bg-zinc-50 active:scale-95 shadow-sm">
                  ระบุจาก PO
                </Button>
              </div>
            </div>
          </FormSection>

          {/* Dates & Contract Section */}
          <FormSection title="ข้อมูลวันที่และสัญญา" cols={2}>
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
              label="เลขที่สัญญา"
              value={formData.contract_no || ''}
              readOnly
              placeholder="ระบบสร้างอัตโนมัติ"
            />
            <DatePickerField
              label="วันที่ขาย"
              value={formData.sale_date}
              onChange={(date) => set('sale_date', date)}
            />
            <div className="md:col-span-2">
              <InputField
                label="ระยะเวลาสะสม"
                value={formData.accumulation_period || ''}
                readOnly
                placeholder="คำนวณอัตโนมัติ"
              />
            </div>
          </FormSection>
        </div>

        {/* Right Column: Financial */}
        <div className="space-y-6">
          <FormSection title="ข้อมูลราคาและการเงิน" cols={1}>
            <div className="space-y-3">
              <InputField
                label="เงินจองรวมภาษี"
                value={formData.booking_amount || ''}
                onChange={(e) => set('booking_amount', e.target.value)}
                className="text-right font-normal text-primary-600 border-primary-200 bg-primary-50"
              />
              <InputField
                label="ราคารถมาตรฐาน"
                value={formData.standard_price || ''}
                onChange={(e) => set('standard_price', e.target.value)}
                className="text-right"
              />
              <InputField
                label="ราคาอุปกรณ์"
                value={formData.accessory_price || ''}
                onChange={(e) => set('accessory_price', e.target.value)}
                className="text-right"
              />
              <InputField
                label="ส่วนลดเงินสด"
                value={formData.cash_discount || ''}
                onChange={(e) => set('cash_discount', e.target.value)}
                className="text-right"
              />
              <InputField
                label="ราคาขาย+อุปกรณ์รวมภาษี"
                value={formData.total_selling_price || ''}
                onChange={(e) => set('total_selling_price', e.target.value)}
                className="text-right bg-gray-50 font-medium text-blue-700"
              />
              <InputField
                label="ยอดคงเหลือ"
                value={formData.balance_amount || ''}
                readOnly
                className="text-right bg-gray-50 font-medium text-gray-600"
              />
            </div>
          </FormSection>
        </div>
      </div>

      {/* Info note */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
        <div className="bg-amber-100 text-amber-600 p-2 rounded-full mt-0.5 shrink-0">
          <TbFileSearch className="w-5 h-5" />
        </div>
        <div>
          <SectionTitle as="h4" className="text-sm font-bold text-amber-800">คำแนะนำการกรอกข้อมูลรถ</SectionTitle>
          <p className="text-sm text-amber-700 mt-1">
            กรณีจองใหม่และระบุเลขตัวถัง ไม่จำเป็นต้อง Key ยี่ห้อ รุ่น แบบ สี ขนาด ระบบจะ Popup มาแสดงให้เองโดยอัตโนมัติ
          </p>
        </div>
      </div>



      {/* Vehicle Detail Modal */}
      <VehicleDetailModal
        isOpen={isVehicleDetailOpen}
        onClose={() => setIsVehicleDetailOpen(false)}
        formData={formData}
      />


    </div>
  );
};
