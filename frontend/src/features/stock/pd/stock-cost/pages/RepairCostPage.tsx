import { useState, useMemo } from 'react';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { useEmployee } from '@/features/parameters/setup-organization/employees/hooks/useEmployee';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { TbFileDescription, TbCurrencyBaht, TbTools } from 'react-icons/tb';
import { useRepairCost } from '../hooks/useRepairCost';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { LookupModal, InquiryButton, PageHeader, SearchBar, ActionSpeedDial, StickyFormHeader, SummaryCard } from '../../../components';
import { FormInput, FormSelect, LookupInput } from '../../../components/FormElements';
import type { RepairCostFormData, RepairPartItem, RepairCostItem } from '../repair-types';
import type { BranchItem } from '../../../types';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const emptyRepairForm: RepairCostFormData = {
  job_no: '', record_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0, staff_id: '', vat_rate: 0,
  chassis_no: '', brand: '', model: '', sub_model: '', color: '', license_plate: '',
  status: 'pending', note: '', vehicle_condition: 'new', contract_no: '', grade: 'A'
};

interface VehicleItem {
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  sub_model: string;
  color: string;
  license_plate: string;
  manufacture_year?: number;
  purchase_price?: number;
  assessment_date?: string;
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
  const { items: branches } = useSetupBranch();
  const auth = useAuth();
  const account = auth?.account;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';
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
  const [staffModalOpen, setStaffModalOpen] = useState(false);

  // === Form State ===
  const [formData, setFormData] = useState<RepairCostFormData>({ ...emptyRepairForm });
  const [partList, setPartList] = useState<Omit<RepairPartItem, 'id'>[]>([]);

  // === Real Data from Centralized Hooks ===
  const uiVehicles = (vehicleMasterList || []).map(v => ({
    ...v,
    brand: v.brand_name || v.brand,
    model: v.model_name || v.model,
    sub_model: (v as any).model_desc || 'Standard',
    engine_no: v.engine_no,
    manufacture_year: v.manufacture_year || (v as any).year,
    purchase_price: (v as any).cost_total || (v as any).purchase_price || (v as any).cost_before_vat || 0,
    assessment_date: (v as any).receive_date || (v as any).assessment_date || ''
  }));
  const uiStaff = (employees || []).map(e => ({ emp_code: e.employee_code, name: `${e.first_name} ${e.last_name}` }));
  const uiMechanics = uiStaff; // ถ้าในอนาคตมีฟิลด์ role ก็สามารถ filter ได้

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
  const isTransactionActive = isFormOpen && Boolean(formData.chassis_no || editingId);

  const handleNewRepairEntry = (isQuickAction = false) => {
    const startNew = () => {
      setFormData({ 
        ...emptyRepairForm, 
        job_no: `JOB-${Date.now().toString().slice(-6)}`,
        staff_id: account?.acc_user || '', // default to token user
        branch_id: account?.branch_id || branches?.[0]?.branch_id || 0
      });
      setPartList([]);
      setEditingId(null);
      setIsFormOpen(true);
    };

    if (isTransactionActive) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) {
          setIsFormOpen(false);
          setEditingId(null);
        }
      });
      return;
    }

    if (isQuickAction) { startNew(); return; }
    startNew();
  };

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isFormOpen && Boolean(formData.chassis_no || editingId),
    onConfirmLeave: () => {
      setIsFormOpen(false);
      setEditingId(null);
    },
    backUrl: null
  });

  const handleEdit = (item: RepairCostItem) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setPartList([...item.items]);
    setIsFormOpen(true);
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
    Alert.success('บันทึกข้อมูลเรียบร้อย');
  };

  return (
    <div className="h-full bg-gray-50/20 overflow-auto">
        <div className="flex flex-col min-h-full bg-white relative">
          <StickyFormHeader
            title="บันทึกต้นทุนค่าซ่อมรถ" icon={TbTools}
            onBack={handleGoBack}
            onNew={() => handleNewRepairEntry(false)}
            newLabel={isTransactionActive ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
            recorderName={formData.staff_id || userName || '-'}
            recordDate={formData.record_date || '-'}
            docNo={formData.job_no || '--'} docLabel="Job No." saveLabel="บันทึกข้อมูลงานซ่อม"
            leftActions={
              <InquiryButton title="สอบถามงานซ่อม" columns={[{ key: 'job_no', label: 'เลขที่ JOB' }, { key: 'chassis_no', label: 'เลขตัวถัง' }]} data={items} onSelect={handleEdit} />
            }
          />

          {(!isTransactionActive && !editingId) && (
             <div 
                className="absolute inset-0 top-[145px] z-50 bg-white/30 cursor-pointer"
                onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเปิดใช้งานฟอร์ม')}
             />
          )}

          <div className="flex-1 p-8 max-w-[1600px] w-full mx-auto">
              <div className="space-y-6">

                {/* Card 1: ข้อมูลเอกสาร */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/section">
                  <div className="bg-gray-950 px-6 py-3 border-b-2 border-primary-500 flex items-center gap-2">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 text-gray-400 rounded-lg shadow-inner group-hover/section:text-primary-500 transition-colors"><TbFileDescription size={16} /></div>
                    <BodyText as="span" className="text-[12px] font-medium text-white uppercase tracking-[0.15em]">ข้อมูลเอกสารประกอบงานซ่อม</BodyText>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormInput 
                      label="เลขที่ JOB" 
                      value={formData.job_no} 
                      readOnly 
                      className="bg-gray-50 text-gray-400 shadow-inner" 
                    />
                    <FormInput 
                      label="วันที่บันทึก *" 
                      type="date" 
                      value={formData.record_date} 
                      onChange={(e: any) => setFormData({...formData, record_date: e.target.value})} 
                      className="bg-primary-50/20 border-primary-100" 
                    />
                    <LookupInput 
                      label="สาขาที่บันทึก *" 
                      value={branches.find((b: BranchItem) => b.branch_id === formData.branch_id)?.branch_name ?? ''} 
                      onClick={() => setBranchModalOpen(true)} 
                    />
                  </div>
                </div>

                {/* Card 2: ข้อมูลรถที่ซ่อม */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/section">
                  <div className="bg-gray-950 px-6 py-3 border-b-2 border-primary-500 flex items-center gap-2">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 text-gray-400 rounded-lg shadow-inner group-hover/section:text-primary-500 transition-colors"><TbTools size={16} /></div>
                    <BodyText as="span" className="text-[12px] font-medium text-white uppercase tracking-[0.15em]">รายละเอียดรถที่เข้ารับบริการ</BodyText>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <LookupInput 
                      label="หมายเลขตัวถัง *" 
                      value={formData.chassis_no} 
                      onClick={() => setChassisModalOpen(true)} 
                    />
                    <FormInput label="เลขเครื่อง" value={formData.engine_no || ''} readOnly className="bg-gray-50/50 text-gray-800" />
                    <FormInput label="ยี่ห้อ" value={formData.brand} readOnly className="bg-gray-50/50 text-primary-600" />
                    <FormInput label="รุ่น" value={formData.model} readOnly className="bg-gray-50/50 text-gray-800" />
                    <FormInput label="สเปก/แบบผลิต" value={formData.sub_model} readOnly className="bg-gray-50/50 text-gray-500" />
                    <FormInput label="สีตัวรถ" value={formData.color} readOnly className="bg-gray-50/50 text-gray-500" />
                    <FormInput label="ทะเบียนรถ" value={formData.license_plate} readOnly className="bg-primary-50/50 text-primary-700 font-bold border-primary-100" />
                    <FormInput label="ปีผลิต" value={formData.manufacture_year ? String(formData.manufacture_year) : ''} readOnly className="bg-gray-50/50 text-gray-500" />
                    <FormInput label="ราคารับซื้อ (บาท)" value={formData.purchase_price ? formData.purchase_price.toLocaleString() : '0'} readOnly className="bg-gray-50/50 text-gray-500" />
                    <FormInput label="วันที่ประเมิน" type="date" value={formData.assessment_date || ''} onChange={(e: any) => setFormData({...formData, assessment_date: e.target.value})} className="bg-white border-gray-200" />
                    <FormInput label="เลขที่สัญญาขาย" value={formData.contract_no} onChange={(e: any) => setFormData({...formData, contract_no: e.target.value})} className="bg-white border-gray-200" placeholder="ระบุเลขที่สัญญาขาย..." />
                  </div>
                </div>

                {/* Card 3: ผู้เกี่ยวข้อง */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/section">
                  <div className="bg-gray-950 px-6 py-3 border-b-2 border-primary-500 flex items-center gap-2">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 text-gray-400 rounded-lg shadow-inner group-hover/section:text-primary-500 transition-colors"><TbCurrencyBaht size={16} /></div>
                    <BodyText as="span" className="text-[12px] font-medium text-white uppercase tracking-[0.15em]">พนักงานและเงื่อนไขภาษี</BodyText>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
                    <FormInput label="พนักงานผู้บันทึก" value={formData.staff_id || userName} readOnly className="bg-gray-50 text-gray-500" />
                    
                    <div className="space-y-2">
                      <BodyText as="label" className="text-[13px] font-medium text-gray-700 leading-tight">สภาพรถ</BodyText>
                      <div className="flex h-[42px] bg-gray-50 p-1 rounded-xl border border-gray-200">
                        <button type="button" onClick={() => setFormData({...formData, vehicle_condition: 'new'})} className={`flex-1 rounded-lg text-xs font-bold transition-all ${formData.vehicle_condition === 'new' ? 'bg-primary-500 text-white shadow' : 'text-gray-500 hover:bg-gray-100'}`}>มือใหม่</button>
                        <button type="button" onClick={() => setFormData({...formData, vehicle_condition: 'used'})} className={`flex-1 rounded-lg text-xs font-bold transition-all ${formData.vehicle_condition === 'used' ? 'bg-primary-500 text-white shadow' : 'text-gray-500 hover:bg-gray-100'}`}>มือสอง</button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <BodyText as="label" htmlFor="vat_rate" className="text-[13px] font-medium text-gray-700 leading-tight">ภาษีมูลค่าเพิ่ม (%)</BodyText>
                      <input 
                        id="vat_rate"
                        type="text" 
                        inputMode="numeric"
                        onWheel={(e) => e.currentTarget.blur()}
                        value={formData.vat_rate} 
                        onChange={e => setFormData({...formData, vat_rate: Number(e.target.value.replace(/[^0-9.]/g, ''))})} 
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-normal text-gray-800 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all bg-white shadow-sm"
                      />
                    </div>
                    
                    {formData.vehicle_condition === 'used' && (
                      <FormSelect 
                        label="เกรด (ขาออก)" 
                        options={[
                          { value: 'A', label: 'A (ดีมาก)' },
                          { value: 'B', label: 'B (ดี)' }
                        ]} 
                        value={formData.grade || 'A'} 
                        onChange={(e: any) => setFormData({...formData, grade: e.target.value})} 
                      />
                    )}
                  </div>
                </div>


                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden group/table">
                  <div className="bg-gray-950 px-8 py-5 flex justify-between items-center border-b-2 border-primary-500">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-900 border border-gray-800 text-primary-500 rounded-xl shadow-inner"><TbTools size={20} /></div>
                      <SectionTitle as="h3" className="text-white font-bold text-[14px] uppercase tracking-[0.15em]">รายการอะไหล่ + ค่าแรง <BodyText as="span" className="text-gray-500 font-medium ml-2 opacity-60">(Parts & Labor Items)</BodyText></SectionTitle>
                    </div>
                    <button onClick={() => setPartList([...partList, { item_name: '', quantity: 1, unit_cost: 0, item_vat: 0, total_inc_vat: 0, ref_job_no: formData.job_no }])} className="px-5 py-2 bg-primary-500/10 border border-primary-500/20 text-primary-500 rounded-xl text-xs font-bold hover:bg-primary-500 hover:text-white transition-all  shadow-sm">
                      + เพิ่มรายการใหม่
                    </button>
                  </div>
                  <div className="overflow-x-auto"><table className="w-full text-left">
                    <thead className="bg-gray-50/80 text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4 w-16 text-center">ลำดับ</th>
                        <th className="px-6 py-4 w-32">เลขที่ Job</th>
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
                        <tr key={'part-' + idx} className="hover:bg-primary-50/30 transition-all border-b border-gray-50 last:border-0 group/row">
                          <td className="px-6 py-4 text-center text-gray-300 font-bold">{idx+1}</td>
                          <td className="px-6 py-4"><input type="text" value={item.ref_job_no || ''} onChange={e => handlePartChange(idx, 'ref_job_no', e.target.value)} className="w-full bg-transparent border-none p-0 text-[13px] font-mono text-gray-500 outline-none placeholder:text-gray-300 focus:placeholder:text-gray-200" placeholder="JOB-" /></td>
                          <td className="px-6 py-4"><input type="text" value={item.item_name} onChange={e => handlePartChange(idx, 'item_name', e.target.value)} className="w-full bg-transparent border-none p-0 text-[14px] font-normal text-gray-800 outline-none placeholder:text-gray-300 focus:placeholder:text-gray-200" placeholder="ระบุรายการอะไหล่หรือค่าแรง..." /></td>
                          <td className="px-6 py-4"><input type="text" inputMode="numeric" value={item.quantity} onWheel={(e) => e.currentTarget.blur()} onChange={e => handlePartChange(idx, 'quantity', Number(e.target.value.replace(/[^0-9.]/g, '')))} className="w-full bg-transparent border-none text-center text-[14px] font-normal text-gray-900 outline-none focus:text-primary-600" /></td>
                          <td className="px-6 py-4"><input type="text" inputMode="numeric" value={item.unit_cost || ''} onWheel={(e) => e.currentTarget.blur()} onChange={e => handlePartChange(idx, 'unit_cost', Number(e.target.value.replace(/[^0-9.]/g, '')))} className="w-full bg-transparent border-none text-right text-[14px] font-normal text-gray-900 outline-none focus:text-primary-600" placeholder="0.00" /></td>
                          <td className="px-6 py-4 text-right text-[11px] font-bold text-gray-400 tracking-tight">{item.item_vat.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td className="px-6 py-4 text-right text-[14px] font-bold text-gray-950 tracking-tight">{item.total_inc_vat.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td className="px-6 py-4 text-center">
                            <button onClick={() => setPartList(partList.filter((_, i) => i !== idx))} className="p-2 text-gray-200 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all  opacity-0 group-hover/row:opacity-100">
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
                      <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                      <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none"><BodyText as="span">Sub-Total (Excl. VAT)</BodyText><BodyText as="span" className="text-gray-700 text-[14px]">{goodsValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</BodyText></div>
                      <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none"><BodyText as="span">Tax Amount ({formData.vat_rate}%)</BodyText><BodyText as="span" className="text-gray-700 text-[14px]">{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</BodyText></div>
                      <div className="pt-5 border-t border-gray-200 flex justify-between items-center relative z-10">
                         <BodyText as="span" className="font-medium text-[12px] text-gray-950 uppercase tracking-[0.15em] group-hover/summary:text-primary-500 transition-colors">Grand Total Net</BodyText>
                         <div className="text-right">
                           <BodyText as="span" className="text-3xl font-medium text-primary-600 tracking-tighter leading-none">{netTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</BodyText>
                           <BodyText as="p" className="text-[10px] font-medium text-primary-300 uppercase tracking-[0.2em] mt-1">BAHT / THB</BodyText>
                         </div>
                      </div>
                   </div>
                </div>

              </div>

          </div>
        </div>

      <LookupModal open={branchModalOpen} title="เลือกสาขา" data={branches} columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={(b: BranchItem) => { setFormData({...formData, branch_id: b.branch_id}); setBranchModalOpen(false); }} onClose={() => setBranchModalOpen(false)} />
      <LookupModal open={chassisModalOpen} title="ค้นหารถ" data={uiVehicles} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง' }, { key: 'license_plate', label: 'ทะเบียน' }]} onSelect={(v: VehicleItem) => { setFormData({...formData, ...v}); setChassisModalOpen(false); }} onClose={() => setChassisModalOpen(false)} />

      <ActionSpeedDial 
        actions={['export_excel', 'print_form']} 
        onAction={(action: string) => {
          if (action === 'print_form') Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด');
          if (action === 'export_excel') Alert.success('ส่งออกข้อมูลสำเร็จ', 'ระบบได้ทำการส่งออกไฟล์ Excel เรียบร้อยแล้ว');
        }} 
      />
    </div>
  );
};

export default RepairCostPage;
