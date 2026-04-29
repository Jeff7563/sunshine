import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaArrowLeft, FaBoxOpen } from 'react-icons/fa6';
import { TbShieldCheck, TbUserCircle, TbCalendarSearch, TbCheck, TbX, TbFileDescription } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { PageHeader } from '../../components';
import type { TransferApprovalFormData, TransferApprovalVehicle, TransferApprovalItem } from '../types';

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
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const [formData, setFormData] = useState<TransferApprovalItem>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<TransferApprovalVehicle[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');

  // Mock Pending Approval List
  const pendingApprovals: TransferApprovalItem[] = [
    { id: 501, approval_no: '', transfer_no: 'TRS-240428-001', transfer_date: '2024-04-28', receive_date: '', dispatch_branch_id: 1, receiving_branch_id: 2, to_warehouse_id: 1, sender_staff_id: 'S001', from_warehouse_id: 2, vehicles: [
      { id: 1, brand: 'Honda', model_desc: 'PCX160', color: 'White', type_code: 'STD', engine_size: '157', chassis_no: 'MLH-KF12-001', engine_no: 'KF12E-001', transfer_status: 'PS', approved_status: 'Pending', approved_by: '', approved_date: '' }
    ], created_by: 'ADMIN', created_date: '2024-04-28' },
    { id: 502, approval_no: '', transfer_no: 'TRS-240428-002', transfer_date: '2024-04-27', receive_date: '', dispatch_branch_id: 1, receiving_branch_id: 3, to_warehouse_id: 2, sender_staff_id: 'S002', from_warehouse_id: 1, vehicles: [
      { id: 2, brand: 'Yamaha', model_desc: 'NMAX', color: 'Black', type_code: 'ABS', engine_size: '155', chassis_no: 'YMH-SG45-002', engine_no: 'SG45E-002', transfer_status: 'PS', approved_status: 'Pending', approved_by: '', approved_date: '' }
    ], created_by: 'ADMIN', created_date: '2024-04-28' },
  ];

  const handleSelect = (item: TransferApprovalItem) => {
    setFormData({ ...item, approval_no: `APP-${today.replace(/-/g, '').slice(2)}-${item.id}` });
    setVehicles(item.vehicles || []);
    setViewMode('form');
  };

  const handleApprove = async () => {
    const result = await Swal.fire({
      title: 'ยืนยันการอนุมัติ', text: `คุณต้องการอนุมัติเอกสารเลขที่ ${formData.transfer_no} หรือไม่?`,
      icon: 'question', showCancelButton: true,
      confirmButtonColor: '#10b981', cancelButtonColor: '#64748b',
      confirmButtonText: 'อนุมัติรายการ', cancelButtonText: 'ยกเลิก',
    });
    if (result.isConfirmed) {
      void Swal.fire({ icon: 'success', title: 'ดำเนินการอนุมัติสำเร็จ', timer: 1500, showConfirmButton: false });
      setViewMode('list');
    }
  };

  const handleReject = async () => {
    const result = await Swal.fire({
      title: 'แน่ใจหรือไม่ที่จะปฏิเสธ?', text: 'กรุณาระบุเหตุผลในการปฏิเสธการโอนย้ายครั้งนี้',
      input: 'textarea', inputPlaceholder: 'เหตุผลการปฏิเสธ...',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#64748b',
      confirmButtonText: 'ยืนยันปฏิเสธ', cancelButtonText: 'ยกเลิก',
    });
    if (result.isConfirmed) {
      void Swal.fire({ icon: 'info', title: 'ปฏิเสธรายการแล้ว', timer: 1500, showConfirmButton: false });
      setViewMode('list');
    }
  };

  const sideLabel = "w-[140px] shrink-0 text-right text-[13px] font-bold text-slate-500 leading-tight uppercase tracking-wide";
  const readOnlyValue = "flex-1 px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-800 shadow-inner group-hover/field:border-indigo-200 transition-all";

  if (viewMode === 'list') {
    return (
      <div className="animate-in fade-in duration-500 p-8 space-y-8 h-full bg-slate-50/20 overflow-auto">
        <section className="bg-white rounded-[40px] border border-slate-100 shadow-2xl shadow-indigo-100/50 p-10 relative overflow-hidden group max-w-[1400px] mx-auto min-h-[600px]">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50/50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-10">
              <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-600/20 group-hover:scale-105 transition-transform duration-500"><TbShieldCheck size={32} /></div>
              <div>
                <h2 className="text-3xl font-bold text-slate-800 tracking-tight">รายการรออนุมัติโอนย้าย</h2>
                <p className="mt-1 text-sm font-bold text-slate-400 uppercase tracking-[0.2em] opacity-80">Pending Transfer Approval Dashboard</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Items Waiting</span>
                <span className="text-3xl font-bold text-indigo-600">{pendingApprovals.length}</span>
              </div>
              <div className="bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Processed Today</span>
                <span className="text-3xl font-bold text-emerald-600">0</span>
              </div>
              <div className="bg-rose-50/50 p-6 rounded-3xl border border-rose-100 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1">Rejected Today</span>
                <span className="text-3xl font-bold text-rose-600">0</span>
              </div>
            </div>

            <div className="rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-inner bg-slate-50/30">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/80 backdrop-blur-md text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                    <th className="px-8 py-6">เลขที่ใบโอนย้าย</th>
                    <th className="px-6 py-6">วันที่โอน</th>
                    <th className="px-6 py-6">จากสาขา/คลัง</th>
                    <th className="px-6 py-6">ไปสาขา/คลัง</th>
                    <th className="px-6 py-6 text-center">จำนวนรถ</th>
                    <th className="px-8 py-6 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendingApprovals.map((item) => (
                    <tr key={item.id} className="group/row hover:bg-white transition-all cursor-pointer border-transparent hover:shadow-lg hover:shadow-indigo-500/5" onClick={() => handleSelect(item)}>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                          <span className="font-bold text-indigo-700 font-mono tracking-tight">{item.transfer_no}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm font-bold text-slate-500">{item.transfer_date}</td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="text-[14px] font-bold text-slate-700">Branch {item.dispatch_branch_id}</span>
                          <span className="text-[11px] font-bold text-slate-400 uppercase opacity-60">WH {item.from_warehouse_id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="text-[14px] font-bold text-slate-700">Branch {item.receiving_branch_id}</span>
                          <span className="text-[11px] font-bold text-slate-400 uppercase opacity-60">WH {item.to_warehouse_id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center font-bold text-slate-400">{item.vehicles.length} คัน</td>
                      <td className="px-8 py-5 text-center">
                        <button className="px-5 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-[12px] hover:bg-indigo-600 hover:text-white transition-all active:scale-95 border border-indigo-100 shadow-sm shadow-indigo-100/50 uppercase tracking-widest leading-none">Review</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 h-full flex flex-col bg-slate-50/20 overflow-auto">
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0 shadow-sm relative">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => setViewMode('list')} className="p-2.5 bg-slate-50 hover:bg-slate-200 text-slate-500 rounded-xl transition-all active:scale-90 border border-slate-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <PageHeader icon={TbShieldCheck} title="อนุมัติการโอนย้ายรถยนต์" breadcrumbs={[{ label: 'Transfer' }, { label: 'Approval List', onClick: () => setViewMode('list') }, { label: 'Review Details', active: true }]} />
        </div>

        <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
          <div className="flex items-center gap-3 group/meta">
            <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors">
              <TbUserCircle size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้ทำรายการ</span>
              <span className="text-[12px] font-semibold text-gray-700">{formData.created_by || userName || '-'}</span>
            </div>
          </div>

          <div className="w-px h-6 bg-gray-200/50"></div>

          <div className="flex items-center gap-3 group/meta">
            <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-blue-500 transition-colors">
              <TbCalendarSearch size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่ทำรายการ</span>
              <span className="text-[12px] font-semibold text-gray-700">{formatMetaDate(formData.created_date) || '-'}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleApprove} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500 shadow-md shadow-emerald-500/20"><TbCheck size={18} /> อนุมัติข้อมูล</button>
          <button onClick={handleReject} className="px-6 py-2.5 border border-rose-100 rounded-xl bg-rose-50 text-[13px] font-bold text-rose-500 hover:bg-rose-500 hover:text-white transition-all active:scale-95 flex items-center gap-2 shadow-sm shadow-rose-100/50"><TbX size={18} /> ปฏิเสธรายการ</button>
          <button onClick={() => setViewMode('list')} className="px-6 py-2.5 border border-slate-200 rounded-xl bg-white text-[13px] font-bold text-slate-500 hover:bg-slate-50 transition-all active:scale-95 shadow-sm">ยกเลิก/ออก</button>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-8 space-y-8">
        <div className="bg-white rounded-[40px] p-12 border border-slate-100 shadow-2xl shadow-indigo-100/50 relative overflow-hidden group/container max-w-[1600px] mx-auto">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50/50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          
          <div className="flex items-center gap-4 mb-12 border-b border-slate-50 pb-8 relative z-10">
            <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100 shadow-sm"><TbShieldCheck size={32} /></div>
            <div>
              <h4 className="text-2xl font-bold text-slate-800 tracking-tight">รายละเอียดเอกสารขออนุมัติ</h4>
              <p className="text-[12px] font-bold text-slate-400 mt-1 uppercase tracking-[0.2em] opacity-80 font-mono">Transfer Approval Transaction Review</p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-20 gap-y-7 relative z-10">
            <div className="space-y-6">
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่อนุมัติ</label><div className={`${readOnlyValue} bg-indigo-50/30 text-indigo-600 border-indigo-100`}>{formData.approval_no || '-'}</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่ใบโอนย้าย</label><div className={`${readOnlyValue} font-mono tracking-tight`}>{formData.transfer_no || '-'}</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่โอนย้าย</label><div className={readOnlyValue}>{formData.transfer_date || '-'}</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่รับโอน</label><div className={readOnlyValue}>{formData.receive_date || 'รอยันยืนวันที่รับจากปลายทาง'}</div></div>
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>สาขา/ที่โอน</label><div className={readOnlyValue}>Branch {formData.dispatch_branch_id} (WH {formData.from_warehouse_id})</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>สาขาปลายทาง</label><div className={readOnlyValue}>Branch {formData.receiving_branch_id} (WH {formData.to_warehouse_id})</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>พนักงานผู้ส่งโอน</label><div className={readOnlyValue}>{formData.sender_staff_id || '-'}</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>สถานะรวม</label><div className={`${readOnlyValue} italic text-amber-500`}>Awaiting Final Approval</div></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden max-w-[1600px] mx-auto group/table">
          <div className="bg-indigo-950 px-10 py-6 flex items-center justify-between border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white/10 rounded-xl border border-white/20 text-indigo-400 shadow-inner"><FaBoxOpen size={20} /></div>
              <h3 className="text-white font-bold text-[15px] tracking-widest uppercase">รายการรถที่โอนย้ายในเอกสารฉบับนี้</h3>
            </div>
            <span className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em]">Validated Selection</span>
          </div>
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left border-collapse min-w-[1200px]">
              <thead>
                <tr className="bg-slate-50/80 text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                  <th className="px-8 py-6 w-16 text-center">#</th>
                  <th className="px-6 py-6">ยี่ห้อ / รุ่นรถ</th>
                  <th className="px-6 py-6">สีรถ</th>
                  <th className="px-6 py-6 text-center">ขนาด CC</th>
                  <th className="px-6 py-6">เลขตัวถัง (VIN)</th>
                  <th className="px-6 py-6">เลขเครื่องยนต์</th>
                  <th className="px-6 py-6 text-center">สถานะโอน</th>
                  <th className="px-10 py-6 text-center">ผลการอนุมัติ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {vehicles.length === 0 ? (
                  <tr><td colSpan={8} className="px-8 py-24 text-center text-slate-300 font-bold italic tracking-tight uppercase">-- ไม่พบข้อมูลรถในเอกสาร --</td></tr>
                ) : vehicles.map((v, i) => (
                  <tr key={v.id} className="hover:bg-slate-50/50 transition-all border-b border-slate-50 group/row">
                    <td className="px-8 py-5 text-xs font-bold text-slate-300 text-center">{i + 1}</td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="text-[14px] font-bold text-slate-800">{v.brand}</span>
                        <span className="text-[12px] font-bold text-slate-500">{v.model_desc}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-[13.5px] font-bold text-slate-600">{v.color}</td>
                    <td className="px-6 py-5 text-center text-sm font-bold text-slate-400">{v.engine_size} CC</td>
                    <td className="px-6 py-5 font-mono text-[13px] font-bold text-indigo-700 tracking-tight">{v.chassis_no}</td>
                    <td className="px-6 py-5 font-mono text-[12px] font-bold text-slate-400 opacity-60">{v.engine_no}</td>
                    <td className="px-6 py-5 text-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] shadow-sm ${v.transfer_status === 'PS' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-50 text-slate-500 border border-slate-100'}`}>พร้อมขาย</span>
                    </td>
                    <td className="px-10 py-5 text-center">
                      <span className={`px-4 py-1.5 rounded-2xl text-[10px] font-bold uppercase tracking-[0.1em] shadow-md shadow-amber-500/10 ${v.approved_status === 'Approved' ? 'bg-emerald-500 text-white shadow-emerald-500/20' : v.approved_status === 'Rejected' ? 'bg-rose-500 text-white shadow-rose-500/20' : 'bg-amber-50 text-amber-600 border border-amber-200'}`}>
                        {v.approved_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-slate-50/80 px-10 py-5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-widest leading-none">Created By Admin at {formData.created_date}</span>
            <span className="text-[14px] font-bold text-indigo-600 tracking-tight uppercase leading-none">{vehicles.length} Units Awaiting Decision</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferApprovalPage;
