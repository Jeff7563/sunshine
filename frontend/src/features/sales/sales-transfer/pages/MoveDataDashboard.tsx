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
      actionButton={{
        label: "สร้างการย้ายข้อมูล",
        icon: MdOutlinePostAdd,
        onClick: () => navigate('/sales/sales-transfer/moved-system-data')
      }}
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
          { header: 'ประเภท', key: 'saleType' },
          { header: 'เลขที่สัญญา', key: 'contractNo' },
          { header: 'วันที่ย้าย', key: 'moveDate' },
          { header: 'ผู้บันทึก', key: 'movedBy' },
        ]}
        data={[
          { id: 1, saleType: 'ขายผ่อน', contractNo: 'CON-002', moveDate: '01/06/2026', movedBy: 'Admin' }
        ]}
      />
    </SalesSubDashboardTemplate>
  );
}
