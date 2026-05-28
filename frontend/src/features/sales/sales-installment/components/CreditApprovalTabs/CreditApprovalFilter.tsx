import { FaMagnifyingGlass } from 'react-icons/fa6';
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
}

export function CreditApprovalFilter({
  filterDateFrom, setFilterDateFrom,
  filterCustomerCode, setFilterCustomerCode,
  filterCustomerName, setFilterCustomerName,
  filterCreditNo, setFilterCreditNo,
  filterStatus, setFilterStatus,
  onSearch
}: Readonly<CreditApprovalFilterProps>) {
  return (
    <Card>
      <CardHeader title="ค้นหาใบคำขอสินเชื่อ" />
      <div className="space-y-4 p-6">
        {/* Row 1 */}
        <div className="grid grid-cols-12 items-end gap-4">
          <Field label="สาขา" className="col-span-2">
            <input className={STYLES.readonlyCls} value="01" readOnly />
          </Field>
          <Field label="ชื่อสาขา" className="col-span-4">
            <input className={STYLES.readonlyCls} value="สำนักงานใหญ่" readOnly />
          </Field>
          <Field label="วันที่ขอสินเชื่อ" className="col-span-3">
            <input
              type="date"
              className={STYLES.inputCls}
              value={filterDateFrom}
              onChange={(e: any) => setFilterDateFrom(e.target.value)}
            />
          </Field>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-12 items-end gap-4">
          <Field label="รหัสลูกค้า" className="col-span-2">
            <div className="flex">
              <input
                className={STYLES.inputCls + ' rounded-r-none border-r-0 shadow-none'}
                placeholder="ค้นหา..."
                value={filterCustomerCode}
                onChange={(e: any) => setFilterCustomerCode(e.target.value)}
              />
              <button className="h-10 shrink-0 rounded-r-xl border border-l-0 border-orange-500 bg-orange-500 px-3 text-white hover:bg-orange-600 transition-colors">
                <FaMagnifyingGlass size={14} />
              </button>
            </div>
          </Field>
          <Field label="ชื่อลูกค้า" className="col-span-4">
            <input
              className={STYLES.inputCls}
              value={filterCustomerName}
              onChange={(e: any) => setFilterCustomerName(e.target.value)}
            />
          </Field>
          <Field label="เลขที่ใบคำขอสินเชื่อ" className="col-span-3">
            <input
              className={STYLES.inputCls}
              placeholder="IY-241100001"
              value={filterCreditNo}
              onChange={(e: any) => setFilterCreditNo(e.target.value)}
            />
          </Field>
        </div>

        {/* Row 3 - Status radios + Search */}
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 rounded-xl border border-dashed border-orange-200 bg-orange-50/30 p-4">
            <p className="mb-2 text-sm font-semibold text-gray-700">สถานะพิจารณา</p>
            <div className="grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-4">
              {STATUS_OPTIONS.map(({ value, label }) => (
                <label
                  key={value}
                  className="flex cursor-pointer items-center gap-2 py-0.5 text-sm font-medium text-gray-600"
                >
                  <input
                    type="radio"
                    name="filterStatus"
                    checked={filterStatus === value}
                    onChange={() => setFilterStatus(value)}
                    className="h-4 w-4 accent-orange-500"
                  />
                  <span className="font-bold text-orange-500">{value}</span>
                  <span className="text-[12px] text-gray-500">
                    {label.replace(/^[A-Z,]+ : /, '')}
                  </span>
                </label>
              ))}
            </div>
          </div>
          <button onClick={onSearch} className={STYLES.searchBtn}>
            <FaMagnifyingGlass size={14} /> ค้นหา
          </button>
        </div>
      </div>
    </Card>
  );
}
