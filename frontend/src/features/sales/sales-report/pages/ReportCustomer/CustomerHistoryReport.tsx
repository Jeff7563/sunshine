import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { SidebarToggle } from '../../../components/ReportUI';
import LookupField from '@/components/forms/LookupField';
import { LineTabs } from '@/components/navigation/LineTabs';

type PrinterType = 'dot_matrix' | 'laser';
type CustomerType = 'new' | 'old';
type AddressType = 'address' | 'contact_address' | 'contract_address';
type SortType = 'customer_id' | 'customer_name' | 'card_expiry' | 'grade_group';

const CustomerHistoryReport = () => {
  const navigate = useNavigate();
  const [processedData, setProcessedData] = useState<any[]>([]);

  const [activeTab, setActiveTab] = useState<CustomerType>('new');
  const [printerType, setPrinterType] = useState<PrinterType>('dot_matrix');
  const [addressType, setAddressType] = useState<AddressType>('address');
  const [sortBy, setSortBy] = useState<SortType>('customer_id');

  // Filter states
  const [customerId, setCustomerId] = useState<string>('');
  const [group, setGroup] = useState<string>('');
  const [showGuarantorOnly, setShowGuarantorOnly] = useState<boolean>(false);
  const [specifyExpiryDate, setSpecifyExpiryDate] = useState<boolean>(false);
  const [expiryStartDate, setExpiryStartDate] = useState<string>('');
  const [expiryEndDate, setExpiryEndDate] = useState<string>('');
  const [specifyBirthDate, setSpecifyBirthDate] = useState<boolean>(false);
  const [birthDate, setBirthDate] = useState<string>('');
  const [customerTypeFilter, setCustomerTypeFilter] = useState<'old' | 'new' | 'all'>('all');

  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'dot_matrix', label: 'Dot Matrix' },
    { val: 'laser', label: 'Laser Print' },
  ];

  const addressOptions: { val: AddressType; label: string }[] = [
    { val: 'address', label: 'ตามที่อยู่' },
    { val: 'contact_address', label: 'ตามที่อยู่ใช้ติดต่อ' },
    { val: 'contract_address', label: 'ตามที่อยู่ทำสัญญา' },
  ];

  const sortOptions: { val: SortType; label: string }[] = [
    { val: 'customer_id', label: 'รหัสลูกค้า' },
    { val: 'customer_name', label: 'ชื่อลูกค้า' },
    { val: 'card_expiry', label: 'วันหมดอายุบัตร' },
    { val: 'grade_group', label: 'เกรด,กลุ่ม' },
  ];

  const columns = [
    {
      header: '#', width: '60px', align: 'center',
      render: (_: any, idx: number) => <span className="text-gray-400 font-bold">{idx + 1}</span>,
    },
    // TODO: Add actual columns here
    { header: 'ข้อมูล', key: 'data', render: (row: any) => <span>{row.data}</span> },
  ];

  return (
    <ReportPageTemplate
      title="รายงาน CustomerHistoryReport"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน CustomerHistoryReport', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={processedData}
      columns={columns}
      onProcess={(filters) => {
        console.log('Filters applied:', filters, 'Printer:', printerType, 'Address Type:', addressType, 'Sort By:', sortBy, 'Show Guarantor Only:', showGuarantorOnly);
        // TODO: Fetch data based on filters
        setProcessedData([{ id: 1, data: 'Mock Data' }]);
      }}
      hideDefaultFilters={true}
      customFilters={
        <div className="col-span-2 flex flex-col">
          <LineTabs
            tabs={[
              { id: 'new', label: 'รายละเอียดลูกค้าใหม่' },
              { id: 'old', label: 'รายละเอียดลูกค้าเก่า' }
            ]}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as CustomerType)}
            className="-mx-8 -mt-6 mb-6 !static border-b border-gray-200"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <LookupField
              label="รหัสลูกค้า"
              value={customerId}
              placeholder="เลือกรหัสลูกค้า..."
              onClick={() => {
                // TODO: Open modal for customer ID lookup
              }}
            />
            <LookupField
              label="กลุ่ม"
              value={group}
              placeholder="เลือกกลุ่ม..."
              onClick={() => {
                // TODO: Open modal for group lookup
              }}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={specifyExpiryDate}
                  onChange={(e) => setSpecifyExpiryDate(e.target.checked)}
                  className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                />
                <span className="text-sm font-semibold text-gray-700">ระบุวันหมดอายุ</span>
              </label>
              <div className="flex items-center gap-3 ml-2 flex-1 min-w-[300px]">
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm text-gray-600 whitespace-nowrap">วันที่ถ่ายเริ่ม</span>
                  <input
                    type="date"
                    value={expiryStartDate}
                    onChange={(e) => setExpiryStartDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:bg-gray-100 disabled:text-gray-400"
                    disabled={!specifyExpiryDate}
                    required={specifyExpiryDate}
                  />
                </div>
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm text-gray-600 whitespace-nowrap">วันหมด</span>
                  <input
                    type="date"
                    value={expiryEndDate}
                    onChange={(e) => setExpiryEndDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:bg-gray-100 disabled:text-gray-400"
                    disabled={!specifyExpiryDate}
                    required={specifyExpiryDate}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={specifyBirthDate}
                  onChange={(e) => setSpecifyBirthDate(e.target.checked)}
                  className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                />
                <span className="text-sm font-semibold text-gray-700">ระบุวันเกิด</span>
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:bg-gray-100 disabled:text-gray-400 ml-2 max-w-[200px]"
                disabled={!specifyBirthDate}
                required={specifyBirthDate}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="text-sm font-bold text-gray-700 mb-3">ข้อมูลลูกค้า</div>
              <div className="flex space-x-6">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="customerTypeFilter"
                    value="old"
                    checked={customerTypeFilter === 'old'}
                    onChange={() => setCustomerTypeFilter('old')}
                    className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-700">ลูกค้าเก่า</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="customerTypeFilter"
                    value="new"
                    checked={customerTypeFilter === 'new'}
                    onChange={() => setCustomerTypeFilter('new')}
                    className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-700">ลูกค้าใหม่</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="customerTypeFilter"
                    value="all"
                    checked={customerTypeFilter === 'all'}
                    onChange={() => setCustomerTypeFilter('all')}
                    className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                  />
                  <span className="text-sm font-semibold text-gray-700">ทั้งหมด</span>
                </label>
              </div>
            </div>

            <div className="flex items-center">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGuarantorOnly}
                  onChange={(e) => setShowGuarantorOnly(e.target.checked)}
                  className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                />
                <span className="text-sm font-semibold text-gray-700">
                  แสดงรายการที่เป็นผู้ค้ำอย่างเดียวไม่มีการซื้อด้วย
                </span>
              </label>
            </div>
          </div>
        </div>
      }
      rightPanelContent={
        <div className="space-y-8 mt-2">
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">พิมพ์ที่อยู่</div>
            <SidebarToggle value={addressType} options={addressOptions} onChange={setAddressType} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">เครื่องพิมพ์</div>
            <SidebarToggle value={printerType} options={printerOptions} onChange={setPrinterType} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">เรียงลำดับข้อมูล</div>
            <SidebarToggle value={sortBy} options={sortOptions} onChange={setSortBy} />
          </div>
        </div>
      }
    />
  );
};

export default CustomerHistoryReport;
