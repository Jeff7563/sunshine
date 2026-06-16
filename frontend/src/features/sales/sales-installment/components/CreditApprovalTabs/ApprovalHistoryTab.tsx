import { SectionTitle } from '@/components';
import React from 'react';
import DataGrid, { DataGridColumn } from '@/components/data-display/DataGrid';

export const ApprovalHistoryTab = () => {
  const thCls = "bg-primary-50 text-primary-800 text-[13px] font-bold border-b-2 border-primary-200";

  const columns: DataGridColumn<any>[] = [
    { key: 'branch', header: 'สาขา', headerClassName: thCls },
    { key: 'contractType', header: 'ประเภทสัญญา', headerClassName: thCls },
    { key: 'salesDate', header: 'วันที่ขาย', headerClassName: thCls },
    { key: 'contractNo', header: 'เลขที่สัญญา', headerClassName: thCls },
    { key: 'salesPrice', header: 'ราคาขาย', headerClassName: thCls, align: 'right' },
    { key: 'paidAmount', header: 'ชำระแล้ว', headerClassName: thCls, align: 'right' },
    { key: 'outstandingBalance', header: 'จำนวนเงินที่ค้าง', headerClassName: thCls, align: 'right' },
    { key: 'remainingDebtor', header: 'ลูกหนี้คงเหลือ', headerClassName: thCls, align: 'right' },
    { key: 'contractStatus', header: 'สถานะในสัญญา(ผู้ซื้อ+ผู้ค้ำ)', headerClassName: thCls },
    { key: 'carCondition', header: 'สภาพรถ(ใหม่/มือสอง)', headerClassName: thCls },
    { key: 'status', header: 'สถานะสัญญา(ปกติ/ยึด)', headerClassName: thCls },
  ];

  // Mock data
  const data = [
    {
      id: 1,
      branch: 'B001',
      contractType: 'ไฟแนนซ์',
      salesDate: '2023-01-15',
      contractNo: 'C001',
      salesPrice: '500,000',
      paidAmount: '150,000',
      outstandingBalance: '350,000',
      remainingDebtor: '350,000',
      contractStatus: 'ผู้ซื้อ',
      carCondition: 'ใหม่',
      status: 'ปกติ',
    }
  ];

  return (
    <div className="space-y-5 animate-in slide-in-from-bottom-4 duration-500 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between border-b border-slate-200/50 pb-3 mb-2">
        <SectionTitle as="h3" className="text-lg font-bold text-slate-800">ประวัติการทำสัญญา</SectionTitle>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
        <DataGrid
          columns={columns}
          data={data}
          emptyMessage={<span className="italic text-gray-400">ไม่พบประวัติการทำสัญญา</span>}
        />
      </div>
    </div>
  );
};
