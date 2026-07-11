import { FormField as Field, LookupField } from '@/components/forms';
import { UnitInput } from '../../../../../components/SalesUI';
import type { PriceCalculationSectionProps } from '../../../SalesInstallmentContract/contractFormTypes';

export const ProductVehicleSection = ({
  formData,
  setField,
  setModalOpen,
  setActiveTradeInIndex,
  setShowUserModal,
  readOnly,
}: PriceCalculationSectionProps) => (
  <div className="xl:col-span-3 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
    <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ข้อมูลสินค้า / รถ</h4>

    <Field label="เลขตัวถัง" required>
      <LookupField label="" value={formData.chassisNo} placeholder="เลือกเลขตัวถัง" onClick={() => setModalOpen?.('chassisNo', true)} compact={true} />
    </Field>
    <Field label="เลขเครื่อง" required>
      <input type="text" className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[38px]" value={formData.engineNo || ''} onChange={(e) => setField('engineNo', e.target.value)} />
    </Field>
    <Field label="ยี่ห้อ" required>
      <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen?.('brand', true)} compact={true} />
    </Field>
    <Field label="รุ่น" required>
      <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => setModalOpen?.('model', true)} compact={true} />
    </Field>
    <Field label="แบบ" required>
      <LookupField label="" value={formData.variant} placeholder="เลือกแบบ" onClick={() => setModalOpen?.('variant', true)} compact={true} />
    </Field>
    <Field label="สี">
      <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen?.('color', true)} compact={true} />
    </Field>
    <Field label="ขนาดCC.">
      <input type="text" className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[38px]" value={formData.cc || ''} onChange={(e) => setField('cc', e.target.value)} />
    </Field>
    <Field label="การใช้รถ">
      <div className="flex gap-4 pt-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="vehicleUserType"
            className="mt-0.5 accent-primary-500 w-4 h-4"
            checked={formData.vehicleUserType === 'self' || !formData.vehicleUserType}
            onChange={() => {
              setField('vehicleUserType', 'self');
              setField('vehicleUser', formData.customerName || 'ลูกค้าหลัก');
            }}
          />
          <span className="text-sm font-medium text-gray-700">ใช้เอง</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="vehicleUserType"
            className="mt-0.5 accent-primary-500 w-4 h-4"
            checked={formData.vehicleUserType === 'other'}
            onChange={() => {
              setField('vehicleUserType', 'other');
              setField('vehicleUser', '');
            }}
          />
          <span className="text-sm font-medium text-gray-700">บุคคลอื่น</span>
        </label>
      </div>
    </Field>

    <div className="flex gap-2 items-end">
      <div className="flex-grow">
        <Field label="ผู้ใช้รถ">
          {formData.vehicleUserType === 'other' ? (
            <LookupField label="" value={formData.vehicleUser} placeholder="เลือกผู้ใช้รถ" onClick={() => setModalOpen?.('vehicleUser', true)} compact={true} />
          ) : (
            <input
              type="text"
              className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-gray-50 h-[38px]"
              value={formData.vehicleUser}
              readOnly
            />
          )}
        </Field>
      </div>
      <button
        type="button"
        onClick={() => setShowUserModal?.(true)}
        className="bg-primary-50 hover:bg-primary-100 text-primary-600 hover:text-primary-700 text-xs font-semibold px-2 py-2 rounded-lg border border-primary-200 h-[38px] flex items-center justify-center transition-colors mb-0.5 shrink-0"
      >
        รายละเอียด
      </button>
    </div>

    {/* inline other user details form */}
    {formData.vehicleUserType === 'other' && (
      <div className="p-3 bg-primary-50/20 rounded-xl border border-primary-100/50 space-y-2 mt-2 animate-in slide-in-from-top-2 duration-200">
        <Field label="ชื่อ-นามสกุล ผู้ใช้รถ">
          <input
            type="text"
            className="w-full rounded-lg border border-gray-200 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[34px]"
            value={formData.vehicleUser || ''}
            onChange={(e) => setField('vehicleUser', e.target.value)}
            placeholder="ระบุชื่อ-นามสกุลผู้ใช้รถ"
          />
        </Field>
        <Field label="เบอร์โทรศัพท์">
          <input
            type="text"
            className="w-full rounded-lg border border-gray-200 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[34px]"
            value={formData.vehicleUserPhone || ''}
            onChange={(e) => setField('vehicleUserPhone', e.target.value)}
            placeholder="ระบุเบอร์โทรศัพท์"
          />
        </Field>
        <Field label="ความสัมพันธ์">
          <input
            type="text"
            className="w-full rounded-lg border border-gray-200 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[34px]"
            value={formData.vehicleUserRelation || ''}
            onChange={(e) => setField('vehicleUserRelation', e.target.value)}
            placeholder="ระบุความสัมพันธ์"
          />
        </Field>
        <Field label="สถานที่ใช้งานรถ">
          <textarea
            className="w-full rounded-lg border border-gray-200 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white min-h-[50px]"
            value={formData.vehicleUserLocation || ''}
            onChange={(e) => setField('vehicleUserLocation', e.target.value)}
            placeholder="ระบุสถานที่ใช้งาน"
          />
        </Field>
      </div>
    )}
    <Field label="สภาพรถ (ใหม่/เก่า)">
      <div className="flex gap-4 pt-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="radio" name="carStatus" className="mt-0.5 accent-primary-500 w-4 h-4" checked={formData.carStatus === 'new' || !formData.carStatus} onChange={() => setField('carStatus', 'new')} />
          <span className="text-sm font-medium text-gray-700">ใหม่</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="radio" name="carStatus" className="mt-0.5 accent-primary-500 w-4 h-4" checked={formData.carStatus === 'old'} onChange={() => setField('carStatus', 'old')} />
          <span className="text-sm font-medium text-gray-700">เก่า</span>
        </label>
      </div>
    </Field>
    <Field label="เกรด">
      <LookupField label="" value={formData.grade} placeholder="เลือกเกรด" onClick={() => setModalOpen?.('grade', true)} compact={true} />
    </Field>

    {/* รถเทิร์น */}
    <div className="border-t pt-4 mt-4 space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">รถเทิร์น</span>
        {!readOnly && (
          <button
            type="button"
            onClick={() => {
              const tradeIns = formData.tradeIns || [];
              setField('tradeIns', [...tradeIns, { chassisNo: '', price: '' }]);
            }}
            className="flex items-center gap-1 text-xs text-primary-600 font-semibold hover:text-primary-700 bg-primary-50 px-2 py-1 rounded"
          >
            <span>+</span> เพิ่ม
          </button>
        )}
      </div>

      {(!formData.tradeIns || formData.tradeIns.length === 0) ? (
        <div className="text-xs text-gray-400 text-center py-4 border border-dashed rounded bg-gray-50/50">
          ไม่มีรถเทิร์น
        </div>
      ) : (
        <div className="space-y-3">
          {formData.tradeIns.map((tradeIn: any, index: number) => (
            <div key={index} className="p-3 border border-gray-100 rounded-lg bg-gray-50/30 relative">
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => setField('tradeIns', formData.tradeIns.filter((_: any, i: number) => i !== index))}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  ✕
                </button>
              )}
              <div className="space-y-2 pt-1">
                <Field label={`คันที่ ${index + 1} (เลขตัวถัง)`} required>
                  <LookupField
                    label=""
                    value={tradeIn.chassisNo || ''}
                    placeholder="เลือกรถเทิร์น"
                    onClick={() => {
                      setActiveTradeInIndex?.(index);
                      setModalOpen?.('tradeIn', true);
                    }}
                    compact={true}
                  />
                </Field>
                <Field label="ราคารับเทิร์น" required>
                  <UnitInput
                    type="text"
                    value={tradeIn.price || ''}
                    onChange={(e) => {
                      const newTradeIns = [...formData.tradeIns];
                      newTradeIns[index] = { ...newTradeIns[index], price: e.target.value };
                      setField('tradeIns', newTradeIns);
                    }}
                    unit="บาท"
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);
