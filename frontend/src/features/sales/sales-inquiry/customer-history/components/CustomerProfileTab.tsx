import React, { useMemo, useState } from 'react';
import { SectionTitle } from '@/components/data-display/Typography';
import { MdPerson } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { useCustomerAddresses } from '@/regionAPI/ctm/ctm_customers/queries';
import type { CtmCustomerRecord } from '@/regionAPI/ctm/ctm_customers/types';

interface CustomerProfileTabProps {
  isLoading?: boolean;
  customers: CtmCustomerRecord[];
}

export const CustomerProfileTab: React.FC<CustomerProfileTabProps> = ({ isLoading, customers }) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // เลือกแถวเพื่อดูที่อยู่ — ถ้ายังไม่เลือกใช้รายแรกของผลค้นหา
  const selectedCustomerId = selectedId ?? customers[0]?.id ?? null;
  const { data: addressRows, loading: addressLoading } = useCustomerAddresses(selectedCustomerId);

  const address = useMemo(() => {
    const r = addressRows[0] ?? {};
    const pick = (...keys: string[]) => {
      for (const k of keys) {
        const v = r[k];
        if (v !== undefined && v !== null && String(v).trim() !== '') return String(v);
      }
      return '';
    };
    return {
      houseNo: pick('houseNo', 'house_no'),
      village: pick('village'),
      soi: pick('soi'),
      road: pick('road'),
      tambon: pick('tambonName', 'tambon_name'),
      amphur: pick('amphurName', 'amphur_name'),
      province: pick('provinceName', 'province_name'),
      zipCode: pick('zipCode', 'zip_code'),
      phone: pick('phone', 'phone2'),
    };
  }, [addressRows]);

  const AddressField = ({ label, value }: { label: string; value: string }) => (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-gray-500">{label}</label>
      <input
        type="text"
        className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none"
        readOnly
        value={value || '-'}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-6">

      {/* Table Section */}
      <DashboardMainTable
        title="ประวัติลูกค้า"
        icon={MdPerson}
        loading={isLoading}
        columns={[
          { header: 'No.', render: (_, idx) => <span className="font-bold text-gray-400">{idx + 1}</span>, align: 'center', width: '60px' },
          {
            header: 'รหัสลูกค้า',
            key: 'customerCode',
            render: (item) => (
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`font-bold hover:underline ${selectedCustomerId === item.id ? 'text-primary-700' : 'text-primary-600'}`}
                title="คลิกเพื่อดูที่อยู่ของลูกค้ารายนี้"
              >
                {item.customerCode}
              </button>
            ),
          },
          { header: 'คำนำหน้า', key: 'namePrefix', render: (item) => item.namePrefix || '-' },
          { header: 'ชื่อ', key: 'firstName', render: (item) => item.firstName || item.fullName || '-' },
          { header: 'นามสกุล', key: 'lastName', render: (item) => item.lastName || '-' },
          { header: 'เลขที่บัตร', key: 'cardNumber', render: (item) => item.cardNumber || item.taxId || '-' },
          { header: 'ประเภทลูกค้า', key: 'customerType', render: (item) => item.customerType || '-' },
          { header: 'บัตรที่ใช้', key: 'cardType', render: (item) => item.cardType || '-' },
          { header: 'สัญชาติ', key: 'nationality', render: (item) => item.nationality || '-' },
          {
            header: 'เกรดลูกค้า',
            key: 'customerGrade',
            align: 'center',
            render: (item) => (
              <span className={`px-2 py-0.5 rounded-md font-bold ${item.customerGrade === 'A' ? 'bg-green-100 text-green-700' : 'bg-primary-100 text-primary-700'}`}>
                {item.customerGrade || '-'}
              </span>
            )
          },
          { header: 'กลุ่มลูกค้า', key: 'customerGroup', render: (item) => item.customerGroup || '-' },
        ]}
        data={customers}
        emptyMessage="ไม่พบข้อมูลประวัติลูกค้า"
        isWhiteHeader={true}
      />

      {/* Address Section — ที่อยู่ของลูกค้าแถวที่เลือก (คลิกรหัสลูกค้าในตาราง) */}
      <div className={`rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-opacity ${isLoading || addressLoading ? 'opacity-50' : ''}`}>
        <SectionTitle className="mb-4 border-b border-gray-100 pb-2 text-gray-800">
          ข้อมูลที่อยู่{selectedCustomerId !== null && customers.length > 0
            ? ` — ${customers.find((c) => c.id === selectedCustomerId)?.fullName ?? ''}`
            : ''}
        </SectionTitle>
        {selectedCustomerId === null ? (
          <div className="text-sm text-gray-400 py-4 text-center">เลือกลูกค้าจากตารางเพื่อดูที่อยู่</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <AddressField label="เลขที่" value={address.houseNo} />
            <AddressField label="หมู่บ้าน/อาคาร" value={address.village} />
            <AddressField label="ตรอก/ซอย" value={address.soi} />
            <AddressField label="ถนน" value={address.road} />
            <AddressField label="ตำบล/แขวง" value={address.tambon} />
            <AddressField label="อำเภอ/เขต" value={address.amphur} />
            <AddressField label="จังหวัด" value={address.province} />
            <AddressField label="รหัสไปรษณีย์" value={address.zipCode} />
            <AddressField label="โทรศัพท์" value={address.phone} />
          </div>
        )}
      </div>

    </div>
  );
};
