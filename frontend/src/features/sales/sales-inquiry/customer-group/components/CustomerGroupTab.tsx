import React from 'react';
import { MdGroup } from 'react-icons/md';
import { SectionTitle } from '@/components/data-display/Typography';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';

interface CustomerGroupTabProps {
  isLoading?: boolean;
}

export const CustomerGroupTab: React.FC<CustomerGroupTabProps> = ({ isLoading }) => {
  const mockData = [
    { id: 1, customerCode: 'CUS-001', prefix: 'นาย', firstName: 'สมชาย', lastName: 'ใจดี', nickname: 'ชาย', dob: '12/05/2530', cardType: 'บัตรประชาชน', cardNo: '1100200300400', issueBy: 'อำเภอเมือง', issueDate: '01/01/2560', expireDate: '01/01/2570', age: 37, nationality: 'ไทย', occupation: 'พนักงานบริษัท', workplace: 'บริษัท ABC จำกัด', manager: 'หัวหน้า ก', grade: 'A', group: 'VIP' },
  ];

  return (
    <div className={`transition-opacity duration-300 ${isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      
      {/* Table Section */}
      <DashboardMainTable
        title="กลุ่มลูกค้า"
        icon={MdGroup}
        loading={isLoading}
        columns={[
          { header: 'No.', render: (_, idx) => <span className="font-bold text-gray-400">{idx + 1}</span>, align: 'center', width: '60px' },
          { header: 'รหัสลูกค้า', key: 'customerCode', className: 'font-bold text-primary-600' },
          { header: 'คำนำหน้า', key: 'prefix' },
          { header: 'ชื่อ', key: 'firstName' },
          { header: 'ชื่อสกุล', key: 'lastName' },
          { header: 'ชื่อเล่น', key: 'nickname' },
          { header: 'วัน/เดือน/ปีเกิด', key: 'dob' },
          { header: 'บัตรที่ใช้', key: 'cardType' },
          { header: 'เลขที่บัตร', key: 'cardNo' },
          { header: 'ออกให้โดย', key: 'issueBy' },
          { header: 'ออก ณ วันที่', key: 'issueDate' },
          { header: 'บัตรหมดอายุ', key: 'expireDate' },
          { header: 'อายุ', key: 'age' },
          { header: 'สัญชาติ', key: 'nationality' },
          { header: 'อาชีพ', key: 'occupation' },
          { header: 'ที่ทำงาน', key: 'workplace' },
          { header: 'หัวหน้างาน', key: 'manager' },
          { header: 'เกรดลูกค้า', key: 'grade', render: (item) => <span className={`font-bold ${item.grade === 'A' ? 'text-green-600' : 'text-primary-600'}`}>{item.grade}</span> },
          { header: 'กลุ่มลูกค้า', key: 'group' },
        ]}
        data={mockData}
        emptyMessage="ไม่พบข้อมูลกลุ่มลูกค้า"
      isWhiteHeader={true}
      />

      {/* Address Section */}
      <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm shadow-primary-100/50 mt-6">
        <div className="p-6">
          <SectionTitle className="mb-4 border-b border-gray-100 pb-2 text-gray-800">
            ที่อยู่
          </SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6 relative">
            
            <div className="absolute right-0 top-[-50px]">
              <button className="flex items-center gap-2 px-4 py-1.5 bg-white border border-gray-200 text-gray-600 text-xs font-bold rounded-lg hover:border-primary-500 hover:text-primary-600 transition-colors shadow-sm">
                ? ที่อยู่อื่น
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-gray-500">บ้านเลขที่</span>
              <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-800 h-10 flex items-center">
                123/45
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-gray-500">ถนน</span>
              <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-800 h-10 flex items-center">
                สุขุมวิท
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-gray-500">ตำบล</span>
              <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-800 h-10 flex items-center">
                บางนาเหนือ
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-gray-500">ชื่ออำเภอ</span>
              <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-800 h-10 flex items-center">
                เขตบางนา
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-gray-500">ชื่อจังหวัด</span>
              <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-800 h-10 flex items-center">
                กรุงเทพมหานคร
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-gray-500">รหัสไปรษณีย์</span>
              <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-800 h-10 flex items-center">
                10260
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-gray-500">โทรศัพท์</span>
              <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-800 h-10 flex items-center">
                081-234-5678
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
};
