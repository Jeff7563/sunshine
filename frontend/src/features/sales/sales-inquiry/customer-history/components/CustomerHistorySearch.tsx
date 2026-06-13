import React, { useState } from 'react';
import { LookupField, LookupModal, SectionTitle } from '@/components'
import { InputField } from '@/components/forms'
import { NumField } from '../../../../components';
import { DatePicker } from '@/components/forms';
import { FaCalendarAlt } from 'react-icons/fa';

const Card = ({ children, className = '' }: any) => (
  <div className={`rounded-2xl border border-gray-100 bg-white ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ title }: any) => (
  <div className="border-b border-gray-100 bg-gray-50/50 px-6 py-4 rounded-t-2xl">
    <SectionTitle as="h3" className="font-bold text-gray-800">{title}</SectionTitle>
  </div>
);

interface CustomerHistorySearchProps {
  activeTab: 'profile' | 'purchased' | 'canceled';
  onClear?: () => void;
}

const mockLookupColumns = [
  { key: 'customerCode', label: 'รหัสลูกค้า', width: '150px' },
  { key: 'customerName', label: 'ชื่อ-นามสกุล' },
  { key: 'idCard', label: 'เลขประจำตัว' },
];

const mockLookupData = [
  { id: 1, customerCode: 'CUS-2024001', customerName: 'นาย สมชาย ใจดี', idCard: '1100200300400' },
  { id: 2, customerCode: 'CUS-2024002', customerName: 'นางสาว สมหญิง รักดี', idCard: '1100200300501' },
  { id: 3, customerCode: 'CUS-2024003', customerName: 'นาย สมศักดิ์ มั่งมี', idCard: '1100200300602' },
];

export const CustomerHistorySearch: React.FC<CustomerHistorySearchProps> = ({ activeTab }) => {
  const [customerCode, setCustomerCode] = useState('');
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const inputCls = "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 outline-none transition-all hover:border-primary-500 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10";
  const readonlyCls = "w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-500 outline-none";

  return (
    <>
      <LookupModal
        open={isLookupOpen}
        title="ค้นหาข้อมูลลูกค้า"
        columns={mockLookupColumns}
        data={mockLookupData}
        onClose={() => setIsLookupOpen(false)}
        onSelect={(row) => {
          setCustomerCode(row.customerCode);
        }}
        displayKey="customerCode"
      />

      <Card className="mb-6 shadow-sm shadow-primary-100/50">
        <CardHeader title="เงื่อนไขการค้นหา" />
        <div className="p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              
              {/* Common Field: รหัสลูกค้า */}
              <div>
                <LookupField
                  label="รหัสลูกค้า"
                  value={customerCode}
                  onClick={() => setIsLookupOpen(true)}
                  placeholder="ค้นหารหัสลูกค้า..."
                />
              </div>

            {/* Tab 1 Fields */}
            {activeTab === 'profile' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-500">เลขที่บัตรประจำตัว</label>
                  <input type="text" className={inputCls} placeholder="เลขที่บัตร..." />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-500">ชื่อเล่น</label>
                  <input type="text" className={inputCls} placeholder="ชื่อเล่น..." />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-500">วงเงินเครดิต</label>
                  <input type="text" className={inputCls} placeholder="0.00" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-500">ใช้ไปแล้ว</label>
                  <input type="text" className={inputCls} placeholder="0.00" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-500">วงเงินคงเหลือ</label>
                  <input type="text" className={readonlyCls} placeholder="0.00" readOnly />
                </div>
              </>
            )}

            {/* Tab 2 & 3 Fields */}
            {(activeTab === 'purchased' || activeTab === 'canceled') && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-500">เลขที่สัญญา</label>
                  <input type="text" className={inputCls} placeholder="เลขที่สัญญา..." />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-500">เลขตัวถัง</label>
                  <input type="text" className={inputCls} placeholder="เลขตัวถัง..." />
                </div>
                <div>
                  <DatePicker
                    label="จากวันที่ขาย"
                    value={fromDate}
                    onChange={setFromDate}
                  />
                </div>
                <div>
                  <DatePicker
                    label="ถึงวันที่ขาย"
                    value={toDate}
                    onChange={setToDate}
                  />
                </div>
              </>
            )}

          </div>

        </div>
      </div>
    </Card>
    </>
  );
};
