import { SectionTitle } from '@/components';
import { useEffect } from 'react';
import { FormField as Field, InputField } from '@/components/forms';

export const FeesAndInsuranceTab = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;

  // Auto-calculate logic for ยอดสุทธิที่ต้องชำระ (Net Payable)
  useEffect(() => {
    if (readOnly) return;
    const remainingBalance = Number(formData.remainingBalance) || 0;
    
    // Default assumption: Net = Remaining Balance 
    // - Act & Registration (if 'self') 
    // - Insurance (if 'self') 
    // - Other fees
    
    let net = remainingBalance;

    if (formData.actPaymentType === 'self') {
      net += Number(formData.actFee) || 0;
    }
    
    if (formData.insurancePaymentType === 'self') {
      net += Number(formData.insuranceFee) || 0;
    }
    
    net += Number(formData.deliveryFee) || 0;
    net += Number(formData.financeCommission) || 0;

    if (formData.netPayable !== net.toFixed(2)) {
      setField('netPayable', net.toFixed(2));
    }

  }, [
    formData.remainingBalance,
    formData.actPaymentType,
    formData.actFee,
    formData.insurancePaymentType,
    formData.insuranceFee,
    formData.deliveryFee,
    formData.financeCommission,
    formData.netPayable,
    readOnly,
    setField
  ]);

  return (
    <fieldset disabled={readOnly} className={`space-y-6 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Insurance & Registration */}
      <div className="space-y-4 pt-5 border-t border-slate-100 first:border-0 first:pt-0">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">ทะเบียน พ.ร.บ. / ประกันภัย</SectionTitle>
        
        {/* Act & Registration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="ทะเบียน + พ.ร.บ." required>
            <select className="w-full h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white" 
              value={formData.actPaymentType || ''} 
              onChange={(e) => setField('actPaymentType', e.target.value)}
            >
              <option value="">เลือก...</option>
              <option value="free">ฟรี</option>
              <option value="self">ลูกค้าจ่ายเอง</option>
            </select>
          </Field>
          {formData.actPaymentType === 'self' && (
            <Field label="จำนวนเงิน (บาท)">
            <InputField hideLabel type="text" value={formData.actFee || ''} onChange={(e) => setField('actFee', e.target.value)} />
            </Field>
          )}
        </div>

        {/* Insurance */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <Field label="ประกันรถหาย" required>
            <select className="w-full h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white" 
              value={formData.insurancePaymentType || ''} 
              onChange={(e) => setField('insurancePaymentType', e.target.value)}
            >
              <option value="">เลือก...</option>
              <option value="free">ฟรี</option>
              <option value="self">จ่ายเอง</option>
            </select>
          </Field>
          
          <Field label="จำนวนปีที่เอาประกัน">
            <InputField hideLabel type="text" value={formData.insuranceYears || ''} onChange={(e) => setField('insuranceYears', e.target.value)} />
          </Field>
          
          {formData.insurancePaymentType === 'self' && (
            <Field label="ค่าประกัน (หักจากราคาไฟแนนซ์ต้องจ่าย)">
              <InputField hideLabel type="text" value={formData.insuranceFee || ''} onChange={(e) => setField('insuranceFee', e.target.value)} />
            </Field>
          )}
        </div>
      </div>

      {/* Net Payable and Other Fees */}
      <div className="space-y-4 pt-5 border-t border-slate-100">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">ยอดสุทธิและค่าใช้จ่ายอื่นๆ</SectionTitle>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="ยอดสุทธิที่ต้องชำระ">
            <InputField hideLabel type="text" className="!bg-primary-50 !text-primary-700 !font-normal" value={formData.netPayable || ''} readOnly />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <Field label="ค่านำพา">
            <InputField hideLabel type="text" value={formData.deliveryFee || ''} onChange={(e) => setField('deliveryFee', e.target.value)} suffix="บาท" />
          </Field>
          <Field label="ค่าคอมไฟแนนซ์">
            <InputField hideLabel type="text" value={formData.financeCommission || ''} onChange={(e) => setField('financeCommission', e.target.value)} suffix="บาท" />
          </Field>
        </div>
      </div>

    </fieldset>
  );
};
