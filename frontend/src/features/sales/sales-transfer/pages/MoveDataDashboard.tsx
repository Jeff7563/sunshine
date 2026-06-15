import React from 'react';
import { TbDoorExit, TbFileInvoice, TbCar } from 'react-icons/tb';
import { MdOutlinePostAdd } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { SalesSubDashboardTemplate } from '../../components/SalesSubDashboardTemplate';
import { SummaryCard } from '@/components/data-display';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';

export default function MoveDataDashboard() {
  const navigate = useNavigate();

  return (
    <SalesSubDashboardTemplate
      title="บันทึกย้ายข้อมูล"
      subtitle="ย้ายข้อมูลออกจากระบบงาน (เฉพาะสัญญาที่ชำระหมดแล้วเท่านั้น)"
      categoryLabel="Data Transfer"
      summaryCards={[
        <SummaryCard key="total" label="รายการย้ายข้อมูลทั้งหมด" value={8} unit="รายการ" icon={TbFileInvoice} color="blue" />,
        <SummaryCard key="installment" label="ขายผ่อน" value={5} unit="รายการ" icon={TbCar} color="emerald" />,
        <SummaryCard key="cash" label="ขายสด/เชื่อ" value={3} unit="รายการ" icon={TbCar} color="amber" />,
      ]}
    >
      <DashboardMainTable
        title="ประวัติการย้ายข้อมูล"
        subtitle="รายการย้ายข้อมูลออกจากระบบงานทั้งหมด"
        icon={TbDoorExit}
        searchConfig={{
          value: '',
          onChange: () => {},
          placeholder: 'ค้นหาเลขที่สัญญา...'
        }}
        columns={[
          { header: 'ประเภท', key: 'saleType', width: '10%' },
          { header: 'สาขา', key: 'branch', width: '10%' },
          { header: 'เลขที่สัญญา', key: 'contractNo', width: '12%', render: (item: any) => <span className="font-semibold text-blue-600">{item.contractNo}</span> },
          { header: 'รหัสลูกค้า', key: 'customerCode', width: '10%' },
          { header: 'ชื่อลูกค้า', key: 'customerName', width: '15%' },
          { header: 'เลขตัวถัง', key: 'chassisNo', width: '15%' },
          { header: 'วันที่ย้าย', key: 'moveDate', width: '10%' },
          { header: 'ผู้บันทึก', key: 'movedBy', width: '10%' },
          { 
            header: 'เครื่องมือ', 
            key: 'actions', 
            width: '8%',
            align: 'right',
            render: (item: any) => (
              <button 
                onClick={() => navigate('/sales/sales-transfer/moved-system-data')}
                className="text-primary-500 hover:text-primary-600 font-semibold text-sm bg-primary-50 px-3 py-1 rounded-md"
              >
                ตรวจสอบ
              </button>
            )
          }
        ]}
        data={[
          { 
            id: 1, 
            saleType: 'ขายผ่อน', 
            branch: 'สาขาหลัก',
            contractNo: 'CON-002', 
            customerCode: 'CUS-1001',
            customerName: 'สมชาย ใจดี',
            chassisNo: 'MRH-123456789',
            moveDate: '01/06/2026', 
            movedBy: 'Admin' 
          }
        ]}
      />
    </SalesSubDashboardTemplate>
  );
}
