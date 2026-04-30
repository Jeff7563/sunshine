import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbPackageImport, TbFileDescription, TbUserCircle, TbCalendarSearch, TbTrash } from 'react-icons/tb';
import { FaFloppyDisk, FaArrowLeft, FaPlus, FaBoxOpen, FaXmark, FaMagnifyingGlass } from 'react-icons/fa6';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { LookupModal, PageHeader, ScrollToTop, InquiryButton } from '../../components';
import type { TransferReceivingFormData, TransferReceivingVehicle } from '../types';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferReceivingFormData = {
  transfer_date: '', transfer_no: '', receive_date: today,
  dispatch_branch_id: 0, receiving_branch_id: 0, to_warehouse_id: 0,
  sender_staff_id: '', receiver_staff_id: '', approver_id: '',
  created_by: '', created_date: '',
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

const TransferReceivingPage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  const [formData, setFormData] = useState<TransferReceivingFormData>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<TransferReceivingVehicle[]>([]);
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [modals, setModals] = useState({ dispatchBranch: false, receiveBranch: false, warehouse: false, sender: false, receiver: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const activeBranches = branches.filter(b => b.is_active);
  const activeWarehouses = warehouses.filter(w => w.is_active);

  const handleSearch = () => {
    Alert.info('ค้นหารายการ', 'ระบบค้นหาใบโอนย้ายอยู่ระหว่างพัฒนาการเชื่อมต่อ API');
  };

  const handleNew = () => {
    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then((result) => {
      if (result.isConfirmed) {
        setFormData({ ...emptyForm });
        setVehicles([]);
        setActiveTab('header');
      }
    });
  };

  const handleDelete = (id: number) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
  };

  const handleSubmit = () => {
    if (!formData.transfer_no || !formData.receive_date) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุเลขที่โอนและวันที่รับรถให้เรียบร้อย');
      return;
    }
    Alert.toast('บันทึกรับโอนย้ายสำเร็จ', 'success');
    navigate('/stock/transfer');
  };

  const sideLabel = "w-[120px] xl:w-[150px] shrink-0 text-right text-[13px] xl:text-[13.5px] font-bold text-gray-600 leading-tight";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-800 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none bg-white transition-all group-hover/field:border-emerald-300";
  const lookupBtn = "px-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-emerald-400 text-gray-400 hover:text-emerald-600 transition-all active:scale-95";

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">DEAD STOCK ({days} วัน)</span>;
    if (days > 90) return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-200">{days} วัน</span>;
    return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">{days} วัน</span>;
  };

  return (
    <div className="animate-in fade-in duration-500 relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        {/* Header Navigation */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-4 xl:px-8 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4 shrink-0 relative overflow-hidden max-w-full">
          <div className="flex-1 flex items-center gap-3 min-w-0">
            <div className="flex-1 flex items-center gap-2 pr-4 border-r border-gray-100 min-w-0">
              <button onClick={() => navigate('/stock/transfer')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90 border border-gray-100 shrink-0"><FaArrowLeft size={16} /></button>
              <div className="min-w-0 overflow-hidden">
                <div className="truncate">
                  <PageHeader icon={TbPackageImport} title="บันทึกรับเข้าสินค้าจากการโอนย้ายระหว่างสาขา" breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer' }, { label: 'Receiving', active: true }]} />
                </div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <button type="button" onClick={handleNew} className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
                <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
              </button>
              <InquiryButton
                title="สอบถามใบโอนย้าย"
                columns={[
                  { key: 'transfer_no', label: 'เลขที่โอน' },
                  { key: 'transfer_date', label: 'วันที่โอน' },
                  { key: 'dispatch_branch_name', label: 'สาขาต้นทาง' },
                ]}
                data={[]}
                onSelect={() => {}}
                customTrigger={(onClick) => (
                  <button type="button" onClick={onClick} className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
                    <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
                  </button>
                )}
              />
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-6 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-emerald-500 transition-colors">
                <TbUserCircle size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">{formData.created_by || userName || '-'}</span>
              </div>
            </div>
            <div className="w-px h-6 bg-gray-200/50"></div>
            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-blue-500 transition-colors">
                <TbCalendarSearch size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">{formatMetaDate(formData.created_date) || '-'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={handleSubmit} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><FaFloppyDisk className="w-4 h-4" /> บันทึกการรับ</button>
            <button onClick={() => navigate('/stock/transfer')} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-bold text-rose-500 transition-all active:scale-95">ออก</button>
          </div>
        </div>

        <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
          <button onClick={() => setActiveTab('header')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'header' ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' : 'border-transparent text-slate-400 hover:text-slate-600'}`}><TbPackageImport size={18} /> ข้อมูลส่ง/รับโอน</button>
          <button onClick={() => setActiveTab('vehicles')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'vehicles' ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' : 'border-transparent text-slate-400 hover:text-slate-600'}`}><TbFileDescription size={18} /> รายการวินค้าที่ได้รับ {vehicles.length > 0 && <span className="bg-emerald-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center ml-2">{vehicles.length}</span>}</button>
        </div>

        <div className="flex-1 min-h-0 bg-gray-50/30 overflow-auto">
          {activeTab === 'header' ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 p-8">
              <div className="bg-white rounded-[40px] p-12 border border-gray-100 relative overflow-hidden group/container">
                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-50/50 rounded-full blur-[100px] opacity-30 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                <div className="flex items-center gap-4 mb-12 border-b border-gray-50 pb-8">
                  <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 transition-transform group-hover/container:scale-105 duration-500"><TbPackageImport size={32} /></div>
                  <div>
                    <h4 className="text-2xl font-bold text-gray-800 tracking-tight">บันทึกรับเข้าสินค้าจากการโอนย้ายระหว่างสาขา</h4>
                    <p className="text-[12px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] opacity-80">Inter-Branch Stock Receiving Entry</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-12 gap-y-8">
                  <div className="space-y-7">
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่โอนย้าย</label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} /></div>
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่ใบโอนย้าย <span className="text-red-500">*</span></label><input value={formData.transfer_no} onChange={e => setFormData(p => ({ ...p, transfer_no: e.target.value }))} className={`${classicInput} font-mono tracking-tight bg-gray-50/50`} placeholder="เอกสารอ้างอิงต้นทาง..." /></div>
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่รับโอนย้าย <span className="text-red-500">*</span></label><input type="date" value={formData.receive_date} onChange={e => setFormData(p => ({ ...p, receive_date: e.target.value }))} className={`${classicInput} bg-emerald-50/20 border-emerald-100`} /></div>
                    <div className="flex items-center gap-4 group/field pt-4 border-t border-gray-50">
                      <label className={sideLabel}>สาขาต้นทางที่ส่งมา</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeBranches.find(b => b.id === formData.dispatch_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('dispatchBranch', true)} />
                        <button onClick={() => setModal('dispatchBranch', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>สาขาปลายทางที่รับของเข้า</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeBranches.find(b => b.id === formData.receiving_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('receiveBranch', true)} />
                        <button onClick={() => setModal('receiveBranch', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-7">
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>โอนให้คลัง</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent bg-indigo-50/20 border-indigo-100`} onClick={() => setModal('warehouse', true)} />
                        <button onClick={() => setModal('warehouse', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>รหัสพนักงานผู้โอน</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={formData.sender_staff_id} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('sender', true)} />
                        <button onClick={() => setModal('sender', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>รหัสพนักงานรับโอน</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={formData.receiver_staff_id} className={`${classicInput} cursor-pointer caret-transparent bg-emerald-50/20 border-emerald-100`} onClick={() => setModal('receiver', true)} />
                        <button onClick={() => setModal('receiver', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>ผู้อนุมัติ โอน</label>
                      <input value={formData.approver_id} onChange={e => setFormData(p => ({ ...p, approver_id: e.target.value }))} className={classicInput} placeholder="ชื่อผู้อนุมัติ..." />
                    </div>
                  </div>
                </div>

                {/* Full-width Remark field */}
                <div className="mt-8 pt-8 border-t border-gray-50">
                  <div className="flex items-start gap-4 group/field">
                    <label className={`${sideLabel} pt-3`}>หมายเหตุการรับ</label>
                    <textarea
                      value={formData.remark}
                      onChange={e => setFormData(p => ({ ...p, remark: e.target.value }))}
                      rows={2}
                      className={`${classicInput} resize-none group-hover/field:border-emerald-300 font-medium`}
                      placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับการตรวจรับสินค้า (เช่น รถมีรอย, อุปกรณ์ไม่ครบ)..."
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 p-8 max-w-[1600px] mx-auto">
              <div className="bg-white rounded-[2.5rem] border border-gray-200 overflow-hidden group/table">
                <div className="bg-emerald-950 px-10 py-6 flex items-center justify-between border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-white/10 rounded-xl border border-white/20 text-emerald-400"><FaBoxOpen size={20} /></div>
                    <h3 className="text-white font-bold text-[15px] tracking-[0.05em] uppercase">รายการสินค้าที่ตรวจสอบและรับเข้า <span className="text-gray-500 font-medium ml-2 opacity-60">Verified Stock Units</span></h3>
                  </div>
                  <div className="px-5 py-2 bg-emerald-500/10 rounded-full border border-emerald-400/20 backdrop-blur-md">
                    <span className="text-[11px] text-emerald-400 font-bold uppercase tracking-[0.2em] whitespace-nowrap">Total: {vehicles.length} Units</span>
                  </div>
                </div>
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[1100px]">
                    <thead>
                      <tr className="text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-emerald-500/20">
                        <th className="px-6 py-5">เลขตัวถัง (VIN)</th>
                        <th className="px-6 py-5">ยี่ห้อ</th>
                        <th className="px-6 py-5">รุ่น</th>
                        <th className="px-6 py-5">แบบ (TH)</th>
                        <th className="px-6 py-5">สีรถ</th>
                        <th className="px-6 py-5">ขนาดเครื่อง</th>
                        <th className="px-6 py-5">เลขเครื่อง</th>
                        <th className="px-6 py-5 text-center">สถานะโอน</th>
                        <th className="px-6 py-5 text-center">อายุ</th>
                        <th className="px-6 py-5 w-16"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {vehicles.length === 0 ? (
                        <tr><td colSpan={10} className="px-8 py-24 text-center text-gray-300 font-bold italic tracking-tight uppercase">-- ไม่พบข้อมูลรถที่จะรับเข้า --</td></tr>
                      ) : vehicles.map((v) => (
                        <tr key={v.id} className="group hover:bg-emerald-50/30 transition-all border-b border-gray-100 last:border-0">
                          <td className="px-6 py-5">
                            <div className="flex flex-col">
                              <span className="font-mono text-[13px] font-bold text-gray-800 tracking-tight">{v.chassis_no}</span>
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded w-fit mt-1">NEW STOCK</span>
                            </div>
                          </td>
                          <td className="px-6 py-5 text-sm font-bold text-indigo-700">{v.brand}</td>
                          <td className="px-6 py-5 text-sm font-bold text-indigo-700">{v.model_desc}</td>
                          <td className="px-6 py-5 text-sm font-bold text-indigo-700">{v.type_code}</td>
                          <td className="px-6 py-5 text-sm font-bold text-indigo-700">{v.color}</td>
                          <td className="px-6 py-5 text-sm font-bold text-indigo-700">{v.engine_size}</td>
                          <td className="px-6 py-5 font-mono text-[13px] font-bold text-gray-600">{v.engine_no || '-'}</td>
                          <td className="px-6 py-5 text-center">
                            <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold border border-blue-100 uppercase tracking-wider">{v.transfer_status || 'PS'}</span>
                          </td>
                          <td className="px-6 py-5 text-center">{agingBadge(v.aging_days)}</td>
                          <td className="px-6 py-5 text-center">
                            <button
                              onClick={() => handleDelete(v.id)}
                              className="p-2 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all active:scale-90"
                              title="ลบรายการ"
                            >
                              <TbTrash size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-gray-50/80 px-10 py-5 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-300 uppercase tracking-widest leading-none">Receiver: {formData.receiver_staff_id || 'NOT ASSIGNED'}</span>
                  <span className="text-[14px] font-bold text-emerald-600 tracking-tight uppercase leading-none">{vehicles.length} Units Confirmed</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.dispatchBranch} title="สาขาต้นทาง" lazy data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, dispatch_branch_id: b.id })); setModal('dispatchBranch', false); }} onClose={() => setModal('dispatchBranch', false)} />
      <LookupModal open={modals.receiveBranch} title="สาขารับงาน" lazy data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, receiving_branch_id: b.id })); setModal('receiveBranch', false); }} onClose={() => setModal('receiveBranch', false)} />
      <LookupModal open={modals.warehouse} title="คลังสินค้า" lazy data={activeWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, to_warehouse_id: w.id })); setModal('warehouse', false); }} onClose={() => setModal('warehouse', false)} />
      <LookupModal open={modals.sender} title="เจ้าหน้าที่ส่งโอน" lazy data={[{ id: 1, emp_code: 'S01', name: 'นายมานะ' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, sender_staff_id: s.emp_code })); setModal('sender', false); }} onClose={() => setModal('sender', false)} />
      <LookupModal open={modals.receiver} title="พนักงานรับของ" lazy data={[{ id: 1, emp_code: 'R01', name: 'นายปิติ' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, receiver_staff_id: s.emp_code })); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
      <ScrollToTop />
    </div>
  );
};

export default TransferReceivingPage;
