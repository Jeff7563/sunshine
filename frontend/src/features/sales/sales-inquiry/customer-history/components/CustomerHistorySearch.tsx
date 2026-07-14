import React, { useMemo, useState } from 'react';
import { LookupField, LookupModal, SectionTitle } from '@/components'
import { DatePicker } from '@/components/forms';
import type { CtmCustomerRecord } from '@/regionAPI/ctm/ctm_customers/types';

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

export interface CustomerHistoryFilters {
  customerCode: string;
  idCard: string;
  nickname: string;
}

interface CustomerHistorySearchProps {
  activeTab: 'profile' | 'purchased' | 'canceled';
  customers: CtmCustomerRecord[];
  filters: CustomerHistoryFilters;
  onFiltersChange: (f: CustomerHistoryFilters) => void;
  onClear?: () => void;
}

const lookupColumns = [
  { key: 'customerCode', label: 'รหัสลูกค้า', width: '150px' },
  { key: 'customerName', label: 'ชื่อ-นามสกุล' },
  { key: 'idCard', label: 'เลขประจำตัว' },
];

export const CustomerHistorySearch: React.FC<CustomerHistorySearchProps> = ({ activeTab, customers, filters, onFiltersChange }) => {
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const setFilter = (key: keyof CustomerHistoryFilters, value: string) =>
    onFiltersChange({ ...filters, [key]: value });

  const lookupData = useMemo(
    () =>
      customers.map((c) => ({
        customerCode: c.customerCode,
        customerName: c.fullName || [c.namePrefix, c.firstName, c.lastName].filter(Boolean).join(' '),
        idCard: c.cardNumber || c.taxId || '-',
      })),
    [customers],
  );

  const inputCls = "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 outline-none transition-all hover:border-primary-500 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10";
  const readonlyCls = "w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-500 outline-none";

  return (
    <>
      <LookupModal
        open={isLookupOpen}
        title="ค้นหาข้อมูลลูกค้า"
        columns={lookupColumns}
        data={lookupData}
        onClose={() => setIsLookupOpen(false)}
        onSelect={(row) => {
          setFilter('customerCode', String(row.customerCode ?? ''));
          setIsLookupOpen(false);
        }}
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
                  value={filters.customerCode}
                  onClick={() => setIsLookupOpen(true)}
                  placeholder="ค้นหารหัสลูกค้า..."
                />
              </div>

            {/* Tab 1 Fields */}
            {activeTab === 'profile' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-500">เลขที่บัตรประจำตัว</label>
                  <input
                    type="text"
                    className={inputCls}
                    placeholder="เลขที่บัตร..."
                    value={filters.idCard}
                    onChange={(e) => setFilter('idCard', e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-500">ชื่อ / นามสกุล / ชื่อเล่น</label>
                  <input
                    type="text"
                    className={inputCls}
                    placeholder="ค้นหาชื่อ..."
                    value={filters.nickname}
                    onChange={(e) => setFilter('nickname', e.target.value)}
                  />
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
