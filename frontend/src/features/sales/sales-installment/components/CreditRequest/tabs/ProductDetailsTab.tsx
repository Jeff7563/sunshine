import { useMemo } from 'react';
import { FormSection } from '@/components/forms';
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
import { UnitInput } from '../../../../components/SalesUI';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/hook';
import { TbPlus, TbTrash } from 'react-icons/tb';

export const ProductDetailsTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField, handleProductCalculate, setActiveTradeInIndex } = formState;
  const { vehicles } = useVehicleMaster();

  const chassisOptions = useMemo(
    () =>
      (vehicles || []).map((v) => ({
        value: v.chassis_no,
        label: v.chassis_no,
      })),
    [vehicles],
  );

  const handleChassisChange = (value: string | number) => {
    const chassis = String(value);
    setField('chassisNo', chassis);
    const match = vehicles?.find((v) => v.chassis_no === chassis);
    if (match) {
      setField('engineNo', match.engine_no || '');
      setField('brand', match.brand_name || '');
      setField('model', match.model_name || '');
      setField('subModel', match.sub_model || '');
      setField('color', match.color_name || '');
      setField('licensePlate', match.license_plate || '');
      if (match.sale_price_vat) setField('financeAmount', String(match.sale_price_vat));
    }
  };

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      <FormSection title="รายละเอียดสินค้า" cols={1}>
        <div className="flex flex-wrap gap-6 mb-2 p-4 bg-gray-50 rounded-xl border border-gray-100 w-fit">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="productType" className="text-primary-500 focus:ring-primary-500 w-4 h-4" value="new" checked={formData.productType === 'new' || !formData.productType} onChange={() => setField('productType', 'new')} />
            <span className="text-sm font-semibold text-gray-700">รถมือ 1 (ใหม่)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="productType" className="text-primary-500 focus:ring-primary-500 w-4 h-4" value="used" checked={formData.productType === 'used'} onChange={() => setField('productType', 'used')} />
            <span className="text-sm font-semibold text-gray-700">รถมือ 2 (เก่า)</span>
          </label>
        </div>

        <div className="grid grid-cols-12 gap-x-4 gap-y-5">
          <Field label="เลขถัง (Chassis)" className="col-span-12 md:col-span-4" required>
            <LookupField
              label=""
              options={chassisOptions}
              value={formData.chassisNo || ''}
              onChange={handleChassisChange}
              onClick={() => setModalOpen?.('chassisNo', true)}
              placeholder="ค้นหาหรือพิมพ์เลขถัง"
            />
          </Field>
          <Field label="เลขเครื่อง" className="col-span-12 md:col-span-4" required>
            <InputField hideLabel value={formData.engineNo || ''} onChange={(e) => setField('engineNo', e.target.value)} />
          </Field>
          <Field label="เลขทะเบียนรถ" className="col-span-12 md:col-span-4">
            <InputField hideLabel value={formData.licensePlate || ''} onChange={(e) => setField('licensePlate', e.target.value)} />
          </Field>
          <Field label="ยี่ห้อ" className="col-span-12 md:col-span-3" required>
            <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen?.('brand', true)} />
          </Field>
          <Field label="รุ่น" className="col-span-12 md:col-span-3" required>
            <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => setModalOpen?.('model', true)} />
          </Field>
          <Field label="รุ่นย่อย" className="col-span-12 md:col-span-3" required>
            <LookupField label="" value={formData.subModel} placeholder="เลือกรุ่นย่อย" onClick={() => setModalOpen?.('subModel', true)} />
          </Field>
          <Field label="สี" className="col-span-12 md:col-span-3">
            <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen?.('color', true)} />
          </Field>
          <Field label="ซีซี (CC)" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.cc || ''} onChange={(e) => setField('cc', e.target.value)} />
          </Field>
          {formData.productType === 'used' && (
            <Field label="เกรด" className="col-span-12 md:col-span-6">
              <LookupField label="" value={formData.grade} placeholder="เลือกเกรดรถ" onClick={() => setModalOpen?.('grade', true)} />
            </Field>
          )}
        </div>
      </FormSection>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <FormSection title="คำนวณค่างวด" cols={1}>
          <div className="grid grid-cols-12 gap-x-4 gap-y-5">
            <Field label="ยอดจัด" className="col-span-12 sm:col-span-6">
              <UnitInput type="text" className="!bg-blue-50 !text-blue-700 !font-bold" value={formData.financeAmount || ''} onChange={(e) => setField('financeAmount', e.target.value)} unit="บาท" />
            </Field>
            <Field label="เงินดาวน์" className="col-span-12 sm:col-span-6">
              <UnitInput type="text" value={formData.downTotal || ''} onChange={(e) => setField('downTotal', e.target.value)} unit="บาท" />
            </Field>
            <Field label="จำนวนงวด" className="col-span-12 sm:col-span-6" required>
              <UnitInput type="text" value={formData.installments || ''} onChange={(e) => setField('installments', e.target.value)} unit="งวด" />
            </Field>
            <Field label="อัตราดอกเบี้ย" className="col-span-12 sm:col-span-6" required>
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.interestRate || ''} onChange={(e) => setField('interestRate', e.target.value)}>
                <option value="">เลือกดอกเบี้ย...</option>
                <option value="0.99">0.99%</option>
                <option value="1.59">1.59%</option>
                <option value="1.99">1.99%</option>
                <option value="2.49">2.49%</option>
                <option value="custom">กำหนดเอง</option>
              </select>
            </Field>
            <Field label="เงินดาวน์ช่วย (โปรโมชัน)" className="col-span-12 sm:col-span-6">
              <UnitInput type="text" value={formData.helpDownPayment || ''} onChange={(e) => setField('helpDownPayment', e.target.value)} unit="บาท" />
            </Field>
            <Field label="ราคาขายรถ" className="col-span-12 sm:col-span-6">
              <UnitInput type="text" value={formData.priceTotal || ''} onChange={(e) => setField('priceTotal', e.target.value)} unit="บาท" />
            </Field>
          </div>
          <button
            type="button"
            onClick={() => handleProductCalculate?.()}
            className="w-full mt-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors"
          >
            คำนวณค่างวด
          </button>
        </FormSection>

        <FormSection title="สรุปรายละเอียดการผ่อนชำระ" cols={1} className="bg-gray-50/60 p-5 rounded-xl border border-gray-100">
          <div className="grid grid-cols-12 gap-x-4 gap-y-5">
            <Field label="ราคาคงเหลือ" className="col-span-12 sm:col-span-6">
              <UnitInput type="text" className="!bg-white" value={formData.remainingPrice || ''} readOnly unit="บาท" />
            </Field>
            <Field label="ยอดจัด" className="col-span-12 sm:col-span-6" required>
              <UnitInput type="text" className="!bg-blue-50 !text-blue-700 !font-bold" value={formData.financeAmount || ''} readOnly unit="บาท" />
            </Field>
            <Field label="จำนวนงวด" className="col-span-12 sm:col-span-6" required>
              <UnitInput type="text" className="!bg-white" value={formData.installments || ''} readOnly unit="งวด" />
            </Field>
            <Field label="ค่างวด" className="col-span-12 sm:col-span-6" required>
              <UnitInput type="text" className="!bg-green-50 !text-green-700 !font-bold" value={formData.installmentAmount || ''} readOnly unit="บาท/งวด" />
            </Field>
            <Field label="ประเภทการผ่อน" className="col-span-12 sm:col-span-4" required>
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white h-[42px]" value={formData.installmentType || ''} onChange={(e) => setField('installmentType', e.target.value)}>
                <option value="">เลือก...</option>
                <option value="monthly">รายเดือน</option>
                <option value="yearly">รายปี</option>
              </select>
            </Field>
            <Field label="วันดิวงวดแรก" className="col-span-12 sm:col-span-4" required>
              <DatePicker value={formData.firstDueDate} onChange={(val) => setField('firstDueDate', val)} />
            </Field>
            <Field label="ชำระทุกวันที่" className="col-span-12 sm:col-span-4" required>
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white h-[42px]" value={formData.payEveryDate || ''} onChange={(e) => setField('payEveryDate', e.target.value)}>
                <option value="">เลือก...</option>
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>วันที่ {d}</option>
                ))}
              </select>
            </Field>
            <Field label="แคมเปญ (Campaign)" className="col-span-12 sm:col-span-6">
              <LookupField label="" value={formData.campaignCode} placeholder="เลือกรหัสแคมเปญ" onClick={() => setModalOpen?.('campaignCode', true)} />
            </Field>
            <Field label="โปรโมชัน (Promotion)" className="col-span-12 sm:col-span-6">
              <LookupField label="" value={formData.promotionCode} placeholder="เลือกรหัสโปรโมชัน" onClick={() => setModalOpen?.('promotionCode', true)} />
            </Field>
          </div>
        </FormSection>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">จอง / รถเทิร์น</span>
            {!readOnly && (
              <button
                type="button"
                onClick={() => {
                  const tradeIns = formData.tradeIns || [];
                  setField('tradeIns', [...tradeIns, { chassisNo: '', price: '' }]);
                }}
                className="flex items-center gap-1 text-sm text-primary-600 font-semibold hover:text-primary-700 bg-primary-50 px-3 py-1.5 rounded-lg"
              >
                <TbPlus size={16} />
                เพิ่มรถเทิร์น
              </button>
            )}
          </div>
          <Field label="เลขที่ใบจอง">
            <LookupField label="" value={formData.bookingNo} placeholder="ดึงตามใบจองที่ยังไม่ได้ใช้" onClick={() => setModalOpen?.('booking', true)} />
          </Field>
          {(!formData.tradeIns || formData.tradeIns.length === 0) ? (
            <div className="text-sm text-gray-500 text-center py-6 border border-dashed rounded-xl bg-gray-50">
              ไม่มีรถเทิร์น (กด &quot;เพิ่มรถเทิร์น&quot; หากต้องการเพิ่ม)
            </div>
          ) : (
            <div className="space-y-4">
              {formData.tradeIns.map((tradeIn: any, index: number) => (
                <div key={index} className="p-4 border border-gray-200 rounded-xl bg-white relative">
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => setField('tradeIns', formData.tradeIns.filter((_: any, i: number) => i !== index))}
                      className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <TbTrash size={16} />
                    </button>
                  )}
                  <div className="grid grid-cols-12 gap-4">
                    <Field label={`รถเทิร์นคันที่ ${index + 1} (เลขตัวถัง)`} className="col-span-12 md:col-span-7" required>
                      <LookupField
                        label=""
                        value={tradeIn.chassisNo || ''}
                        placeholder="เลือกรถเทิร์น"
                        onClick={() => {
                          setActiveTradeInIndex?.(index);
                          setModalOpen?.('tradeIn', true);
                        }}
                      />
                    </Field>
                    <Field label="ราคารถเทิร์น" className="col-span-12 md:col-span-5" required>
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

        <FormSection title="ข้อมูลผู้ใช้รถ" cols={1}>
          <div className="grid grid-cols-12 gap-x-4 gap-y-5">
            <Field label="ผู้ใช้รถ" className="col-span-12 sm:col-span-6">
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white h-[42px]" value={formData.userType || ''} onChange={(e) => setField('userType', e.target.value)}>
                <option value="">เลือก...</option>
                <option value="self">ใช้เอง</option>
                <option value="other">บุคคลอื่น</option>
              </select>
            </Field>
            <Field label="ชื่อ-นามสกุล" className="col-span-12 sm:col-span-6">
              <InputField hideLabel disabled={formData.userType !== 'other'} value={formData.userName || ''} onChange={(e) => setField('userName', e.target.value)} />
            </Field>
            <Field label="เบอร์โทรศัพท์" className="col-span-12 sm:col-span-6">
              <InputField hideLabel disabled={formData.userType !== 'other'} value={formData.userPhone || ''} onChange={(e) => setField('userPhone', e.target.value)} />
            </Field>
            <Field label="ความสัมพันธ์" className="col-span-12 sm:col-span-6">
              <InputField hideLabel disabled={formData.userType !== 'other'} value={formData.userRelation || ''} onChange={(e) => setField('userRelation', e.target.value)} />
            </Field>
            <Field label="สถานที่ใช้งานรถ" className="col-span-12">
              <div className="flex gap-3">
                <select className="w-1/3 rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white h-[42px]" value={formData.useAreaType || ''} onChange={(e) => setField('useAreaType', e.target.value)}>
                  <option value="">เลือก...</option>
                  <option value="in_area">ในพื้นที่</option>
                  <option value="out_area">นอกพื้นที่</option>
                </select>
                <InputField hideLabel className="w-2/3" value={formData.useAreaDetail || ''} onChange={(e) => setField('useAreaDetail', e.target.value)} placeholder="ระบุจังหวัด, เขต..." />
              </div>
            </Field>
          </div>
        </FormSection>
      </div>
    </fieldset>
  );
};
