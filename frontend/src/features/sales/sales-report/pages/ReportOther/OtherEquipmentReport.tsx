import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { DatePicker, LookupInput } from '@/components/forms';
import { useCtmCustomers } from '@/regionAPI/ctm';

const OtherEquipmentReport = () => {
  const navigate = useNavigate();
  const { data: customers = [] } = useCtmCustomers();
  const [filters, setFilters] = useState({
    contractNoFrom: '',
    contractNo: '',
    contractNoTo: '',
    contractNoAlt: '',
    dateFrom: '',
    dateTo: '',
    customerCode: '',
    customerCodeAlt: '',
    option: 'ทั้งหมด',
    bonusType: 'ทั้งหมด',
  });

  // ยังไม่มี API ค้นหาสัญญาฝั่ง backend (ดู useSalesTransactions) — คงเป็น placeholder ไปก่อน
  const contractLookupColumns = [{ key: 'contract_no', label: 'เลขที่สัญญา' }];
  const contractLookupData: { contract_no: string }[] = [];
  const customerLookupColumns = [
    { key: 'customer_code', label: 'รหัสลูกค้า' },
    { key: 'customer_name', label: 'ชื่อลูกค้า' },
  ];
  const customerLookupData = useMemo(
    () => customers.map((c) => ({
      customer_code: c.customerCode || String(c.id),
      customer_name: c.fullName || [c.namePrefix, c.firstName, c.lastName].filter(Boolean).join(' ').trim() || c.customerCode || '-',
    })),
    [customers],
  );

  const customFilters = (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <LookupInput
            label="จากเลขที่สัญญา"
            placeholder="เลขที่สัญญา"
            value={filters.contractNoFrom}
            displayValue={filters.contractNoFrom}
            onChange={(val) => setFilters((prev) => ({ ...prev, contractNoFrom: val }))}
            onSelect={(item) => setFilters((prev) => ({ ...prev, contractNoFrom: String(item.contract_no) }))}
            lookupColumns={contractLookupColumns}
            lookupData={contractLookupData}
            lookupTitle="ค้นหาเลขที่สัญญา"
          />
        </div>
        <div>
          <LookupInput
            label="เลขที่สัญญา"
            placeholder="เลขที่สัญญา"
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <LookupInput
            label="ถึงเลขที่สัญญา"
            placeholder="เลขที่สัญญา"
            value={filters.contractNoTo}
            displayValue={filters.contractNoTo}
            onChange={(val) => setFilters((prev) => ({ ...prev, contractNoTo: val }))}
            onSelect={(item) => setFilters((prev) => ({ ...prev, contractNoTo: String(item.contract_no) }))}
            lookupColumns={contractLookupColumns}
            lookupData={contractLookupData}
            lookupTitle="ค้นหาเลขที่สัญญา"
          />
        </div>
        <div>
          <LookupInput
            label="เลขที่สัญญา"
            placeholder="เลขที่สัญญา"
            value={filters.contractNoAlt}
            displayValue={filters.contractNoAlt}
            onChange={(val) => setFilters((prev) => ({ ...prev, contractNoAlt: val }))}
            onSelect={(item) => setFilters((prev) => ({ ...prev, contractNoAlt: String(item.contract_no) }))}
            lookupColumns={contractLookupColumns}
            lookupData={contractLookupData}
            lookupTitle="ค้นหาเลขที่สัญญา"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">จากวันที่ทำสัญญา</label>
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <LookupInput
            label="รหัสลูกค้า"
            placeholder="รหัสลูกค้า"
            value={filters.customerCode}
            displayValue={filters.customerCode}
            onChange={(val) => setFilters((prev) => ({ ...prev, customerCode: val }))}
            onSelect={(item) => setFilters((prev) => ({ ...prev, customerCode: String(item.customer_code) }))}
            lookupColumns={customerLookupColumns}
            lookupData={customerLookupData}
            lookupTitle="ค้นหารหัสลูกค้า"
          />
        </div>
        <div>
          <LookupInput
            label="รหัสลูกค้า"
            placeholder="รหัสลูกค้า"
            value={filters.customerCodeAlt}
            displayValue={filters.customerCodeAlt}
            onChange={(val) => setFilters((prev) => ({ ...prev, customerCodeAlt: val }))}
            onSelect={(item) => setFilters((prev) => ({ ...prev, customerCodeAlt: String(item.customer_code) }))}
            lookupColumns={customerLookupColumns}
            lookupData={customerLookupData}
            lookupTitle="ค้นหารหัสลูกค้า"
          />
        </div>
      </div>
    </div>
  );

  const selectionButtons = (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="text-sm font-medium text-gray-700">Option</div>
        <div className="space-y-2">
          {['A', 'N', 'Y', 'Y+N', 'ทั้งหมด'].map((value) => {
            const selected = filters.option === value;
            return (
              <label
                key={value}
                className={`group flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition ${selected ? 'border-transparent bg-slate-950 text-white shadow-lg' : 'border-gray-200 bg-white text-slate-700 hover:border-primary-300'}`}
              >
                <span className="flex items-center gap-3">
                  <span className={`h-7 w-1 rounded-full ${selected ? 'bg-primary-500' : 'bg-transparent'}`} />
                  <span>{value}</span>
                </span>
                <input
                  type="radio"
                  name="option"
                  value={value}
                  checked={selected}
                  onChange={() => setFilters((prev) => ({ ...prev, option: value }))}
                  className="sr-only"
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium text-gray-700">ประเภทของแถม</div>
        <div className="space-y-2">
          {['ของแถมภายใน', 'ของแถมภายนอก', 'ทั้งหมด'].map((value) => {
            const selected = filters.bonusType === value;
            return (
              <label
                key={value}
                className={`group flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition ${selected ? 'border-transparent bg-slate-950 text-white shadow-lg' : 'border-gray-200 bg-white text-slate-700 hover:border-primary-300'}`}
              >
                <span className="flex items-center gap-3">
                  <span className={`h-7 w-1 rounded-full ${selected ? 'bg-primary-500' : 'bg-transparent'}`} />
                  <span>{value}</span>
                </span>
                <input
                  type="radio"
                  name="bonusType"
                  value={value}
                  checked={selected}
                  onChange={() => setFilters((prev) => ({ ...prev, bonusType: value }))}
                  className="sr-only"
                />
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <ReportPageTemplate
      title="รายงานการเบิกอุปกรณ์+ของแถม"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน OtherEquipmentReport', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={[]}
      columns={[]}
      hideDefaultFilters={true}
      customFilters={customFilters}
      rightPanelContent={selectionButtons}
      onProcess={() => { }}
    />
  );
};

export default OtherEquipmentReport;
