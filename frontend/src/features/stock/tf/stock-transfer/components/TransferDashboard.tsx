import { FeatureCard, PageTitle, DateFilterValue } from '@/components';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { FaPlus } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbShieldCheck, TbBuildingWarehouse, TbPackageImport, TbHistory } from 'react-icons/tb';
import { ScrollToTop } from '@/features/stock/components';


import TransferSummaryCards from './TransferSummaryCards';
import TransferHistoryTable from './TransferHistoryTable';
import type { StockTransferItem } from '../types';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';

interface TransferDashboardProps {
  savedItems: StockTransferItem[];
  paginatedHistory: StockTransferItem[];
  branches: BranchItem[];
  warehouses: WarehouseItem[];
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  historySearchTerm: string;
  setHistorySearchTerm: (v: string) => void;
  dateFilterVal: DateFilterValue;
  setDateFilterVal: (v: DateFilterValue) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (s: number) => void;
  onNew: () => void;
  onRowClick: (item: StockTransferItem) => void;
  onNavigateWarehouse: () => void;
  onNavigateApproval: () => void;
  onNavigateReceiving: () => void;
  onOpenInquiry: () => void;
}

const TransferDashboard = ({
  savedItems, paginatedHistory,
  branches, warehouses, statusFilter, setStatusFilter,
  historySearchTerm, setHistorySearchTerm, dateFilterVal, setDateFilterVal,
  currentPage, setCurrentPage, pageSize, setPageSize,
  onNew, onRowClick,
  onNavigateWarehouse, onNavigateApproval, onNavigateReceiving, onOpenInquiry,
}: TransferDashboardProps) => {
  return (
    <div className="space-y-6 p-8">
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 rounded-lg border border-blue-100 text-blue-600 shadow-sm">
            <TbArrowsTransferDown size={22} />
          </div>
          <div>
            <PageTitle>การจัดการโอนย้ายรถและการรับเข้าสาขา</PageTitle>
          </div>
        </div>

        <SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          <FeatureCard 
            icon={FaPlus} 
            title="สร้างใบโอนใหม่" 
            description="เปิดเอกสารบันทึกการโอนย้ายรถข้ามไปสาขาอื่น" 
            variant="accent"
            onClick={onNew} 
          />
          <FeatureCard 
            icon={TbBuildingWarehouse} 
            title="โอนย้ายคลัง" 
            description="โอนย้ายรถระหว่างคลังภายในสาขาเดียวกัน" 
            onClick={onNavigateWarehouse} 
          />
          <FeatureCard 
            icon={TbShieldCheck} 
            title="อนุมัติโอนย้าย" 
            description="ตรวจสอบและอนุมัติเอกสารโอนย้ายทั้งหมด" 
            onClick={onNavigateApproval} 
          />
          <FeatureCard 
            icon={TbPackageImport} 
            title="รับรถโอนย้าย" 
            description="บันทึกรับรถที่โอนย้ายมาจากสาขาอื่นเข้าคลัง" 
            onClick={onNavigateReceiving} 
          />
          <FeatureCard 
            icon={TbHistory} 
            title="สอบถามรายคัน" 
            description="ค้นหาประวัติการเคลื่อนย้ายรถด้วยเลขตัวถัง" 
            onClick={onOpenInquiry} 
          />
        </div>
      </section>

      <TransferSummaryCards items={savedItems} statusFilter={statusFilter} setStatusFilter={setStatusFilter} />

      <TransferHistoryTable
        items={paginatedHistory} searchTerm={historySearchTerm} setSearchTerm={setHistorySearchTerm}
        dateFilterVal={dateFilterVal} setDateFilterVal={setDateFilterVal}
        branches={branches} warehouses={warehouses}
        currentPage={currentPage} pageSize={pageSize}
        onPageChange={setCurrentPage} onPageSizeChange={s => { setPageSize(s); setCurrentPage(1); }}
        onRowClick={onRowClick}
      />
      <ScrollToTop />

    </div>
  );
};

export default TransferDashboard;
