import { SectionTitle } from '@/components';
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import DatePicker from "@/components/forms/DatePicker";
import { UnitInput } from '../../../../components/SalesUI';
import { TbPlus, TbTrash } from 'react-icons/tb';

export const ProductDetailsTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Product Details (Full Width) */}
      <div className="space-y-5">
        <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">รายละเอียดสินค้า</SectionTitle>
        
        <div className="flex gap-6 mb-4 p-3 bg-gray-50 rounded-lg border border-gray-100 w-fit">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="productType" className="text-primary-500 focus:ring-primary-500 w-4 h-4" value="new" checked={formData.productType === 'new' || !formData.productType} onChange={() => setField('productType', 'new')} />
            <span className="text-sm font-semibold text-gray-700">รถมือ 1 (ใหม่)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="productType" className="text-primary-500 focus:ring-primary-500 w-4 h-4" value="used" checked={formData.productType === 'used'} onChange={() => setField('productType', 'used')} />
            <span className="text-sm font-semibold text-gray-700">รถมือ 2 (เก่า)</span>
          </label>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="เลขถัง (Chassis)" className="col-span-12 md:col-span-3" required>
            <LookupField label="" value={formData.chassisNo || ''} placeholder="ค้นหาหรือพิมพ์เลขถัง" onClick={() => setModalOpen?.('chassisNo', true)} />
          </Field>
          <Field label="เลขเครื่อง" className="col-span-12 md:col-span-3" required>
            <InputField hideLabel value={formData.engineNo || ''} onChange={(e) => setField('engineNo', e.target.value)} />
          </Field>
          <Field label="เลขทะเบียนรถ" className="col-span-12 md:col-span-3">
            <InputField hideLabel value={formData.licensePlate || ''} onChange={(e) => setField('licensePlate', e.target.value)} />
          </Field>
          <Field label="ยี่ห้อ" className="col-span-12 md:col-span-3" required>
            <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen?.('brand', true)} />
          </Field>
        </div>
        <div className="grid grid-cols-12 gap-4">
          <Field label="รุ่น" className="col-span-12 md:col-span-3" required>
            <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => setModalOpen?.('model', true)} />
          </Field>
          <Field label="รุ่นย่อย" className="col-span-12 md:col-span-3" required>
            <LookupField label="" value={formData.subModel} placeholder="เลือกรุ่นย่อย" onClick={() => setModalOpen?.('subModel', true)} />
          </Field>
          <Field label="แบบ" className="col-span-12 md:col-span-3">
            <LookupField label="" value={formData.variant} placeholder="เลือกแบบ" onClick={() => setModalOpen?.('variant', true)} />
          </Field>
          <Field label="สี" className="col-span-12 md:col-span-3">
            <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen?.('color', true)} />
          </Field>
        </div>
        <div className="grid grid-cols-12 gap-4">
          <Field label="ซีซี (CC)" className={`col-span-12 md:col-span-${formData.productType === 'used' ? '6' : '6'}`}>
            <InputField hideLabel value={formData.cc || ''} onChange={(e) => setField('cc', e.target.value)} />
          </Field>
          {formData.productType === 'used' && (
            <>
              <Field label="เกรด" className="col-span-12 md:col-span-6">
                <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.grade || ''} onChange={(e) => setField('grade', e.target.value)}>
                  <option value="">เลือกเกรด...</option>
                  {/* TODO: Fetch from parameters in the next phase */}
                  <option value="A">เกรด A</option>
                  <option value="B">เกรด B</option>
                  <option value="C">เกรด C</option>
                  <option value="D">เกรด D</option>
                </select>
              </Field>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:items-stretch">
        
        {/* ================= ROW 1 ================= */}
        {/* Left: Calculator Inputs */}
        <div className="space-y-5 flex flex-col h-full pt-6 border-t border-slate-100">
          <div className="flex justify-between items-center border-b pb-2 mb-4">
            <SectionTitle as="h3" className="text-base font-bold text-gray-800">คำนวณค่างวด</SectionTitle>
          </div>
          
          <div className="grid grid-cols-12 gap-4">
            <Field label="ราคาขายรถ" className="col-span-12 xl:col-span-6">
              <UnitInput type="text" value={formData.priceTotal || ''} onChange={(e) => setField('priceTotal', e.target.value)} unit="บาท" />
            </Field>
            <Field label="เงินดาวน์" className="col-span-12 xl:col-span-6">
              <UnitInput type="text" value={formData.downTotal || ''} onChange={(e) => setField('downTotal', e.target.value)} unit="บาท" />
            </Field>
            <Field label="เงินดาวน์ช่วย (โปรโมชัน)" className="col-span-12 xl:col-span-6">
              <UnitInput type="text" value={formData.helpDownPayment || ''} onChange={(e) => setField('helpDownPayment', e.target.value)} unit="บาท" />
            </Field>
            <Field label="ยอดจัด" className="col-span-12 xl:col-span-6">
              <UnitInput type="text" className="!bg-blue-50 !text-blue-700 !font-bold" value={formData.financeAmount || ''} onChange={(e) => setField('financeAmount', e.target.value)} unit="บาท" />
            </Field>
            <Field label="จำนวนงวด" className="col-span-12 xl:col-span-6" required>
              <UnitInput type="text" value={formData.installments || ''} onChange={(e) => setField('installments', e.target.value)} unit="งวด" />
            </Field>
            <Field label="อัตราดอกเบี้ย" className="col-span-12 xl:col-span-6" required>
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.interestRate || ''} onChange={(e) => setField('interestRate', e.target.value)}>
                <option value="">เลือกดอกเบี้ย...</option>
                <option value="0.99">0.99%</option>
                <option value="1.59">1.59%</option>
                <option value="1.99">1.99%</option>
                <option value="custom">กำหนดเอง</option>
              </select>
            </Field>
          </div>
          <div className="pt-2">
            <button type="button" className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2">
              คำนวณค่างวด
            </button>
          </div>
        </div>

        {/* Right: Installments Summary */}
        <div className="space-y-5 flex flex-col h-full pt-6 border-t border-slate-100 bg-gray-50/50 p-4 rounded-lg border">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">สรุปรายละเอียดการผ่อนชำระ</SectionTitle>
          <div className="grid grid-cols-12 gap-4">
             <Field label="ราคาคงเหลือ" className="col-span-12 xl:col-span-6">
                <UnitInput type="text" className="!bg-white" value={formData.remainingPrice || ''} onChange={(e) => setField('remainingPrice', e.target.value)} unit="บาท" />
             </Field>
             <Field label="ยอดจัด" className="col-span-12 xl:col-span-6" required>
               <UnitInput type="text" className="!bg-blue-50 !text-blue-700 !font-bold" value={formData.financeAmount || ''} readOnly unit="บาท" />
             </Field>
          </div>
          <div className="grid grid-cols-12 gap-4">
             <Field label="จำนวนงวด" className="col-span-12 md:col-span-6" required>
               <UnitInput type="text" className="!bg-white" value={formData.installments || ''} readOnly unit="งวด" />
             </Field>
             <Field label="ค่างวด" className="col-span-12 md:col-span-6" required>
               <UnitInput type="text" className="!bg-green-50 !text-green-700 !font-bold text-lg" value={formData.installmentAmount || ''} onChange={(e) => setField('installmentAmount', e.target.value)} unit="บาท/งวด" />
             </Field>
          </div>
          <div className="grid grid-cols-12 gap-4">
             <Field label="ประเภทการผ่อน" className="col-span-12 md:col-span-4" required>
               <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.installmentType || ''} onChange={(e) => setField('installmentType', e.target.value)}>
                 <option value="">เลือก...</option>
                 <option value="monthly">รายเดือน</option>
                 <option value="yearly">รายปี</option>
               </select>
             </Field>
             <Field label="วันดิวงวดแรก" className="col-span-12 md:col-span-4" required>
               <DatePicker value={formData.firstDueDate} onChange={(val) => setField('firstDueDate', val)} />
             </Field>
             <Field label="ชำระทุกวันที่" className="col-span-12 md:col-span-4" required>
               <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.payEveryDate || ''} onChange={(e) => setField('payEveryDate', e.target.value)}>
                 <option value="">เลือก...</option>
                 {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                   <option key={d} value={d}>วันที่ {d}</option>
                 ))}
               </select>
             </Field>
          </div>
          <div className="grid grid-cols-12 gap-4 mt-auto">
            <Field label="แคมเปญ (Campaign)" className="col-span-12 md:col-span-6">
              <LookupField label="" value={formData.campaignCode} placeholder="เลือกรหัสแคมเปญ" onClick={() => setModalOpen?.('campaignCode', true)} />
            </Field>
            <Field label="โปรโมชัน (Promotion)" className="col-span-12 md:col-span-6">
              <LookupField label="" value={formData.promotionCode} placeholder="เลือกรหัสโปรโมชัน" onClick={() => setModalOpen?.('promotionCode', true)} />
            </Field>
          </div>
        </div>

        {/* ================= ROW 2 ================= */}
        {/* Left: Booking & Trade-in */}
        <div className="space-y-5 flex flex-col h-full pt-6 border-t border-slate-100">
          <div className="flex justify-between items-center border-b pb-2 mb-4">
            <SectionTitle as="h3" className="text-base font-bold text-gray-800">จอง / รถเทิร์น</SectionTitle>
            {!readOnly && (
              <button
                type="button"
                onClick={() => {
                  const tradeIns = formData.tradeIns || [];
                  setField('tradeIns', [...tradeIns, { chassisNo: '', price: '' }]);
                }}
                className="flex items-center gap-1 text-sm text-primary-600 font-semibold hover:text-primary-700 bg-primary-50 px-3 py-1 rounded-lg"
              >
                <TbPlus size={16} />
                เพิ่มรถเทิร์น
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4">
             <Field label="เลขที่ใบจอง">
               <LookupField label="" value={formData.bookingNo} placeholder="ดึงตามใบจองที่ยังไม่ได้ใช้" onClick={() => setModalOpen?.('booking', true)} />
             </Field>
             
             {(!formData.tradeIns || formData.tradeIns.length === 0) ? (
               <div className="text-sm text-gray-500 text-center py-4 border border-dashed rounded-lg bg-gray-50 mt-2">
                 ไม่มีรถเทิร์น (กด "เพิ่มรถเทิร์น" หากต้องการเพิ่ม)
               </div>
             ) : (
               <div className="space-y-3 mt-2">
                 {formData.tradeIns.map((tradeIn: any, index: number) => (
                   <div key={index} className="p-3 border border-gray-200 rounded-lg bg-gray-50/50 relative">
                     {!readOnly && (
                       <button
                         type="button"
                         onClick={() => {
                           const newTradeIns = formData.tradeIns.filter((_: any, i: number) => i !== index);
                           setField('tradeIns', newTradeIns);
                         }}
                         className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors"
                       >
                         <TbTrash size={16} />
                       </button>
                     )}
                     <div className="grid grid-cols-12 gap-3">
                       <Field label={`รถเทิร์นคันที่ ${index + 1} (เลขตัวถัง)`} className="col-span-12 md:col-span-7">
                         <LookupField 
                           label="" 
                           value={tradeIn.chassisNo || ''} 
                           placeholder="เลือกรถเทิร์น" 
                           onClick={() => setModalOpen?.('tradeIn', true)} 
                         />
                       </Field>
                       <Field label="ราคารถเทิร์น" className="col-span-12 md:col-span-5">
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

        {/* Right: Vehicle Usage */}
        <div className="space-y-5 flex flex-col h-full pt-6 border-t border-slate-100">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ข้อมูลผู้ใช้รถ</SectionTitle>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ผู้ใช้รถ" className="col-span-12 md:col-span-6">
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.userType || ''} onChange={(e) => setField('userType', e.target.value)}>
                <option value="">เลือก...</option>
                <option value="self">ใช้เอง</option>
                <option value="other">บุคคลอื่น</option>
              </select>
            </Field>
            <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-6">
              <InputField hideLabel disabled={formData.userType !== 'other'} value={formData.userName || ''} onChange={(e) => setField('userName', e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-12 gap-4">
            <Field label="เบอร์โทรศัพท์" className="col-span-12 md:col-span-6">
              <InputField hideLabel disabled={formData.userType !== 'other'} value={formData.userPhone || ''} onChange={(e) => setField('userPhone', e.target.value)} />
            </Field>
            <Field label="ความสัมพันธ์" className="col-span-12 md:col-span-6">
              <InputField hideLabel disabled={formData.userType !== 'other'} value={formData.userRelation || ''} onChange={(e) => setField('userRelation', e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-4 mt-auto pt-4 border-t border-gray-50 border-dashed">
            <Field label="สถานที่ใช้งานรถ (ในพื้นที่ / นอกพื้นที่)">
              <div className="flex gap-2">
                <select className="w-1/3 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.useAreaType || ''} onChange={(e) => setField('useAreaType', e.target.value)}>
                  <option value="">เลือก...</option>
                  <option value="in_area">ในพื้นที่</option>
                  <option value="out_area">นอกพื้นที่</option>
                </select>
                <InputField hideLabel className="w-2/3" value={formData.useAreaDetail || ''} onChange={(e) => setField('useAreaDetail', e.target.value)} placeholder="ระบุจังหวัด, เขต..." />
              </div>
            </Field>
          </div>
        </div>

      </div>



    </fieldset>
  );
};
