import { SectionTitle } from '@/components';
import { useState } from 'react';
import { TbCurrencyDollar, TbCheck } from 'react-icons/tb';

export const ExchangeRateEditor = () => {
  const [usdRate, setUsdRate] = useState('35.50');
  
  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary-100 text-primary-600 rounded-xl">
          <TbCurrencyDollar size={24} />
        </div>
        <SectionTitle as="h3" className="text-lg font-bold text-gray-800">อัตราแลกเปลี่ยน (Exchange)</SectionTitle>
      </div>
      <p className="text-sm text-gray-500">กำหนดอัตราแลกเปลี่ยนสกุลเงินที่ใช้คำนวณในระบบ</p>
      
      <div className="flex items-center gap-4 mt-2">
        <div className="flex-1 flex items-center gap-2">
          <span className="font-bold text-gray-600 w-12">USD</span>
          <div className="relative flex-1">
            <input 
              type="number" 
              value={usdRate}
              onChange={(e) => setUsdRate(e.target.value)}
              className="w-full pl-4 pr-16 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all font-normal text-gray-700"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">THB</span>
          </div>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-primary-500 hover:bg-primary-600 text-primary-text rounded-xl font-bold transition-all shadow-md shadow-primary-200">
          <TbCheck size={18} />
          บันทึก
        </button>
      </div>
    </div>
  );
};
