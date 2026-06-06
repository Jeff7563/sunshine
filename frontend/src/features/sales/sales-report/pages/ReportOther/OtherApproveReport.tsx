import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { DatePicker, LookupInput } from '@/components/forms';

const OtherApproveReport = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    contractNo: '',
    condition: 'ALL',
    orderBy: 'เลขที่ใบคำขออนุมัติสินเชื่อ',
  });
  const [processedData, setProcessedData] = useState<any[]>([]);

  const contractLookupColumns = [{ key: 'contract_no', label: 'เลขที่สัญญา' }];
  const contractLookupData = [
    { contract_no: 'CN0001' },
    { contract_no: 'CN0002' },
    { contract_no: 'CN0003' },
  ];

  const columns = [
    {
      header: '#', width: '60px', align: 'center',
      render: (_: any, idx: number) => <span className="text-gray-400 font-bold">{idx + 1}</span>,
    },
    { header: 'เลขที่สัญญา', key: 'contract_no', render: (row: any) => <span>{row.contract_no}</span> },
    { header: 'สถานะ', key: 'status', render: (row: any) => <span>{row.status}</span> },
  ];

  const customFilters = (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">วันที่นำคำขออนุมัติสินเชื่อ</label>
          <DatePicker
            value={filters.dateFrom}
            onChange={(value) => setFilters((prev) => ({ ...prev, dateFrom: value }))}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">ถึงวันที่</label>
          <DatePicker
            value={filters.dateTo}
            onChange={(value) => setFilters((prev) => ({ ...prev, dateTo: value }))}
          />
        </div>
      </div>

      <div>
        <LookupInput
          label="รหัสสัญญา"
          placeholder="รหัสสัญญา"
          value={filters.contractNo}
          displayValue={filters.contractNo}
          onChange={(val) => setFilters((prev) => ({ ...prev, contractNo: val }))}
          onSelect={(item) => setFilters((prev) => ({ ...prev, contractNo: String(item.contract_no) }))}
          lookupColumns={contractLookupColumns}
          lookupData={contractLookupData}
          lookupTitle="ค้นหาเลขที่สัญญา"
        />
      </div>
    </div>
  );

  const rightPanelContent = (
    <div className="space-y-6">
      <div className="space-y-3 pt-4">
        <div className="text-sm font-semibold text-slate-700">
          เงื่อนไข
        </div>
        <div className="space-y-2">
          {[
            { value: 'W', label: 'W : รอการพิจารณาสินเชื่อ' },
            { value: 'P', label: 'P : ผ่านการอนุมัติสินเชื่อ' },
            { value: 'C', label: 'C : ทำสัญญาแล้ว' },
            { value: 'R', label: 'R : Reject' },
            { value: 'U', label: 'U : ยกเลิกใบคำขอสินเชื่อ' },
            { value: 'L', label: 'L : Lock สินเชื่อ' },
            { value: 'ALL', label: 'ALL : ทั้งหมด' },
          ].map((item) => {
            const selected = filters.condition === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, condition: item.value }))}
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

      <div className="space-y-3">
        <div className="text-sm font-semibold text-slate-700">
          การเรียงในรายงาน
        </div>
        <div className="space-y-2">
          {[
            'เลขที่ใบคำขออนุมัติสินเชื่อ',
            'เลขที่อนุมัติสินเชื่อ',
            'ชื่อลูกค้า',
          ].map((value) => {
            const selected = filters.orderBy === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, orderBy: value }))}
                className={`flex w-full items-center justify-between rounded-3xl px-4 py-4 text-sm font-semibold transition ${selected ? 'bg-slate-950 text-white shadow-[0_16px_40px_rgba(15,23,42,0.2)]' : 'border border-gray-200 bg-white text-slate-500 hover:border-orange-300'}`}
              >
                <span className="flex items-center gap-3">
                  <span className={`h-7 w-1 rounded-full ${selected ? 'bg-orange-500' : 'bg-transparent'}`} />
                  <span>{value}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-sm font-semibold text-slate-700">
          รูปแบบการจอง
        </div>
        <div className="space-y-2">
          {[
            { value: 'IPAD', label: 'IPAD' },
            { value: 'GENERAL', label: 'ทั่วไป' },
          ].map((item, index) => {
            const selected = index === 1;
            return (
              <div
                key={item.value}
                className={`flex w-full items-center justify-between rounded-3xl px-4 py-4 text-sm font-semibold transition ${selected ? 'bg-slate-950 text-white shadow-[0_16px_40px_rgba(15,23,42,0.2)]' : 'border border-gray-200 bg-white text-slate-500'}`}
              >
                <span className="flex items-center gap-3">
                  <span className={`h-7 w-1 rounded-full ${selected ? 'bg-orange-500' : 'bg-transparent'}`} />
                  <span>{item.label}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <ReportPageTemplate
      title="รายงานการสรุปสถานะการอนุมัติสินเชื่อ"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน OtherApproveReport', active: true },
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
          { contract_no: filters.contractNo || 'CN0001', status: filters.condition },
        ]);
      }}
    />
  );
};

export default OtherApproveReport;
