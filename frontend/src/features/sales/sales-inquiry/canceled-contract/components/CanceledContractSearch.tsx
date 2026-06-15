import React, { useState } from 'react';
import { SectionTitle } from '@/components/data-display/Typography';
import { DatePicker } from '@/components/forms';

export const CanceledContractSearch: React.FC = () => {
  const [formData, setFormData] = useState({
    contractNo: '',
    fromSaleDate: '',
    toSaleDate: ''
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm shadow-primary-100/50 mb-6">
      <SectionTitle className="mb-4 text-gray-800 border-b border-gray-100 pb-2">
        เงื่อนไขการค้นหา
      </SectionTitle>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-y-5 gap-x-8">
        
        {/* เลขที่สัญญา */}
        <div className="col-span-1">
          <label className="mb-1.5 block text-xs font-medium text-gray-500 uppercase px-0.5 tracking-wide">
            เลขที่สัญญา
          </label>
          <input 
            type="text" 
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-normal text-gray-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all h-[42px]" 
            value={formData.contractNo} 
            onChange={(e) => handleChange('contractNo', e.target.value)}
            placeholder="ระบุเลขที่สัญญา..."
          />
        </div>

        {/* จากวันที่ขาย */}
        <div className="col-span-1">
          <DatePicker 
            label="จากวันที่ขาย"
            value={formData.fromSaleDate}
            onChange={(val) => handleChange('fromSaleDate', val)}
          />
        </div>

        {/* ถึงวันที่ขาย */}
        <div className="col-span-1">
          <DatePicker 
            label="ถึงวันที่ขาย"
            value={formData.toSaleDate}
            onChange={(val) => handleChange('toSaleDate', val)}
          />
        </div>

      </div>
    </div>
  );
};
