import { FaPlus } from 'react-icons/fa6';
<<<<<<< HEAD:frontend/src/features/stock/stock-transfer/components/TransferDashboard.tsx
import { TbArrowsTransferDown, TbShieldCheck, TbBuildingWarehouse, TbPackageImport } from 'react-icons/tb';
import { ScrollToTop, ActionSpeedDial } from '../../components';
import { Alert } from '@/utils/sweetalert';
import TransferSummaryCards from './TransferSummaryCards';
import TransferHistoryTable from './TransferHistoryTable';
import type { StockTransferItem } from '../types';
import type { StockBranch } from '../../stock-branch/types';
import type { StockWarehouse } from '../../stock-warehouse/types';
=======
import { TbArrowsTransferDown, TbShieldCheck, TbBuildingWarehouse, TbPackageImport, TbHistory } from 'react-icons/tb';
import { ScrollToTop } from '@/features/stock/components';
import TransferSummaryCards from './TransferSummaryCards';
import TransferHistoryTable from './TransferHistoryTable';
import type { StockTransferItem } from '../types';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/tf/stock-transfer/components/TransferDashboard.tsx

interface QuickActionCardProps {
  icon: React.ElementType;
  title: string;
  desc: string;
  onClick: () => void;
}

const QuickActionCard = ({ icon: Icon, title, desc, onClick }: QuickActionCardProps) => (
  <button onClick={onClick} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm">
    <div className="flex items-center gap-3 mb-3">
      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600"><Icon size={18} /></div>
      <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">{title}</p>
    </div>
    <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">{desc}</p>
  </button>
);

interface TransferDashboardProps {
  savedItems: StockTransferItem[];
  paginatedHistory: StockTransferItem[];
  filteredHistory: StockTransferItem[];
  branches: StockBranch[];
  warehouses: StockWarehouse[];
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  historySearchTerm: string;
  setHistorySearchTerm: (v: string) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (s: number) => void;
  userName: string;
  onNew: () => void;
  onRowClick: (item: StockTransferItem) => void;
  onNavigateWarehouse: () => void;
  onNavigateApproval: () => void;
  onNavigateReceiving: () => void;
}

const TransferDashboard = ({
  savedItems, paginatedHistory, filteredHistory,
  branches, warehouses, statusFilter, setStatusFilter,
  historySearchTerm, setHistorySearchTerm,
  currentPage, setCurrentPage, pageSize, setPageSize,
  userName, onNew, onRowClick,
  onNavigateWarehouse, onNavigateApproval, onNavigateReceiving,
}: TransferDashboardProps) => {
  return (
    <div className="space-y-6 p-8">
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm"><TbArrowsTransferDown size={32} /></div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">การจัดการโอนย้ายรถออกจากสาขา</h1>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 tracking-tight mb-4 px-1">รายการบันทึกด่วน</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <QuickActionCard icon={FaPlus} title="สร้างใบโอนใหม่" desc="เปิดเอกสารบันทึกการโอนย้ายรถข้ามไปสาขาอื่น" onClick={onNew} />
            <QuickActionCard icon={TbBuildingWarehouse} title="โอนย้ายคลัง" desc="โอนย้ายรถระหว่างคลังภายในสาขาเดียวกัน" onClick={onNavigateWarehouse} />
            <QuickActionCard icon={TbShieldCheck} title="อนุมัติโอนย้าย" desc="ตรวจสอบและอนุมัติเอกสารโอนย้ายทั้งหมด" onClick={onNavigateApproval} />
            <QuickActionCard icon={TbPackageImport} title="รับรถโอนย้าย" desc="บันทึกรับรถที่โอนย้ายมาจากสาขาอื่นเข้าคลัง" onClick={onNavigateReceiving} />
          </div>
        </div>
      </section>

      <TransferSummaryCards items={savedItems} statusFilter={statusFilter} setStatusFilter={setStatusFilter} userName={userName} />

      <TransferHistoryTable
        items={paginatedHistory} searchTerm={historySearchTerm} setSearchTerm={setHistorySearchTerm}
        branches={branches} warehouses={warehouses}
        currentPage={currentPage} pageSize={pageSize}
        onPageChange={setCurrentPage} onPageSizeChange={s => { setPageSize(s); setCurrentPage(1); }}
        userName={userName} onRowClick={onRowClick}
      />
      <ScrollToTop />
      <ActionSpeedDial actions={['transfer_form']} onAction={action => { if (action === 'transfer_form') Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'); }} />
    </div>
  );
};

export default TransferDashboard;
