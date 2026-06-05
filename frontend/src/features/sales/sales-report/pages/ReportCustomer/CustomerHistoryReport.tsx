import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { SidebarToggle } from '../../../components/ReportUI';
import LookupField from '@/components/forms/LookupField';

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
        <div className="contents">
          <div className="flex space-x-2 mb-4">
            <button
              className={`px-4 py-2 rounded-t-md text-sm font-medium ${activeTab === 'new' ? 'bg-white text-orange-600 border-b-2 border-orange-600' : 'bg-gray-200 text-gray-700 hover:bg-orange-100 hover:text-orange-600'}`}
              onClick={() => setActiveTab('new')}
            >
              รายละเอียดลูกค้าใหม่
            </button>
            <button
              className={`px-4 py-2 rounded-t-md text-sm font-medium ${activeTab === 'old' ? 'bg-white text-orange-600 border-b-2 border-orange-600' : 'bg-gray-200 text-gray-700 hover:bg-orange-100 hover:text-orange-600'}`}
              onClick={() => setActiveTab('old')}
            >
              รายละเอียดลูกค้าเก่า
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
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

          <div className="flex items-center space-x-2 mt-4">
            <input
              type="checkbox"
              checked={specifyExpiryDate}
              onChange={(e) => setSpecifyExpiryDate(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label className="text-sm font-medium text-gray-700">ระบุวันหมดอายุ</label>
            <label className="text-sm font-medium text-gray-700">วันที่ถ่ายเริ่ม</label>
            <input
              type="date"
              value={expiryStartDate}
              onChange={(e) => setExpiryStartDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!specifyExpiryDate}
              required={specifyExpiryDate}
            />
            <label className="text-sm font-medium text-gray-700">วันหมด</label>
            <input
              type="date"
              value={expiryEndDate}
              onChange={(e) => setExpiryEndDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!specifyExpiryDate}
              required={specifyExpiryDate}
            />
          </div>

          <div className="flex items-center space-x-2 mt-4">
            <input
              type="checkbox"
              checked={specifyBirthDate}
              onChange={(e) => setSpecifyBirthDate(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label className="text-sm font-medium text-gray-700">ระบุวันเกิด</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!specifyBirthDate}
              required={specifyBirthDate}
            />
          </div>

          <div className="mt-6">
            <div className="text-sm font-bold text-gray-700 mb-3">ข้อมูลลูกค้า</div>
            <div className="flex space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="customerTypeFilter"
                  value="old"
                  checked={customerTypeFilter === 'old'}
                  onChange={() => setCustomerTypeFilter('old')}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">ลูกค้าเก่า</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="customerTypeFilter"
                  value="new"
                  checked={customerTypeFilter === 'new'}
                  onChange={() => setCustomerTypeFilter('new')}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">ลูกค้าใหม่</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="customerTypeFilter"
                  value="all"
                  checked={customerTypeFilter === 'all'}
                  onChange={() => setCustomerTypeFilter('all')}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">ทั้งหมด</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="showGuarantorOnly"
                checked={showGuarantorOnly}
                onChange={(e) => setShowGuarantorOnly(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="showGuarantorOnly" className="text-sm font-medium text-gray-700">
                แสดงรายการที่เป็นผู้ค้ำอย่างเดียวไม่มีการซื้อด้วย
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
