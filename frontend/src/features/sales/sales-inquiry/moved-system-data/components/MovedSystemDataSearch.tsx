import React, { useMemo, useState } from 'react';
import { SectionTitle } from '@/components/data-display/Typography';
import { DatePicker, LookupField, LookupModal } from '@/components/forms';
import { useCtmCustomers } from '@/regionAPI/ctm';

export const MovedSystemDataSearch: React.FC = () => {
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const { data: customers = [] } = useCtmCustomers();
  const customerOptions = useMemo(
    () => customers.map((c) => ({
      id: c.customerCode || String(c.id),
      name: c.fullName || [c.namePrefix, c.firstName, c.lastName].filter(Boolean).join(' ').trim() || c.customerCode || '-',
    })),
    [customers],
  );
  const [formData, setFormData] = useState({
    customerCode: '',
    contractNo: '',
    fromSaleDate: '',
    chassisNo: '',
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-8">
        
        {/* Row 1: รหัสลูกค้า (Left) / Empty (Right) */}
        <div className="flex flex-col gap-1.5">
          <LookupField
            label="รหัสลูกค้า"
            value={formData.customerCode}
            onClick={() => setIsCustomerModalOpen(true)}
            placeholder="ระบุรหัสลูกค้า..."
            hideLabel={false}
          />

          <LookupModal
            open={isCustomerModalOpen}
            title="ค้นหารหัสลูกค้า"
            columns={[
              { key: 'id', label: 'รหัสลูกค้า', width: '30%' },
              { key: 'name', label: 'ชื่อลูกค้า', width: '70%' }
            ]}
            data={customerOptions}
            onSelect={(row) => {
              handleChange('customerCode', row.id);
              setIsCustomerModalOpen(false);
            }}
            onClose={() => setIsCustomerModalOpen(false)}
          />
        </div>
        <div className="hidden md:block"></div>

        {/* Row 2: เลขที่สัญญา (Left) / เลขตัวถัง (Right) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-gray-500 uppercase px-0.5 tracking-wide">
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
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-gray-500 uppercase px-0.5 tracking-wide">
            เลขตัวถัง
          </label>
          <input 
            type="text" 
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-normal text-gray-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all h-[42px]" 
            value={formData.chassisNo} 
            onChange={(e) => handleChange('chassisNo', e.target.value)}
            placeholder="ระบุเลขตัวถัง..."
          />
        </div>

        {/* Row 3: จากวันที่ขาย (Left) / ถึงวันที่ขาย (Right) */}
        <DatePicker 
          label="จากวันที่ขาย"
          value={formData.fromSaleDate}
          onChange={(val) => handleChange('fromSaleDate', val)}
        />
        <DatePicker 
          label="ถึงวันที่ขาย"
          value={formData.toSaleDate}
          onChange={(val) => handleChange('toSaleDate', val)}
        />

      </div>
    </div>
  );
};
