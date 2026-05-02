import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbPackageImport, TbFileDescription, TbUserCircle, TbCalendarSearch, TbTrash, TbCheck } from 'react-icons/tb';
import { FaFloppyDisk, FaArrowLeft, FaPlus, FaBoxOpen, FaMagnifyingGlass } from 'react-icons/fa6';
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

  const sideLabel = "w-[130px] xl:w-[150px] shrink-0 text-right text-[13px] font-bold text-gray-500 leading-tight uppercase tracking-wide";
  const classicInput = "w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm";
  const lookupBtn = "px-4 bg-gray-950 text-orange-500 border border-gray-800 rounded-xl hover:bg-orange-500 hover:text-white flex items-center justify-center transition-all  shadow-lg shadow-gray-900/10";

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-widest leading-none">DEAD STOCK ({days} วัน)</span>;
    if (days > 90) return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-orange-50 text-orange-600 border border-orange-200 uppercase tracking-widest leading-none">{days} วัน</span>;
    return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-widest leading-none">{days} วัน</span>;
  };

  return (
    <div className="relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        {/* Header Navigation */}
        <StickyFormHeader
          title="บันทึกรับเข้าสินค้าจากการโอนย้าย"
          icon={TbPackageImport}
          breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer' }, { label: 'Receiving', active: true }]}
          onBack={() => navigate('/stock/transfer')}
          onSave={handleSubmit}
          onExit={() => navigate('/stock/transfer')}
          onNew={handleNew}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          saveLabel="บันทึกรับรถโอน"
          leftActions={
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
                  <button type="button" onClick={onClick} className="px-5 py-2.5 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all shadow-sm">
                    <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-500 shadow-sm">?</div> สอบถาม
                  </button>
                )}
            />
          }
        />

        <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm">
          <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm transition-all border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              <TbPackageImport size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} />
              ข้อมูลส่ง/รับโอน
            </div>
          </button>
          <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm transition-all border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              <TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} />
              รายการสินค้าที่ได้รับ
              {vehicles.length > 0 && (
                <span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold">
                  {vehicles.length}
                </span>
              )}
            </div>
          </button>
        </div>

        <div className="flex-1 min-h-0 bg-gray-50/30 overflow-auto">
          {activeTab === 'header' ? (
            <div className="p-8">
              <div className="bg-white rounded-[40px] p-12 border border-gray-100 relative overflow-hidden group/container shadow-sm">
                <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-gray-950 text-orange-500 flex items-center justify-center border border-gray-800 shadow-xl group-hover/container:scale-105 transition-transform ">
                    <TbPackageImport size={36} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดการรับเข้าสินค้าจากการโอนย้าย</h2>
                    <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] opacity-80 font-mono leading-none">Inter-Branch Stock Receiving Entry</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-12 gap-y-8">
                  <div className="space-y-7">
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่โอนย้าย</label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} /></div>
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่ใบโอนย้าย <span className="text-orange-500 font-black">*</span></label><input value={formData.transfer_no} onChange={e => setFormData(p => ({ ...p, transfer_no: e.target.value }))} className={`${classicInput} font-mono tracking-tight bg-gray-50/50 group-hover/field:border-orange-500`} placeholder="เอกสารอ้างอิงต้นทาง..." /></div>
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่รับโอนย้าย <span className="text-orange-500 font-black">*</span></label><input type="date" value={formData.receive_date} onChange={e => setFormData(p => ({ ...p, receive_date: e.target.value }))} className={`${classicInput} bg-orange-50/20 border-orange-100 group-hover/field:border-orange-500`} /></div>
                    <div className="flex items-center gap-4 group/field pt-4 border-t border-gray-50">
                      <label className={sideLabel}>สาขาต้นทาง</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeBranches.find(b => b.id === formData.dispatch_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('dispatchBranch', true)} placeholder="สาขาต้นทาง..." />
                        <button onClick={() => setModal('dispatchBranch', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>สาขาปลายทาง</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeBranches.find(b => b.id === formData.receiving_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('receiveBranch', true)} placeholder="สาขาปลายทาง..." />
                        <button onClick={() => setModal('receiveBranch', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-7">
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>โอนให้คลัง</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 bg-orange-50/20 border-orange-100 placeholder:text-gray-300 font-bold`} onClick={() => setModal('warehouse', true)} placeholder="เลือกคลังรับเข้า..." />
                        <button onClick={() => setModal('warehouse', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>พนักงานผู้โอน</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={formData.sender_staff_id} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('sender', true)} placeholder="เจ้าหน้าที่ต้นทาง..." />
                        <button onClick={() => setModal('sender', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>พนักงานรับโอน</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={formData.receiver_staff_id} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 bg-orange-50/20 border-orange-100 placeholder:text-gray-300 font-bold`} onClick={() => setModal('receiver', true)} placeholder="เจ้าหน้าที่ปลายทาง..." />
                        <button onClick={() => setModal('receiver', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>ผู้อนุมัติโอน</label>
                      <input value={formData.approver_id} onChange={e => setFormData(p => ({ ...p, approver_id: e.target.value }))} className={`${classicInput} group-hover/field:border-orange-500`} placeholder="ชื่อผู้อนุมัติ (ถ้ามี)..." />
                    </div>
                  </div>
                </div>
                <div className="mt-12 pt-8 border-t border-gray-50 relative z-10">
                  <div className="flex items-start gap-4 group/field">
                    <label className={`${sideLabel} pt-4`}>หมายเหตุการรับ</label>
                    <textarea
                      value={formData.remark}
                      onChange={e => setFormData(p => ({ ...p, remark: e.target.value }))}
                      rows={3}
                      className={`${classicInput} resize-none group-hover/field:border-orange-500 font-bold`}
                      placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับการตรวจรับสินค้า (เช่น รถมีรอย, อุปกรณ์ไม่ครบ)..."
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 max-w-[1600px] mx-auto">
              <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden group/table shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
                <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500">
                  <div className="flex items-center gap-5 text-white">
                    <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbPackageImport size={24} /></div>
                    <div>
                        <h3 className="text-[16px] font-bold tracking-tight uppercase">รายการสินค้าที่ตรวจสอบและรับเข้า <span className="text-gray-500 font-medium ml-2 opacity-60">Verified Units</span></h3>
                        <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Status: Ready for Inventory</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-bold bg-orange-500/10 text-orange-500 px-5 py-2.5 rounded-full border border-orange-500/20 uppercase tracking-[0.2em] leading-none">Total: {vehicles.length} Units</span>
                  </div>
                </div>
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[1100px]">
                    <thead className="sticky top-0 z-20 bg-gray-950 backdrop-blur-md border-b-2 border-orange-500">
                      <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                        <th className="px-10 py-6 text-white">เลขตัวถัง (VIN)</th>
                        <th className="px-6 py-6 text-white">รุ่น / ยี่ห้อ</th>
                        <th className="px-6 py-6 text-white">สเปก / สี</th>
                        <th className="px-6 py-6 text-white">ขนาดเครื่อง</th>
                        <th className="px-6 py-6 text-white">เลขเครื่อง</th>
                        <th className="px-6 py-6 text-center text-white">สถานะโอน</th>
                        <th className="px-6 py-6 text-center text-white">อายุ</th>
                        <th className="px-10 py-6 w-20"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {vehicles.length === 0 ? (
                        <tr><td colSpan={8} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60 uppercase tracking-widest">-- ไม่พบข้อมูลรถที่จะรับเข้า --</td></tr>
                      ) : vehicles.map((v) => (
                        <tr key={v.id} className="group hover:bg-orange-50/30 transition-all border-b border-gray-100 last:border-0">
                          <td className="px-10 py-6">
                            <div className="flex flex-col">
                              <span className="font-mono text-[15px] font-bold text-gray-950 tracking-tight">{v.chassis_no}</span>
                              <div className="flex flex-wrap gap-1.5 mt-1">
                                <span className="text-[9px] font-black text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded w-fit tracking-widest uppercase shadow-sm">Verified V4</span>
                                <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-tighter w-fit">พร้อมขาย 1 คัน</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <div className="font-bold text-orange-600 uppercase tracking-tight leading-none mb-1">{v.brand}</div>
                            <div className="text-[12px] font-bold text-gray-500">{v.model_desc}</div>
                          </td>
                          <td className="px-6 py-6">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em] mb-0.5">{v.type_code}</div>
                            <div className="text-[14px] font-bold text-gray-800">{v.color}</div>
                          </td>
                          <td className="px-6 py-6 text-sm font-bold text-gray-400 tabular-nums">{v.engine_size} CC</td>
                          <td className="px-6 py-6 font-mono text-[13px] font-bold text-gray-400">{v.engine_no || '-'}</td>
                          <td className="px-6 py-6 text-center">
                            <span className="px-3 py-1 bg-gray-950 text-orange-500 rounded-lg text-[10px] font-bold border border-gray-800 uppercase tracking-widest shadow-lg">{v.transfer_status || 'PS'}</span>
                          </td>
                          <td className="px-6 py-6 text-center">{agingBadge(v.aging_days)}</td>
                          <td className="px-10 py-6 text-center">
                            <button onClick={() => handleDelete(v.id)} className="p-2.5 text-gray-300 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all  border border-transparent hover:border-orange-100 shadow-inner" title="ลบรายการ"><TbTrash size={20} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-gray-50/80 px-10 py-6 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none">Receiver: {formData.receiver_staff_id || 'NOT ASSIGNED'}</span>
                  <span className="text-[18px] font-bold text-orange-600 tracking-tighter uppercase leading-none">{vehicles.length} Units <span className="text-[11px] tracking-widest ml-1">Confirmed</span></span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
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
