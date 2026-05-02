import { useState } from 'react';
import { FaPlus, FaFloppyDisk, FaTrash } from 'react-icons/fa6';
import { TbFileDescription, TbCurrencyBaht, TbMotorbike, TbTools } from 'react-icons/tb';
import { useRepairCost } from '../hooks/useRepairCost';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, InquiryButton, PageHeader, SearchBar } from '../../components';
import type { RepairCostFormData, RepairPartItem } from '../repair-types';
import { Alert } from '@/utils/sweetalert';

const emptyRepairForm: RepairCostFormData = {
  job_no: '', record_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0, staff_id: '', mechanic_id: '', vat_rate: 7,
  chassis_no: '', brand: '', model: '', sub_model: '', color: '', license_plate: '',
  status: 'pending', note: '',
};

const RepairCostPage = () => {
  const { items, addItem, updateItem } = useRepairCost();
  const { items: branches } = useStockBranch();

  // === UI State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'info' | 'parts'>('info');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [chassisModalOpen, setChassisModalOpen] = useState(false);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [mechanicModalOpen, setMechanicModalOpen] = useState(false);

  // === Form State ===
  const [formData, setFormData] = useState<RepairCostFormData>({ ...emptyRepairForm });
  const [partList, setPartList] = useState<Omit<RepairPartItem, 'id'>[]>([]);

  // === Mock Data ===
  const mockVehicles = [
    { chassis_no: 'MRHGB2120NY000001', brand: 'Honda', model: 'PCX160', sub_model: 'ABS', color: 'ขาว Pearl', license_plate: '1กข-1234 กทม.' },
    { chassis_no: 'MRHGB2120NY000002', brand: 'Honda', model: 'PCX160', sub_model: 'Standard', color: 'ดำ', license_plate: '2กค-5678 กทม.' },
  ];
  const mockStaff = [{ emp_code: 'EMP-001', name: 'สมชาย รักดี' }];
  const mockMechanics = [{ emp_code: 'MCH-001', name: 'ช่างเอก สารพัดซ่อม' }];

  const filteredItems = items.filter(i => 
    i.job_no.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.chassis_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const goodsValue = partList.reduce((s, v) => s + (v.unit_cost * v.quantity), 0);
  const vatAmount = partList.reduce((s, v) => s + v.item_vat, 0);
  const netTotal = goodsValue + vatAmount;

  // === Handlers ===
  const handleNewRepairEntry = (isQuickAction = false) => {
    const reset = () => {
      setFormData({ ...emptyRepairForm, job_no: `JOB-${new Date().getTime().toString().slice(-6)}` });
      setPartList([]);
      setEditingId(null);
      setIsFormOpen(true);
      setActiveTab('info');
    };

    if (isQuickAction) {
      reset();
      return;
    }

    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then((result) => {
      if (result.isConfirmed) reset();
    });
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setPartList([...item.items]);
    setIsFormOpen(true);
    setActiveTab('info');
  };

  const handlePartChange = (index: number, field: keyof Omit<RepairPartItem, 'id'>, value: string | number) => {
    const newList = [...partList];
    const item = { ...newList[index], [field]: value } as Omit<RepairPartItem, 'id'>;
    if (field === 'unit_cost' || field === 'quantity') {
      const cost = item.unit_cost * item.quantity;
      item.item_vat = Math.round(cost * (formData.vat_rate / 100) * 100) / 100;
      item.total_inc_vat = cost + item.item_vat;
    }
    newList[index] = item;
    setPartList(newList);
  };

  const handleSubmit = () => {
    if (!formData.chassis_no || !formData.branch_id) return;
    if (editingId) updateItem(editingId, formData, partList);
    else addItem(formData, partList);
    setIsFormOpen(false);
    Alert.toast('บันทึกข้อมูลเรียบร้อย', 'success');
  };

  const labelClass = 'text-[13px] font-bold text-gray-700 leading-tight';
  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all bg-white shadow-sm';

  return (
    <div className="space-y-6">
      <PageHeader icon={TbTools} title="บันทึกต้นทุนค่าซ่อมรถ"
        breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'บันทึกต้นทุน' }, { label: 'บันทึกต้นทุนค่าซ่อมรถ', active: true }]} />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลซ JOB, เลขตัวถัง..." />
        <div className="flex items-center gap-3">
          <InquiryButton title="สอบถามงานซ่อม" columns={[{ key: 'job_no', label: 'เลขที่ JOB' }, { key: 'chassis_no', label: 'เลขตัวถัง' }]} data={items} onSelect={handleEdit} customTrigger={(onClick) => (
            <button type="button" onClick={onClick} className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all  shadow-sm">
              <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-500 shadow-sm">?</div> สอบถาม
            </button>
          )} />
          <button onClick={() => handleNewRepairEntry(false)} className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all  shadow-sm">
            <div className="w-5 h-5 rounded-md bg-orange-200 flex items-center justify-center font-bold text-[10px] text-orange-700 shadow-sm">+</div> เริ่มรายการใหม่
          </button>
        </div>
      </div>

      {isFormOpen && (
        <section id="repair-form-section" className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden group/form">
          <div className="flex border-b border-gray-100 bg-white px-8 pt-2">
            <button onClick={() => setActiveTab('info')} className={`px-8 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'info' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}>
              <div className="flex items-center gap-2"><TbMotorbike size={18} /> ข้อมูลรถและพนักงาน</div>
            </button>
            <button onClick={() => setActiveTab('parts')} className={`px-8 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'parts' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}>
              <div className="flex items-center gap-2"><TbTools size={18} /> รายการอะไหล่ + ค่าแรง</div>
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'info' ? (
              <div className="space-y-5 bg-gray-50/60 p-6 rounded-xl">
                
                {/* Card 1: ข้อมูลเอกสาร */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/section">
                  <div className="bg-gray-950 px-6 py-3 border-b-2 border-orange-500 flex items-center gap-2">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 text-gray-400 rounded-lg shadow-inner group-hover/section:text-orange-500 transition-colors"><TbFileDescription size={16} /></div>
                    <span className="text-[12px] font-bold text-white uppercase tracking-[0.15em]">ข้อมูลเอกสารประกอบงานซ่อม</span>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2 group/field">
                      <label className={labelClass}>เลขที่ JOB</label>
                      <input type="text" value={formData.job_no} readOnly className={`${inputClass} bg-gray-50 text-gray-400 shadow-inner`} />
                    </div>
                    <div className="space-y-2 group/field">
                      <label className={labelClass}>วันที่บันทึก *</label>
                      <input type="date" value={formData.record_date} onChange={e => setFormData({...formData, record_date: e.target.value})} className={`${inputClass} bg-orange-50/20 border-orange-100`} />
                    </div>
                    <div className="space-y-2 group/field">
                      <LookupField label="สาขาที่บันทึก *" value={branches.find(b => b.id === formData.branch_id)?.branch_name ?? ''} onClick={() => setBranchModalOpen(true)} />
                    </div>
                  </div>
                </div>

                {/* Card 2: ข้อมูลรถที่ซ่อม */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/section">
                  <div className="bg-gray-950 px-6 py-3 border-b-2 border-orange-500 flex items-center gap-2">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 text-gray-400 rounded-lg shadow-inner group-hover/section:text-orange-500 transition-colors"><TbMotorbike size={16} /></div>
                    <span className="text-[12px] font-bold text-white uppercase tracking-[0.15em]">รายละเอียดรถที่เข้ารับบริการ</span>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <LookupField label="หมายเลขตัวถัง *" value={formData.chassis_no} onClick={() => setChassisModalOpen(true)} />
                    <div className="space-y-2"><label className={labelClass}>ยี่ห้อ</label><input type="text" value={formData.brand} readOnly className={`${inputClass} bg-gray-50/50 text-orange-600`} /></div>
                    <div className="space-y-2"><label className={labelClass}>รุ่น</label><input type="text" value={formData.model} readOnly className={`${inputClass} bg-gray-50/50 text-gray-800`} /></div>
                    <div className="space-y-2"><label className={labelClass}>สเปก/แบบผลิต</label><input type="text" value={formData.sub_model} readOnly className={`${inputClass} bg-gray-50/50 text-gray-500`} /></div>
                    <div className="space-y-2"><label className={labelClass}>สีตัวรถ</label><input type="text" value={formData.color} readOnly className={`${inputClass} bg-gray-50/50 text-gray-500`} /></div>
                    <div className="space-y-2"><label className={labelClass}>ทะเบียนรถ</label><input type="text" value={formData.license_plate} readOnly className={`${inputClass} bg-orange-50/50 text-orange-700 font-bold border-orange-100`} /></div>
                  </div>
                </div>

                {/* Card 3: ผู้เกี่ยวข้อง */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/section">
                  <div className="bg-gray-950 px-6 py-3 border-b-2 border-orange-500 flex items-center gap-2">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 text-gray-400 rounded-lg shadow-inner group-hover/section:text-orange-500 transition-colors"><TbCurrencyBaht size={16} /></div>
                    <span className="text-[12px] font-bold text-white uppercase tracking-[0.15em]">พนักงานและเงื่อนไขภาษี</span>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <LookupField label="พนักงานผู้บันทึก" value={formData.staff_id} onClick={() => setStaffModalOpen(true)} />
                    <LookupField label="รหัสช่างซ่อม" value={formData.mechanic_id} onClick={() => setMechanicModalOpen(true)} />
                    <div className="space-y-2 group/field">
                      <label className={labelClass}>ภาษีมูลค่าเพิ่ม (%)</label>
                      <input type="number" value={formData.vat_rate} onChange={e => setFormData({...formData, vat_rate: Number(e.target.value)})} className={inputClass} />
                    </div>
                    <div className="space-y-2 group/field">
                      <label className={labelClass}>เกรด (ขาออก)</label>
                      <select className={inputClass}><option>A (ดีมาก)</option><option>B (ดี)</option></select>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end pt-4">
                  <button onClick={() => setActiveTab('parts')} className="bg-orange-500 text-white px-10 py-3.5 rounded-2xl text-sm font-bold shadow-lg shadow-orange-200/50 hover:bg-orange-600 transition-all flex items-center gap-3  border border-orange-400">
                    ถัดไป: สรุปรายการอะไหล่และค่าแรง <TbTools className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/table">
                  <div className="bg-gray-950 px-8 py-5 flex justify-between items-center border-b-2 border-orange-500">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-900 border border-gray-800 text-orange-500 rounded-xl shadow-inner"><TbTools size={20} /></div>
                      <h3 className="text-white font-bold text-[14px] uppercase tracking-[0.15em]">รายการอะไหล่ + ค่าแรง <span className="text-gray-500 font-medium ml-2 opacity-60">(Parts & Labor Items)</span></h3>
                    </div>
                    <button onClick={() => setPartList([...partList, { item_name: '', quantity: 1, unit_cost: 0, item_vat: 0, total_inc_vat: 0 }])} className="px-5 py-2 bg-orange-500/10 border border-orange-500/20 text-orange-500 rounded-xl text-xs font-bold hover:bg-orange-500 hover:text-white transition-all  shadow-sm">
                      + เพิ่มรายการใหม่
                    </button>
                  </div>
                  <div className="overflow-x-auto"><table className="w-full text-left">
                    <thead className="bg-gray-50/80 text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4 w-16 text-center">ลำดับ</th>
                        <th className="px-6 py-4">รายการ / รายละเอียด</th>
                        <th className="px-6 py-4 text-center w-24">จำนวน</th>
                        <th className="px-6 py-4 text-right w-32">ทุน/หน่วย</th>
                        <th className="px-6 py-4 text-right w-24">ภาษี</th>
                        <th className="px-6 py-4 text-right w-36">รวมสุทธิ</th>
                        <th className="px-6 py-4 w-16"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {partList.map((item, idx) => (
                        <tr key={idx} className="hover:bg-orange-50/30 transition-all border-b border-gray-50 last:border-0 group/row">
                          <td className="px-6 py-4 text-center text-gray-300 font-bold">{idx+1}</td>
                          <td className="px-6 py-4"><input type="text" value={item.item_name} onChange={e => handlePartChange(idx, 'item_name', e.target.value)} className="w-full bg-transparent border-none p-0 text-[14px] font-bold text-gray-800 outline-none placeholder:text-gray-300 focus:placeholder:text-gray-200" placeholder="ระบุรายการอะไหล่หรือค่าแรง..." /></td>
                          <td className="px-6 py-4"><input type="number" value={item.quantity} onChange={e => handlePartChange(idx, 'quantity', Number(e.target.value))} className="w-full bg-transparent border-none text-center text-[14px] font-bold text-gray-900 outline-none focus:text-orange-600" /></td>
                          <td className="px-6 py-4"><input type="number" value={item.unit_cost || ''} onChange={e => handlePartChange(idx, 'unit_cost', Number(e.target.value))} className="w-full bg-transparent border-none text-right text-[14px] font-bold text-gray-900 outline-none focus:text-orange-600" placeholder="0.00" /></td>
                          <td className="px-6 py-4 text-right text-[11px] font-bold text-gray-400 tracking-tight">{item.item_vat.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td className="px-6 py-4 text-right text-[14px] font-bold text-gray-950 tracking-tight">{item.total_inc_vat.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td className="px-6 py-4 text-center">
                            <button onClick={() => setPartList(partList.filter((_, i) => i !== idx))} className="p-2 text-gray-200 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all  opacity-0 group-hover/row:opacity-100">
                              <FaTrash className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table></div>
                </div>

                <div className="flex justify-end pt-4">
                   <div className="w-full sm:w-96 bg-gray-50/50 rounded-[2rem] p-8 border border-gray-100 space-y-5 shadow-inner relative overflow-hidden group/summary">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                      <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none"><span>Sub-Total (Excl. VAT)</span><span className="text-gray-700 font-mono text-[14px]">{goodsValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
                      <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none"><span>Tax Amount ({formData.vat_rate}%)</span><span className="text-gray-700 font-mono text-[14px]">{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
                      <div className="pt-5 border-t border-gray-200 flex justify-between items-center relative z-10">
                         <span className="font-bold text-[12px] text-gray-950 uppercase tracking-[0.15em] group-hover/summary:text-orange-500 transition-colors">Grand Total Net</span>
                         <div className="text-right">
                           <span className="text-3xl font-bold text-orange-600 tracking-tighter leading-none">{netTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                           <p className="text-[10px] font-bold text-orange-300 uppercase tracking-[0.2em] mt-1">BAHT / THB</p>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="flex justify-between items-center border-t border-gray-100 pt-8 mt-4">
                   <button onClick={() => setActiveTab('info')} className="text-gray-400 font-bold text-[13px] hover:text-orange-500 transition-all flex items-center gap-2  group/back">
                      <div className="p-2 bg-gray-50 rounded-xl group-hover/back:bg-orange-50 transition-colors"><TbMotorbike className="w-5 h-5" /></div> ย้อนกลับไปหน้าข้อมูลรถ
                    </button>
                   <div className="flex gap-3">
                      <button onClick={() => setIsFormOpen(false)} className="px-8 py-3 text-gray-400 font-bold text-sm hover:text-gray-700 hover:bg-gray-50 rounded-2xl transition-all  border border-transparent hover:border-gray-200">ยกเลิก</button>
                      <button onClick={handleSubmit} className="px-10 py-3 bg-orange-500 text-white font-bold rounded-2xl shadow-lg shadow-orange-200/50 hover:bg-orange-600 transition-all flex items-center gap-3  border border-orange-400"><FaFloppyDisk className="w-4 h-4" /> บันทึกข้อมูลงานซ่อม</button>
                   </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden group/maintable">
        <div className="bg-gray-950 px-10 py-6 border-b-2 border-orange-500 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbTools size={20} /></div>
            <h3 className="text-white font-bold text-[15px] tracking-[0.05em] uppercase">รายการงานซ่อมล่าสุดที่บันทึกเข้าสต็อก <span className="text-gray-500 font-medium ml-2 opacity-60">Recent Repair Entries</span></h3>
          </div>
          <div className="px-5 py-2 bg-orange-500/10 rounded-full border border-orange-500/20 backdrop-blur-md">
            <span className="text-[11px] text-orange-500 font-bold uppercase tracking-[0.2em]">Live Database</span>
          </div>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-left">
            <thead className="bg-gray-50/80 text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-5">เลขที่ JOB</th>
                <th className="px-8 py-5">เลขตัวถัง / ทะเบียน</th>
                <th className="px-8 py-5 text-center">วันที่บันทึก</th>
                <th className="px-8 py-5 text-right">จำนวนเงินสุทธิ</th>
                <th className="px-8 py-5 text-center">สถานะงาน</th>
                <th className="px-8 py-5 w-20"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-orange-50/30 group text-sm border-b border-gray-50 last:border-0 transition-all">
                  <td className="px-8 py-5 font-bold text-gray-950 tracking-tight">{item.job_no}</td>
                  <td className="px-8 py-5">
                    <div className="font-bold text-gray-800 leading-none mb-1.5 tracking-tight font-mono">{item.chassis_no}</div>
                    <div className="inline-block px-2 py-0.5 bg-orange-50 text-orange-600 rounded-md text-[10px] font-bold border border-orange-100 uppercase tracking-widest">{item.license_plate}</div>
                  </td>
                  <td className="px-8 py-5 text-center text-[13px] font-bold text-gray-500 tabular-nums">{item.record_date}</td>
                  <td className="px-8 py-5 text-right font-bold text-gray-900 tracking-tight text-[15px]">{item.net_total.toLocaleString()}</td>
                  <td className="px-8 py-5 text-center">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${item.status === 'recorded' ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-50 text-gray-400 border-gray-200'}`}>
                      {item.status === 'recorded' ? 'บันทึกแล้ว' : 'รอบันทึก'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right"><button onClick={() => handleEdit(item)} className="p-2.5 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all  border border-transparent hover:border-orange-100"><TbFileDescription size={20} /></button></td>
                </tr>
              ))}
            </tbody>
        </table></div>
      </div>

      <LookupModal open={branchModalOpen} title="เลือกสาขา" lazy data={branches} columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData({...formData, branch_id: b.id}); setBranchModalOpen(false); }} onClose={() => setBranchModalOpen(false)} />
      <LookupModal open={chassisModalOpen} title="ค้นหารถ" lazy data={mockVehicles} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง' }, { key: 'license_plate', label: 'ทะเบียน' }]} onSelect={v => { setFormData({...formData, ...v}); setChassisModalOpen(false); }} onClose={() => setChassisModalOpen(false)} />
      <LookupModal open={staffModalOpen} title="เลือกพนักงาน" lazy data={mockStaff} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData({...formData, staff_id: s.emp_code}); setStaffModalOpen(false); }} onClose={() => setStaffModalOpen(false)} />
      <LookupModal open={mechanicModalOpen} title="เลือกช่าง" lazy data={mockMechanics} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={m => { setFormData({...formData, mechanic_id: m.emp_code}); setMechanicModalOpen(false); }} onClose={() => setMechanicModalOpen(false)} />
    </div>
  );
};

export default RepairCostPage;
