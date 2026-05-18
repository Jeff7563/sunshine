import { useState } from 'react';
import { FaPencil } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbCalendarSearch, TbBan, TbReceiptTax, TbSearch } from 'react-icons/tb';
import { SummaryCard, SearchBar, DashboardMainTable, InquiryButton, ActionSpeedDial } from '@/components';
import { VoidModal } from '../../components';
import { formatDate } from '../../utils/formatDate';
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

const statusBadge = (status: string) => {
  const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase tracking-widest shadow-sm border whitespace-nowrap";
  switch (status) {
    case 'received': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200`}>✓ รับสินค้าแล้ว</span>;
    case 'pending': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>◷ รอดำเนินการ</span>;
    case 'cancelled': return <span className={`${base} bg-red-50 text-red-500 border-red-200`}>✕ ยกเลิกรายการ</span>;
    default: return null;
  }
};

const ReceiveDashboard = ({
  items, filteredItems, paginatedItems, totalVehicles,
  inquiryRows, searchTerm, setSearchTerm,
  statusFilter, setStatusFilter,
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
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
              <TbBuildingWarehouse size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">การจัดการสต็อกและบิลรับรถเข้าพอร์ต</h1>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 tracking-tight mb-4 px-1">รายการบันทึกด่วน</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <button onClick={onNew} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                  <TbBuildingWarehouse size={36} />
                </div>
                <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">บันทึกรับรถเข้าสต็อก</p>
              </div>
              <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ลงทะเบียนรับรถใหม่เข้าสู่ระบบ พร้อมจัดเก็บประวัติแยกตามดีลเลอร์</p>
            </button>
            <button onClick={onOpenRetro} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                  <TbReceiptTax size={18} />
                </div>
                <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">ใบกำกับภาษีย้อนหลัง</p>
              </div>
              <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">บันทึกข้อมูลภาษีซื้อย้อนหลังสำหรับรถที่รับเข้าคลังไปแล้ว</p>
            </button>
          </div>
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
              data={inquiryRows} onSelect={onEdit}
            />
            <div className="w-px h-8 bg-gray-800" />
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
