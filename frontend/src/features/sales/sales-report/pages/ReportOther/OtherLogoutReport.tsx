import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { CheckboxOptionGroup } from '@/features/sales/components';
import { DatePicker, LookupInput } from '@/components/forms';

const OtherLogoutReport = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    branchCode: '',
    transferDate: '',
    saleType: 'ขายสด',
    printer: 'DOT',
    orderBy1: 'ตามลำดับวันที่',
    orderBy2: 'ตามรหัสสินค้า',
  });
  const [processedData, setProcessedData] = useState<any[]>([]);

  const columns = [
    {
      header: '#', width: '60px', align: 'center',
      render: (_: any, idx: number) => <span className="text-gray-400 font-bold">{idx + 1}</span>,
    },
    { header: 'วันที่ลงทะเบียน', key: 'date', render: (row: any) => <span>{row.date}</span> },
    { header: 'สถานะ', key: 'status', render: (row: any) => <span>{row.status}</span> },
  ];

  const branchLookupColumns = [{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }];
  const branchLookupData = [
    { branch_code: 'BR001', branch_name: 'สาขาใหญ่' },
    { branch_code: 'BR002', branch_name: 'สาขาเมืองทอง' },
    { branch_code: 'BR003', branch_name: 'สาขาราชเทวี' },
  ];

  const renderOptionButtons = (
    label: string,
    items: { value: string; label: string }[],
    currentValue: string,
    onChange: (value: string) => void,
  ) => (
    <div className="space-y-3">
      <div className="text-sm font-semibold text-slate-700">{label}</div>
      <div className="space-y-2">
        {items.map((item) => {
          const selected = currentValue === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange(item.value)}
              className={`flex w-full items-center justify-between rounded-3xl px-4 py-4 text-sm font-semibold transition ${selected ? 'bg-slate-950 text-white shadow-[0_16px_40px_rgba(15,23,42,0.2)]' : 'border border-gray-200 bg-white text-slate-500 hover:border-orange-300'}`}
            >
              <span className="flex items-center gap-3">
                <span className={`h-7 w-1 rounded-full ${selected ? 'bg-orange-500' : 'bg-transparent'}`} />
                <span>{item.label}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const customFilters = (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">วันที่เริ่มต้น</label>
          <DatePicker
            value={filters.dateFrom}
            onChange={(value) => setFilters((prev) => ({ ...prev, dateFrom: value }))}
            placeholder="เลือกวันที่"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">วันที่สิ้นสุด</label>
          <DatePicker
            value={filters.dateTo}
            onChange={(value) => setFilters((prev) => ({ ...prev, dateTo: value }))}
            placeholder="เลือกวันที่"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <LookupInput
            label="สาขา"
            placeholder="สาขา"
            value={filters.branchCode}
            displayValue={filters.branchCode}
            onChange={(val) => setFilters((prev) => ({ ...prev, branchCode: val }))}
            onSelect={(item) => setFilters((prev) => ({ ...prev, branchCode: String(item.branch_code) }))}
            lookupColumns={branchLookupColumns}
            lookupData={branchLookupData}
            lookupTitle="ค้นหาสาขา"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">วันที่ย้าย</label>
          <DatePicker
            value={filters.transferDate}
            onChange={(value) => setFilters((prev) => ({ ...prev, transferDate: value }))}
            placeholder="เลือกวันที่"
          />
        </div>
      </div>

      <div className="space-y-4">
        <CheckboxOptionGroup
          label="ประเภทการขาย"
          value={filters.saleType}
          options={[
            { value: 'ขายสด', label: 'ขายสด' },
            { value: 'ขายส่งเอเย่นต์', label: 'ขายส่งเอเย่นต์' },
            { value: 'ขายส่งไฟแนนซ์', label: 'ขายส่งไฟแนนซ์' },
            { value: 'ขายผ่อน ทั้งหมด', label: 'ขายผ่อน ทั้งหมด' },
          ]}
          onChange={(v) => setFilters((p) => ({ ...p, saleType: v }))}
        />

        <CheckboxOptionGroup
          label="เครื่องพิมพ์"
          value={filters.printer}
          options={[
            { value: 'DOT', label: 'Dot Matrix' },
            { value: 'LASER', label: 'Laser Print' },
          ]}
          onChange={(v) => setFilters((p) => ({ ...p, printer: v }))}
        />
      </div>

      <div className="space-y-3">
        <div className="text-sm font-semibold text-slate-700">
          เรียงลำดับรายงาน
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            'ตามลำดับวันที่',
            'ตามรหัสสินค้า',
            'ตามจำนวน',
          ].map((value) => {
            const selected = filters.orderBy1 === value;
            return (
              <label
                key={value}
                className={`flex items-center gap-3 rounded-3xl border px-4 py-4 text-sm font-semibold transition ${selected ? 'border-orange-500 bg-orange-50 text-slate-900' : 'border-gray-200 bg-white text-slate-700 hover:border-orange-300'}`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => setFilters((prev) => ({ ...prev, orderBy1: value }))}
                  className="h-5 w-5 accent-orange-500 rounded"
                />
                <span>{value}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-sm font-semibold text-slate-700">
          เรียงลำดับข้อมูล
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            'ตามรหัสสินค้า',
            'ตามชื่อสินค้า',
            'ตามจำนวน',
          ].map((value) => {
            const selected = filters.orderBy2 === value;
            return (
              <label
                key={value}
                className={`flex items-center gap-3 rounded-3xl border px-4 py-4 text-sm font-semibold transition ${selected ? 'border-orange-500 bg-orange-50 text-slate-900' : 'border-gray-200 bg-white text-slate-700 hover:border-orange-300'}`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => setFilters((prev) => ({ ...prev, orderBy2: value }))}
                  className="h-5 w-5 accent-orange-500 rounded"
                />
                <span>{value}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );

  const rightPanelContent = (
    <div className="space-y-6" />
  );

  return (
    <ReportPageTemplate
      title="รางงานสัญญาที่ย้ายออกจากระบบ"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน OtherLogoutReport', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={processedData}
      columns={columns}
      hideDefaultFilters={true}
      customFilters={customFilters}
      rightPanelContent={rightPanelContent}
      onProcess={(filters) => {
        console.log('Filters applied:', filters);
        setProcessedData([
          { date: filters.dateFrom || '6/6/2026', status: 'Active' },
        ]);
      }}
    />
  );
};

export default OtherLogoutReport;
