import React from 'react';
import { SectionTitle } from '@/components/data-display/Typography';
import { MdPerson } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { InputField } from '@/components/forms';
import { NumField } from '../../../../components';

// Mock Data for the table
const mockCustomers = [
  {
    id: 1,
    customerCode: 'CUS-2024001',
    prefix: 'นาย',
    firstName: 'สมชาย',
    lastName: 'ใจดี',
    idCard: '1100200300400',
    nickname: 'ชาย',
    birthDate: '12/05/2530',
    cardType: 'บัตรประชาชน',
    issuedBy: 'อำเภอเมือง',
    issueDate: '01/01/2560',
    expireDate: '01/01/2570',
    age: 37,
    nationality: 'ไทย',
    occupation: 'พนักงานบริษัท',
    workplace: 'บริษัท ABC จำกัด',
    manager: 'นายหัวหน้า งานดี',
    grade: 'A',
    group: 'VIP',
  },
  {
    id: 2,
    customerCode: 'CUS-2024002',
    prefix: 'นางสาว',
    firstName: 'สมหญิง',
    lastName: 'รักดี',
    idCard: '1100200300501',
    nickname: 'หญิง',
    birthDate: '25/08/2535',
    cardType: 'บัตรประชาชน',
    issuedBy: 'เขตดินแดง',
    issueDate: '15/03/2562',
    expireDate: '15/03/2572',
    age: 32,
    nationality: 'ไทย',
    occupation: 'ค้าขาย',
    workplace: 'ตลาดสด',
    manager: '-',
    grade: 'B',
    group: 'ทั่วไป',
  }
];

export const CustomerProfileTab: React.FC<{ isLoading?: boolean }> = ({ isLoading }) => {
  return (
    <div className="flex flex-col gap-6">
      
      {/* Table Section */}
      <DashboardMainTable
        title="ประวัติลูกค้า"
        icon={MdPerson}
        loading={isLoading}
        columns={[
          { header: 'No.', render: (_, idx) => <span className="font-bold text-gray-400">{idx + 1}</span>, align: 'center', width: '60px' },
          { header: 'รหัสลูกค้า', key: 'customerCode', className: 'font-bold text-primary-600' },
          { header: 'คำนำหน้า', key: 'prefix' },
          { header: 'ชื่อ', key: 'firstName' },
          { header: 'นามสกุล', key: 'lastName' },
          { header: 'เลขที่บัตร', key: 'idCard' },
          { header: 'ชื่อเล่น', key: 'nickname' },
          { header: 'วัน/เดือน/ปีเกิด', key: 'birthDate' },
          { header: 'บัตรที่ใช้', key: 'cardType' },
          { header: 'ออกให้โดย', key: 'issuedBy' },
          { header: 'ออก ณ วันที่', key: 'issueDate' },
          { header: 'บัตรหมดอายุ', key: 'expireDate' },
          { header: 'อายุ', key: 'age' },
          { header: 'สัญชาติ', key: 'nationality' },
          { header: 'อาชีพ', key: 'occupation' },
          { header: 'ที่ทำงาน', key: 'workplace' },
          { header: 'หัวหน้างาน', key: 'manager' },
          { 
            header: 'เกรดลูกค้า', 
            key: 'grade', 
            align: 'center',
            render: (item) => (
              <span className={`px-2 py-0.5 rounded-md font-bold ${item.grade === 'A' ? 'bg-green-100 text-green-700' : 'bg-primary-100 text-primary-700'}`}>
                {item.grade}
              </span>
            )
          },
          { header: 'กลุ่มลูกค้า', key: 'group' },
        ]}
        data={mockCustomers}
        emptyMessage="ไม่พบข้อมูลประวัติลูกค้า"
      isWhiteHeader={true}
      />

      {/* Address Form Section */}
      <div className={`rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-opacity ${isLoading ? 'opacity-50' : ''}`}>
        <SectionTitle className="mb-4 border-b border-gray-100 pb-2 text-gray-800">
          ข้อมูลที่อยู่
        </SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">เลขที่</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="123/45" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">หมู่ที่</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="1" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">หมู่บ้าน/อาคาร</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="หมู่บ้านแสนสุข" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">ตรอก/ซอย</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="ซอยสุขใจ 1" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">ถนน</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="สุขุมวิท" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">ตำบล/แขวง</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="บางนาเหนือ" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">อำเภอ/เขต</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="เขตบางนา" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">จังหวัด</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="กรุงเทพมหานคร" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">รหัสไปรษณีย์</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="10260" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-500">โทรศัพท์</label>
            <input type="text" className="w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-normal text-gray-600 outline-none" readOnly value="081-234-5678" />
          </div>
        </div>
      </div>
      
    </div>
  );
};
