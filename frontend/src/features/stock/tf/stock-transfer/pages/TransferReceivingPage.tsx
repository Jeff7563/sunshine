import { useState, useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbPackageImport, TbFileDescription, TbTrash } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';

import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { LookupModal, ScrollToTop, InquiryButton, StickyFormHeader, ActionSpeedDial } from '@/components';
import type { BranchItem } from '@/features/parameters/setup-organization/branch/types';
import type { WarehouseItem } from '@/features/parameters/setup-organization/warehouse/types';

import { useTransferForm } from '../hooks/useTransferForm';
import { useStockTransfer } from '../hooks/useStockTransfer';
import type { TransferReceivingFormData, TransferReceivingVehicle, StockTransferItem } from '../types';

import ReceivingHeaderForm from '../components/ReceivingHeaderForm';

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
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';

  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { items: savedItems, updateItem, receiveItem } = useStockTransfer();

  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [vehicles, setVehicles] = useState<TransferReceivingVehicle[]>([]);

  const {
    formData, setFormData, modals, setModal, handleInputChange, resetForm, confirmReset
  } = useTransferForm<TransferReceivingFormData, Record<string, boolean>>(emptyForm, {
    dispatchBranch: false, receiveBranch: false, warehouse: false, sender: false, receiver: false
  });

  const handleNew = () => {
    confirmReset(() => {
      resetForm();
      setVehicles([]);
      setActiveTab('header');
    });
  };

  const handleDelete = (id: number) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
  };

  const handleSubmit = async () => {
    if (!formData.transfer_no || !formData.receive_date) {
      Alert.warning('เธเนเธญเธกเธนเธฅเนเธกเนเธเธฃเธ', 'เธเธฃเธธเธ“เธฒเธฃเธฐเธเธธเน€เธฅเธเธ—เธตเนเนเธญเธเนเธฅเธฐเธงเธฑเธเธ—เธตเนเธฃเธฑเธเธฃเธ–เนเธซเนเน€เธฃเธตเธขเธเธฃเนเธญเธข');
      return;
    }

    const transferDoc = savedItems.find(i => i.transfer_no === formData.transfer_no);
    if (transferDoc) {
      await receiveItem(transferDoc.id, formData.receiver_staff_id, formData.receive_date);
    }

    Alert.success('เธเธฑเธเธ—เธถเธเธฃเธฑเธเนเธญเธเธขเนเธฒเธขเธชเธณเน€เธฃเนเธ');
    navigate('/stock/transfer');
  };

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const activeWarehouses = (warehouses || []).filter((w: WarehouseItem) => w.is_active);
  const filteredWarehouses = activeWarehouses.filter((w: WarehouseItem) => w.branch_id === formData.to_branch_id);

  const inquiryData = useMemo(() => {
    return savedItems.filter(i => i.status === 'approved').map(item => ({
      ...item,
      from_branch_name: (branches || []).find((b: BranchItem) => b.branch_id === item.from_branch_id || b.id === item.from_branch_id)?.branch_name || '-',
      to_branch_name: (branches || []).find((b: BranchItem) => b.branch_id === item.to_branch_id || b.id === item.to_branch_id)?.branch_name || '-'
    }));
  }, [savedItems, branches]);

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-widest leading-none">DEAD STOCK ({days} เธงเธฑเธ)</span>;
    if (days > 90) return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-orange-50 text-orange-600 border border-orange-200 uppercase tracking-widest leading-none">{days} เธงเธฑเธ</span>;
    return <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-widest leading-none">{days} เธงเธฑเธ</span>;
  };

  return (
    <div className="relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="เธเธฑเธเธ—เธถเธเธฃเธฑเธเน€เธเนเธฒเธชเธดเธเธเนเธฒเธเธฒเธเธเธฒเธฃเนเธญเธเธขเนเธฒเธข" icon={TbPackageImport}
          breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer' }, { label: 'Receiving', active: true }]}
          onBack={() => navigate('/stock/transfer')} onSave={handleSubmit}
          onExit={() => navigate('/stock/transfer')} onNew={handleNew}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          saveLabel="เธเธฑเธเธ—เธถเธเธฃเธฑเธเธฃเธ–เนเธญเธ"
          leftActions={
            <InquiryButton 
              title="เธชเธญเธเธ–เธฒเธกเนเธเนเธญเธเธขเนเธฒเธข" 
              columns={[
                { key: 'transfer_no', label: 'เน€เธฅเธเธ—เธตเนเนเธญเธ' },
                { key: 'from_branch_name', label: 'เธเธฒเธเธชเธฒเธเธฒ' },
                { key: 'to_branch_name', label: 'เนเธเธชเธฒเธเธฒ' }
              ]} 
              data={inquiryData} 
              onSelect={(item: StockTransferItem) => {
                setFormData({
                  ...formData,
                  transfer_no: item.transfer_no,
                  transfer_date: item.transfer_date,
                  dispatch_branch_id: item.from_branch_id,
                  receiving_branch_id: item.to_branch_id,
                  sender_staff_id: item.transfer_staff_id,
                  approver_id: item.approver_id || '',
                  remark: item.remark
                });
                setVehicles(item.vehicles.filter(v => v.approved_status !== 'Rejected').map(v => ({
                  id: v.id,
                  chassis_no: v.chassis_no,
                  brand: v.brand,
                  model_desc: v.model || v.model_desc,
                  color: v.color,
                  engine_size: v.engine_size?.toString() || v.cc?.toString(),
                  type_code: v.type_code || v.type,
                  engine_no: v.engine_no,
                  aging_days: 0,
                  transfer_status: 'PS'
                })));
              }} 
            />
          }
        />

        <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm">
          <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3"><TbPackageImport size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} /> เธเนเธญเธกเธนเธฅเธชเนเธ/เธฃเธฑเธเนเธญเธ </div>
          </button>
          <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              <TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} /> เธฃเธฒเธขเธเธฒเธฃเธชเธดเธเธเนเธฒเธ—เธตเนเนเธ”เนเธฃเธฑเธ 
              {vehicles.length > 0 && <span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold ml-2">{vehicles.length}</span>}
            </div>
          </button>
        </div>

        <div className="flex-1 min-h-0 bg-gray-50/30 overflow-auto">
          {activeTab === 'header' ? (
            <ReceivingHeaderForm
              formData={formData} handleInputChange={handleInputChange} setModal={setModal}
              activeBranches={activeBranches} activeWarehouses={filteredWarehouses}
              userName={userName}
            />
          ) : (
            <div className="p-8 max-w-[1600px] mx-auto">
              <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden group/table shadow-sm">
                <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500">
                  <div className="flex items-center gap-5 text-white">
                    <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbPackageImport size={24} /></div>
                    <div>
                        <h3 className="text-xl font-bold tracking-tight uppercase">เธฃเธฒเธขเธเธฒเธฃเธชเธดเธเธเนเธฒเธ—เธตเนเธ•เธฃเธงเธเธชเธญเธเนเธฅเธฐเธฃเธฑเธเน€เธเนเธฒ</h3>
                        <p className="text-xs font-bold text-orange-500 mt-0.5 uppercase tracking-widest leading-none">เธชเธ–เธฒเธเธฐ: เธเธฃเนเธญเธกเน€เธเนเธฒเธเธฅเธฑเธเธชเธดเธเธเนเธฒ</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4"><span className="text-sm font-bold bg-orange-500/10 text-orange-500 px-5 py-2.5 rounded-full border border-orange-500/20 uppercase tracking-widest leading-none">Total: {vehicles.length} Units</span></div>
                </div>
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[1100px]">
                    <thead className="sticky top-0 z-20 bg-gray-50 border-b-2 border-orange-500">
                      <tr className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                        <th className="px-10 py-6">เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ (VIN)</th>
                        <th className="px-6 py-6">เธฃเธธเนเธ / เธขเธตเนเธซเนเธญ</th>
                        <th className="px-6 py-6">เธชเน€เธเธ / เธชเธต</th>
                        <th className="px-6 py-6">เธเธเธฒเธ”เน€เธเธฃเธทเนเธญเธ</th>
                        <th className="px-6 py-6">เน€เธฅเธเน€เธเธฃเธทเนเธญเธ</th>
                        <th className="px-6 py-6 text-center">เธชเธ–เธฒเธเธฐเนเธญเธ</th>
                        <th className="px-6 py-6 text-center">เธญเธฒเธขเธธ</th>
                        <th className="px-10 py-6 w-20"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {vehicles.length === 0 ? (
                        <tr><td colSpan={8} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60 uppercase tracking-widest">-- เนเธกเนเธเธเธเนเธญเธกเธนเธฅเธฃเธ–เธ—เธตเนเธเธฐเธฃเธฑเธเน€เธเนเธฒ --</td></tr>
                      ) : vehicles.map((v) => (
                        <tr key={v.id} className="group hover:bg-orange-50/30 border-b border-gray-100 last:border-0">
                          <td className="px-10 py-6">
                            <div className="flex flex-col">
                              <span className="text-base font-bold text-orange-600 tracking-tight">{v.chassis_no}</span>
                                <span className="px-3 py-1 rounded-md text-sm font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-tighter w-fit">เธเธฃเนเธญเธกเธเธฒเธข 1 เธเธฑเธ</span>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <div className="font-bold text-gray-900 uppercase tracking-tight leading-none mb-1 text-sm">{v.brand}</div>
                            <div className="text-sm font-semibold text-gray-500">{v.model_desc}</div>
                          </td>
                          <td className="px-6 py-6">
                            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">{v.type_code}</div>
                            <div className="text-sm font-bold text-gray-800">{v.color}</div>
                          </td>
                          <td className="px-6 py-6 text-sm font-bold text-gray-900 tabular-nums">{v.engine_size} CC</td>
                          <td className="px-6 py-6 text-sm font-bold text-gray-500">{v.engine_no || '-'}</td>
                          <td className="px-6 py-6 text-center"><span className="px-3 py-1 bg-gray-950 text-orange-500 rounded-lg text-[11px] font-bold border border-gray-800 uppercase tracking-widest shadow-lg">{v.transfer_status || 'PS'}</span></td>
                          <td className="px-6 py-6 text-center">{agingBadge(v.aging_days)}</td>
                          <td className="px-10 py-6 text-center"><button onClick={() => handleDelete(v.id)} className="p-2.5 text-gray-300 hover:text-orange-500 hover:bg-orange-50 rounded-xl border border-transparent hover:border-orange-100 shadow-inner" title="เธฅเธเธฃเธฒเธขเธเธฒเธฃ"><TbTrash size={20} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-gray-50/80 px-10 py-6 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">เธเธเธฑเธเธเธฒเธเธฃเธฑเธเธเธญเธ: <span className="text-gray-900">{formData.receiver_staff_id || 'เธขเธฑเธเนเธกเนเธฃเธฐเธเธธ'}</span></span>
                  <span className="text-xl font-bold text-orange-600 tracking-tighter uppercase leading-none">{vehicles.length} Units <span className="text-xs tracking-widest ml-1">Confirmed</span></span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <LookupModal open={modals.dispatchBranch} title="เธชเธฒเธเธฒเธ•เนเธเธ—เธฒเธ" data={activeBranches} columns={[{ key: 'branch_name', label: 'เธเธทเนเธญเธชเธฒเธเธฒ' }]} onSelect={b => { handleInputChange('dispatch_branch_id', b.id); setModal('dispatchBranch', false); }} onClose={() => setModal('dispatchBranch', false)} />
      <LookupModal open={modals.receiveBranch} title="เธชเธฒเธเธฒเธฃเธฑเธเธเธฒเธ" data={activeBranches} columns={[{ key: 'branch_name', label: 'เธเธทเนเธญเธชเธฒเธเธฒ' }]} onSelect={b => { handleInputChange('receiving_branch_id', b.id); setModal('receiveBranch', false); }} onClose={() => setModal('receiveBranch', false)} />
      <LookupModal open={modals.warehouse} title="เธเธฅเธฑเธเธชเธดเธเธเนเธฒ" data={filteredWarehouses} columns={[{ key: 'warehouse_name', label: 'เธเธทเนเธญเธเธฅเธฑเธ' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('warehouse', false); }} onClose={() => setModal('warehouse', false)} />
      <LookupModal open={modals.sender} title="เน€เธเนเธฒเธซเธเนเธฒเธ—เธตเนเธชเนเธเนเธญเธ" data={[{ id: 1, emp_code: 'S01', name: 'เธเธฒเธขเธกเธฒเธเธฐ' }]} columns={[{ key: 'emp_code', label: 'เธฃเธซเธฑเธช' }, { key: 'name', label: 'เธเธทเนเธญ' }]} onSelect={s => { handleInputChange('sender_staff_id', `${s.emp_code} - ${s.name}`); setModal('sender', false); }} onClose={() => setModal('sender', false)} />
      <LookupModal open={modals.receiver} title="เธเธเธฑเธเธเธฒเธเธฃเธฑเธเธเธญเธ" data={[{ id: 1, emp_code: 'R01', name: 'เธเธฒเธขเธเธดเธ•เธด' }]} columns={[{ key: 'emp_code', label: 'เธฃเธซเธฑเธช' }, { key: 'name', label: 'เธเธทเนเธญ' }]} onSelect={s => { handleInputChange('receiver_staff_id', `${s.emp_code} - ${s.name}`); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
      <ScrollToTop />
      <ActionSpeedDial 
        actions={['transfer_form']} 
        onAction={(action) => {
          if (action === 'transfer_form') {
            Alert.info('เธเธณเธฅเธฑเธเธเธดเธกเธเนเนเธเนเธญเธเธขเนเธฒเธข...', 'เธฃเธฐเธเธเธเธณเธฅเธฑเธเน€เธ•เธฃเธตเธขเธกเนเธเธฅเนเน€เธเธทเนเธญเธ”เธฒเธงเธเนเนเธซเธฅเธ”');
          }
        }} 
      />
    </div>
  );
};

export default TransferReceivingPage;
