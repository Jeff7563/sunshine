import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaArrowLeft, FaBoxOpen } from 'react-icons/fa6';
import { TbShieldCheck, TbUserCircle, TbCalendarSearch, TbCheck, TbX } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { PageHeader } from '../../components';
import type { TransferApprovalVehicle, TransferApprovalItem } from '../types';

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
  const auth = useAuth();
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const [formData, setFormData] = useState<TransferApprovalItem>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<TransferApprovalVehicle[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');

  // Mock Pending Approval List
  const pendingApprovals: TransferApprovalItem[] = [
    {
      id: 501, approval_no: '', transfer_no: 'TRS-240428-001', transfer_date: '2024-04-28', receive_date: '', dispatch_branch_id: 1, receiving_branch_id: 2, to_warehouse_id: 1, sender_staff_id: 'S001', from_warehouse_id: 2, vehicles: [
        { id: 1, brand: 'Honda', model_desc: 'PCX160', color: 'White', type_code: 'STD', engine_size: '157', chassis_no: 'MLH-KF12-001', engine_no: 'KF12E-001', transfer_status: 'PS', approved_status: 'Pending', approved_by: '', approved_date: '' }
      ], created_by: 'ADMIN', created_date: '2024-04-28'
    },
    {
      id: 502, approval_no: '', transfer_no: 'TRS-240428-002', transfer_date: '2024-04-27', receive_date: '', dispatch_branch_id: 1, receiving_branch_id: 3, to_warehouse_id: 2, sender_staff_id: 'S002', from_warehouse_id: 1, vehicles: [
        { id: 2, brand: 'Yamaha', model_desc: 'NMAX', color: 'Black', type_code: 'ABS', engine_size: '155', chassis_no: 'YMH-SG45-002', engine_no: 'SG45E-002', transfer_status: 'PS', approved_status: 'Pending', approved_by: '', approved_date: '' }
      ], created_by: 'ADMIN', created_date: '2024-04-28'
    },
  ];

  const handleSelect = (item: TransferApprovalItem) => {
    setFormData({ ...item, approval_no: `APP-${today.replace(/-/g, '').slice(2)}-${item.id}` });
    setVehicles(item.vehicles || []);
    setViewMode('form');
  };

  const handleApprove = async () => {
    const result = await Alert.confirm('ยืนยันการอนุมัติ', `คุณต้องการอนุมัติเอกสารเลขที่ ${formData.transfer_no} หรือไม่?`, 'question');
    if (result.isConfirmed) {
      Alert.toast('ดำเนินการอนุมัติสำเร็จ', 'success');
      setViewMode('list');
    }
  };

  const handleReject = async () => {
    const result = await Alert.fire({
      title: 'แน่ใจหรือไม่ที่จะปฏิเสธ?', text: 'กรุณาระบุเหตุผลในการปฏิเสธการโอนย้ายครั้งนี้',
      input: 'textarea' as any, inputPlaceholder: 'เหตุผลการปฏิเสธ...',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#64748b',
      confirmButtonText: 'ยืนยันปฏิเสธ', cancelButtonText: 'ยกเลิก',
    });
    if (result.isConfirmed) {
      Alert.toast('ปฏิเสธรายการแล้ว', 'info');
      setViewMode('list');
    }
  };

  const sideLabel = "w-[140px] shrink-0 text-right text-[13px] font-bold text-gray-500 leading-tight uppercase tracking-wide";
  const readOnlyValue = "flex-1 px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 text-sm font-bold text-gray-800 shadow-inner group-hover/field:border-orange-200 transition-all";

  if (viewMode === 'list') {
    return (
      <div className="p-8 space-y-8 h-full bg-gray-50/20 overflow-auto">
        <section className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 relative overflow-hidden group max-w-[1400px] mx-auto min-h-[600px]">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-50/30 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-5 mb-12">
              <div className="p-4 bg-gray-950 text-orange-500 rounded-[1.5rem] shadow-xl shadow-gray-900/10  transition-transform  border border-gray-800"><TbShieldCheck size={36} /></div>
              <div>
                <h2 className="text-3xl font-bold text-gray-950 tracking-tight">รายการรออนุมัติโอนย้าย</h2>
                <p className="mt-1 text-sm font-bold text-orange-500 uppercase tracking-[0.2em]">Pending Transfer Approval Dashboard</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center group/card transition-all hover:border-orange-200">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">Items Waiting</span>
                <span className="text-4xl font-bold text-gray-950 group-hover/card:text-orange-600 transition-colors">{pendingApprovals.length}</span>
              </div>
              <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center group/card transition-all hover:border-orange-200">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">Processed Today</span>
                <span className="text-4xl font-bold text-gray-950 group-hover/card:text-orange-600 transition-colors">0</span>
              </div>
              <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center group/card transition-all hover:border-orange-200">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">Rejected Today</span>
                <span className="text-4xl font-bold text-gray-950 group-hover/card:text-orange-600 transition-colors">0</span>
              </div>
            </div>

            <div className="rounded-[2rem] border border-gray-100 overflow-hidden shadow-inner bg-white group/table">
              <div className="bg-gray-950 px-8 py-5 border-b-2 border-orange-500 flex items-center justify-between">
                <span className="text-[11px] font-bold text-white uppercase tracking-[0.2em]">Queue List</span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] opacity-60">Database Updated: Live</span>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                    <th className="px-10 py-6">เลขที่ใบโอนย้าย</th>
                    <th className="px-6 py-6 text-center">วันที่โอน</th>
                    <th className="px-6 py-6">จากสาขา/คลัง</th>
                    <th className="px-6 py-6">ไปสาขา/คลัง</th>
                    <th className="px-6 py-6 text-center">จำนวนรถ</th>
                    <th className="px-10 py-6 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pendingApprovals.map((item) => (
                    <tr key={item.id} className="group/row hover:bg-orange-50/30 transition-all cursor-pointer border-transparent" onClick={() => handleSelect(item)}>
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
                          <span className="font-bold text-gray-950 font-mono tracking-tight group-hover/row:text-orange-600 transition-colors">{item.transfer_no}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6 text-center text-[13px] font-bold text-gray-500 tabular-nums">{item.transfer_date}</td>
                      <td className="px-6 py-6">
                        <div className="flex flex-col">
                          <span className="text-[14px] font-bold text-gray-800">Branch {item.dispatch_branch_id}</span>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">WH {item.from_warehouse_id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex flex-col">
                          <span className="text-[14px] font-bold text-gray-800">Branch {item.receiving_branch_id}</span>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">WH {item.to_warehouse_id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6 text-center font-bold text-gray-950 bg-gray-50/50 group-hover/row:bg-orange-500/5 transition-all">{item.vehicles.length} คัน</td>
                      <td className="px-10 py-6 text-center">
                        <button className="px-6 py-2 bg-orange-500 text-white rounded-xl font-bold text-[12px] hover:bg-orange-600 transition-all  shadow-md shadow-orange-200/50 uppercase tracking-widest border border-orange-400">Review</button>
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
    <div className="h-full flex flex-col bg-gray-50/20 overflow-auto">
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm relative">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => setViewMode('list')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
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
          <button onClick={handleApprove} className="px-8 py-3 bg-orange-500 text-white rounded-2xl hover:bg-orange-600 text-[13px] font-bold flex items-center gap-2 transition-all  border border-orange-400 shadow-lg shadow-orange-200/50"><TbCheck size={18} /> อนุมัติข้อมูล</button>
          <button onClick={handleReject} className="px-6 py-3 border border-gray-200 rounded-2xl bg-white text-[13px] font-bold text-gray-500 hover:bg-gray-950 hover:text-white hover:border-gray-900 transition-all  flex items-center gap-2 shadow-sm shadow-gray-100/50"><TbX size={18} /> ปฏิเสธรายการ</button>
          <button onClick={() => setViewMode('list')} className="px-6 py-3 border border-gray-200 rounded-2xl bg-white text-[13px] font-bold text-gray-400 hover:text-gray-700 transition-all ">ยกเลิก/ออก</button>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-8 space-y-10">
        <div className="bg-white rounded-[3rem] p-12 border border-gray-100 shadow-sm relative overflow-hidden group/container max-w-[1600px] mx-auto transition-all hover:shadow-xl hover:shadow-gray-200/30">
          <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/20 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

          <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
            <div className="p-4 bg-gray-950 text-orange-500 rounded-2xl border border-gray-800 shadow-lg"><TbShieldCheck size={36} /></div>
            <div>
              <h4 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดเอกสารขออนุมัติ</h4>
              <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] opacity-80 font-mono">Transfer Approval Transaction Review</p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-20 gap-y-7 relative z-10">
            <div className="space-y-6">
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่อนุมัติ</label><div className={`${readOnlyValue} bg-orange-50/30 text-orange-600 border-orange-100`}>{formData.approval_no || '-'}</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่ใบโอนย้าย</label><div className={`${readOnlyValue} font-mono tracking-tight`}>{formData.transfer_no || '-'}</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่โอนย้าย</label><div className={readOnlyValue}>{formData.transfer_date || '-'}</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่รับโอน</label><div className={readOnlyValue}>{formData.receive_date || 'รอยันยืนวันที่รับจากปลายทาง'}</div></div>
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>สาขาต้นทางที่โอน</label><div className={readOnlyValue}>Branch {formData.dispatch_branch_id} (WH {formData.from_warehouse_id})</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>สาขาปลายทางที่รับโอน</label><div className={readOnlyValue}>Branch {formData.receiving_branch_id} (WH {formData.to_warehouse_id})</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>พนักงานผู้ส่งโอน</label><div className={readOnlyValue}>{formData.sender_staff_id || '-'}</div></div>
              <div className="flex items-center gap-4 group/field"><label className={sideLabel}>สถานะรวม</label><div className={`${readOnlyValue} italic text-orange-500`}>Awaiting Final Approval</div></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden max-w-[1600px] mx-auto group/table">
          <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><FaBoxOpen size={24} /></div>
              <h3 className="text-white font-bold text-[16px] tracking-tight uppercase">รายการรถที่โอนย้ายในเอกสารฉบับนี้ <span className="text-gray-500 font-medium ml-2 opacity-60">Vehicle List</span></h3>
            </div>
            <span className="text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em] bg-orange-500/10 px-4 py-2 rounded-full border border-orange-500/20">Validated Selection</span>
          </div>
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left border-collapse min-w-[1200px]">
              <thead>
                <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                  <th className="px-10 py-6 w-16 text-center">#</th>
                  <th className="px-6 py-6">ยี่ห้อ</th>
                  <th className="px-6 py-6">รุ่นรถ</th>
                  <th className="px-6 py-6 text-center">ขนาด CC</th>
                  <th className="px-6 py-6">เลขตัวถัง (VIN)</th>
                  <th className="px-6 py-6">เลขเครื่องยนต์</th>
                  <th className="px-6 py-6 text-center">สถานะโอน</th>
                  <th className="px-10 py-6 text-center">ผลการอนุมัติ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {vehicles.length === 0 ? (
                  <tr><td colSpan={8} className="px-8 py-24 text-center text-gray-300 font-bold italic tracking-tight uppercase opacity-60">-- ไม่พบข้อมูลรถในเอกสาร --</td></tr>
                ) : vehicles.map((v, i) => (
                  <tr key={v.id} className="hover:bg-orange-50/30 transition-all border-b border-gray-50 last:border-0 group/row">
                    <td className="px-10 py-5 text-[12px] font-bold text-gray-300 text-center">{i + 1}</td>
                    <td className="px-6 py-5 text-[14px] font-bold text-gray-800">{v.brand}</td>
                    <td className="px-6 py-5">
                      <div className="font-bold text-gray-700 leading-none mb-1">{v.model_desc}</div>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</div>
                    </td>
                    <td className="px-6 py-5 text-center text-[13px] font-bold text-gray-400">{v.engine_size} CC</td>
                    <td className="px-6 py-5 font-mono text-[14px] font-bold text-gray-950 tracking-tight">{v.chassis_no}</td>
                    <td className="px-6 py-5 font-mono text-[12px] font-bold text-gray-400 opacity-60">{v.engine_no}</td>
                    <td className="px-6 py-5 text-center">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-[0.15em] shadow-sm ${v.transfer_status === 'PS' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-gray-50 text-gray-500 border border-gray-200'}`}>พร้อมขาย</span>
                    </td>
                    <td className="px-10 py-5 text-center">
                      <span className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-[0.1em] shadow-sm ${v.approved_status === 'Approved' ? 'bg-orange-500 text-white border border-orange-400 shadow-orange-200/50' : v.approved_status === 'Rejected' ? 'bg-gray-950 text-white border border-gray-800' : 'bg-orange-50 text-orange-600 border border-orange-200'}`}>
                        {v.approved_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-gray-50/80 px-10 py-6 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none">Created By Admin at {formData.created_date}</span>
            <span className="text-[15px] font-bold text-orange-600 tracking-tight uppercase leading-none">{vehicles.length} Units Awaiting Decision</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferApprovalPage;
