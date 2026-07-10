import { FormField as Field } from '@/components/forms';
import type { PriceCalculationSectionProps } from '../../../SalesInstallmentContract/contractFormTypes';

export const VehicleUserModal = ({
  formData,
  setField,
  setShowUserModal,
}: PriceCalculationSectionProps) => (
  <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-100 animate-in fade-in zoom-in duration-200">
      <div className="flex justify-between items-center border-b pb-3 mb-4">
        <h3 className="text-lg font-bold text-gray-800">รายละเอียดผู้ใช้รถ</h3>
        <button type="button" onClick={() => setShowUserModal?.(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
      </div>
      <div className="space-y-4">
        <Field label="ชื่อ-นามสกุล ผู้ใช้รถ">
          <input
            type="text"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
            value={formData.vehicleUser || ''}
            onChange={(e) => setField('vehicleUser', e.target.value)}
            placeholder="ระบุชื่อ-นามสกุลผู้ใช้รถ"
            readOnly={formData.vehicleUserType !== 'other'}
          />
        </Field>
        <Field label="เบอร์โทรศัพท์">
          <input type="text" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.vehicleUserPhone || ''} onChange={(e) => setField('vehicleUserPhone', e.target.value)} placeholder="ระบุเบอร์โทรศัพท์" />
        </Field>
        <Field label="ความสัมพันธ์">
          <input type="text" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.vehicleUserRelation || ''} onChange={(e) => setField('vehicleUserRelation', e.target.value)} placeholder="ระบุความสัมพันธ์กับลูกค้าหลัก" />
        </Field>
        <Field label="สถานที่ใช้งานรถ">
          <textarea className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white min-h-[80px]" value={formData.vehicleUserLocation || ''} onChange={(e) => setField('vehicleUserLocation', e.target.value)} placeholder="ระบุสถานที่/ที่อยู่ในการใช้งานรถ" />
        </Field>
      </div>
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => setShowUserModal?.(false)}
          className="bg-primary-500 hover:bg-primary-600 text-white font-bold px-5 py-2.5 rounded-xl transition-all shadow-md shadow-primary-200"
        >
          ตกลง
        </button>
      </div>
    </div>
  </div>
);
