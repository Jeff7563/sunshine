import React, { useState } from 'react';
import { TbSearch, TbFileSearch, TbFilter } from 'react-icons/tb';
import { Button, PageTitle, SectionTitle } from '@/components';
import { InputField, DatePicker } from '@/components/forms';
import { LookupInput } from '@/features/stock/components';
import DataGrid, { DataGridColumn } from '@/components/data-display/DataGrid';

// Local SelectInput component
const SelectInput = ({ label, value, onChange, options, className = '' }: any) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    {label && <label className="text-xs font-medium text-gray-700">{label}</label>}
    <select
      value={value}
      onChange={onChange}
      className="w-full bg-white px-3 py-2 text-[15px] font-normal text-gray-800 outline-none transition-all rounded-xl border border-gray-200 focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
    >
      {options.map((opt: any) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

// Mock Data for the grid
const MOCK_DATA = [
  {
    id: 1,
    branch: 'B001',
    contractType: 'เช่าซื้อ',
    carCondition: 'ใหม่',
    reqNo: 'CR6705-0001',
    reqDate: '2024-05-01',
    buyerName: 'สมชาย ใจดี',
    createdBy: 'admin',
    checkerInfo: 'สมศรี มีสุข / 2024-05-01 10:30',
    waitTime: '2 ชม.',
    approverInfo: 'ผจก. สาขา / 2024-05-01 14:00',
    checkToApproveTime: '3.5 ชม.',
    status: 'อนุมัติแล้ว',
  },
  {
    id: 2,
    branch: 'B001',
    contractType: 'เช่าซื้อ',
    carCondition: 'เก่า',
    reqNo: 'CR6705-0002',
    reqDate: '2024-05-02',
    buyerName: 'สมหญิง รักดี',
    createdBy: 'user1',
    checkerInfo: '-',
    waitTime: '1 วัน',
    approverInfo: '-',
    checkToApproveTime: '-',
    status: 'รอพิจารณา',
  }
];

export default function SalesInstallmentCreditInquiryPage() {
  const [filter, setFilter] = useState({
    branch: '',
    status: 'W',
    startDate: '',
    endDate: '',
    reqNo: '',
    carCondition: ''
  });

  const columns: DataGridColumn<any>[] = [
    { key: 'branch', header: 'สาขา', align: 'center' },
    { key: 'contractType', header: 'ประเภทสัญญา', align: 'center' },
    { key: 'carCondition', header: 'สภาพรถ', align: 'center' },
    { key: 'reqNo', header: 'เลขที่ใบคำขอ', align: 'center', className: 'font-semibold text-primary-600' },
    { key: 'reqDate', header: 'วันที่สร้างใบคำขอ', align: 'center' },
    { key: 'buyerName', header: 'ชื่อผู้ซื้อ' },
    { key: 'createdBy', header: 'ผู้บันทึกใบคำขอ' },
    { key: 'checkerInfo', header: 'ผู้ตรวจสินเชื่อ/วันที่ เวลา' },
    { key: 'waitTime', header: 'นับระยะเวลาจากรอพิจารณา-ตรวจ', align: 'center' },
    { key: 'approverInfo', header: 'ผู้อนุมัติสินเชื่อ/วันที่ เวลา' },
    { key: 'checkToApproveTime', header: 'นับระยะเวลาจากตรวจ-อนุมัติ', align: 'center' },
    { 
      key: 'status', 
      header: 'สถานะพิจารณา', 
      align: 'center',
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium
          ${row.status === 'รอพิจารณา' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}
        `}>
          {row.status}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-primary-100 text-primary-600 rounded-xl">
          <TbFileSearch size={28} />
        </div>
        <div>
          <PageTitle className="text-2xl font-bold text-gray-800">สอบถามใบคำขอ</PageTitle>
          <p className="text-gray-500 text-sm mt-1">ค้นหาและตรวจสอบสถานะใบคำขอสินเชื่อทั้งหมด</p>
        </div>
      </div>

      {/* Filter Section */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
          <TbFilter className="text-gray-400" size={20} />
          <SectionTitle as="h3" className="font-bold text-gray-700">ตัวเลือกค้นหา</SectionTitle>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <LookupInput
              label="สาขา"
              value={filter.branch}
              onClick={() => {}}
              placeholder="รหัส/ชื่อสาขา"
            />
            
            <SelectInput
              label="สถานะ"
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              options={[
                { value: '', label: 'ทั้งหมด' },
                { value: 'W', label: 'W = รอพิจารณา' },
                { value: 'L', label: 'L = กำลังตรวจสอบสินเชื่อ (Lockสัญญา)' },
                { value: 'A', label: 'A = อนุมัติแล้ว' },
                { value: 'R', label: 'R = ปฏิเสธ' }
              ]}
            />

            <DatePicker
              label="วันที่ส่งใบคำขอ (เริ่มต้น)"
              value={filter.startDate}
              onChange={(val) => setFilter({ ...filter, startDate: val })}
            />

            <DatePicker
              label="ถึงวันที่ (สิ้นสุด)"
              value={filter.endDate}
              onChange={(val) => setFilter({ ...filter, endDate: val })}
            />

            <InputField
              label="เลขใบคำขอ"
              value={filter.reqNo}
              onChange={(e) => setFilter({ ...filter, reqNo: e.target.value })}
              placeholder="เช่น CR6705-0001"
            />

            <SelectInput
              label="สภาพรถ"
              value={filter.carCondition}
              onChange={(e) => setFilter({ ...filter, carCondition: e.target.value })}
              options={[
                { value: '', label: 'ทั้งหมด' },
                { value: 'ใหม่', label: 'ใหม่' },
                { value: 'เก่า', label: 'เก่า' }
              ]}
            />
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline">
              ล้างข้อมูล
            </Button>
            <Button variant="primary" icon={TbSearch}>
              ค้นหา
            </Button>
          </div>
        </div>
      </section>

      {/* Table Section */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <SectionTitle as="h3" className="font-bold text-gray-700">รายการในตาราง</SectionTitle>
          <div className="text-sm text-gray-500">พบข้อมูลทั้งหมด {MOCK_DATA.length} รายการ</div>
        </div>
        <div className="overflow-x-auto">
          <DataGrid
            columns={columns}
            data={MOCK_DATA}
            emptyMessage="ไม่พบข้อมูลใบคำขอที่ค้นหา"
          />
        </div>
      </section>

    </div>
  );
}
