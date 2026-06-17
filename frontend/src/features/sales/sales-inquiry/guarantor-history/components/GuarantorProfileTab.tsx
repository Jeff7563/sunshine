import { SectionTitle } from '@/components';
import React from 'react';
import { TbLoader, TbMapPin } from 'react-icons/tb';
import { MdHistory } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';

interface GuarantorProfileTabProps {
  isLoading?: boolean;
}

export const GuarantorProfileTab: React.FC<GuarantorProfileTabProps> = ({ isLoading }) => {
  const thCls = "whitespace-nowrap px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider bg-gray-50 border-b border-gray-100";
  const tdCls = "whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-700 border-b border-gray-50";

  const mockData = [
    { id: 1, guarantorCode: '1ARSL0023853', title: 'นาย', firstName: 'ผล', lastName: 'คำชมภู', nickname: '', dob: '12/05/2520', cardType: 'บัตรประชาชน', cardNo: '1100200300400', issueBy: 'อำเภอเมือง', issueDate: '01/01/2560', expireDate: '01/01/2570', age: 47, nationality: 'ไทย', occupation: 'พนักงานบริษัท', workplace: 'บริษัท ABC จำกัด', supervisor: 'นายหัวหน้า งานดี', grade: 'A', group: 'VIP' },
  ];

  return (
    <div className={`transition-opacity duration-300 ${isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      
      {/* Table Section */}
      <DashboardMainTable
        title="ประวัติผู้ค้ำประกัน"
        icon={MdHistory}
        loading={isLoading}
        columns={[
          { header: 'NO.', render: (_, idx) => <span className="font-bold text-gray-400">{idx + 1}</span>, align: 'center', width: '60px' },
          { header: 'รหัสผู้ค้ำประกัน', key: 'guarantorCode', className: 'font-bold text-primary-600' },
          { header: 'คำนำหน้า', key: 'title' },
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
          { header: 'หัวหน้างาน', key: 'supervisor' },
          { header: 'เกรดลูกค้า', key: 'grade', render: (item) => <span className={`font-bold ${item.grade === 'A' ? 'text-green-600' : 'text-primary-600'}`}>{item.grade}</span> },
          { header: 'กลุ่มลูกค้า', key: 'group' },
        ]}
        data={mockData}
        emptyMessage="ไม่พบข้อมูลผู้ค้ำประกัน"
      isWhiteHeader={true}
      />

      {/* Address Section */}
      <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm shadow-primary-100/50">
        <div className="border-b border-gray-100 bg-gray-50/50 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TbMapPin className="text-primary-500" size={20} />
            <SectionTitle as="h3" className="font-bold text-gray-800">ที่อยู่</SectionTitle>
          </div>
          <button className="flex items-center gap-2 px-4 py-1.5 bg-white border border-gray-200 text-gray-600 text-xs font-bold rounded-lg hover:border-primary-500 hover:text-primary-600 transition-colors shadow-sm">
            ? ที่อยู่อื่น
          </button>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6">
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
