import { useState } from 'react';
import { FaPlus, FaFloppyDisk, FaTrash } from 'react-icons/fa6';
import { TbFileDescription, TbCurrencyBaht, TbMotorbike, TbTools } from 'react-icons/tb';
import { useRepairCost } from '../hooks/useRepairCost';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, LookupField, InquiryButton, PageHeader, SearchBar } from '../../components';
import type { RepairCostFormData, RepairPartItem } from '../repair-types';
import Swal from 'sweetalert2';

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
  const handleNewRepair = () => {
    setFormData({ ...emptyRepairForm, job_no: `JOB-${new Date().getTime().toString().slice(-6)}` });
    setPartList([]);
    setEditingId(null);
    setIsFormOpen(true);
    setActiveTab('info');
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
    Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อย', 'success');
  };

  const labelClass = 'text-sm font-semibold text-gray-600';
  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';

  return (
    <div className="space-y-6">
      <PageHeader icon={TbTools} title="บันทึกต้นทุนค่าซ่อมรถ"
        breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'บันทึกต้นทุน' }, { label: 'บันทึกต้นทุนค่าซ่อมรถ', active: true }]} />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลซ JOB, เลขตัวถัง..." />
        <div className="flex items-center gap-3">
          <InquiryButton title="สอบถามงานซ่อม" columns={[{ key: 'job_no', label: 'เลขที่ JOB' }, { key: 'chassis_no', label: 'เลขตัวถัง' }]} data={items} onSelect={handleEdit} />
          <button onClick={handleNewRepair} className="bg-accent-500 text-white px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
            <FaPlus className="w-4 h-4" />บันทึกงานซ่อมใหม่
          </button>
        </div>
      </div>

      {isFormOpen && (
        <section id="repair-form-section" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex border-b border-gray-100 bg-gray-50/30">
            <button onClick={() => setActiveTab('info')} className={`px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'info' ? 'border-accent-400 text-accent-700 bg-white' : 'border-transparent text-gray-500'}`}>
              <TbMotorbike className="inline mr-2" />ข้อมูลรถและพนักงาน
            </button>
            <button onClick={() => setActiveTab('parts')} className={`px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'parts' ? 'border-accent-400 text-accent-700 bg-white' : 'border-transparent text-gray-500'}`}>
              <TbTools className="inline mr-2" />รายการอะไหล่ + ค่าแรง
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'info' ? (
              <div className="space-y-5 bg-gray-50/60 p-6 rounded-xl">
                
                {/* Card 1: ข้อมูลเอกสาร */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="border-l-4 border-gray-400 px-5 py-3 bg-gray-50/40 font-bold text-sm text-gray-700 flex items-center gap-2">
                    <TbFileDescription className="w-4 h-4 text-gray-500" /> Card 1: ข้อมูลเอกสาร
                  </div>
                  <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className={labelClass}>เลขที่ JOB</label>
                      <input type="text" value={formData.job_no} readOnly className={`${inputClass} bg-gray-50`} />
                    </div>
                    <div className="space-y-2">
                      <label className={labelClass}>วันที่บันทึก *</label>
                      <input type="date" value={formData.record_date} onChange={e => setFormData({...formData, record_date: e.target.value})} className={inputClass} />
                    </div>
                    <div className="space-y-2">
                      <LookupField label="สาขาที่บันทึก *" value={branches.find(b => b.id === formData.branch_id)?.branch_name ?? ''} onClick={() => setBranchModalOpen(true)} />
                    </div>
                  </div>
                </div>

                {/* Card 2: ข้อมูลรถที่ซ่อม */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="border-l-4 border-accent-400 px-5 py-3 bg-accent-50/40 font-bold text-sm text-gray-700 flex items-center gap-2">
                    <TbMotorbike className="w-4 h-4 text-accent-500" /> Card 2: ข้อมูลรถที่ซ่อม
                  </div>
                  <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <LookupField label="หมายเลขตัวถัง *" value={formData.chassis_no} onClick={() => setChassisModalOpen(true)} />
                    <div className="space-y-2"><label className={labelClass}>ยี่ห้อ</label><input type="text" value={formData.brand} readOnly className={`${inputClass} bg-gray-50`} /></div>
                    <div className="space-y-2"><label className={labelClass}>รุ่น</label><input type="text" value={formData.model} readOnly className={`${inputClass} bg-gray-50`} /></div>
                    <div className="space-y-2"><label className={labelClass}>แบบ</label><input type="text" value={formData.sub_model} readOnly className={`${inputClass} bg-gray-50`} /></div>
                    <div className="space-y-2"><label className={labelClass}>สีที่ผลิต</label><input type="text" value={formData.color} readOnly className={`${inputClass} bg-gray-50`} /></div>
                    <div className="space-y-2"><label className={labelClass}>ทะเบียน</label><input type="text" value={formData.license_plate} readOnly className={`${inputClass} bg-gray-50 text-accent-700 font-bold`} /></div>
                  </div>
                </div>

                {/* Card 3: ผู้เกี่ยวข้อง */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="border-l-4 border-blue-400 px-5 py-3 bg-blue-50/40 font-bold text-sm text-gray-700 flex items-center gap-2">
                    <TbCurrencyBaht className="w-4 h-4 text-blue-500" /> Card 3: ผู้เกี่ยวข้อง
                  </div>
                  <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <LookupField label="พนักงานผู้บันทึก" value={formData.staff_id} onClick={() => setStaffModalOpen(true)} />
                    <LookupField label="รหัสช่างซ่อม" value={formData.mechanic_id} onClick={() => setMechanicModalOpen(true)} />
                    <div className="space-y-2">
                      <label className={labelClass}>ภาษีมูลค่าเพิ่ม (%)</label>
                      <input type="number" value={formData.vat_rate} onChange={e => setFormData({...formData, vat_rate: Number(e.target.value)})} className={inputClass} />
                    </div>
                    <div className="space-y-2">
                      <label className={labelClass}>เกรด (ขาออก)</label>
                      <select className={inputClass}><option>A (ดีมาก)</option><option>B (ดี)</option></select>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end pt-2">
                  <button onClick={() => setActiveTab('parts')} className="bg-gradient-to-r from-accent-400 to-accent-600 text-white px-10 py-3 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2">
                    ถัดไป: รายการอะไหล่ →
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-4 bg-gray-50 flex justify-between border-b"><span className="text-sm font-bold text-gray-700">Repair Items</span>
                  <button onClick={() => setPartList([...partList, { item_name: '', quantity: 1, unit_cost: 0, item_vat: 0, total_inc_vat: 0 }])} className="bg-white text-accent-600 px-3 py-1.5 rounded-lg border border-accent-200 text-xs font-bold">+ เพิ่มรายการ</button></div>
                  <div className="overflow-x-auto"><table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-[10px] uppercase font-bold border-b">
                      <tr><th className="px-4 py-3 w-12">#</th><th className="px-4 py-3">รายการ</th><th className="px-4 py-3 text-center">จำนวน</th><th className="px-4 py-3 text-right">ทุน/หน่วย</th><th className="px-4 py-3 text-right">ภาษี</th><th className="px-4 py-3 text-right">รวมภาษี</th><th className="w-12"></th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {partList.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="px-4 text-gray-400 text-xs">{idx+1}</td>
                          <td className="px-4"><input type="text" value={item.item_name} onChange={e => handlePartChange(idx, 'item_name', e.target.value)} className="w-full bg-transparent border-none p-0 text-sm" placeholder="ระบุรายการ..." /></td>
                          <td className="px-4"><input type="number" value={item.quantity} onChange={e => handlePartChange(idx, 'quantity', Number(e.target.value))} className="w-full bg-transparent border-none text-center text-sm font-bold" /></td>
                          <td className="px-4"><input type="number" value={item.unit_cost || ''} onChange={e => handlePartChange(idx, 'unit_cost', Number(e.target.value))} className="w-full bg-transparent border-none text-right text-sm font-bold" placeholder="0.00" /></td>
                          <td className="px-4 text-right text-xs text-gray-500">{item.item_vat.toLocaleString()}</td>
                          <td className="px-4 text-right text-sm font-bold text-gray-900">{item.total_inc_vat.toLocaleString()}</td>
                          <td className="text-center"><button onClick={() => setPartList(partList.filter((_, i) => i !== idx))} className="text-gray-300 hover:text-red-500"><FaTrash className="w-3 h-3" /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table></div>
                </div>

                <div className="flex justify-end pt-4">
                   <div className="w-full sm:w-80 bg-gray-50 rounded-xl p-5 border border-gray-100 space-y-3">
                      <div className="flex justify-between text-sm"><span className="text-gray-500">ราคาทุนก่อนภาษี</span><span className="font-bold">{goodsValue.toLocaleString()}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-gray-500">ภาษี ({formData.vat_rate}%)</span><span className="font-bold">{vatAmount.toLocaleString()}</span></div>
                      <div className="pt-3 border-t flex justify-between items-center"><span className="font-bold text-gray-700">ราคาทุนรวมภาษี</span><span className="text-2xl font-black text-accent-600">{netTotal.toLocaleString()}</span></div>
                   </div>
                </div>

                <div className="flex justify-between items-center border-t pt-6">
                   <button onClick={() => setActiveTab('info')} className="text-gray-500 font-bold text-sm">← ย้อนกลับ</button>
                   <div className="flex gap-3">
                      <button onClick={() => setIsFormOpen(false)} className="px-6 py-2.5 text-gray-500 font-bold text-sm bg-gray-100 rounded-xl">ยกเลิก</button>
                      <button onClick={handleSubmit} className="px-8 py-2.5 bg-accent-500 text-white font-bold rounded-xl shadow-lg flex items-center gap-2"><FaFloppyDisk />บันทึกข้อมูล</button>
                   </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-widest">รายการงานซ่อมในระบบ</div>
        <div className="overflow-x-auto"><table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-400 text-[10px] uppercase font-bold border-b">
              <tr><th className="px-6 py-4">เลขที่ JOB</th><th className="px-6 py-4">เลขตัวถัง / ทะเบียน</th><th className="px-6 py-4 text-center">วันที่</th><th className="px-6 py-4 text-right">จำนวนเงิน</th><th className="px-6 py-4 text-center">สถานะ</th><th className="px-6 py-4"></th></tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50 group text-sm">
                  <td className="px-6 py-4 font-bold text-gray-800">{item.job_no}</td>
                  <td className="px-6 py-4"><div className="font-medium text-gray-700">{item.chassis_no}</div><div className="text-[10px] text-accent-500">{item.license_plate}</div></td>
                  <td className="px-6 py-4 text-center text-gray-500">{item.record_date}</td>
                  <td className="px-6 py-4 text-right font-bold">{item.net_total.toLocaleString()}</td>
                  <td className="px-6 py-4 text-center"><span className={`px-3 py-1 rounded-full text-[10px] font-bold ${item.status === 'recorded' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>{item.status === 'recorded' ? 'บันทึกแล้ว' : 'รอบันทึก'}</span></td>
                  <td className="px-6 py-4 text-right"><button onClick={() => handleEdit(item)} className="p-2 opacity-0 group-hover:opacity-100 text-accent-500"><TbFileDescription className="w-5 h-5" /></button></td>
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
