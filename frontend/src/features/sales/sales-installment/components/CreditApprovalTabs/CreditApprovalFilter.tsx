import { useState } from 'react';
import { LookupField, LookupModal, DatePicker, SectionTitle } from '@/components';
import { Card, CardHeader, Field } from '../../../components/SalesUI';
import { STATUS_OPTIONS, STYLES } from './constants';
import type { CreditStatus } from './types';

interface CreditApprovalFilterProps {
  filterDateFrom: string;
  setFilterDateFrom: (val: string) => void;
  filterCustomerCode: string;
  setFilterCustomerCode: (val: string) => void;
  filterCustomerName: string;
  setFilterCustomerName: (val: string) => void;
  filterCreditNo: string;
  setFilterCreditNo: (val: string) => void;
  filterStatus: CreditStatus;
  setFilterStatus: (val: CreditStatus) => void;
  onSearch: () => void;
  tabsContent?: React.ReactNode;
}

export function CreditApprovalFilter({
  filterDateFrom, setFilterDateFrom,
  filterCustomerCode, setFilterCustomerCode,
  filterCustomerName, setFilterCustomerName,
  filterCreditNo, setFilterCreditNo,
  filterStatus, setFilterStatus,
  onSearch,
  tabsContent
}: Readonly<CreditApprovalFilterProps>) {
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);

  return (
    <div className="relative z-10 space-y-4">
      <div>
        <SectionTitle as="h3" className="text-sm font-bold text-gray-900">ค้นหาใบคำขอสินเชื่อ</SectionTitle>
      </div>
      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 space-y-4">
          {/* Row 1 */}
          <div className="grid grid-cols-12 items-end gap-4">
            <Field label="สาขา" className="col-span-3">
              <LookupField value="01" placeholder="เลือกสาขา" onClick={() => setBranchModalOpen(true)} hideLabel />
              <LookupModal open={branchModalOpen} onClose={() => setBranchModalOpen(false)} title="ค้นหาสาขา" data={[{id:1, code:'01', name:'สำนักงานใหญ่'}]} columns={[{label:'รหัส', key:'code'},{label:'ชื่อ', key:'name'}]} onSelect={()=>{}} />
            </Field>
            <Field label="ชื่อสาขา" className="col-span-5">
              <input className={STYLES.readonlyCls} value="สำนักงานใหญ่" readOnly />
            </Field>
            <div className="col-span-4 flex flex-col justify-end">
              <DatePicker
                label="วันที่ขอสินเชื่อ"
                value={filterDateFrom}
                onChange={(val: string) => setFilterDateFrom(val)}
              />
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-12 items-end gap-4">
            <Field label="รหัสลูกค้า" className="col-span-3">
              <LookupField value={filterCustomerCode} placeholder="ค้นหา..." onClick={() => setCustomerModalOpen(true)} hideLabel />
              <LookupModal open={customerModalOpen} onClose={() => setCustomerModalOpen(false)} title="ค้นหาลูกค้า" data={[]} columns={[{label:'รหัสลูกค้า', key:'customerCode'},{label:'ชื่อลูกค้า', key:'customerName'}]} onSelect={(row)=>{setFilterCustomerCode(row.customerCode)}} />
            </Field>
            <Field label="ชื่อลูกค้า" className="col-span-5">
              <input
                className={STYLES.inputCls}
                value={filterCustomerName}
                onChange={(e: any) => setFilterCustomerName(e.target.value)}
              />
            </Field>
            <Field label="เลขที่ใบคำขอสินเชื่อ" className="col-span-4">
              <input
                className={STYLES.inputCls}
                placeholder="IY-241100001"
                value={filterCreditNo}
                onChange={(e: any) => setFilterCreditNo(e.target.value)}
              />
            </Field>
          </div>
        </div>

        {/* Status radios */}
        <div className="xl:w-[450px] shrink-0">
          <div className="h-full rounded-xl border border-dashed border-primary-200 bg-primary-50/30 p-4">
            <p className="mb-2 text-sm font-semibold text-gray-700">สถานะพิจารณา</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {STATUS_OPTIONS.map(({ value, label }) => (
                <label
                  key={value}
                  htmlFor={`status-${value}`}
                  className="flex cursor-pointer items-start gap-2 py-0.5 text-sm font-medium text-gray-600"
                >
                  <input
                    id={`status-${value}`}
                    type="radio"
                    name="filterStatus"
                    checked={filterStatus === value}
                    onChange={() => setFilterStatus(value)}
                    className="mt-1 h-4 w-4 shrink-0 accent-primary-500"
                  />
                  <div className="flex flex-col">
                    <span className="font-bold text-primary-500">{value}</span>
                    <span className="text-[12px] text-gray-500 leading-tight">
                      {label.replace(/^[A-Z,]+ : /, '')}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
