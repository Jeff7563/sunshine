import React from 'react';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import type { ColumnDefinition } from '@/components/data-display/DashboardMainTable';
import { MdCancelPresentation } from 'react-icons/md';

interface CanceledContractTabProps {
  isLoading?: boolean;
}

export const CanceledContractTab: React.FC<CanceledContractTabProps> = ({ isLoading = false }) => {
  const columns: ColumnDefinition[] = [
    { key: 'contractNo', header: 'เลขที่สัญญา', align: 'center', width: '150px' },
    { key: 'branch', header: 'สาขา', align: 'center', width: '100px' },
    { key: 'customerCode', header: 'รหัสลูกค้า', align: 'center', width: '120px' },
    { key: 'saleType', header: 'ประเภทการขาย', align: 'center', width: '150px' },
    { key: 'chassisNo', header: 'เลขตัวถัง', align: 'center', width: '200px' },
    { key: 'saleDate', header: 'วัน/เดือน/ปีที่ขาย', align: 'center', width: '150px' },
    { key: 'deleteDate', header: 'วันที่ลบรายการ', align: 'center', width: '150px' },
    { key: 'deletedBy', header: 'รหัสผู้ลบรายการ', align: 'center', width: '150px' }
  ];

  const mockData = [
    {
      id: 1,
      contractNo: 'CON-2024-001',
      branch: '01',
      customerCode: 'CUS001',
      saleType: 'สด',
      chassisNo: 'VIN1234567890',
      saleDate: '01/05/2024',
      deleteDate: '10/05/2024',
      deletedBy: 'ADM01'
    },
    {
      id: 2,
      contractNo: 'CON-2024-002',
      branch: '02',
      customerCode: 'CUS002',
      saleType: 'ผ่อน',
      chassisNo: 'VIN0987654321',
      saleDate: '05/05/2024',
      deleteDate: '15/05/2024',
      deletedBy: 'ADM02'
    }
  ];

  return (
    <DashboardMainTable
      title="รายการสัญญาที่ถูกยกเลิก"
      icon={MdCancelPresentation}
      columns={columns}
      data={isLoading ? [] : mockData}
      emptyMessage={isLoading ? "กำลังค้นหาข้อมูล..." : "ไม่พบข้อมูลสัญญาที่ถูกยกเลิก"}
      isWhiteHeader={true}
    />
  );
};
