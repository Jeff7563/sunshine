import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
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
  const [customerId, _setCustomerId] = useState<string>('');
  const [group, _setGroup] = useState<string>('');
  const [showGuarantorOnly, setShowGuarantorOnly] = useState<boolean>(false);
  const [specifyExpiryDate, setSpecifyExpiryDate] = useState<boolean>(false);
  const [expiryStartDate, setExpiryStartDate] = useState<string>('');
  const [expiryEndDate, setExpiryEndDate] = useState<string>('');
  const [specifyBirthDate, setSpecifyBirthDate] = useState<boolean>(false);
  const [birthDate, setBirthDate] = useState<string>('');
  const [customerTypeFilter, setCustomerTypeFilter] = useState<'old' | 'new' | 'all'>('all');
  const [grade, _setGrade] = useState<string>('');
  const [subdistrict, _setSubdistrict] = useState<string>('');
  const [district, _setDistrict] = useState<string>('');
  const [province, _setProvince] = useState<string>('');
  const [ageFrom, setAgeFrom] = useState<string>('');
  const [ageTo, setAgeTo] = useState<string>('');
  const [creditLimit, setCreditLimit] = useState<string>('');
  const [monthlyIncome, setMonthlyIncome] = useState<string>('');
  const [yearlyIncome, setYearlyIncome] = useState<string>('');
  const [isMember, setIsMember] = useState<boolean>(false);
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [productType, setProductType] = useState<string>('');
  const [productModel, setProductModel] = useState<string>('');
  const [productBrand, setProductBrand] = useState<string>('');
  const [productStyle, setProductStyle] = useState<string>('');
  const [productColor, setProductColor] = useState<string>('');
  const [branch, setBranch] = useState<string>('');
  const [saleFromDate, setSaleFromDate] = useState<string>('');
  const [saleToDate, setSaleToDate] = useState<string>('');
  const [productStatus, setProductStatus] = useState<'new' | 'old' | 'all'>('all');
  const [contractNumber, setContractNumber] = useState<string>('');
  const [reportSaleCash, setReportSaleCash] = useState<boolean>(true);
  const [reportSaleInstallment, setReportSaleInstallment] = useState<boolean>(true);
  const [reportSaleFinance, setReportSaleFinance] = useState<boolean>(true);
  const [reportSaleAgent, setReportSaleAgent] = useState<boolean>(true);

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
      title="รายงานประวัติลูกค้า"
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
              { id: 'old', label: 'รายละเอียดลูกค้าเก่า' },
            ]}
            activeTab={activeTab}
            onChange={(id) => {
              if (id === 'old' && customerTypeFilter !== 'old') {
                void Swal.fire({
                  title: 'กรุณาเลือกลูกค้าเก่า',
                  text: 'ต้องเลือกตัวลูกค้าเก่าก่อนเพื่อเข้าสู่หน้ารายละเอียดลูกค้าเก่า',
                  icon: 'warning',
                  confirmButtonText: 'โอเค',
                  confirmButtonColor: '#f97316',
                });
                return;
              }

              setActiveTab(id as CustomerType);
            }}
            className="-mx-8 -mt-6 mb-6 !static border-b border-gray-200"
          />

          {activeTab === 'new' && (
            <>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <LookupField
                  label="เกรดลูกค้า"
                  value={grade}
                  placeholder="เลือกเกรด..."
                  onClick={() => {
                    // TODO: Open modal for grade lookup
                  }}
                />
                <div className="flex items-center gap-3">
                  <label className="text-sm font-semibold text-gray-700">ช่วงอายุ</label>
                  <input
                    type="number"
                    value={ageFrom}
                    onChange={(e) => setAgeFrom(e.target.value)}
                    placeholder="1"
                    min="1"
                    max="100"
                    className="w-20 px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-600">-</span>
                  <input
                    type="number"
                    value={ageTo}
                    onChange={(e) => setAgeTo(e.target.value)}
                    placeholder="100"
                    min="1"
                    max="100"
                    className="w-20 px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <LookupField
                  label="ตำบล"
                  value={subdistrict}
                  placeholder="เลือกตำบล..."
                  onClick={() => {
                    // TODO: Open modal for subdistrict lookup
                  }}
                />
                <LookupField
                  label="อำเภอ"
                  value={district}
                  placeholder="เลือกอำเภอ..."
                  onClick={() => {
                    // TODO: Open modal for district lookup
                  }}
                />
                <LookupField
                  label="จังหวัด"
                  value={province}
                  placeholder="เลือกจังหวัด..."
                  onClick={() => {
                    // TODO: Open modal for province lookup
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">วงเงินเครดิต &gt;=</label>
                  <input
                    type="number"
                    value={creditLimit}
                    onChange={(e) => setCreditLimit(e.target.value)}
                    placeholder="ระบุวงเงิน..."
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">รายได้/เดือน</label>
                  <input
                    type="number"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    placeholder="ระบุรายได้..."
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">รายได้/ปี</label>
                  <input
                    type="number"
                    value={yearlyIncome}
                    onChange={(e) => setYearlyIncome(e.target.value)}
                    placeholder="ระบุรายได้..."
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={specifyExpiryDate}
                      onChange={(e) => setSpecifyExpiryDate(e.target.checked)}
                      className="w-4 h-4 accent-orange-600 border-gray-300 rounded focus:ring-orange-500"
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
                      className="w-4 h-4 accent-orange-600 border-gray-300 rounded focus:ring-orange-500"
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <div className="text-sm font-bold text-gray-700 mb-3 text-center">ข้อมูลลูกค้า</div>
                  <div className="flex justify-center space-x-10">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="customerTypeFilter"
                        value="old"
                        checked={customerTypeFilter === 'old'}
                        onChange={() => setCustomerTypeFilter('old')}
                        className="w-4 h-4 accent-orange-600 border-gray-300 focus:ring-orange-500"
                      />
                      <span className="text-sm font-semibold text-gray-700">ลูกค้าเก่า</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="customerTypeFilter"
                        value="new"
                        checked={customerTypeFilter === 'new'}
                        onChange={() => setCustomerTypeFilter('new')}
                        className="w-4 h-4 accent-orange-600 border-gray-300 focus:ring-orange-500"
                      />
                      <span className="text-sm font-semibold text-gray-700">ลูกค้าใหม่</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="customerTypeFilter"
                        value="all"
                        checked={customerTypeFilter === 'all'}
                        onChange={() => setCustomerTypeFilter('all')}
                        className="w-4 h-4 accent-orange-600 border-gray-300 focus:ring-orange-500"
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
                      className="w-4 h-4 accent-orange-600 border-gray-300 rounded focus:ring-orange-500"
                    />
                    <span className="text-sm font-semibold text-gray-700">
                      แสดงรายการที่เป็นผู้ค้ำอย่างเดียวไม่มีการซื้อด้วย
                    </span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <div className="text-sm font-bold text-gray-700 mb-3 text-center">สถานะสมาชิก</div>
                  <div className="flex justify-center space-x-10">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="memberStatus"
                        value="member"
                        checked={isMember}
                        onChange={() => setIsMember(true)}
                        className="w-4 h-4 accent-orange-600 border-gray-300 focus:ring-orange-500"
                      />
                      <span className="text-sm font-semibold text-gray-700">เป็นสมาชิก</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="memberStatus"
                        value="non-member"
                        checked={!isMember}
                        onChange={() => setIsMember(false)}
                        className="w-4 h-4 accent-orange-600 border-gray-300 focus:ring-orange-500"
                      />
                      <span className="text-sm font-semibold text-gray-700">ไม่เป็นสมาชิก</span>
                    </label>
                  </div>
                </div>
                {isMember && (
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">เลขที่สมาชิก</label>
                    <input
                      type="text"
                      value={memberNumber}
                      onChange={(e) => setMemberNumber(e.target.value)}
                      placeholder="ระบุเลขที่สมาชิก..."
                      className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'old' && (
            <div className="mb-6">
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">ประเภทรถ</label>
                  <input
                    type="text"
                    value={productType}
                    onChange={(e) => setProductType(e.target.value)}
                    placeholder="ระบุประเภทรถ"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">รุ่นสินค้า</label>
                  <input
                    type="text"
                    value={productModel}
                    onChange={(e) => setProductModel(e.target.value)}
                    placeholder="ระบุรุ่นสินค้า"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">ยี่ห้อสินค้า</label>
                  <input
                    type="text"
                    value={productBrand}
                    onChange={(e) => setProductBrand(e.target.value)}
                    placeholder="ระบุยี่ห้อสินค้า"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">แบบ</label>
                  <input
                    type="text"
                    value={productStyle}
                    onChange={(e) => setProductStyle(e.target.value)}
                    placeholder="ระบุแบบ"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">สี</label>
                  <input
                    type="text"
                    value={productColor}
                    onChange={(e) => setProductColor(e.target.value)}
                    placeholder="ระบุสี"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">ลูกค้าสาขา</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="ระบุสาขา"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-4 items-end">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">ขายจากวันที่</label>
                  <input
                    type="date"
                    value={saleFromDate}
                    onChange={(e) => setSaleFromDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">ถึงวันที่</label>
                  <input
                    type="date"
                    value={saleToDate}
                    onChange={(e) => setSaleToDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">เลขที่สัญญา</label>
                  <input
                    type="text"
                    value={contractNumber}
                    onChange={(e) => setContractNumber(e.target.value)}
                    placeholder="ระบุเลขที่สัญญา"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-4">
                <div>
                  <div className="text-sm font-semibold text-gray-700 mb-2">สถานะสินค้า</div>
                  <div className="flex flex-wrap gap-4">
                    <label className="inline-flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="productStatus"
                        value="new"
                        checked={productStatus === 'new'}
                        onChange={() => setProductStatus('new')}
                        className="w-4 h-4 accent-orange-600 border-gray-300 focus:ring-orange-500"
                      />
                      <span className="text-sm font-semibold text-gray-700">รถใหม่</span>
                    </label>
                    <label className="inline-flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="productStatus"
                        value="old"
                        checked={productStatus === 'old'}
                        onChange={() => setProductStatus('old')}
                        className="w-4 h-4 accent-orange-600 border-gray-300 focus:ring-orange-500"
                      />
                      <span className="text-sm font-semibold text-gray-700">รถเก่า</span>
                    </label>
                    <label className="inline-flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="productStatus"
                        value="all"
                        checked={productStatus === 'all'}
                        onChange={() => setProductStatus('all')}
                        className="w-4 h-4 accent-orange-600 border-gray-300 focus:ring-orange-500"
                      />
                      <span className="text-sm font-semibold text-gray-700">ทั้งหมด</span>
                    </label>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-700 mb-2">ข้อมูลรายงาน</div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="inline-flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reportSaleCash}
                        onChange={(e) => setReportSaleCash(e.target.checked)}
                        className="w-4 h-4 accent-orange-600 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm text-gray-700">ขายสด</span>
                    </label>
                    <label className="inline-flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reportSaleInstallment}
                        onChange={(e) => setReportSaleInstallment(e.target.checked)}
                        className="w-4 h-4 accent-orange-600 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm text-gray-700">ขายผ่อน</span>
                    </label>
                    <label className="inline-flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reportSaleFinance}
                        onChange={(e) => setReportSaleFinance(e.target.checked)}
                        className="w-4 h-4 accent-orange-600 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm text-gray-700">ขายไฟแนนซ์</span>
                    </label>
                    <label className="inline-flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reportSaleAgent}
                        onChange={(e) => setReportSaleAgent(e.target.checked)}
                        className="w-4 h-4 accent-orange-600 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm text-gray-700">ขายส่งเอเย่นต์</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'new' && (
            <div className="mt-6 p-4 bg-orange-50 rounded-md border border-orange-200 text-center">
              <p className="text-sm text-orange-800">
                ***ลูกค้าใหม่ คือ ยังไม่ได้เปิดขาย , ลูกค้าเก่า คือ ลูกค้าที่เปิดขายแล้ว***
              </p>
            </div>
          )}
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
