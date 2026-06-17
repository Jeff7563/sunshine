import React from 'react';
import { MdListAlt } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import type { ColumnDefinition } from '@/components/data-display/DashboardMainTable';

interface AccountListTabProps {
  isLoading?: boolean;
}

export const AccountListTab: React.FC<AccountListTabProps> = ({ isLoading = false }) => {
  const columns: ColumnDefinition[] = [
    { key: 'contractNo', header: 'เลขที่สัญญา', align: 'center', width: '150px' },
    { key: 'branch', header: 'สาขา', align: 'center', width: '100px' },
    { key: 'customerCode', header: 'รหัสลูกค้า', align: 'center', width: '120px' },
    { key: 'saleType', header: 'ประเภทการขาย', align: 'center', width: '150px' },
    { key: 'chassisNo', header: 'เลขตัวถัง', align: 'center', width: '200px' },
    { key: 'saleDate', header: 'วัน/เดือน/ปีที่ขาย', align: 'center', width: '150px' },
    { key: 'movedDate', header: 'วันที่ย้ายสัญญา', align: 'center', width: '150px' },
    { key: 'movedBy', header: 'รหัสผู้ย้าย', align: 'center', width: '150px' },
    { key: 'closeReason', header: 'สาเหตุการปิดบัญชี', align: 'left', width: '250px' }
  ];

  const mockData = [
    {
      id: 1,
      contractNo: 'CON-M-001',
      branch: '01',
      customerCode: 'CUS001',
      saleType: 'เช่าซื้อ',
      chassisNo: 'VIN1234567890',
      saleDate: '01/01/2023',
      movedDate: '15/05/2024',
      movedBy: 'ADM01',
      closeReason: 'ปิดบัญชีปกติ'
    },
    {
      id: 2,
      contractNo: 'CON-M-002',
      branch: '02',
      customerCode: 'CUS002',
      saleType: 'สด',
      chassisNo: 'VIN0987654321',
      saleDate: '05/03/2023',
      movedDate: '20/06/2024',
      movedBy: 'ADM02',
      closeReason: 'รถยึดเปลี่ยนสภาพเป็นรถเก่า'
    }
  ];

  return (
    <div className="flex flex-col gap-2">
      <DashboardMainTable
        title="รายการบัญชี"
        icon={MdListAlt}
        columns={columns}
        data={isLoading ? [] : mockData}
        emptyMessage={isLoading ? "กำลังค้นหาข้อมูล..." : "ไม่พบข้อมูลรายการบัญชี"}
      isWhiteHeader={true}
      />
      <div className="text-center text-purple-600 font-bold text-sm mt-4 mb-2">
        ** รวมสัญญาปิดบัญชี รถยึดเปลี่ยนสภาพเป็นรถเก่า รถแลกเปลี่ยน และหนี้สูญ **
      </div>
    </div>
  );
};
