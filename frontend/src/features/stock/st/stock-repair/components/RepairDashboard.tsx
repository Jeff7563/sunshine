import { FaPlus, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbTools } from 'react-icons/tb';
import { SummaryCard, SearchBar, FeatureCard, InquiryButton } from '@/components';
import type { DateFilterValue } from '@/components';
import type { StockRepairItem } from '../types';
import RepairMainTable from './RepairMainTable';

interface RepairDashboardProps {
  items: StockRepairItem[];
  paginatedItems: StockRepairItem[];
  totalItems: number;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  statusFilter: 'all' | 'recorded' | 'pending' | 'cancelled';
  setStatusFilter: (v: 'all' | 'recorded' | 'pending' | 'cancelled') => void;
  dateFilterVal: DateFilterValue;
  setDateFilterVal: (v: DateFilterValue) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (s: number) => void;
  onNew: () => void;
  onEdit: (item: StockRepairItem) => void;
  onRequestCancel: (id: number) => void;
  onOpenInquiry: () => void;
}

const RepairDashboard = ({
  items, paginatedItems, totalItems,
  searchTerm, setSearchTerm, statusFilter, setStatusFilter,
  dateFilterVal, setDateFilterVal,
  currentPage, setCurrentPage, pageSize, setPageSize,
  onNew, onEdit, onRequestCancel, onOpenInquiry,
}: RepairDashboardProps) => {
  return (
    <div className="space-y-6 p-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm"><TbTools size={32} /></div>
        <h1 className="text-2xl font-bold text-gray-950 tracking-tight">การจัดการต้นทุนและประวัติงานซ่อม</h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <FeatureCard
          title="บันทึกงานซ่อมใหม่"
          description="เปิด JOB ใหม่และระบุรายการอะไหล่ที่ใช้สำหรับรถแต่ละคัน (Key-in หรือ Import Excel)"
          icon={FaPlus}
          onClick={onNew}
          color="orange"
        />
        <FeatureCard
          title="สอบถามรายการซ่อมแต่ละคัน"
          description="ค้นหาประวัติการซ่อมและเบิกอะไหล่แยกตามหมายเลขตัวถัง"
          icon={FaMagnifyingGlass}
          onClick={onOpenInquiry}
          color="orange"
        />
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <SummaryCard icon={TbTools} label="จำนวนงานซ่อมทั้งหมด" value={(items || []).length} unit="รายการ" color="orange" isActive={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
        <SummaryCard icon={TbTools} label="งานซ่อมที่เสร็จสิ้น" value={(items || []).filter(i => i.current_status === 'completed').length} unit="รายการ" color="emerald" isActive={statusFilter === 'recorded'} onClick={() => setStatusFilter('recorded')} />
        <SummaryCard icon={TbTools} label="งานซ่อมรอดำเนินการ" value={(items || []).filter(i => i.current_status === 'pending').length} unit="รายการ" color="amber" isActive={statusFilter === 'pending'} onClick={() => setStatusFilter('pending')} />
        <SummaryCard icon={TbTools} label="รายการที่ยกเลิก" value={(items || []).filter(i => i.current_status === 'cancelled').length} unit="รายการ" color="rose" isActive={statusFilter === 'cancelled'} onClick={() => setStatusFilter('cancelled')} />
      </section>

      <RepairMainTable
        title="ประวัติงานซ่อมและเบิกอะไหล่"
        subtitle="ประวัติการบันทึกรายการรายวัน"
        icon={TbTools}
        dateFilter={{
          value: dateFilterVal,
          onChange: setDateFilterVal,
          label: 'กรองวันที่'
        }}
        headerActions={
          <>
            <InquiryButton title="สอบถามรายการซ่อม" columns={[{ key: 'job_no', label: 'เลขที่ JOB' }, { key: 'chassis_no', label: 'เลขตัวถัง' }, { key: 'license_plate', label: 'ทะเบียน' }]} data={items} onSelect={onEdit} />
            <div className="w-px h-8 bg-gray-800" />
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลข JOB, เลขตัวถัง..." />
          </>
        }
        paginatedItems={paginatedItems}
        onEdit={onEdit}
        onCancelRequest={(id: number, _reason?: string) => onRequestCancel(id)}
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

    </div>
  );
};

export default RepairDashboard;
