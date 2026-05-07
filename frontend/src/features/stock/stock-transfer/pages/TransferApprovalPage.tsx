import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbShieldCheck, TbX, TbFolder, TbArrowLeft } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { StickyFormHeader, ActionSpeedDial, ScrollToTop, VoidModal } from '../../components';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import type { TransferApprovalVehicle, TransferApprovalItem } from '../types';

import ApprovalReviewHeader from '../components/ApprovalReviewHeader';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferApprovalItem = {
  id: 0,
  approval_no: '', transfer_date: '', receive_date: '', transfer_no: '',
  dispatch_branch_id: 0, receiving_branch_id: 0, to_warehouse_id: 0,
  sender_staff_id: '', from_warehouse_id: 0,
  vehicles: [], created_by: '', created_date: today
};

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch { return dateStr; }
};

const TransferApprovalPage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';

  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { items: savedItems, updateItem } = useStockTransfer();
  const [formData, setFormData] = useState<any>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [voidModalOpen, setVoidModalOpen] = useState(false);

  const pendingApprovals = savedItems.filter(i => i.status === 'pending');

  const handleSelect = (item: any) => {
    setFormData({ ...item, approval_no: `APP-${today.replace(/-/g, '').slice(2)}-${item.id}` });
    setVehicles(item.vehicles || []);
    setViewMode('form');
  };

  const handleApprove = async () => {
    const unapprovedVehicles = vehicles.filter(v => !v.approved_status);
    if (unapprovedVehicles.length > 0) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุผลการอนุมัติ (อนุมัติ/ปฏิเสธ) ให้ครบทุกคันก่อนบันทึก');
      return;
    }

    const result = await Alert.confirm('ยืนยันการอนุมัติ', `คุณต้องการอนุมัติเอกสารเลขที่ ${formData.transfer_no} หรือไม่?`, 'question');
    if (result.isConfirmed) {
      await approveItem(formData.id, userName || 'ADMIN', vehicles);
      Alert.success('ดำเนินการอนุมัติสำเร็จ');
      setViewMode('list');
    }
  };

  const handleReject = () => {
    setVoidModalOpen(true);
  };

  if (viewMode === 'list') {
    return (
      <div className="p-8 space-y-8 h-full bg-gray-50/20 overflow-auto">
        <section className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 relative overflow-hidden group max-w-[1400px] mx-auto min-h-[600px]">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-50/30 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-5">
                <div className="p-4 bg-orange-50 text-orange-500 rounded-2xl border border-orange-100 shadow-sm"><TbShieldCheck size={36} /></div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-950 tracking-tight">รายการรออนุมัติโอนย้าย</h1>
                </div>
              </div>
              <button 
                onClick={() => navigate('/stock/transfer')}
                className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-600 rounded-2xl font-bold hover:bg-gray-50 transition-all shadow-sm"
              >
                <TbArrowLeft size={20} /> ย้อนกลับ
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <SummarySmallCard label="รายการรออนุมัติ" value={pendingApprovals.length} />
              <SummarySmallCard label="ประมวลผลวันนี้" value={0} />
              <SummarySmallCard label="ปฏิเสธวันนี้" value={0} />
            </div>

            <div className="rounded-[2rem] border border-gray-100 overflow-hidden shadow-inner bg-white group/table">
              <div className="bg-gray-950 px-8 py-5 border-b-2 border-orange-500 flex items-center justify-between">
                <span className="text-xl font-semibold text-white tracking-tight">รายการคิวรอ</span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] opacity-60">Database Updated: Live</span>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-sm font-bold text-gray-900 border-b border-gray-100 tracking-wider">
                    <th className="px-10 py-6">เลขที่ใบโอนย้าย</th>
                    <th className="px-6 py-6 text-center">วันที่โอน</th>
                    <th className="px-6 py-6">จากสาขา/คลัง</th>
                    <th className="px-6 py-6">ไปสาขา/คลัง</th>
                    <th className="px-6 py-6 text-center">จำนวนรถ</th>
                    <th className="px-10 py-6 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pendingApprovals.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60">
                        ไม่มีรายการคอยอนุมัติในขณะนี้
                      </td>
                    </tr>
                  ) : pendingApprovals.map((item) => {
                    const fromBranch = branches.find(b => b.branch_id === item.from_branch_id || b.id === item.from_branch_id);
                    const fromWH = warehouses.find(w => w.id === item.from_warehouse_id);
                    const toBranch = branches.find(b => b.branch_id === item.to_branch_id || b.id === item.to_branch_id);
                    const toWH = warehouses.find(w => w.id === item.to_warehouse_id);
                    
                    return (
                      <tr key={item.id} className="group/row hover:bg-orange-50/30 cursor-pointer border-transparent" onClick={() => handleSelect(item)}>
                        <td className="px-10 py-6">
                          <span className="font-semibold text-orange-600 tracking-tight group-hover/row:text-orange-700 text-sm">{item.transfer_no}</span>
                        </td>
                        <td className="px-6 py-6 text-center text-sm font-semibold text-gray-500 tabular-nums">{item.transfer_date}</td>
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-bold text-gray-800">{fromBranch?.branch_name || '-'}</span>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{fromWH?.warehouse_name || '-'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-bold text-gray-800">{toBranch?.branch_name || '-'}</span>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{toWH?.warehouse_name || '-'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-center font-semibold text-gray-950 text-sm bg-gray-50/50 group-hover/row:bg-orange-500/5">{item.vehicles?.length || 0} คัน</td>
                        <td className="px-10 py-6 text-center">
                          <button className="px-6 py-2 bg-orange-500 text-white rounded-xl font-bold text-sm hover:bg-orange-600 shadow-md shadow-orange-200/50 border border-orange-400">ตรวจสอบ</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        <ScrollToTop />
        <ActionSpeedDial 
          onAction={(action) => {
            Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์');
          }} 
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50/20 overflow-auto">
      <StickyFormHeader
        title="อนุมัติการโอนย้ายรถ" icon={TbShieldCheck}
        breadcrumbs={[{ label: 'ระบบโอนย้าย' }, { label: 'รายการรออนุมัติ', onClick: () => setViewMode('list') }, { label: 'ตรวจสอบรายละเอียด', active: true }]}
        onBack={() => setViewMode('list')} onSave={handleApprove} onExit={() => setViewMode('list')}
        recorderName={formData.created_by || userName || '-'}
        recordDate={formatMetaDate(formData.created_date) || '-'}
        docNo={formData.approval_no || '--'} docLabel="เลขที่อนุมัติ" saveLabel="ยืนยันอนุมัติทั้งหมด"
        extraActions={
          <button onClick={handleReject} className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-red-200/50">
            <TbX size={18} /> ปฏิเสธรายการนี้
          </button>
        }
      />

      <div className="flex-1 min-h-0 p-8 space-y-10">
        <ApprovalReviewHeader formData={formData} userName={userName} />

        <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden max-w-[1600px] mx-auto group/table">
          <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbFolder size={24} /></div>
              <h3 className="text-white font-semibold text-xl tracking-tight">รายการรถที่โอนย้ายในเอกสารฉบับนี้</h3>
            </div>
          </div>
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left border-collapse min-w-[1200px]">
              <thead>
                <tr className="bg-gray-50 text-base font-semibold text-gray-400 border-b border-gray-100">
                  <th className="px-10 py-6 w-16 text-center">#</th>
                  <th className="px-6 py-6">ยี่ห้อ</th>
                  <th className="px-6 py-6">รุ่นรถ / สี</th>
                  <th className="px-6 py-6 text-center">ขนาด CC</th>
                  <th className="px-6 py-6">เลขตัวถัง (VIN)</th>
                  <th className="px-6 py-6">เลขเครื่องยนต์</th>
                  <th className="px-6 py-6 text-center">สถานะสต็อก</th>
                  <th className="px-10 py-6 text-center w-40">ผลการอนุมัติ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {vehicles.length === 0 ? (
                  <tr><td colSpan={8} className="px-8 py-24 text-center text-gray-300 font-bold italic tracking-tight uppercase opacity-60">-- ไม่พบข้อมูลรถในเอกสาร --</td></tr>
                ) : vehicles.map((v, i) => (
                  <tr key={v.id} className="hover:bg-orange-50/30 border-b border-gray-50 last:border-0 group/row">
                    <td className="px-10 py-5 text-sm font-semibold text-gray-300 text-center">{i + 1}</td>
                    <td className="px-6 py-5 text-sm font-semibold text-gray-800">{v.brand}</td>
                    <td className="px-6 py-5">
                      <div className="font-semibold text-gray-700 leading-none mb-1 text-sm">{v.model_desc}</div>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</div>
                    </td>
                    <td className="px-6 py-5 text-center text-sm font-semibold text-gray-800 tracking-tighter">
                      {v.engine_size ? `${v.engine_size} CC` : '-'}
                    </td>
                    <td className="px-6 py-5 text-sm font-semibold text-orange-600 tracking-tight">{v.chassis_no}</td>
                    <td className="px-6 py-5 text-sm font-semibold text-gray-700 tracking-tight">{v.engine_no || '-'}</td>
                    <td className="px-6 py-5 text-center">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-[0.15em] shadow-sm ${v.transfer_status === 'PS' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-gray-50 text-gray-500 border border-gray-200'}`}>พร้อมขาย</span>
                    </td>
                    <td className="px-10 py-5">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          title="อนุมัติ"
                          onClick={() => {
                            const newVehicles = [...vehicles];
                            newVehicles[i].approved_status = 'Approved';
                            setVehicles(newVehicles);
                          }}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border ${v.approved_status === 'Approved' ? 'bg-orange-500 border-orange-600 text-white shadow-lg shadow-orange-200' : 'bg-white border-gray-200 text-gray-300 hover:border-orange-300 hover:text-orange-500'}`}
                        >
                          <TbShieldCheck size={20} />
                        </button>
                        <button 
                          title="ปฏิเสธ"
                          onClick={() => {
                            const newVehicles = [...vehicles];
                            newVehicles[i].approved_status = 'Rejected';
                            setVehicles(newVehicles);
                          }}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border ${v.approved_status === 'Rejected' ? 'bg-gray-900 border-gray-950 text-white shadow-lg shadow-gray-200' : 'bg-white border-gray-200 text-gray-300 hover:border-red-300 hover:text-red-500'}`}
                        >
                          <TbX size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-orange-50/50 px-10 py-8 border-t border-orange-100/50 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-orange-100 shadow-sm">
                <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                <span className="text-[12px] font-bold text-gray-500 uppercase tracking-wider">
                  บันทึกโดย <span className="text-gray-900">{formData.created_by || 'ADMIN'}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <TbFolder size={16} />
                <span className="text-sm font-semibold italic">
                  เมื่อ {formatMetaDate(formData.created_date)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-[0.1em]">สถานะปัจจุบัน:</span>
              <span className="px-5 py-2 bg-gray-950 text-white rounded-xl text-[13px] font-bold shadow-lg shadow-gray-200">
                {vehicles.length} รายการที่รอการตรวจสอบ
              </span>
            </div>
          </div>
        </div>
      </div>
      <ScrollToTop />
      <ActionSpeedDial 
        onAction={(action) => {
          Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์');
        }} 
      />
      
      <VoidModal
        open={voidModalOpen}
        onClose={() => setVoidModalOpen(false)}
        onConfirm={(reason) => {
          updateItem(formData.id, { status: 'cancelled', remark: reason });
          Alert.info('ปฏิเสธรายการแล้ว');
          setViewMode('list');
          setVoidModalOpen(false);
        }}
        docNo={formData.transfer_no || '-'}
        docType="เอกสารโอนย้ายสต็อก"
        title="แน่ใจหรือไม่ที่จะปฏิเสธ?"
        requestedBy={userName}
        voidDate={formatMetaDate(new Date().toISOString())}
      />
    </div>
  );
};

const SummarySmallCard = ({ label, value }: { label: string, value: number }) => (
  <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center group/card hover:border-orange-200">
    <span className="text-base font-semibold text-gray-400 mb-3">{label}</span>
    <span className="text-4xl font-bold text-gray-950 group-hover/card:text-orange-600">{value}</span>
  </div>
);

export default TransferApprovalPage;
