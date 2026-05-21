import { useState } from 'react';
import { FaPencil } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbCalendarSearch, TbBan, TbReceiptTax, TbSearch } from 'react-icons/tb';
<<<<<<< HEAD:frontend/src/features/stock/stock-receive/components/ReceiveDashboard.tsx
import { SummaryCard, SearchBar, DashboardMainTable, InquiryButton, ActionSpeedDial } from '@/components';
import { VoidModal } from '../../components';
import { formatDate } from '../../utils/formatDate';
=======
import { SummaryCard, SearchBar, DashboardMainTable, InquiryButton, FeatureCard, StatusBadge, PageTitle, SectionTitle, DateFilterValue } from '@/components';
import { VoidModal } from '@/features/stock/components';
import { formatDate } from '@/features/stock/utils/formatDate';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/pd/stock-receive/components/ReceiveDashboard.tsx
import { Alert } from '@/utils/sweetalert';
import type { StockReceiveItem } from '../types';

interface ReceiveDashboardProps {
  items: StockReceiveItem[];
  filteredItems: StockReceiveItem[];
  paginatedItems: StockReceiveItem[];
  totalVehicles: number;
  inquiryRows: StockReceiveItem[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  dateFilterVal: DateFilterValue;
  setDateFilterVal: (v: DateFilterValue) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (s: number) => void;
  onNew: () => void;
  onEdit: (item: StockReceiveItem) => void;
  onDelete: (id: number) => void;
  onCancelRequest: (id: number, reason: string) => void;
  onOpenRetro: () => void;
  userName: string;
}

// ใช้ StatusBadge component แทน local statusBadge function
const statusBadge = (status: string) => (
  <StatusBadge status={status === 'received' ? 'completed' : status === 'pending' ? 'pending' : 'cancelled'} />
);

const ReceiveDashboard = ({
  items, filteredItems, paginatedItems, totalVehicles,
  inquiryRows, searchTerm, setSearchTerm,
  statusFilter, setStatusFilter,
  dateFilterVal, setDateFilterVal,
  currentPage, setCurrentPage, pageSize, setPageSize,
  onNew, onEdit, onDelete, onCancelRequest, onOpenRetro, userName,
}: ReceiveDashboardProps) => {

  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [itemToVoid, setItemToVoid] = useState<StockReceiveItem | null>(null);

  const handleCancelClick = (e: React.MouseEvent, item: StockReceiveItem) => {
    e.stopPropagation();
    
    if (item.status === 'cancelled') {
      Alert.confirm('ลบรายการถาวร?', 'คุณต้องการลบรายการที่ยกเลิกแล้วออกจากระบบ?').then(r => { if (r.isConfirmed) onDelete(item.id); });
      return;
    }
    
    // ป้องกันการยกเลิกถ้ารถถูกขายแล้ว
    // หมายเหตุ: item.status === 'received' คือสถานะขายแล้ว
    if (item.status === 'received') {
      Alert.error('ไม่สามารถยกเลิกได้', 'เอกสารนี้ถูกดำเนินการขายไปแล้ว ไม่สามารถยกเลิกได้');
      return;
    }

    setItemToVoid(item);
    setVoidModalOpen(true);
  };

  return (
    <div className="space-y-6 p-8">
      {/* ── Feature Menu Section ─────────────────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
            <TbBuildingWarehouse size={22} />
          </div>
          <div>
            <PageTitle>การจัดการสต็อกและบิลรับรถเข้าพอร์ต</PageTitle>
          </div>
        </div>

        <SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <FeatureCard
            icon={TbBuildingWarehouse}
            title="บันทึกรับรถเข้าสต็อก"
            description="ลงทะเบียนรับรถใหม่เข้าสู่ระบบ พร้อมจัดเก็บประวัติแยกตามดีลเลอร์"
            variant="accent"
            onClick={onNew}
          />
          <FeatureCard
            icon={TbReceiptTax}
            title="ใบกำกับภาษีย้อนหลัง"
            description="บันทึกข้อมูลภาษีซื้อย้อนหลังสำหรับรถที่รับเข้าคลังไปแล้ว"
            variant="accent"
            onClick={onOpenRetro}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <SummaryCard icon={TbBuildingWarehouse} label="รถใหม่ในสต็อก" value={totalVehicles} unit="คัน" color="orange" isActive={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
        <SummaryCard icon={TbFileDescription} label="บิลรับรถทั้งหมด" value={items.length} unit="บิล" color="blue" isActive={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
        <SummaryCard icon={TbCalendarSearch} label="ยืนยันการรับแล้ว" value={items.filter(i => i.status === 'received').length} unit="บิล" color="emerald" isActive={statusFilter === 'received'} onClick={() => setStatusFilter('received')} />
        <SummaryCard icon={TbBan} label="ยกเลิกรายการ" value={items.filter(i => i.status === 'cancelled').length} unit="บิล" color="red" isActive={statusFilter === 'cancelled'} onClick={() => setStatusFilter('cancelled')} />
      </section>

      <DashboardMainTable
        title="รายงานการรับสินค้า"
        subtitle={`Total: ${items.length} Receipts | ${totalVehicles} Vehicles`}
        icon={TbFileDescription}
        dateFilter={{
          value: dateFilterVal,
          onChange: setDateFilterVal,
          label: 'กรองวันที่'
        }}
        headerActions={
          <>
            <InquiryButton
              title="สอบถามใบรับรถเข้าสต็อก"
              columns={[
                { key: 'receive_id', label: 'เลขที่ใบรับ' },
                { key: 'transfer_no', label: 'เลขที่แจ้งย้าย' },
                { key: 'receive_date_display', label: 'วันที่รับ' },
                { key: 'creditor_name', label: 'รายชื่อผู้จำหน่าย' },
                { key: 'delivery_no', label: 'เลขที่ใบส่ง' },
                { key: 'vehicle_count_display', label: 'จำนวนรถ' }
              ]}
              data={inquiryRows}
              onSelect={onEdit}
            />
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขรับ, เลขเครื่อง..." />
          </>
        }
        data={paginatedItems}
        onRowClick={(item: StockReceiveItem) => {
          onEdit(item);
        }}
        rowClassName={(item: StockReceiveItem) => 
          item.status === 'cancelled' 
            ? 'border-l-4 border-l-red-500 bg-red-50/10 opacity-70 grayscale-[0.2]' 
            : ''
        }
        columns={[
          { header: 'เลขที่ใบรับ', key: 'receive_id', width: '15%', render: (item) => <span className={`text-sm font-semibold tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-orange-600'}`}>{item.receive_id}</span> },
          { header: 'วันที่รับ', key: 'receive_date', width: '15%', render: (item) => <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">{formatDate(item.receive_date)}</span> },
          { header: 'เลขที่ใบส่ง', key: 'delivery_no', width: '15%', render: (item) => <span className="text-sm font-semibold text-gray-950 whitespace-nowrap">{item.delivery_no || '-'}</span> },
          { header: 'ผู้จำหน่าย', width: '25%', render: (item) => <span className="text-sm font-semibold text-gray-950 uppercase truncate max-w-[300px]" title={item.creditor_name}>{item.creditor_name}</span> },
          { header: 'จำนวนรถ', align: 'center', width: '10%', render: (item) => <span className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-semibold border border-gray-200 shadow-sm whitespace-nowrap">{(item.vehicles || []).length} คัน</span> },
          { header: 'สถานะ', align: 'center', width: '10%', render: (item) => statusBadge(item.status) },
          {
            header: 'เครื่องมือ', align: 'center', width: '10%',
            render: (item) => (
              <div className="flex justify-center gap-2 transition-all">
                <button 
                  onClick={e => { e.stopPropagation(); onEdit(item); }} 
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${
                    item.status !== 'pending' 
                      ? 'bg-slate-900 border-slate-900 text-white hover:bg-slate-700 hover:border-slate-700 shadow-md' 
                      : 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
                  }`}
                  title={item.status !== 'pending' ? 'ดูรายละเอียด (บันทึกแล้ว)' : 'แก้ไขรายการ'}
                >
                  {item.status !== 'pending' ? (
                    <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  ) : (
                    <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  )}
                </button>
                
                {item.status !== 'cancelled' && (
                  <button 
                    onClick={e => handleCancelClick(e, item)} 
                    className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-gray-100 bg-white text-gray-400 hover:border-orange-400 hover:text-orange-500 hover:bg-orange-50 hover:shadow-lg transition-all group/btn"
                    title="ยกเลิกรายการ"
                  >
                    <TbBan className="w-[1.125rem] h-[1.125rem] group-hover/btn:scale-110 transition-transform" />
                  </button>
                )}
              </div>
            )
          }
        ]}
        pagination={{ currentPage, totalItems: filteredItems.length, pageSize, onPageChange: setCurrentPage, onPageSizeChange: s => { setPageSize(s); setCurrentPage(1); } }}
      />
      <ActionSpeedDial actions={['print_form']} onAction={action => { if (action === 'print_form') Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'); }} />

      <VoidModal
        open={voidModalOpen}
        onClose={() => setVoidModalOpen(false)}
        onConfirm={(reason) => {
          if (itemToVoid) {
            onCancelRequest(itemToVoid.id, reason);
            setVoidModalOpen(false);
          }
        }}
        docNo={itemToVoid?.receive_id || '-'}
        docType="ใบรับรถเข้าสต็อก"
        title="ยกเลิกใบรับสินค้า"
        requestedBy={userName}
        voidDate={formatDate(new Date())}
      />
    </div>
  );
};

export default ReceiveDashboard;
