import { useState } from 'react';
import { FaPencil } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbCalendarSearch, TbBan, TbReceiptTax, TbSearch } from 'react-icons/tb';
import { SummaryCard, SearchBar, DashboardMainTable, InquiryButton, FeatureCard, StatusBadge, PageTitle, DateFilterValue } from '@/components';
import { VoidModal } from '@/features/stock/components';
import { formatDate } from '@/features/stock/utils/formatDate';
import { Alert } from '@/utils/sweetalert';
import type { StockReceiveItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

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

const getBadgeStatus = (status: string) => {
  if (status === 'received') return 'completed';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

const statusBadge = (status: string) => (
  <StatusBadge status={getBadgeStatus(status)} />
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

    // ป้องกันการยกเลิกถ้ารถถูกขายไปแล้วจริงๆ (เช็กจากเลขสัญญาในตัวรถ)
    const hasSoldVehicle = (item.vehicles || []).some(v => !!v.contract_no);
    if (hasSoldVehicle) {
      Alert.error('ไม่สามารถยกเลิกได้', 'ใบรับรถนี้มีรถบางคันที่ถูกเปิดสัญญาขายไปแล้ว จึงไม่สามารถยกเลิกได้');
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
          <div className="p-2.5 bg-primary-50 rounded-lg border border-primary-100 text-primary-500 shadow-sm">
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
            ? 'bg-red-50/10 opacity-70 grayscale-[0.2]' 
            : ''
        }
        columns={[
          { header: 'เลขที่ใบรับ', key: 'receive_id', width: '15%', render: (item) => <BodyText as="span" className={`text-sm font-semibold tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}>{item.receive_id}</BodyText> },
          { header: 'วันที่รับ', key: 'receive_date', width: '15%', render: (item) => <BodyText as="span" className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">{formatDate(item.receive_date)}</BodyText> },
          { header: 'เลขที่ใบส่ง', key: 'delivery_no', width: '15%', render: (item) => <BodyText as="span" className="text-sm font-semibold text-gray-950 whitespace-nowrap">{item.delivery_no || '-'}</BodyText> },
          { header: 'ผู้จำหน่าย', width: '25%', render: (item) => <BodyText as="span" className="text-sm font-semibold text-gray-950 uppercase truncate max-w-[300px]" title={item.creditor_name}>{item.creditor_name}</BodyText> },
          { header: 'จำนวนรถ', align: 'center', width: '10%', render: (item) => <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-semibold border border-gray-200 shadow-sm whitespace-nowrap">{(item.vehicles || []).length} คัน</BodyText> },
          { header: 'สถานะ', align: 'center', width: '10%', render: (item) => statusBadge(item.status) },
          {
            header: 'เครื่องมือ', align: 'center', width: '10%',
            render: (item) => (
              <div className="flex justify-center gap-2 transition-all">
                <button 
                  onClick={e => { e.stopPropagation(); onEdit(item); }} 
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${
                    item.status === 'pending' 
                      ? 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
                      : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-700 hover:border-slate-700 shadow-md' 
                  }`}
                  title={item.status === 'pending' ? 'แก้ไขรายการ' : 'ดูรายละเอียด (บันทึกแล้ว)'}
                >
                  {item.status === 'pending' ? (
                    <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  ) : (
                    <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  )}
                </button>

                {item.status !== 'cancelled' && (
                  <button 
                    onClick={e => handleCancelClick(e, item)} 
                    className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-gray-100 bg-white text-gray-400 hover:border-primary-400 hover:text-primary-500 hover:bg-primary-50 hover:shadow-lg transition-all group/btn"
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
