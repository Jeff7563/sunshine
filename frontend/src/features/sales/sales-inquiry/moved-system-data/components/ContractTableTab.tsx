import React from 'react';
import { MdTableChart } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import type { ColumnDefinition } from '@/components/data-display/DashboardMainTable';

interface ContractTableTabProps {
  isLoading?: boolean;
}

export const ContractTableTab: React.FC<ContractTableTabProps> = ({ isLoading = false }) => {
  const columns: ColumnDefinition[] = [
    { key: 'contractNo', header: 'เลขที่สัญญา', align: 'center', width: '150px' },
    { key: 'branch', header: 'สาขา', align: 'center', width: '80px' },
    { key: 'installmentNo', header: 'งวดที่', align: 'center', width: '80px' },
    { key: 'dueDate', header: 'วันดิว', align: 'center', width: '120px' },
    { key: 'dueAmount', header: 'ค่างวดตามดิว', align: 'right', width: '120px' },
    { key: 'installmentTax', header: 'ภาษีค่างวด', align: 'right', width: '100px' },
    { key: 'installmentValue', header: 'มูลค่างวด', align: 'right', width: '120px' },
    { key: 'principal', header: 'เงินต้น', align: 'right', width: '120px' },
    { key: 'interest', header: 'ดอกผลเช่าซื้อ', align: 'right', width: '120px' },
    { key: 'paymentDate', header: 'วันที่ชำระ', align: 'center', width: '120px' },
    { key: 'paidThisInstallment', header: 'ชำระงวดนี้แล้ว', align: 'right', width: '120px' },
    { key: 'paidTax', header: 'ภาษีที่ชำระแล้ว', align: 'right', width: '120px' },
    { key: 'paidValue', header: 'มูลค่าที่ชำระแล้ว', align: 'right', width: '120px' },
    { key: 'taxRate', header: 'อัตราภาษี', align: 'center', width: '80px' },
    { key: 'lateDays', header: 'ชำระล่าช้า(วัน)', align: 'center', width: '120px' },
    { key: 'advanceDays', header: 'ชำระล่วงหน้า(วัน)', align: 'center', width: '130px' },
    { key: 'invoiceNo', header: 'เลขที่ใบกำกับค่างวด', align: 'center', width: '160px' },
    { key: 'invoiceDate', header: 'วันที่ใบกำกับ', align: 'center', width: '120px' }
  ];

  const mockData = [
    {
      id: 1,
      contractNo: 'CON-M-001',
      branch: '01',
      installmentNo: '1',
      dueDate: '01/02/2023',
      dueAmount: '5,350.00',
      installmentTax: '350.00',
      installmentValue: '5,000.00',
      principal: '4,500.00',
      interest: '500.00',
      paymentDate: '01/02/2023',
      paidThisInstallment: '5,350.00',
      paidTax: '350.00',
      paidValue: '5,000.00',
      taxRate: '7%',
      lateDays: '0',
      advanceDays: '0',
      invoiceNo: 'INV-001',
      invoiceDate: '01/02/2023'
    }
  ];

  return (
    <DashboardMainTable
      title="ตารางสัญญา"
      icon={MdTableChart}
      columns={columns}
      data={isLoading ? [] : mockData}
      emptyMessage={isLoading ? "กำลังค้นหาข้อมูล..." : "ไม่พบข้อมูลตารางสัญญา"}
      isWhiteHeader={true}
    />
  );
};
