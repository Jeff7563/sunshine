import { useState } from 'react';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbShieldCheck, TbUserCircle, TbCalendarSearch, TbCheck, TbX } from 'react-icons/tb';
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
  const [formData, setFormData] = useState<TransferApprovalFormData>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<TransferApprovalVehicle[]>([]);

  const handleNew = () => {
    setFormData({ ...emptyForm, approval_no: `APP-${today.replace(/-/g, '').slice(2)}-001` });
    setVehicles([]);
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
      navigate('/stock/transfer');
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
      navigate('/stock/transfer');
    }
  };

  const sideLabel = "w-[120px] shrink-0 text-right text-[13px] font-semibold text-gray-700 leading-tight";
  const readOnly = "w-full px-4 py-2.5 rounded-xl border border-gray-100 text-sm font-semibold text-gray-900 bg-gray-50 outline-none shadow-inner";

  return (
    <div className="animate-in fade-in duration-500 relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm relative">
          <div className="flex-1 flex items-center gap-3">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button onClick={() => navigate('/stock/transfer')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
              <PageHeader icon={TbShieldCheck} title="อนุมัติโอนย้าย" breadcrumbs={[{ label: 'Transfer' }, { label: 'Approval', active: true }]} />
            </div>
            <button type="button" onClick={handleNew} className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
              <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
            </button>
            <button type="button" className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
              <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
            </button>
          </div>
            <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
              <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors shadow-sm"><TbUserCircle size={18} /></div>
              <div className="flex flex-col">
                <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">ไม่ระบุ</span>
              </div>
            </div>
              <div className="w-px h-6 bg-gray-200" />
              <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors shadow-sm"><TbCalendarSearch size={18} /></div>
              <div className="flex flex-col">
                <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">-</span>
              </div>
            </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleApprove} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-semibold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><TbCheck size={18} /> อนุมัติ</button>
              <button onClick={handleReject} className="px-6 py-2.5 border border-red-200 rounded-xl bg-red-50 text-[13px] font-semibold text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-95 flex items-center gap-2"><TbX size={18} /> ปฏิเสธ</button>
              <button onClick={() => navigate('/stock/transfer')} className="px-6 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-[13px] font-semibold text-gray-500 hover:bg-gray-200 transition-all active:scale-95 shadow-sm">ออก</button>
            </div>
          </div>
          <div className="flex-1 min-h-0 bg-transparent p-8 space-y-8">
            <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
              <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100 shadow-sm transition-transform group-hover/container:scale-105"><TbShieldCheck size={28} /></div>
                <div>
                  <h4 className="text-2xl font-semibold text-gray-800 tracking-tight">ข้อมูลเอกสารอนุมัติโอนย้าย</h4>
                  <p className="text-[13px] font-semibold text-gray-400 mt-1 uppercase tracking-widest font-mono opacity-60">Vehicle Transfer Approval Document</p>
                </div>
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
              <div className="bg-[#0D7A74] px-8 py-4 flex items-center justify-between"><h3 className="text-white font-semibold text-[13px] tracking-[0.1em] uppercase">รายการรถในเอกสาร</h3></div>
              <div className="overflow-x-auto min-h-[200px]">
                <table className="w-full text-left border-collapse text-sm">
                  <thead><tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-widest border-b border-gray-100"><th className="px-6 py-5 w-12">#</th><th className="px-6 py-5">เลขตัวถัง</th><th className="px-6 py-5">เลขเครื่อง</th><th className="px-6 py-5">ยี่ห้อ</th><th className="px-6 py-5">รุ่น</th><th className="px-6 py-5">สี</th><th className="px-6 py-5 text-center">สถานะโอน</th><th className="px-6 py-5 text-center">สถานะอนุมัติ</th></tr></thead>
                  <tbody>{vehicles.length === 0 ? (<tr><td colSpan={8} className="px-6 py-16 text-center text-gray-400 font-semibold italic">-- ยังไม่มีรายการรถ --</td></tr>) : vehicles.map((v, i) => (<tr key={v.id} className="hover:bg-slate-50/50 transition-all border-b border-gray-50"><td className="px-6 py-4 text-xs font-semibold text-gray-300">{i + 1}</td><td className="px-6 py-4 font-mono text-xs font-semibold text-gray-900">{v.chassis_no}</td><td className="px-6 py-4 font-mono text-xs text-gray-600">{v.engine_no}</td><td className="px-6 py-4 font-semibold text-gray-700">{v.brand}</td><td className="px-6 py-4 font-semibold text-gray-700">{v.model_desc}</td><td className="px-6 py-4 font-semibold text-gray-700">{v.color}</td><td className="px-6 py-4 text-center"><span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${v.transfer_status === 'PS' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>{v.transfer_status === 'PS' ? 'พร้อมขาย' : v.transfer_status}</span></td><td className="px-6 py-4 text-center"><span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${v.approved_status === 'Approved' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : v.approved_status === 'Rejected' ? 'bg-red-100 text-red-600 border border-red-200' : 'bg-amber-100 text-amber-600 border border-amber-200'}`}>{v.approved_status}</span></td></tr>))}</tbody>
                </table>
              </div>
              <div className="bg-gray-50/80 px-8 py-5 border-t border-gray-100"><span className="text-xs font-semibold text-gray-300 uppercase tracking-widest leading-none">รวม {vehicles.length} คัน</span></div>
            </div>
          </div>
        </div>
      </div>
    );
};

export default TransferApprovalPage;

