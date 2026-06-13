import { PageHeader, ScrollToTop, LookupModal } from '@/components';
import { useState, useMemo, useRef } from 'react';
import { FaRegFileExcel } from 'react-icons/fa6';
import { TbTools, TbFileCheck, TbCurrencyBaht, TbBuildingWarehouse, TbHistory, TbSearch } from 'react-icons/tb';
import * as XLSX from 'xlsx';
import { Alert } from '@/utils/sweetalert';
import { useStockRepair } from '../hooks/useStockRepair';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';

import { DashboardMainTable } from '@/components/data-display';

import { formatDate } from '../../../utils/formatDate';
import { usePagination } from '../../../hooks/usePagination';
import type { StockRepairItem, RepairLineItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface RepairTotals {
  cost: number;
  vat: number;
  total: number;
}

interface ExcelRepairRow {
  job_no?: string;
  chassis_no?: string;
  brand?: string;
  model?: string;
  cost?: string | number;
}

const RepairHistoryPage = () => {
  const { items, addItem } = useStockRepair();
  const [searchTerm, setSearchTerm] = useState('');
  const [chassisModalOpen, setChassisModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { vehicles, isLoading: isVehiclesLoading } = useVehicleMaster();

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.arrayBuffer().then((data) => {
      try {
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) return;
        const sheet = workbook.Sheets[firstSheetName];
        if (!sheet) return;
        const json = XLSX.utils.sheet_to_json<ExcelRepairRow>(sheet);
        if (json.length === 0) return;
        const promises = json.map((row, index) => {
          const subtotal = Number(row.cost) || 0;
          return addItem({
            record_no: '', job_no: String(row.job_no || `IMP-${Date.now()}-${index}`),
            record_date: new Date().toISOString().split('T')[0] ?? '', branch_id: 1, chassis_no: String(row.chassis_no || ''),
            brand: String(row.brand || ''), model_name: String(row.model || ''), model_desc: String(row.model || ''), sub_model: '', color: '', license_plate: '', type_code: '', engine_size: '', condition: 'รถใหม่',
            staff_id: 'SYSTEM', mechanic_id: 'M001', vat_rate: 7, current_status: 'pending', created_by: 'SYSTEM', created_date: new Date().toISOString()
          }, [{ item_name: 'นำเข้าจาก Excel', quantity: 1, unit_cost: subtotal, item_vat: subtotal * 0.07, total_inc_vat: subtotal * 1.07 }]);
        });
        Promise.all(promises).then(() => {
          Alert.success(`นำเข้า ${json.length} รายการ`);
        }).catch((error) => {
          console.error(error);
          Alert.error('ข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ทั้งหมด');
        });
      } catch (error) { console.error(error); Alert.error('ข้อผิดพลาด', 'รูปแบบไฟล์ไม่ถูกต้อง'); }
    }).catch((error) => {
      console.error(error);
      Alert.error('ข้อผิดพลาด', 'ไม่สามารถอ่านไฟล์ได้');
    });
    e.target.value = '';
  };

  const filteredItems = useMemo(() => {
    return items.filter(i => (i.job_no || '').toLowerCase().includes(searchTerm.toLowerCase()) || (i.chassis_no || '').toLowerCase().includes(searchTerm.toLowerCase()));
  }, [items, searchTerm]);

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } = usePagination(filteredItems);

  const totals = useMemo(() => {
    return filteredItems.reduce((acc: RepairTotals, item: StockRepairItem) => {
      const subtotal = item.repair_items.reduce((s: number, l: RepairLineItem) => s + (l.quantity * l.unit_cost), 0);
      return { cost: acc.cost + subtotal, vat: acc.vat + (subtotal * 0.07), total: acc.total + (subtotal * 1.07) };
    }, { cost: 0, vat: 0, total: 0 });
  }, [filteredItems]);

  const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 });

  return (
    <div className="space-y-8    max-w-[1600px] mx-auto">
      <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".xlsx, .xls" className="hidden" />
      <PageHeader icon={TbTools} title="สอบถามรายการซ่อมแต่ละคัน" breadcrumbs={[{ label: 'สินค้าคงคลัง' }, { label: 'งานซ่อม' }, { label: 'ประวัติการซ่อมบำรุง', active: true }]} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 flex items-center gap-6 relative overflow-hidden group">
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-gray-400 group-hover:bg-gray-900 group-hover:text-primary-500 transition-all shadow-inner"><TbHistory size={32} /></div>
          <div>
            <BodyText className="font-semibold text-gray-400 uppercase tracking-widest mb-2 leading-none">จำนวนรายการรวม</BodyText>
            <SectionTitle as="p" className="text-3xl font-semibold text-gray-950 tracking-tight leading-none">{totalItems.toLocaleString()} <BodyText as="span" className="font-semibold text-gray-300 uppercase tracking-widest ml-1">รายการ</BodyText></SectionTitle>
          </div>
        </div>
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 flex items-center gap-6 relative overflow-hidden group">
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-gray-400 group-hover:bg-gray-900 group-hover:text-primary-500 transition-all shadow-inner"><TbCurrencyBaht size={32} /></div>
          <div>
            <BodyText className="font-semibold text-gray-400 uppercase tracking-widest mb-2 leading-none">ต้นทุนสะสม (ก่อนภาษี)</BodyText>
            <SectionTitle as="p" className="text-3xl font-semibold text-gray-950 tracking-tight leading-none tabular-nums">{fmt(totals.cost)}</SectionTitle>
          </div>
        </div>
        <div className="bg-white rounded-[2rem] shadow-sm border-2 border-primary-500 p-8 flex items-center gap-6 relative overflow-hidden group shadow-lg shadow-primary-200/20">
          <div className="p-4 bg-primary-500 rounded-2xl text-white group-hover:bg-gray-950 group-hover:text-primary-500 transition-all shadow-lg shadow-primary-200/50"><TbFileCheck size={32} /></div>
          <div>
            <BodyText className="font-semibold text-primary-400 uppercase tracking-widest mb-2 leading-none">ยอดรวมสุทธิ (รวมภาษี)</BodyText>
            <SectionTitle as="p" className="text-3xl font-semibold text-primary-600 tracking-tight leading-none tabular-nums">{fmt(totals.total)}</SectionTitle>
          </div>
        </div>
      </div>

      <DashboardMainTable
        title="ประวัติงานซ่อมและเบิกอะไหล่"
        subtitle="ประวัติกิจกรรมการซ่อมและการเบิกจ่ายอะไหล่สะสม"
        icon={TbTools}
        headerActions={
          <>
            <div className="flex items-center gap-3 bg-white px-5 py-2.5 rounded-2xl border-2 border-gray-800 shadow-sm transition-all focus-within:border-primary-500 group/search">
               <TbSearch size={18} className="text-gray-400 group-focus-within/search:text-primary-500" />
               <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="ค้นหา JOB / ตัวถัง..." className="text-sm font-bold outline-none w-48 bg-transparent text-gray-800 placeholder:text-gray-300" />
               <button onClick={() => setChassisModalOpen(true)} className="p-1.5 bg-gray-50 text-gray-400 rounded-lg hover:bg-primary-50 hover:text-primary-600 transition-all " title="เลือกจากรายการรถ"><TbBuildingWarehouse size={18} /></button>
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 bg-primary-500 text-white rounded-2xl hover:bg-primary-600 text-sm font-semibold flex items-center gap-2 transition-all  shadow-lg shadow-primary-200/50 border border-primary-400">
              <FaRegFileExcel className="w-4 h-4" /> นำเข้า Excel
            </button>
          </>
        }
        data={paginatedItems}
        columns={[
          { 
            header: 'เลขที่ JOB', 
            key: 'job_no',
            render: (item) => <BodyText as="span" className="text-base font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">{item.job_no}</BodyText>
          },
          { header: 'วันที่บันทึก', key: 'record_date', render: (item) => <BodyText as="span" className="text-gray-600 text-sm font-semibold tabular-nums">{formatDate(item.record_date)}</BodyText> },
          { header: 'หมายเลขตัวถัง', key: 'chassis_no', render: (item) => <BodyText as="span" className="text-sm font-semibold text-gray-600 tracking-tight">{item.chassis_no}</BodyText> },
          { 
            header: 'ราคา (ก่อนภาษี)', 
            align: 'right',
            render: (item) => <BodyText as="span" className="text-right tabular-nums text-base font-semibold text-gray-700">{fmt(item.repair_items.reduce((s: number, l: RepairLineItem) => s + ((l.quantity || 1) * l.unit_cost), 0))}</BodyText>
          },
          { 
            header: 'ภาษีมูลค่าเพิ่ม', 
            align: 'right',
            render: (item) => <BodyText as="span" className="text-right tabular-nums text-sm font-semibold text-gray-400 tracking-tight">{fmt(item.repair_items.reduce((s: number, l: RepairLineItem) => s + ((l.quantity || 1) * l.unit_cost), 0) * 0.07)}</BodyText>
          },
          { 
            header: 'ยอดรวมทั้งสิ้น', 
            align: 'right',
            render: (item) => <BodyText as="span" className="text-right tabular-nums text-lg font-semibold text-primary-600 bg-primary-50/20 group-hover:bg-primary-50 transition-colors px-2 py-1 rounded-lg">{fmt(item.repair_items.reduce((s: number, l: RepairLineItem) => s + ((l.quantity || 1) * l.unit_cost), 0) * 1.07)}</BodyText>
          },
          {
            header: 'พนักงาน / ช่าง',
            align: 'center',
            render: (item) => (
              <div className="flex flex-col">
                <BodyText as="span" className="text-sm font-semibold text-gray-600 uppercase tracking-widest">{item.staff_id}</BodyText>
                <BodyText as="span" className="text-xs font-semibold text-gray-400 italic">ช่าง: {item.mechanic_id}</BodyText>
              </div>
            )
          }
        ]}
        footer={
          <div className="bg-gray-950 text-white border-t-2 border-primary-500 overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
               <BodyText as="div" className="px-10 py-6 text-sm font-semibold uppercase tracking-widest text-gray-400 border-b md:border-b-0 md:border-r border-gray-800/50">สรุปยอดรวมทั้งสิ้น</BodyText>
              <div className="flex-1 flex flex-wrap items-center justify-end gap-0">
                <div className="px-10 py-6 text-right tabular-nums text-lg font-semibold border-r border-gray-800/50 min-w-[180px]">
                  <BodyText as="span" className="block text-sm text-gray-500 mb-1 uppercase tracking-widest">ต้นทุน</BodyText>
                  {fmt(totals.cost)}
                </div>
                <div className="px-10 py-6 text-right tabular-nums text-base font-semibold text-gray-500 italic border-r border-gray-800/50 min-w-[150px]">
                  <BodyText as="span" className="block text-sm text-gray-600 mb-1 uppercase tracking-widest">ภาษี (7%)</BodyText>
                  {fmt(totals.vat)}
                </div>
                <div className="px-12 py-6 text-right tabular-nums text-2xl font-black text-primary-500 tracking-tighter bg-gray-900/50 min-w-[220px]">
                  <BodyText as="span" className="block text-sm text-primary-400 mb-1 uppercase tracking-widest opacity-60">จำนวนเงินรวม</BodyText>
                  {fmt(totals.total)}
                </div>
              </div>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          totalItems,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize
        }}
      />
      <LookupModal 
        open={chassisModalOpen} 
        title="ค้นหาเลขตัวถัง" 
        lazy 
        isLoading={isVehiclesLoading}
        data={vehicles.map((v: any) => ({ 
          ...v, 
          brand: `${v.brand_name} ${v.model_name}`, 
          license_plate: v.license_plate || '-' 
        }))} 
        columns={[
          { key: 'chassis_no', label: 'เลขตัวถัง' }, 
          { key: 'license_plate', label: 'เลขทะเบียน' }, 
          { key: 'brand', label: 'ยี่ห้อ / รุ่น' }
        ]} 
        onSelect={v => { setSearchTerm(v.chassis_no); setChassisModalOpen(false); }} 
        onClose={() => setChassisModalOpen(false)} 
      />
      <ScrollToTop />
    </div>
  );
};

export default RepairHistoryPage;
