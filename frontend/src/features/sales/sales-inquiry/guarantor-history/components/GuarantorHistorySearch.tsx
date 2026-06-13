import React, { useState } from 'react';
import { LookupField, LookupModal, SectionTitle } from '@/components';
import { DatePicker } from '@/components/forms';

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

interface GuarantorHistorySearchProps {
  activeTab: 'profile' | 'guaranteed';
  onClear?: () => void;
}

const mockLookupColumns = [
  { key: 'guarantorCode', label: 'รหัสผู้ค้ำประกัน', width: '150px' },
  { key: 'guarantorName', label: 'ชื่อ-นามสกุล' },
  { key: 'idCard', label: 'เลขประจำตัว' },
];

const mockLookupData = [
  { id: 1, guarantorCode: '1ARSL0023853', guarantorName: 'นาย ผล คำชมภู', idCard: '1100200300400' },
  { id: 2, guarantorCode: '1ARSL0023854', guarantorName: 'นาง สมหญิง รักดี', idCard: '1100200300501' },
];

export const GuarantorHistorySearch: React.FC<GuarantorHistorySearchProps> = ({ activeTab }) => {
  const [guarantorCode, setGuarantorCode] = useState('');
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const inputCls = "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 outline-none transition-all hover:border-primary-500 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10";

  return (
    <>
      <LookupModal
        open={isLookupOpen}
        title="ค้นหาข้อมูลผู้ค้ำประกัน"
        columns={mockLookupColumns}
        data={mockLookupData}
        onClose={() => setIsLookupOpen(false)}
        onSelect={(row) => {
          setGuarantorCode(row.guarantorCode);
        }}
        displayKey="guarantorCode"
      />

      <Card className="mb-6 shadow-sm shadow-primary-100/50">
        <CardHeader title="เงื่อนไขการค้นหา" />
        <div className="p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              
              {/* Common Field: รหัสผู้ค้ำประกัน */}
              <div>
                <LookupField
                  label="รหัสผู้ค้ำประกัน"
                  value={guarantorCode}
                  onClick={() => setIsLookupOpen(true)}
                  placeholder="ค้นหารหัสผู้ค้ำประกัน..."
                />
              </div>

              {/* Tab 1 Fields */}
              {activeTab === 'profile' && (
                <>
                  <div>
                    <label htmlFor="firstName" className="mb-1.5 block text-xs font-medium text-gray-500">ชื่อจริง</label>
                    <input id="firstName" type="text" className={inputCls} placeholder="ชื่อจริง..." />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="mb-1.5 block text-xs font-medium text-gray-500">ชื่อสกุล</label>
                    <input id="lastName" type="text" className={inputCls} placeholder="ชื่อสกุล..." />
                  </div>
                  <div>
                    <label htmlFor="nickname" className="mb-1.5 block text-xs font-medium text-gray-500">ชื่อเล่น</label>
                    <input id="nickname" type="text" className={inputCls} placeholder="ชื่อเล่น..." />
                  </div>
                  <div>
                    <label htmlFor="idCard" className="mb-1.5 block text-xs font-medium text-gray-500">เลขที่บัตรประจำตัว</label>
                    <input id="idCard" type="text" className={inputCls} placeholder="เลขที่บัตรประจำตัว..." />
                  </div>
                </>
              )}

              {/* Tab 2 Fields */}
              {activeTab === 'guaranteed' && (
                <>
                  <div>
                    <label htmlFor="contractNo" className="mb-1.5 block text-xs font-medium text-gray-500">เลขที่สัญญา</label>
                    <input id="contractNo" type="text" className={inputCls} placeholder="เลขที่สัญญา..." />
                  </div>
                  <div>
                    <label htmlFor="chassisNo" className="mb-1.5 block text-xs font-medium text-gray-500">เลขตัวถัง</label>
                    <input id="chassisNo" type="text" className={inputCls} placeholder="เลขตัวถัง..." />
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
