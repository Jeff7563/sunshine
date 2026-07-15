import { useState } from 'react';
import { FormSection } from '@/components/forms';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import DatePickerField from '@/components/forms/DatePicker';
import SelectField from '@/components/forms/SelectField';
import Button from '@/components/forms/Button';

import { VehicleDetailModal, SectionTitle } from '@/components';
import { TbCheck, TbX, TbFileSearch, TbCar } from 'react-icons/tb';
import {
  usePdProductBrand,
  usePdProductModel,
  usePdProductDesignStyle,
  usePdProductColor,
  usePdProductSize,
} from '@/regionAPI/pd';

export const VehicleDetailsTab = ({ formData, set, setModal }: any) => {
  const [isVehicleDetailOpen, setIsVehicleDetailOpen] = useState(false);

  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();
  const { data: styles } = usePdProductDesignStyle();
  const { data: colors } = usePdProductColor();
  const { data: sizes } = usePdProductSize();

  const toOptions = (list: any[] | undefined, nameKey: string, codeKey: string) =>
    (list || []).map((item: any) => ({
      value: item.code ?? item[codeKey] ?? '',
      label: item.name ?? item[nameKey] ?? '',
    }));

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
                onChange={(val: string | number) => set({ brand_code: String(val) })}
                onClick={() => setModal('brand', true)}
                placeholder="พิมพ์ค้นหายี่ห้อ..."
                options={toOptions(brands, 'brand_name', 'brand_code')}
              />
              <LookupField
                label="รุ่น"
                value={formData.model_code || ''}
                onChange={(val: string | number) => set({ model_code: String(val) })}
                onClick={() => setModal('model', true)}
                placeholder="พิมพ์ค้นหารุ่น..."
                options={toOptions(models, 'model_name', 'model_code')}
              />
              <LookupField
                label="แบบ"
                value={formData.type_code || ''}
                onChange={(val: string | number) => set({ type_code: String(val) })}
                onClick={() => setModal('type', true)}
                placeholder="พิมพ์ค้นหาแบบ..."
                options={toOptions(styles, 'style_name', 'style_code')}
              />
              <LookupField
                label="สี"
                value={formData.color_code || ''}
                onChange={(val: string | number) => set({ color_code: String(val) })}
                onClick={() => setModal('color', true)}
                placeholder="พิมพ์ค้นหาสี..."
                options={toOptions(colors, 'color_name', 'color_code')}
              />
              <LookupField
                label="ขนาด"
                value={formData.size_code || ''}
                onChange={(val: string | number) => set({ size_code: String(val) })}
                onClick={() => setModal('size', true)}
                placeholder="พิมพ์ค้นหาขนาด..."
                options={toOptions(sizes, 'size_name', 'size_code')}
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

            {/* Chassis Info */}
            <div className="mt-6 pt-6 border-t border-slate-100 space-y-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
                  <TbCar size={20} />
                </div>
                <div className="flex-1 flex justify-between items-center">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">ข้อมูลเลขตัวถัง (Chassis Number)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">ระบุหรือค้นหาจากสต็อกรถยนต์</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsVehicleDetailOpen(true)}
                    className="h-8 px-4 bg-white border border-slate-200 rounded-lg text-xs font-bold text-teal-700 hover:bg-slate-50 hover:border-slate-300 flex items-center gap-2 transition-all shadow-sm active:scale-95"
                  >
                    รายละเอียดตัวถัง
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <LookupField
                  hideLabel
                  value={formData.chassis_no || ''}
                  onClick={() => setModal('chassis', true)}
                  placeholder="ระบุเลขตัวถังรถ (คลิกเพื่อค้นหา)"
                />
              </div>
              
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button 
                  type="button" 
                  className="flex items-center gap-1.5 h-8 px-4 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors active:scale-95"
                >
                  <TbCheck size={16} /> ระบุเลขตัวถัง
                </button>
                <button 
                  type="button" 
                  className="flex items-center gap-1.5 h-8 px-4 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold rounded-lg shadow-sm transition-colors active:scale-95"
                >
                  <TbX size={16} /> ยกเลิกการระบุ
                </button>
                <button 
                  type="button" 
                  className="flex items-center gap-1.5 h-8 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold rounded-lg shadow-sm transition-colors active:scale-95"
                >
                  <TbFileSearch size={16} /> ระบุจาก PO
                </button>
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
