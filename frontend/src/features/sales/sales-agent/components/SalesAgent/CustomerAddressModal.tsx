import { SectionTitle } from '@/components';
import React from 'react';
import { createPortal } from 'react-dom';
import { FaXmark } from 'react-icons/fa6';
import { TbMapPin } from 'react-icons/tb';
import { FormSection } from '../../../../../components/forms/FormLayout';
import { FormField as Field, InputField, Button } from '../../../../../components/forms';

export interface CustomerAddressModalProps {
  open: boolean;
  onClose: () => void;
  formData: any;
  setField: (key: string, value: any) => void;
}

const CustomerAddressModal = ({ open, onClose, formData, setField }: CustomerAddressModalProps) => {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-950/80 backdrop-blur-md" 
        onClick={onClose} 
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-[800px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-primary-500 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-gray-900 rounded-lg border border-gray-800">
              <TbMapPin className="text-primary-500" size={24} />
            </div>
            <div>
              <SectionTitle as="h3" className="text-xl font-semibold text-white tracking-tight">ที่อยู่ลูกค้า</SectionTitle>
              <p className="text-sm font-semibold text-gray-400 mt-0.5">แก้ไขรายละเอียดที่อยู่และข้อมูลติดต่อ</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-white hover:bg-gray-900 rounded-xl transition-colors"
          >
            <FaXmark size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-gray-50/50">
          <div className="space-y-6">
            
            <FormSection title="ข้อมูลหลัก" cols={1} showDivider={false}>
              <div className="grid grid-cols-3 gap-5">
                <Field label="รหัสลูกค้า" colSpan={1}>
                  <InputField 
                    value={formData.customerCode || formData.customerId || ''} 
                    disabled 
                    placeholder="รหัสลูกค้า" 
                  />
                </Field>
                <div className="col-span-2 grid grid-cols-3 gap-5">
                  <Field label="คำนำหน้า">
                    <InputField 
                      value={formData.prefix || ''} 
                      disabled 
                      placeholder="คำนำหน้า" 
                    />
                  </Field>
                  <Field label="ชื่อ">
                    <InputField 
                      value={formData.firstName || ''} 
                      disabled 
                      placeholder="ชื่อ" 
                    />
                  </Field>
                  <Field label="นามสกุล">
                    <InputField 
                      value={formData.lastName || ''} 
                      disabled 
                      placeholder="นามสกุล" 
                    />
                  </Field>
                </div>
              </div>
            </FormSection>

            <FormSection title="ข้อมูลที่อยู่" cols={1}>
              <div className="grid grid-cols-3 gap-5">
                <Field label="บ้านเลขที่ / หมู่">
                  <InputField 
                    value={formData.addressNo || ''} 
                    onChange={(e) => setField('addressNo', e.target.value)} 
                    placeholder="บ้านเลขที่ / หมู่" 
                  />
                </Field>
                <Field label="หมู่บ้าน / ซอย" colSpan={2}>
                  <InputField 
                    value={formData.village || ''} 
                    onChange={(e) => setField('village', e.target.value)} 
                    placeholder="หมู่บ้าน / ซอย" 
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 mt-5">
                <Field label="ถนน">
                  <InputField 
                    value={formData.street || ''} 
                    onChange={(e) => setField('street', e.target.value)} 
                    placeholder="ถนน" 
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-5 mt-5">
                <Field label="ตำบล / แขวง">
                  <InputField 
                    value={formData.subdistrict || ''} 
                    onChange={(e) => setField('subdistrict', e.target.value)} 
                    placeholder="ตำบล / แขวง" 
                  />
                </Field>
                <Field label="อำเภอ / เขต">
                  <InputField 
                    value={formData.district || ''} 
                    onChange={(e) => setField('district', e.target.value)} 
                    placeholder="อำเภอ / เขต" 
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-5 mt-5">
                <Field label="จังหวัด">
                  <InputField 
                    value={formData.province || ''} 
                    onChange={(e) => setField('province', e.target.value)} 
                    placeholder="จังหวัด" 
                  />
                </Field>
                <div className="grid grid-cols-2 gap-5">
                  <Field label="รหัสไปรษณีย์">
                    <InputField 
                      value={formData.zipcode || ''} 
                      onChange={(e) => setField('zipcode', e.target.value)} 
                      placeholder="รหัสไปรษณีย์" 
                    />
                  </Field>
                  <Field label="โทรศัพท์">
                    <InputField 
                      value={formData.telephone || ''} 
                      onChange={(e) => setField('telephone', e.target.value)} 
                      placeholder="โทรศัพท์" 
                    />
                  </Field>
                </div>
              </div>
            </FormSection>

          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-white flex items-center justify-between shrink-0">
          <Button variant="outline" size="md">
            รูปภาพ
          </Button>
          <div className="flex gap-3">
            <Button variant="primary" size="md" onClick={onClose}>
              ตกลง
            </Button>
          </div>
        </div>

      </div>
    </div>,
    document.body
  );
};

export default CustomerAddressModal;
