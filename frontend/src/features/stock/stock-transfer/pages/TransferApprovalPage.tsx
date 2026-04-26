import { useState } from 'react';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbShieldCheck, TbUserCircle, TbCalendarSearch, TbCheck, TbX, TbArrowsTransferDown, TbBuildingWarehouse, TbPackageImport, TbSearch, TbReportAnalytics } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { PageHeader } from '../../components';
import type { TransferApprovalFormData, TransferApprovalVehicle } from '../types';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferApprovalFormData = {
  approval_no: '', transfer_date: '', receive_date: '', transfer_no: '',
  dispatch_branch_id: 0, receiving_branch_id: 0, to_warehouse_id: 0,
  sender_staff_id: '', from_warehouse_id: 0,
};

const TransferApprovalPage = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [formData, setFormData] = useState<TransferApprovalFormData>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<TransferApprovalVehicle[]>([]);

  const handleNew = () => {
    setFormData({ ...emptyForm, approval_no: `APP-${today.replace(/-/g, '').slice(2)}-001` });
    setVehicles([]);
    setViewMode('form');
  };

  const handleApprove = async () => {
    const result = await Swal.fire({
      title: 'ยืนยันอนุมัติ', text: `อนุมัติเอกสาร ${formData.approval_no}?`,
      icon: 'question', showCancelButton: true,
      confirmButtonColor: '#10b981', cancelButtonColor: '#6b7280',
      confirmButtonText: 'อนุมัติ', cancelButtonText: 'ยกเลิก',
    });
    if (result.isConfirmed) {
      void Swal.fire({ icon: 'success', title: 'อนุมัติสำเร็จ', timer: 1500, showConfirmButton: false });
      setViewMode('dashboard');
    }
  };

  const handleReject = async () => {
    const result = await Swal.fire({
      title: 'ปฏิเสธการอนุมัติ', text: 'กรุณาระบุเหตุผล',
      input: 'textarea', inputPlaceholder: 'เหตุผลที่ปฏิเสธ...',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ปฏิเสธ', cancelButtonText: 'ยกเลิก',
    });
    if (result.isConfirmed) {
      void Swal.fire({ icon: 'info', title: 'ปฏิเสธแล้ว', timer: 1500, showConfirmButton: false });
      setViewMode('dashboard');
    }
  };

  const sideLabel = "w-40 text-right text-[13px] font-bold text-gray-600 tracking-tight shrink-0";
  const readOnly = "w-full px-4 py-2.5 rounded-xl border border-gray-100 text-sm font-black text-gray-900 bg-gray-50 outline-none shadow-sm";

  if (viewMode === 'form') {
    return (
      <div className="animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col h-full bg-white">
          <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
              <PageHeader icon={TbShieldCheck} title="อนุมัติโอนย้าย" breadcrumbs={[{ label: 'Transfer' }, { label: 'Approval', active: true }]} />
            </div>
            <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbUserCircle size={18} /></div>
                <div className="flex flex-col"><span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">Approval No.</span><span className="text-[12px] font-black text-gray-700">{formData.approval_no || '-'}</span></div>
              </div>
              <div className="w-px h-6 bg-gray-200" />
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbCalendarSearch size={18} /></div>
                <div className="flex flex-col"><span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">Transfer No.</span><span className="text-[12px] font-black text-gray-700">{formData.transfer_no || '-'}</span></div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleApprove} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><TbCheck size={18} /> อนุมัติ</button>
              <button onClick={handleReject} className="px-6 py-2.5 border border-red-200 rounded-xl bg-red-50 text-[13px] font-black text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-95 flex items-center gap-2"><TbX size={18} /> ปฏิเสธ</button>
              <button onClick={() => setViewMode('dashboard')} className="px-6 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-[13px] font-black text-gray-500 hover:bg-gray-200 transition-all active:scale-95">ออก</button>
            </div>
          </div>
          <div className="flex-1 min-h-0 bg-transparent p-8 space-y-8">
            <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
              <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100"><TbShieldCheck size={28} /></div>
                <div><h4 className="text-xl font-bold text-gray-800">ข้อมูลเอกสารอนุมัติโอนย้าย</h4><p className="text-xs text-gray-400 mt-1">ตรวจสอบข้อมูลแล้วกดอนุมัติหรือปฏิเสธ</p></div>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6">
                <div className="space-y-6">
                  <div className="flex items-center gap-4"><label className={sideLabel}>เลขที่อนุมัติ</label><div className={readOnly}>{formData.approval_no || '-'}</div></div>
                  <div className="flex items-center gap-4"><label className={sideLabel}>วันที่โอนย้าย</label><div className={readOnly}>{formData.transfer_date || '-'}</div></div>
                  <div className="flex items-center gap-4"><label className={sideLabel}>วันที่รับโอนย้าย</label><div className={readOnly}>{formData.receive_date || '-'}</div></div>
                  <div className="flex items-center gap-4"><label className={sideLabel}>เลขที่ใบโอนย้าย</label><div className={readOnly}>{formData.transfer_no || '-'}</div></div>
                </div>
                <div className="space-y-6">
                  <div className="flex items-center gap-4"><label className={sideLabel}>สาขาต้นทาง</label><div className={readOnly}>{formData.dispatch_branch_id || '-'}</div></div>
                  <div className="flex items-center gap-4"><label className={sideLabel}>สาขาปลายทาง</label><div className={readOnly}>{formData.receiving_branch_id || '-'}</div></div>
                  <div className="flex items-center gap-4"><label className={sideLabel}>โอนให้คลัง</label><div className={readOnly}>{formData.to_warehouse_id || '-'}</div></div>
                  <div className="flex items-center gap-4"><label className={sideLabel}>รหัสพนักงานโอน</label><div className={readOnly}>{formData.sender_staff_id || '-'}</div></div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
              <div className="bg-[#0D7A74] px-8 py-4 flex items-center justify-between"><h3 className="text-white font-black text-[13px] tracking-[0.1em] uppercase">รายการรถในเอกสาร</h3></div>
              <div className="overflow-x-auto min-h-[200px]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead><tr className="bg-gray-50/80 text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100"><th className="px-6 py-5 w-12">#</th><th className="px-6 py-5">เลขตัวถัง</th><th className="px-6 py-5">เลขเครื่อง</th><th className="px-6 py-5">ยี่ห้อ</th><th className="px-6 py-5">รุ่น</th><th className="px-6 py-5">สี</th><th className="px-6 py-5 text-center">สถานะโอน</th><th className="px-6 py-5 text-center">สถานะอนุมัติ</th></tr></thead>
                  <tbody>{vehicles.length === 0 ? (<tr><td colSpan={8} className="px-6 py-16 text-center text-gray-400 font-bold">-- ยังไม่มีรายการรถ --</td></tr>) : vehicles.map((v, i) => (<tr key={v.id} className="hover:bg-slate-50/50 transition-all border-b border-gray-50"><td className="px-6 py-4 text-xs font-black text-gray-300">{i + 1}</td><td className="px-6 py-4 font-mono text-xs font-black text-gray-900">{v.chassis_no}</td><td className="px-6 py-4 font-mono text-xs text-gray-600">{v.engine_no}</td><td className="px-6 py-4 font-bold text-gray-700">{v.brand}</td><td className="px-6 py-4 font-bold text-gray-700">{v.model_desc}</td><td className="px-6 py-4 font-bold text-gray-700">{v.color}</td><td className="px-6 py-4 text-center"><span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${v.transfer_status === 'PS' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{v.transfer_status === 'PS' ? 'พร้อมขาย' : v.transfer_status}</span></td><td className="px-6 py-4 text-center"><span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${v.approved_status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : v.approved_status === 'Rejected' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>{v.approved_status}</span></td></tr>))}</tbody>
                </table>
              </div>
              <div className="bg-gray-50/80 px-8 py-5 border-t border-gray-100"><span className="text-xs font-black text-gray-300 uppercase tracking-widest">รวม {vehicles.length} คัน</span></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ========== Dashboard ==========
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-amber-600 shadow-sm"><TbShieldCheck size={28} /></div>
              <div>
                <h2 className="text-2xl font-black text-gray-800 tracking-tight">อนุมัติโอนย้าย</h2>
                <p className="mt-1 text-sm font-medium text-gray-500">ตรวจสอบและอนุมัติเอกสารโอนย้ายที่รอดำเนินการ</p>
              </div>
            </div>
            <button onClick={handleNew} className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[13px] font-bold hover:bg-emerald-700 transition-all active:scale-95 border border-emerald-500 flex items-center gap-2">+ เปิดเอกสารอนุมัติ</button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mr-2">เมนูด่วน</span>
            <button onClick={() => navigate('/stock/transfer')} className="flex items-center gap-2 px-4 py-2 bg-accent-50 border border-accent-100 text-accent-700 rounded-xl text-xs font-bold hover:bg-accent-100 transition-all active:scale-95"><TbArrowsTransferDown size={14} /> โอนย้ายข้ามสาขา</button>
            <button onClick={() => navigate('/stock/transfer/warehouse')} className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 text-blue-700 rounded-xl text-xs font-bold hover:bg-blue-100 transition-all active:scale-95"><TbBuildingWarehouse size={14} /> โอนย้ายคลัง</button>
            <button onClick={() => navigate('/stock/transfer/receiving')} className="flex items-center gap-2 px-4 py-2 bg-purple-50 border border-purple-100 text-purple-700 rounded-xl text-xs font-bold hover:bg-purple-100 transition-all active:scale-95"><TbPackageImport size={14} /> รับโอนย้าย</button>
            <button onClick={() => navigate('/stock/report')} className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all active:scale-95"><TbReportAnalytics size={14} /> รายงาน</button>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all active:scale-95"><TbSearch size={14} /> สอบถาม</button>
          </div>
        </div>
      </section>
      {/* Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-5 text-center"><p className="text-sm font-bold text-gray-500">รอการอนุมัติ</p><p className="text-3xl font-black text-amber-600 mt-2">0 <span className="text-base font-bold text-amber-400">รายการ</span></p></div>
        <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 text-center"><p className="text-sm font-bold text-gray-500">อนุมัติแล้ว</p><p className="text-3xl font-black text-green-600 mt-2">0 <span className="text-base font-bold text-green-400">รายการ</span></p></div>
        <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-5 text-center"><p className="text-sm font-bold text-gray-500">ปฏิเสธ</p><p className="text-3xl font-black text-red-600 mt-2">0 <span className="text-base font-bold text-red-400">รายการ</span></p></div>
      </section>
    </div>
  );
};

export default TransferApprovalPage;
