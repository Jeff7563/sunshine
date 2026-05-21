import { useState, useMemo } from 'react';
import { useEmployee } from '@/features/parameters/setup-organization/employees/hooks/useEmployee';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { TbFileDescription, TbCurrencyBaht, TbTools } from 'react-icons/tb';
import { useRepairCost } from '../hooks/useRepairCost';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { LookupModal, InquiryButton, PageHeader, SearchBar, ActionSpeedDial, StickyFormHeader, SummaryCard } from '../../../components';
import { FormInput, LookupInput, FormSelect } from '../../../components/FormElements';
import type { RepairCostFormData, RepairPartItem, RepairCostItem } from '../repair-types';
import type { BranchItem } from '../../../types';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { Account } from '@/features/auth/types';

const emptyRepairForm: RepairCostFormData = {
  job_no: '', record_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0, staff_id: '', mechanic_id: '', vat_rate: 7,
  chassis_no: '', brand: '', model: '', sub_model: '', color: '', license_plate: '',
  status: 'pending', note: '',
};

interface VehicleItem {
  chassis_no: string;
  brand: string;
  model: string;
  sub_model: string;
  color: string;
  license_plate: string;
}

interface StaffItem {
  emp_code: string;
  name: string;
}

interface MechanicItem {
  emp_code: string;
  name: string;
}

const RepairCostPage = () => {
  const { items, addItem, updateItem } = useRepairCost();
  const { items: branches } = useStockBranch();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'เนเธญเธ”เธกเธดเธเธฃเธฐเธเธ';
  const { data: employees } = useEmployee();
  const { vehicles: vehicleMasterList } = useVehicleMaster();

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

  // === Real Data from Centralized Hooks ===
  const uiVehicles = (vehicleMasterList || []).map(v => ({
    ...v,
    brand: v.brand_name,
    model: v.model_name,
    sub_model: (v as any).model_desc || 'Standard'
  }));
  const uiStaff = (employees || []).map(e => ({ emp_code: e.employee_code, name: `${e.first_name} ${e.last_name}` }));
  const uiMechanics = uiStaff; // เธ–เนเธฒเนเธเธญเธเธฒเธเธ•เธกเธตเธเธดเธฅเธ”เน role เธเนเธชเธฒเธกเธฒเธฃเธ– filter เนเธ”เน

  const filteredItems = useMemo(() => {
    return items.filter(i => 
      i.job_no.toLowerCase().includes(searchTerm.toLowerCase()) || 
      i.chassis_no.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [items, searchTerm]);

  const goodsValue = useMemo(() => partList.reduce((s, v) => s + (v.unit_cost * v.quantity), 0), [partList]);
  const vatAmount = useMemo(() => partList.reduce((s, v) => s + v.item_vat, 0), [partList]);
  const netTotal = useMemo(() => goodsValue + vatAmount, [goodsValue, vatAmount]);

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

    Alert.confirm('เน€เธฃเธดเนเธกเธฃเธฒเธขเธเธฒเธฃเนเธซเธกเน?', 'เธเนเธญเธกเธนเธฅเธ—เธตเนเธเธดเธกเธเนเธเนเธฒเธเนเธงเนเธเธฐเธ–เธนเธเธฅเนเธฒเธเธ—เธฑเนเธเธซเธกเธ”').then((result) => {
      if (result.isConfirmed) reset();
    });
  };

  const handleEdit = (item: RepairCostItem) => {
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
    Alert.success('เธเธฑเธเธ—เธถเธเธเนเธญเธกเธนเธฅเน€เธฃเธตเธขเธเธฃเนเธญเธข');
  };

  return (
    <div className="h-full bg-gray-50/20 overflow-auto">
      {isFormOpen ? (
        <div className="flex flex-col min-h-full bg-white relative">
          <StickyFormHeader
            title="เธเธฑเธเธ—เธถเธเธ•เนเธเธ—เธธเธเธเนเธฒเธเนเธญเธกเธฃเธ–" icon={TbTools}
            breadcrumbs={[{ label: 'Stock' }, { label: 'Repair Cost' }, { label: 'Form', active: true }]}
            onBack={() => setIsFormOpen(false)} onSave={handleSubmit}
            onExit={() => setIsFormOpen(false)} onNew={() => handleNewRepairEntry(false)}
            recorderName={formData.staff_id || userName || '-'}
            recordDate={formData.record_date || '-'}
            docNo={formData.job_no || '--'} docLabel="Job No." saveLabel="เธเธฑเธเธ—เธถเธเธเนเธญเธกเธนเธฅเธเธฒเธเธเนเธญเธก"
            leftActions={
              <InquiryButton title="เธชเธญเธเธ–เธฒเธกเธเธฒเธเธเนเธญเธก" columns={[{ key: 'job_no', label: 'เน€เธฅเธเธ—เธตเน JOB' }, { key: 'chassis_no', label: 'เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ' }]} data={items} onSelect={handleEdit} />
            }
          />

          <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm">
            <button onClick={() => setActiveTab('info')} className={`px-8 py-5 text-sm transition-all border-b-[3px] relative -mb-[px] ${activeTab === 'info' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
              <div className="flex items-center gap-3"><TbTools size={20} className={activeTab === 'info' ? 'text-orange-500' : 'text-gray-300'} /> เธเนเธญเธกเธนเธฅเธฃเธ–เนเธฅเธฐเธเธเธฑเธเธเธฒเธ</div>
            </button>
            <button onClick={() => setActiveTab('parts')} className={`px-8 py-5 text-sm transition-all border-b-[3px] relative -mb-[px] ${activeTab === 'parts' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
              <div className="flex items-center gap-3"><TbTools size={20} className={activeTab === 'parts' ? 'text-orange-500' : 'text-gray-300'} /> เธฃเธฒเธขเธเธฒเธฃเธญเธฐเนเธซเธฅเน + เธเนเธฒเนเธฃเธ</div>
            </button>
            <div className="flex-1" />
            <div className="flex items-center pr-10">
              <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-[10px] font-bold text-orange-600 uppercase tracking-widest italic shadow-sm">
                {editingId ? `Edit / ${formData.job_no}` : 'New Transaction'}
              </span>
            </div>
          </div>

          <div className="flex-1 p-8 max-w-[1600px] w-full mx-auto">
            {activeTab === 'info' ? (
              <div className="space-y-5 bg-gray-50/60 p-6 rounded-xl">
                
                {/* Card 1: เธเนเธญเธกเธนเธฅเน€เธญเธเธชเธฒเธฃ */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/section">
                  <div className="bg-gray-950 px-6 py-3 border-b-2 border-orange-500 flex items-center gap-2">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 text-gray-400 rounded-lg shadow-inner group-hover/section:text-orange-500 transition-colors"><TbFileDescription size={16} /></div>
                    <span className="text-[12px] font-bold text-white uppercase tracking-[0.15em]">เธเนเธญเธกเธนเธฅเน€เธญเธเธชเธฒเธฃเธเธฃเธฐเธเธญเธเธเธฒเธเธเนเธญเธก</span>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormInput 
                      label="เน€เธฅเธเธ—เธตเน JOB" 
                      value={formData.job_no} 
                      readOnly 
                      className="bg-gray-50 text-gray-400 shadow-inner" 
                    />
                    <FormInput 
                      label="เธงเธฑเธเธ—เธตเนเธเธฑเธเธ—เธถเธ *" 
                      type="date" 
                      value={formData.record_date} 
                      onChange={e => setFormData({...formData, record_date: e.target.value})} 
                      className="bg-orange-50/20 border-orange-100" 
                    />
                    <LookupInput 
                      label="เธชเธฒเธเธฒเธ—เธตเนเธเธฑเธเธ—เธถเธ *" 
                      value={branches.find(b => b.branch_id === formData.branch_id)?.branch_name ?? ''} 
                      onClick={() => setBranchModalOpen(true)} 
                    />
                  </div>
                </div>

                {/* Card 2: เธเนเธญเธกเธนเธฅเธฃเธ–เธ—เธตเนเธเนเธญเธก */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/section">
                  <div className="bg-gray-950 px-6 py-3 border-b-2 border-orange-500 flex items-center gap-2">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 text-gray-400 rounded-lg shadow-inner group-hover/section:text-orange-500 transition-colors"><TbTools size={16} /></div>
                    <span className="text-[12px] font-bold text-white uppercase tracking-[0.15em]">เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธฃเธ–เธ—เธตเนเน€เธเนเธฒเธฃเธฑเธเธเธฃเธดเธเธฒเธฃ</span>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <LookupInput 
                      label="เธซเธกเธฒเธขเน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ *" 
                      value={formData.chassis_no} 
                      onClick={() => setChassisModalOpen(true)} 
                    />
                    <FormInput label="เธขเธตเนเธซเนเธญ" value={formData.brand} readOnly className="bg-gray-50/50 text-orange-600" />
                    <FormInput label="เธฃเธธเนเธ" value={formData.model} readOnly className="bg-gray-50/50 text-gray-800" />
                    <FormInput label="เธชเน€เธเธ/เนเธเธเธเธฅเธดเธ•" value={formData.sub_model} readOnly className="bg-gray-50/50 text-gray-500" />
                    <FormInput label="เธชเธตเธ•เธฑเธงเธฃเธ–" value={formData.color} readOnly className="bg-gray-50/50 text-gray-500" />
                    <FormInput label="เธ—เธฐเน€เธเธตเธขเธเธฃเธ–" value={formData.license_plate} readOnly className="bg-orange-50/50 text-orange-700 font-bold border-orange-100" />
                  </div>
                </div>

                {/* Card 3: เธเธนเนเน€เธเธตเนเธขเธงเธเนเธญเธ */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/section">
                  <div className="bg-gray-950 px-6 py-3 border-b-2 border-orange-500 flex items-center gap-2">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 text-gray-400 rounded-lg shadow-inner group-hover/section:text-orange-500 transition-colors"><TbCurrencyBaht size={16} /></div>
                    <span className="text-[12px] font-bold text-white uppercase tracking-[0.15em]">เธเธเธฑเธเธเธฒเธเนเธฅเธฐเน€เธเธทเนเธญเธเนเธเธ เธฒเธฉเธต</span>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <LookupInput label="เธเธเธฑเธเธเธฒเธเธเธนเนเธเธฑเธเธ—เธถเธ" value={formData.staff_id} onClick={() => setStaffModalOpen(true)} />
                    <LookupInput label="เธฃเธซเธฑเธชเธเนเธฒเธเธเนเธญเธก" value={formData.mechanic_id} onClick={() => setMechanicModalOpen(true)} />
                    <div className="space-y-2">
                      <label className="text-[13px] font-bold text-gray-700 leading-tight">เธ เธฒเธฉเธตเธกเธนเธฅเธเนเธฒเน€เธเธดเนเธก (%)</label>
                      <input 
                        type="text" 
                        inputMode="numeric"
                        onWheel={(e) => e.currentTarget.blur()}
                        value={formData.vat_rate} 
                        onChange={e => setFormData({...formData, vat_rate: Number(e.target.value.replace(/[^0-9.]/g, ''))})} 
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all bg-white shadow-sm"
                      />
                    </div>
                    <FormSelect 
                      label="เน€เธเธฃเธ” (เธเธฒเธญเธญเธ)" 
                      options={[
                        { value: 'A', label: 'A (เธ”เธตเธกเธฒเธ)' },
                        { value: 'B', label: 'B (เธ”เธต)' }
                      ]} 
                      value="A" 
                      onChange={() => {}} 
                    />
                  </div>
                </div>
                
                <div className="flex justify-end pt-4">
                  <button onClick={() => setActiveTab('parts')} className="bg-orange-500 text-white px-10 py-3.5 rounded-2xl text-sm font-bold shadow-lg shadow-orange-200/50 hover:bg-orange-600 transition-all flex items-center gap-3  border border-orange-400">
                    เธ–เธฑเธ”เนเธ: เธชเธฃเธธเธเธฃเธฒเธขเธเธฒเธฃเธญเธฐเนเธซเธฅเนเนเธฅเธฐเธเนเธฒเนเธฃเธ <TbTools className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/table">
                  <div className="bg-gray-950 px-8 py-5 flex justify-between items-center border-b-2 border-orange-500">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-900 border border-gray-800 text-orange-500 rounded-xl shadow-inner"><TbTools size={20} /></div>
                      <h3 className="text-white font-bold text-[14px] uppercase tracking-[0.15em]">เธฃเธฒเธขเธเธฒเธฃเธญเธฐเนเธซเธฅเน + เธเนเธฒเนเธฃเธ <span className="text-gray-500 font-medium ml-2 opacity-60">(Parts & Labor Items)</span></h3>
                    </div>
                    <button onClick={() => setPartList([...partList, { item_name: '', quantity: 1, unit_cost: 0, item_vat: 0, total_inc_vat: 0 }])} className="px-5 py-2 bg-orange-500/10 border border-orange-500/20 text-orange-500 rounded-xl text-xs font-bold hover:bg-orange-500 hover:text-white transition-all  shadow-sm">
                      + เน€เธเธดเนเธกเธฃเธฒเธขเธเธฒเธฃเนเธซเธกเน
                    </button>
                  </div>
                  <div className="overflow-x-auto"><table className="w-full text-left">
                    <thead className="bg-gray-50/80 text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4 w-16 text-center">เธฅเธณเธ”เธฑเธ</th>
                        <th className="px-6 py-4">เธฃเธฒเธขเธเธฒเธฃ / เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”</th>
                        <th className="px-6 py-4 text-center w-24">เธเธณเธเธงเธ</th>
                        <th className="px-6 py-4 text-right w-32">เธ—เธธเธ/เธซเธเนเธงเธข</th>
                        <th className="px-6 py-4 text-right w-24">เธ เธฒเธฉเธต</th>
                        <th className="px-6 py-4 text-right w-36">เธฃเธงเธกเธชเธธเธ—เธเธด</th>
                        <th className="px-6 py-4 w-16"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {partList.map((item, idx) => (
                        <tr key={idx} className="hover:bg-orange-50/30 transition-all border-b border-gray-50 last:border-0 group/row">
                          <td className="px-6 py-4 text-center text-gray-300 font-bold">{idx+1}</td>
                          <td className="px-6 py-4"><input type="text" value={item.item_name} onChange={e => handlePartChange(idx, 'item_name', e.target.value)} className="w-full bg-transparent border-none p-0 text-[14px] font-bold text-gray-800 outline-none placeholder:text-gray-300 focus:placeholder:text-gray-200" placeholder="เธฃเธฐเธเธธเธฃเธฒเธขเธเธฒเธฃเธญเธฐเนเธซเธฅเนเธซเธฃเธทเธญเธเนเธฒเนเธฃเธ..." /></td>
                          <td className="px-6 py-4"><input type="text" inputMode="numeric" value={item.quantity} onWheel={(e) => e.currentTarget.blur()} onChange={e => handlePartChange(idx, 'quantity', Number(e.target.value.replace(/[^0-9.]/g, '')))} className="w-full bg-transparent border-none text-center text-[14px] font-bold text-gray-900 outline-none focus:text-orange-600" /></td>
                          <td className="px-6 py-4"><input type="text" inputMode="numeric" value={item.unit_cost || ''} onWheel={(e) => e.currentTarget.blur()} onChange={e => handlePartChange(idx, 'unit_cost', Number(e.target.value.replace(/[^0-9.]/g, '')))} className="w-full bg-transparent border-none text-right text-[14px] font-bold text-gray-900 outline-none focus:text-orange-600" placeholder="0.00" /></td>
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
                      <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none"><span>Sub-Total (Excl. VAT)</span><span className="text-gray-700 text-[14px]">{goodsValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
                      <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none"><span>Tax Amount ({formData.vat_rate}%)</span><span className="text-gray-700 text-[14px]">{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
                      <div className="pt-5 border-t border-gray-200 flex justify-between items-center relative z-10">
                         <span className="font-bold text-[12px] text-gray-950 uppercase tracking-[0.15em] group-hover/summary:text-orange-500 transition-colors">Grand Total Net</span>
                         <div className="text-right">
                           <span className="text-3xl font-bold text-orange-600 tracking-tighter leading-none">{netTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                           <p className="text-[10px] font-bold text-orange-300 uppercase tracking-[0.2em] mt-1">BAHT / THB</p>
                         </div>
                      </div>
                   </div>
                </div>
                </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-8 space-y-6 max-w-[1600px] mx-auto">
          <PageHeader icon={TbTools} title="เธเธฑเธเธ—เธถเธเธ•เนเธเธ—เธธเธเธเนเธฒเธเนเธญเธกเธฃเธ–"
            breadcrumbs={[{ label: 'เธฃเธฑเธเธชเธดเธเธเนเธฒเน€เธเนเธฒเธชเธ•เนเธญเธ' }, { label: 'เธเธฑเธเธ—เธถเธเธ•เนเธเธ—เธธเธ' }, { label: 'เธเธฑเธเธ—เธถเธเธ•เนเธเธ—เธธเธเธเนเธฒเธเนเธญเธกเธฃเธ–', active: true }]} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <SummaryCard label="เธเธฒเธเธเนเธญเธกเธ—เธฑเนเธเธซเธกเธ”" value={items.length} icon={TbFileDescription} unit="เธฃเธฒเธขเธเธฒเธฃ" color="orange" />
            <SummaryCard label="เธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ" value={items.filter(i => i.status === 'pending').length} icon={TbTools} unit="เธฃเธฒเธขเธเธฒเธฃ" color="amber" />
            <SummaryCard label="เธเธฑเธเธ—เธถเธเนเธฅเนเธง" value={items.filter(i => i.status === 'recorded').length} icon={TbCurrencyBaht} unit="เธฃเธฒเธขเธเธฒเธฃ" color="emerald" />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-[2rem] border border-gray-100 shadow-sm">
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="เธเนเธเธซเธฒเน€เธฅเธ JOB, เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ..." />
            <div className="flex items-center gap-3">
              <button onClick={() => handleNewRepairEntry(false)} className="px-6 py-3 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all shadow-sm">
                <FaPlus size={14} /> เน€เธฃเธดเนเธกเธฃเธฒเธขเธเธฒเธฃเนเธซเธกเน
              </button>
            </div>
          </div>


      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden group/maintable">
        <div className="bg-gray-950 px-10 py-6 border-b-2 border-orange-500 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbTools size={20} /></div>
            <h3 className="text-white font-bold text-[15px] tracking-[0.05em] uppercase">เธฃเธฒเธขเธเธฒเธฃเธเธฒเธเธเนเธญเธกเธฅเนเธฒเธชเธธเธ”เธ—เธตเนเธเธฑเธเธ—เธถเธเน€เธเนเธฒเธชเธ•เนเธญเธ <span className="text-gray-500 font-medium ml-2 opacity-60">Recent Repair Entries</span></h3>
          </div>
          <div className="px-5 py-2 bg-orange-500/10 rounded-full border border-orange-500/20 backdrop-blur-md">
            <span className="text-[11px] text-orange-500 font-bold uppercase tracking-[0.2em]">Live Database</span>
          </div>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-left">
            <thead className="bg-gray-50/80 text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-5">เน€เธฅเธเธ—เธตเน JOB</th>
                <th className="px-8 py-5">เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ / เธ—เธฐเน€เธเธตเธขเธ</th>
                <th className="px-8 py-5 text-center">เธงเธฑเธเธ—เธตเนเธเธฑเธเธ—เธถเธ</th>
                <th className="px-8 py-5 text-right">เธเธณเธเธงเธเน€เธเธดเธเธชเธธเธ—เธเธด</th>
                <th className="px-8 py-5 text-center">เธชเธ–เธฒเธเธฐเธเธฒเธ</th>
                <th className="px-8 py-5 w-20"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-orange-50/30 group text-sm border-b border-gray-50 last:border-0 transition-all">
                  <td className="px-8 py-5 font-bold text-gray-950 tracking-tight">{item.job_no}</td>
                  <td className="px-8 py-5">
                    <div className="font-bold text-gray-800 leading-none mb-1.5 tracking-tight">{item.chassis_no}</div>
                    <div className="inline-block px-2 py-0.5 bg-orange-50 text-orange-600 rounded-md text-[10px] font-bold border border-orange-100 uppercase tracking-widest">{item.license_plate}</div>
                  </td>
                  <td className="px-8 py-5 text-center text-[13px] font-bold text-gray-500 tabular-nums">{item.record_date}</td>
                  <td className="px-8 py-5 text-right font-bold text-gray-900 tracking-tight text-[15px]">{item.net_total.toLocaleString()}</td>
                  <td className="px-8 py-5 text-center">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${item.status === 'recorded' ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-50 text-gray-400 border-gray-200'}`}>
                      {item.status === 'recorded' ? 'เธเธฑเธเธ—เธถเธเนเธฅเนเธง' : 'เธฃเธญเธเธฑเธเธ—เธถเธ'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right"><button onClick={() => handleEdit(item)} className="p-2.5 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all  border border-transparent hover:border-orange-100"><TbFileDescription size={20} /></button></td>
                </tr>
              ))}
            </tbody>
        </table></div>
      </div>
      </div>
      )}

      <LookupModal open={branchModalOpen} title="เน€เธฅเธทเธญเธเธชเธฒเธเธฒ" data={branches} columns={[{ key: 'branch_code', label: 'เธฃเธซเธฑเธช' }, { key: 'branch_name', label: 'เธเธทเนเธญเธชเธฒเธเธฒ' }]} onSelect={(b: StockBranch) => { setFormData({...formData, branch_id: b.branch_id || b.id}); setBranchModalOpen(false); }} onClose={() => setBranchModalOpen(false)} />
      <LookupModal open={chassisModalOpen} title="เธเนเธเธซเธฒเธฃเธ–" data={uiVehicles} columns={[{ key: 'chassis_no', label: 'เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ' }, { key: 'license_plate', label: 'เธ—เธฐเน€เธเธตเธขเธ' }]} onSelect={(v: VehicleItem) => { setFormData({...formData, ...v}); setChassisModalOpen(false); }} onClose={() => setChassisModalOpen(false)} />
      <LookupModal open={staffModalOpen} title="เน€เธฅเธทเธญเธเธเธเธฑเธเธเธฒเธ" data={uiStaff} columns={[{ key: 'emp_code', label: 'เธฃเธซเธฑเธช' }, { key: 'name', label: 'เธเธทเนเธญ' }]} onSelect={(s: StaffItem) => { setFormData({...formData, staff_id: s.emp_code}); setStaffModalOpen(false); }} onClose={() => setStaffModalOpen(false)} />
      <LookupModal open={mechanicModalOpen} title="เน€เธฅเธทเธญเธเธเนเธฒเธ" data={uiMechanics} columns={[{ key: 'emp_code', label: 'เธฃเธซเธฑเธช' }, { key: 'name', label: 'เธเธทเนเธญ' }]} onSelect={(m: MechanicItem) => { setFormData({...formData, mechanic_id: m.emp_code}); setMechanicModalOpen(false); }} onClose={() => setMechanicModalOpen(false)} />
      
      <ActionSpeedDial 
        actions={['export_excel', 'print_form']} 
        onAction={(action: string) => {
          if (action === 'print_form') Alert.info('เธเธณเธฅเธฑเธเธเธดเธกเธเนเน€เธญเธเธชเธฒเธฃ...', 'เธฃเธฐเธเธเธเธณเธฅเธฑเธเน€เธ•เธฃเธตเธขเธกเนเธเธฅเนเน€เธเธทเนเธญเธ”เธฒเธงเธเนเนเธซเธฅเธ”');
          if (action === 'export_excel') Alert.success('เธชเนเธเธญเธญเธเธเนเธญเธกเธนเธฅเธชเธณเน€เธฃเนเธ', 'เธฃเธฐเธเธเนเธ”เนเธ—เธณเธเธฒเธฃเธชเนเธเธญเธญเธเนเธเธฅเน Excel เน€เธฃเธตเธขเธเธฃเนเธญเธขเนเธฅเนเธง');
        }} 
      />
    </div>
  );
};

export default RepairCostPage;
