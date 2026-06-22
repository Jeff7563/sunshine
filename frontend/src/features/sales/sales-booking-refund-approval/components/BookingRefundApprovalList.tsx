import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '@/components/data-display';
import { PageTitle, BodyText } from '@/components/data-display/Typography';
import { TbChecklist, TbPhoto, TbCheck, TbX, TbEdit, TbFileDescription, TbArrowLeft, TbCash, TbBuildingBank, TbRefresh, TbList, TbLayoutGrid, TbSearch } from 'react-icons/tb';
import { BookingRefund, RefundStatus } from '../mocks/booking-refund.mock';
import { SegmentedControl } from '@/components/forms';
import { ApprovalDetailModal } from './ApprovalDetailModal';
import { EvidenceImageViewerModal } from './EvidenceImageViewerModal';
import { useBookingRefundParameters } from '@/features/parameters/setup-sell/booking-refund-parameters';
import { StickyFormHeader, StepFormLayout } from '@/components/layout';

interface BookingRefundApprovalListProps {
  filteredItems: BookingRefund[];
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: any) => void;
  onApprove: (id: string, newStatus: RefundStatus, remarks?: string) => void;
}

export const BookingRefundApprovalList: React.FC<BookingRefundApprovalListProps> = ({
  filteredItems,
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  onApprove,
}) => {
  const navigate = useNavigate();
  const [viewImageItem, setViewImageItem] = useState<{item: BookingRefund, initialKey: string} | null>(null);
  const [selectedItem, setSelectedItem] = useState<BookingRefund | null>(null);
  const [pendingSelection, setPendingSelection] = useState<Record<string, { status?: RefundStatus }>>({});
  const { statusOptions } = useBookingRefundParameters();
  const [viewMode, setViewMode] = useState<'rows' | 'cards'>('rows');

  const handleViewImages = (item: BookingRefund) => {
    // In a real app, this would open a modal to view all evidence images.
    // We'll just alert for now.
    alert(`มีรูปแนบทั้งหมด: ${Object.keys(item.evidence_images || {}).length} รูป`);
  };

  const handleApproveFromModal = (id: string, status: RefundStatus, remarks?: string) => {
    onApprove(id, status, remarks);
    setSelectedItem(null);
  };

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="อนุมัติคืนเงินมัดจำ"
          icon={TbChecklist}
          onBack={() => navigate('/sales/booking-refund')}
          isNew={false}
          leftActions={null}
        />
      }
      steps={[]}
      tools={null}
    >
      <div className="flex-1 bg-white rounded-[2rem] shadow-sm border border-zinc-200 flex flex-col min-w-0 relative min-h-[calc(100vh-140px)]">
        <div className="p-6 h-full flex flex-col gap-6">

        {/* ── Top Actions: Search, Filter, View Toggle ── */}
        <div className="flex items-center justify-between shrink-0 bg-gray-50/50 p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="ค้นหาเลขที่ใบคืน, ชื่อลูกค้า..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-sm"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <TbSearch className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl p-1 shadow-inner gap-1">
            {[
              { label: 'ทั้งหมด', value: 'all' },
              { label: 'รออนุมัติ', value: 'pending' },
              { label: 'อนุมัติแล้ว', value: 'approved' },
              { label: 'ไม่อนุมัติ', value: 'rejected' },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                  statusFilter === opt.value
                    ? 'bg-white text-primary-600 shadow-sm border border-gray-200'
                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100 border border-transparent'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <SegmentedControl
            options={[
              { label: <div className="flex items-center gap-2"><TbList size={16} /> แถว</div>, value: 'rows' },
              { label: <div className="flex items-center gap-2"><TbLayoutGrid size={16} /> การ์ด</div>, value: 'cards' }
            ]}
            value={viewMode}
            onChange={(val) => setViewMode(val as 'rows' | 'cards')}
          />
          </div>
        </div>

        {/* ── Content Area ── */}
        <div className="flex-1 overflow-y-auto min-h-0 pb-8">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-white rounded-2xl border border-gray-200">
            <TbChecklist size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">ไม่มีรายการอนุมัติ</p>
          </div>
        ) : (
          <>
            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div key={item.id} className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/40 overflow-hidden flex flex-col transition-all hover:shadow-2xl hover:shadow-gray-200/50">
                
                {/* Card Header */}
                <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-white">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">เลขที่ใบคืนมัดจำ</span>
                    <span className="text-base font-semibold text-gray-900 tracking-tight">{item.refund_no}</span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col gap-5">
                  {/* Row 1: Basic Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <BodyText className="text-xs font-medium text-gray-400 mb-1">วันที่คืนมัดจำ</BodyText>
                      <BodyText className="text-sm font-medium text-gray-800">
                        {item.refund_date ? item.refund_date.split('-').reverse().join('/') : '-'}
                      </BodyText>
                    </div>
                    <div>
                      <BodyText className="text-xs font-medium text-gray-400 mb-1">สาขาที่คืนเงิน</BodyText>
                      <BodyText className="text-sm font-medium text-gray-800">{item.refund_branch}</BodyText>
                    </div>
                  </div>

                  {/* Row 2: Customer */}
                  <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-50">
                    <BodyText className="text-xs font-medium text-blue-400 mb-1">ข้อมูลลูกค้า</BodyText>
                    <BodyText className="text-sm font-medium text-blue-900">{item.customer_code} — {item.customer_name}</BodyText>
                  </div>

                  {/* Row 3: Financials */}
                  <div className="grid grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-gray-100">
                    <div className="col-span-3 flex justify-between items-center mb-1">
                      <BodyText as="span" className="text-xs font-medium text-gray-400 uppercase tracking-widest">คืนเงินโดย</BodyText>
                      <BodyText as="span" className="text-sm font-medium text-gray-700 bg-white px-2 py-0.5 rounded-md shadow-sm border border-gray-100 flex items-center gap-1.5">
                        {item.refund_method === 'cash' ? <><TbCash className="text-primary-500" size={16} /> เงินสด</> : <><TbBuildingBank className="text-blue-500" size={16} /> เงินโอน</>}
                      </BodyText>
                    </div>
                    <div className="col-span-1">
                      <BodyText className="text-xs font-medium text-gray-400 mb-0.5">ยอดมัดจำเดิม</BodyText>
                      <BodyText className="text-sm font-medium text-gray-700">฿{item.original_deposit_amount.toLocaleString()}</BodyText>
                    </div>
                    <div className="col-span-1 border-l pl-3">
                      <BodyText className="text-xs font-medium text-gray-400 mb-0.5">ส่วนต่าง</BodyText>
                      <BodyText className="text-sm font-medium text-gray-700">฿{item.difference_amount.toLocaleString()}</BodyText>
                    </div>
                    <div className="col-span-1 border-l pl-3">
                      <BodyText className="text-xs font-medium text-primary-500 mb-0.5">ยอดคืนลูกค้า</BodyText>
                      <BodyText className="text-base font-medium text-primary-600">฿{item.refund_amount.toLocaleString()}</BodyText>
                    </div>
                  </div>

                  {/* Row 4: Reasons & Remarks */}
                  <div className="space-y-3">
                    <div>
                      <BodyText className="text-xs font-medium text-gray-400 mb-1">สาเหตุที่ลดหนี้</BodyText>
                      <BodyText className="text-sm font-medium text-gray-800 bg-white px-3 py-2 rounded-lg border border-gray-100">
                        <span className="font-bold text-gray-900 mr-2">{item.credit_note_reason}</span> 
                        {item.credit_note_details}
                      </BodyText>
                    </div>
                    
                    <div className="flex gap-4">
                      <div className="flex-1">
                        <BodyText className="text-xs font-medium text-gray-400 mb-1">ผู้บันทึก</BodyText>
                        <BodyText className="text-sm font-medium text-gray-700">{item.recorder_name}</BodyText>
                      </div>
                      <div className="flex-1">
                        <BodyText className="text-xs font-medium text-gray-400 mb-1">รูปแนบหลักฐาน ({Object.keys(item.evidence_images || {}).length})</BodyText>
                        <div className="flex gap-2 mt-1">
                          {Object.entries(item.evidence_images || {}).map(([key, url]) => (
                            <div 
                              key={key} 
                              onClick={() => setViewImageItem({ item, initialKey: key })}
                              className="w-12 h-12 rounded-lg border border-gray-200 overflow-hidden shrink-0 cursor-pointer hover:border-blue-400 hover:shadow-md transition-all group relative bg-gray-50 flex items-center justify-center"
                              title={key}
                            >
                              <img src={url} alt={key} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <TbPhoto className="text-white w-5 h-5" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {item.remarks && (
                      <div>
                        <BodyText className="text-xs font-medium text-gray-400 mb-1">หมายเหตุ</BodyText>
                        <BodyText className="text-xs font-medium text-gray-600 italic bg-amber-50/50 p-2 rounded-lg border border-amber-100/50">
                          {item.remarks}
                        </BodyText>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer Actions */}
                {item.status === 'pending' && (
                  <div className="p-4 bg-white border-t border-gray-100 flex flex-col gap-3 shrink-0">
                    <div className="grid gap-3 sm:grid-cols-1">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">เลือกสถานะ</label>
                        <select
                          value={pendingSelection[item.id]?.status ?? ''}
                          onChange={(e) => setPendingSelection(prev => ({
                            ...prev,
                            [item.id]: { ...prev[item.id], status: e.target.value as RefundStatus }
                          }))}
                          className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-primary-400 focus:border-primary-400 font-normal text-gray-700 shadow-sm"
                        >
                          <option value="" disabled>เลือกสถานะ...</option>
                          {statusOptions.map((status) => (
                            <option key={status.id} value={status.status_code}>{status.status_name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        disabled={!pendingSelection[item.id]?.status}
                        onClick={() => {
                          const selection = pendingSelection[item.id];
                          if (selection?.status) {
                            onApprove(item.id, selection.status);
                            setPendingSelection(prev => { const n = { ...prev }; delete n[item.id]; return n; });
                          }
                        }}
                        className="px-4 py-2 h-10 text-sm font-bold text-white bg-primary-500 hover:bg-primary-600 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed rounded-xl transition-all shadow-sm flex items-center gap-1.5"
                      >
                        <TbCheck size={16} /> ยืนยัน
                      </button>
                    </div>
                  </div>
                )}
                {item.status !== 'pending' && (
                  <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <TbChecklist size={16} /> ตรวจสอบเรียบร้อยแล้ว
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 border-r border-gray-200">เลขที่ใบเสร็จ</th>
                      <th className="px-6 py-4 border-r border-gray-200">ลูกค้า</th>
                      <th className="px-6 py-4 border-r border-gray-200">สถานะ</th>
                      <th className="px-6 py-4 text-right">ยอดคืน</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredItems.map(item => (
                      <tr 
                        key={item.id} 
                        className="hover:bg-blue-50/50 cursor-pointer transition-colors"
                        onClick={() => setSelectedItem(item)}
                      >
                        <td className="px-6 py-4 font-medium text-gray-900 border-r border-gray-200">{item.refund_no}</td>
                        <td className="px-6 py-4 border-r border-gray-200">{item.customer_name}</td>
                        <td className="px-6 py-4 border-r border-gray-200"><StatusBadge status={item.status} /></td>
                        <td className="px-6 py-4 text-right font-semibold text-primary-600">฿{item.refund_amount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
        </div>
      </div>
      </div>
      
      <ApprovalDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onApprove={handleApproveFromModal}
      />

      <EvidenceImageViewerModal 
        item={viewImageItem?.item || null} 
        initialImageKey={viewImageItem?.initialKey} 
        onClose={() => setViewImageItem(null)} 
      />
    </StepFormLayout>
  );
};
