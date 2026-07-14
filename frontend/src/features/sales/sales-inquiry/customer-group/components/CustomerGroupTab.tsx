import { useMemo, useState } from 'react';
import { MdGroup } from 'react-icons/md';
import { SectionTitle } from '@/components/data-display/Typography';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { useCtmCustomers, useCustomerAddresses } from '@/regionAPI/ctm';
import type { CtmCustomerRecord } from '@/regionAPI/ctm';
import type { CustomerGroupSearchForm } from './CustomerGroupSearch';

interface CustomerGroupTabProps {
  isLoading?: boolean;
  filters: CustomerGroupSearchForm;
  hasSearched: boolean;
}

const matchGroupOrGrade = (recordValue: string, code: string, name: string) => {
  if (!code && !name) return true;
  const v = (recordValue || '').trim();
  return v === code || v === name;
};

const asText = (v: unknown): string => {
  const s = typeof v === 'string' ? v.trim() : '';
  return s || '-';
};

const formatDate = (value?: string) => {
  if (!value) return '-';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '-' : d.toLocaleDateString('th-TH');
};

export const CustomerGroupTab: React.FC<CustomerGroupTabProps> = ({ isLoading, filters, hasSearched }) => {
  const { data: customers, loading } = useCtmCustomers();
  const [selectedCustomer, setSelectedCustomer] = useState<CtmCustomerRecord | null>(null);
  const { data: addresses, loading: addressLoading } = useCustomerAddresses(selectedCustomer?.id ?? null);

  const filtered = useMemo(() => {
    if (!hasSearched) return [];
    return customers.filter((c: CtmCustomerRecord) =>
      matchGroupOrGrade(c.customerGroup, filters.groupCode, filters.groupName) &&
      matchGroupOrGrade(c.customerGrade, filters.grade, filters.gradeName)
    );
  }, [customers, filters, hasSearched]);

  // ที่อยู่หลักของลูกค้าที่เลือก (แถวแรกจาก backend เรียงตาม address_id)
  const mainAddress = addresses[0];
  const otherAddressCount = Math.max(addresses.length - 1, 0);

  const addressFields: { label: string; value: string }[] = [
    { label: 'บ้านเลขที่', value: asText(mainAddress?.house_no) },
    { label: 'หมู่บ้าน', value: asText(mainAddress?.village) },
    { label: 'ซอย', value: asText(mainAddress?.soi) },
    { label: 'ถนน', value: asText(mainAddress?.road) },
    { label: 'ตำบล', value: asText(mainAddress?.tambon_name) },
    { label: 'ชื่ออำเภอ', value: asText(mainAddress?.amphur_name) },
    { label: 'ชื่อจังหวัด', value: asText(mainAddress?.province_name) },
    { label: 'รหัสไปรษณีย์', value: asText(mainAddress?.zip_code) },
    { label: 'โทรศัพท์', value: asText(mainAddress?.phone) },
    { label: 'โทรศัพท์ 2', value: asText(mainAddress?.phone2) },
    { label: 'อีเมล', value: asText(mainAddress?.email) },
    { label: 'หมายเหตุ', value: asText(mainAddress?.remarks) },
  ];

  return (
    <div className={`transition-opacity duration-300 ${isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>

      {/* Table Section */}
      <DashboardMainTable
        title="กลุ่มลูกค้า"
        icon={MdGroup}
        loading={isLoading || loading}
        columns={[
          { header: 'No.', render: (_, idx) => <span className="font-bold text-gray-400">{idx + 1}</span>, align: 'center', width: '60px' },
          { header: 'รหัสลูกค้า', key: 'customerCode', className: 'font-bold text-primary-600' },
          { header: 'ประเภท', key: 'customerType', render: (item: CtmCustomerRecord) => asText(item.customerType) },
          { header: 'คำนำหน้า', key: 'namePrefix', render: (item: CtmCustomerRecord) => asText(item.namePrefix) },
          { header: 'ชื่อ', key: 'firstName', render: (item: CtmCustomerRecord) => asText(item.firstName) },
          { header: 'ชื่อสกุล', key: 'lastName', render: (item: CtmCustomerRecord) => asText(item.lastName) },
          { header: 'ชื่อเต็ม/บริษัท', key: 'fullName', render: (item: CtmCustomerRecord) => asText(item.fullName) },
          { header: 'บัตรที่ใช้', key: 'cardType', render: (item: CtmCustomerRecord) => asText(item.cardType) },
          { header: 'เลขที่บัตร', key: 'cardNumber', render: (item: CtmCustomerRecord) => asText(item.cardNumber) },
          { header: 'เลขผู้เสียภาษี', key: 'taxId', render: (item: CtmCustomerRecord) => asText(item.taxId) },
          { header: 'สัญชาติ', key: 'nationality', render: (item: CtmCustomerRecord) => asText(item.nationality) },
          { header: 'กรรมการ', key: 'directorName', render: (item: CtmCustomerRecord) => asText(item.directorName) },
          { header: 'ประเภทบริษัท', key: 'companyType', render: (item: CtmCustomerRecord) => asText(item.companyType) },
          { header: 'เกรดลูกค้า', key: 'customerGrade', render: (item: CtmCustomerRecord) => <span className={`font-bold ${item.customerGrade === 'A' ? 'text-green-600' : 'text-primary-600'}`}>{asText(item.customerGrade)}</span> },
          { header: 'กลุ่มลูกค้า', key: 'customerGroup', render: (item: CtmCustomerRecord) => asText(item.customerGroup) },
          { header: 'แก้ไขล่าสุด', key: 'updatedAt', render: (item: CtmCustomerRecord) => formatDate(item.updatedAt) },
        ]}
        data={filtered}
        emptyMessage={hasSearched ? 'ไม่พบข้อมูลกลุ่มลูกค้า' : 'กดประมวลผลหน้าจอเพื่อค้นหาข้อมูล'}
        isWhiteHeader={true}
        onRowClick={(item: CtmCustomerRecord) => setSelectedCustomer(item)}
        rowClassName={(item: CtmCustomerRecord) => (item.id === selectedCustomer?.id ? 'bg-primary-50/60' : '')}
      />

      {/* Address Section */}
      <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm shadow-primary-100/50 mt-6">
        <div className="p-6">
          <SectionTitle className="mb-4 border-b border-gray-100 pb-2 text-gray-800">
            ที่อยู่{selectedCustomer ? ` — ${selectedCustomer.fullName || `${selectedCustomer.firstName} ${selectedCustomer.lastName}`.trim() || selectedCustomer.customerCode}` : ''}
          </SectionTitle>

          {!selectedCustomer ? (
            <p className="text-sm text-gray-400">คลิกแถวลูกค้าในตารางเพื่อแสดงที่อยู่</p>
          ) : addressLoading ? (
            <p className="text-sm text-gray-400">กำลังโหลดที่อยู่...</p>
          ) : !mainAddress ? (
            <p className="text-sm text-gray-400">ลูกค้ารายนี้ยังไม่มีข้อมูลที่อยู่</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6 relative">

              {otherAddressCount > 0 && (
                <div className="absolute right-0 top-[-50px]">
                  <span className="flex items-center gap-2 px-4 py-1.5 bg-white border border-gray-200 text-gray-600 text-xs font-bold rounded-lg shadow-sm">
                    +{otherAddressCount} ที่อยู่อื่น
                  </span>
                </div>
              )}

              {addressFields.map((field) => (
                <div key={field.label} className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-gray-500">{field.label}</span>
                  <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-800 h-10 flex items-center">{field.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
