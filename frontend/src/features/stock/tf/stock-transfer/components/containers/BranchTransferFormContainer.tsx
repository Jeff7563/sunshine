import { StepFormLayout, LookupModal, ScrollToTop, InquiryButton } from '@/components';
import StockStickyFormHeader from '@/features/stock/components/StockStickyFormHeader';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Alert } from '@/utils/sweetalert';
import VehicleSelectionModal from '@/components/forms/VehicleSelectionModal';
import { TbArrowsTransferDown, TbBuildingWarehouse, TbArrowsLeftRight } from 'react-icons/tb';
import NotifySave from '@/components/notifysave/NotifySave';
import { usePresence } from '@/regionAPI/presence/hook';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import type { BranchItem } from '@/regionAPI/st/st_stock_shared/types';
import { VoidInformationBanner } from '@/features/stock/components';
import { useTransferForm } from '../../lib/transferFormState';
import { useTransferVehicles } from '../../lib/transferVehicles';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/hook';
import { useStStockRecall } from '@/regionAPI/st/st_stock_recall/hook';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/hook';
import type { TransferBranchFormData, TransferBranchVehicle, TransferVehicle } from '@/regionAPI/st/st_stock_transfer/types';
import TransferHeaderForm from '../form/TransferHeaderForm';
import WarehouseTransferHeaderForm from '../form/WarehouseTransferHeaderForm';
import TransferVehicleSelection from '@/components/forms/TransferVehicleSelection';
import { BodyText } from '@/components/data-display/Typography';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferBranchFormData = {
  transfer_date: today, transfer_no: '', recall_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_branch_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', receiver_staff_id: '', approver_id: '', approved_date: '',
  carrier_id1: '', carrier_id2: '', remark: '',
  created_by: '', created_date: '',
};

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
};

type BranchTransferFormData = TransferBranchFormData & {
  transfer_type?: 'branch' | 'warehouse' | 'receiving' | 'approval';
  status?: string;
  cancelled_by?: string;
  cancelled_date?: string;
};

const BranchTransferFormContainer = () => {
  const auth = useAuth();
  const account = auth?.account;
  const userName = account ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User' : 'User';
  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const { items: savedItems, addItem, updateItem } = useStStockTransfer();
  const { items: recallItems } = useStStockRecall();
  const { data: systemUsers, fetchUsers } = useSystemUsers();
  const { vehicles } = useVehicleMaster();

  const formattedUsers = useMemo(() => {
    return (systemUsers || []).map(u => ({
      emp_code: u.username,
      name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username || '-',
    }));
  }, [systemUsers]);

  const recallInquiryData = useMemo(() => {
    return recallItems.map(r => ({
      id: r.id,
      recall_no: r.recall_no,
      recall_date: r.recall_date,
      from_warehouse: r.from_branch_name,
      status: r.status,
    }));
  }, [recallItems]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const [viewMode, setViewMode] = useState<'form'>('form');
  const { formData, modals, setModal, handleInputChange, resetForm, editingId } = useTransferForm<BranchTransferFormData, Record<string, boolean>>(emptyForm, {
    fromBranch: false, fromWarehouse: false, toBranch: false, toWarehouse: false,
    staff: false, receiver: false, approver: false, recall: false, carrier: false
  });

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';

  const _fd = typeof formData !== 'undefined' ? formData : null;
  const _presenceDocId = _fd ? ((_fd as BranchTransferFormData).transfer_no || (_fd as { receive_id?: string }).receive_id || (_fd as { recall_no?: string }).recall_no || (_fd as { id?: string }).id || 'new-document') : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: viewMode === 'form' && Boolean(formData.transfer_no || editingId),
    onConfirmLeave: () => {
      setViewMode('form');
      resetForm({ ...emptyForm });
      resetSelection([]);
    },
    backUrl: '/stock/transfer/history'
  });
  const { targetVehicles, moveItemToTarget, moveItemToSource, resetSelection, setTargetVehicles } = useTransferVehicles<TransferBranchVehicle>([]);

  useEffect(() => {
    if (viewMode === 'form' && !formData.approved_date) handleInputChange('approved_date', today);
  }, [viewMode, formData.approved_date, handleInputChange]);

  const mappedVehicles = useMemo(() => {
    return vehicles.map(v => {
      let currentStatus = 'PS';
      let currentWarehouse = (v as { warehouse_id?: number }).warehouse_id;

      savedItems.forEach(item => {
        const vehicleInDoc = item.vehicles?.find(iv => iv.chassis_no === (v as { chassis_no?: string }).chassis_no);
        if (vehicleInDoc) {
          if (item.status === 'pending' || item.status === 'approved') {
            currentStatus = 'รอโอนย้าย';
          } else if (item.status === 'completed') {
            currentWarehouse = item.to_warehouse_id;
            currentStatus = 'PS';
          } else if (item.status === 'cancelled') {
            currentStatus = 'PS';
          }
        }
      });

      return {
        ...v,
        id: (v as { vehicle_id?: number }).vehicle_id || (v as { chassis_no?: string }).chassis_no || Date.now(),
        brand: v.brand_name || '',
        model_name: v.model_name || '',
        model_desc: v.model_name || '',
        color: v.color_name || '',
        type_code: '',
        engine_size: v.engine_size?.toString() || '0',
        condition: v.condition || 'รถใหม่',
        from_warehouse_id: currentWarehouse,
        transfer_status: (v as { stock_status?: string }).stock_status === 'พร้อมขาย' ? currentStatus : (v as { stock_status?: string }).stock_status
      } as unknown as TransferVehicle;
    });
  }, [vehicles, savedItems]);

  useEffect(() => {
    if (formData.from_warehouse_id > 0) {
      const selectedWh = warehouses.find(w => Number(w.id) === Number(formData.from_warehouse_id));

      const availableInWarehouse = mappedVehicles.filter(v => {
        const warehouseIdNum = Number(v.from_warehouse_id);
        const selectedIdNum = Number(formData.from_warehouse_id);

        const matchesId = !Number.isNaN(warehouseIdNum) && warehouseIdNum === selectedIdNum;
        const matchesCode = selectedWh && v.from_warehouse_id?.toString() === selectedWh.warehouse_code;

        return matchesId || matchesCode;
      });

      setTargetVehicles(availableInWarehouse);
    }
  }, [formData.from_warehouse_id, mappedVehicles, warehouses, setTargetVehicles]);

  const isCancelled = formData.status === 'cancelled';
  const hasSoldVehicle = targetVehicles.some(v => !!(v as { contract_no?: string }).contract_no);
  const isLocked = isCancelled || formData.status === 'completed' || hasSoldVehicle;

  const fromBranchName = branches.find(b => b.id === formData.from_branch_id)?.branch_name || '-';
  const toBranchName = branches.find(b => b.id === formData.to_branch_id)?.branch_name || '-';
  const selectedWhIds = new Set(targetVehicles.map(v => Number((v as { warehouse_id?: number }).warehouse_id || v.from_warehouse_id)));
  const fromWarehouseName = selectedWhIds.size > 0
    ? Array.from(selectedWhIds).map(id => warehouses.find(w => w.id === id)?.warehouse_name).filter(Boolean).join(', ')
    : 'เลือกคลังส่งออก...';
  const toWarehouseName = warehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name || '-';

  const handleActualSubmit = async () => {
    try {
      if (!formData.from_branch_id || !formData.to_branch_id || !formData.to_warehouse_id || targetVehicles.length === 0) {
        Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุสาขาต้นทาง ปลายทาง คลังรับรถ และเลือกรถอย่างน้อย 1 คัน');
        return;
      }

      const auditData = {
        ...formData,
        created_by: formData.created_by || userName,
        created_date: formData.created_date || new Date().toISOString()
      };

      if (editingId) await updateItem(editingId, { ...auditData, vehicles: targetVehicles });
      else await addItem({ ...auditData, vehicles: targetVehicles }, 'branch');

      Alert.success('บันทึกข้อมูลการโอนย้ายสำเร็จ').then(() => {
        setViewMode('form');
      });
    } catch (err: unknown) {
      Alert.error('เกิดข้อผิดพลาด', err instanceof Error ? err.message : 'Unknown error');
    }
    Alert.success('บันทึกสำเร็จ');
  };

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const fromWarehouses = (warehouses || []).filter((w: { is_active?: boolean; branch_id?: number; og_branch_id?: number }) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id || w.og_branch_id === formData.from_branch_id));
  const toWarehouses = (warehouses || []).filter((w: { is_active?: boolean; branch_id?: number; og_branch_id?: number }) => w.is_active && (formData.to_branch_id === 0 || w.branch_id === formData.to_branch_id || w.og_branch_id === formData.to_branch_id));

  return (
    <StepFormLayout
      header={
        <StockStickyFormHeader topOffset="top-0" onCancel={handleGoBack} activeUsers={activeUsers} myPresenceId={presenceMyId}
          title={formData.transfer_type === 'warehouse' ? 'รายละเอียดการโอนย้ายคลังภายใน' : 'บันทึกการโอนย้ายรถออกจากสาขา'}
          icon={formData.transfer_type === 'warehouse' ? TbBuildingWarehouse : TbArrowsTransferDown}
          onBack={handleGoBack}
          onSave={isLocked ? undefined : () => document.getElementById('notifysave-submit-btn-tf')?.click()}
          onVoid={(!editingId || isLocked) ? undefined : () => Alert.info('Coming Soon', 'ระบบยกเลิกแจ้งย้ายกำลังอยู่ระหว่างพัฒนา')}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.transfer_no || '--'} docLabel="Transfer No." saveLabel="บันทึกใบโอนย้าย"
          onNew={() => window.location.reload()}
          newLabel="เพิ่มรายการใหม่"
          leftActions={
            formData.transfer_type === 'warehouse' ? undefined : (
              <InquiryButton title="สอบถามใบเรียกเก็บ (Recall Inquiry)"
                data={recallInquiryData}
                columns={[{ key: 'recall_no', label: 'เลขที่ใบเรียกเก็บ' }, { key: 'recall_date', label: 'วันที่' }, { key: 'status', label: 'สถานะ' }]}
                onSelect={r => {
                  handleInputChange('recall_no', r.recall_no);
                  handleInputChange('from_warehouse_id', 1);
                }} />
            )
          }
        />
      }
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-end">
          <div className="flex items-center gap-2">
            {formData.status === 'completed' && <BodyText as="span" className="px-3 py-1.5 rounded-lg bg-green-50 text-green-600 text-xs font-medium border border-green-200">Completed</BodyText>}
            <button
              type="button"
              onClick={() => Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด')}
              className="flex items-center gap-2 px-3 py-1.5 bg-white border border-zinc-200 hover:border-indigo-200 text-zinc-700 hover:text-indigo-700 rounded-lg shadow-sm transition-all text-sm font-medium shrink-0"
            >
              <TbArrowsLeftRight className="w-4 h-4 text-indigo-500" />
              พิมพ์ใบโอนย้าย
            </button>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {isCancelled && (
            <VoidInformationBanner
              reason={formData.remark}
              cancelledBy={formData.cancelled_by || 'System'}
              recordDate={formData.cancelled_date}
            />
          )}

          {formData.transfer_type === 'warehouse' ? (
            <WarehouseTransferHeaderForm
              formData={formData}
              handleInputChange={handleInputChange}
              setModal={(key: string, val: boolean) => {
                if (key === 'branch') setModal('fromBranch', val);
                else setModal(key, val);
              }}
              activeBranches={activeBranches}
              branchWarehouses={warehouses.filter((w: { is_active?: boolean; branch_id?: number; og_branch_id?: number }) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id || w.og_branch_id === formData.from_branch_id))}
              isReadOnly={isLocked}
            />
          ) : (
            <TransferHeaderForm formData={formData} handleInputChange={handleInputChange} setModal={setModal} activeBranches={activeBranches} fromWarehouses={fromWarehouses} toWarehouses={toWarehouses} isReadOnly={isLocked} />
          )}

          <div className="pt-4 border-t border-gray-100">
            <TransferVehicleSelection
              sourceVehicles={[]}
              targetVehicles={targetVehicles}
              searchTerm={''}
              onSearchChange={() => {}}
              moveItemToTarget={moveItemToTarget}
              moveItemToSource={moveItemToSource}
              warehouses={warehouses}
              fromWarehouseName={fromWarehouseName}
              toWarehouseName={warehouses.find(w => Number(w.id) === Number(formData.to_warehouse_id))?.warehouse_name}
              fromBranchName={branches.find(b => Number(b.id) === Number(formData.from_branch_id))?.branch_name}
              toBranchName={branches.find(b => Number(b.id) === Number(formData.to_branch_id))?.branch_name}
              isReadOnly={isLocked}
            />
          </div>
        </div>
      </div>
      <LookupModal open={!!modals.recall} title="สอบถามใบเรียกเก็บ" data={[]} columns={[]} onSelect={() => {}} onClose={() => setModal('recall', false)} />
      <LookupModal open={!!modals.fromBranch} title="เลือกสาขาต้นทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('from_branch_id', b.id); resetSelection([]); setModal('fromBranch', false); }} onClose={() => setModal('fromBranch', false)} />
      <VehicleSelectionModal
        open={!!modals.fromWarehouse}
        onClose={() => setModal('fromWarehouse', false)}
        warehouses={fromWarehouses}
        allVehicles={mappedVehicles}
        selectedVehicleIds={targetVehicles.map(v => v.id as number | string)}
        onVehiclesSelected={(ids) => {
          const selectedSet = new Set(ids);
          const newTargets = mappedVehicles.filter(v => selectedSet.has(v.id)).map(v => ({ ...v, _isSelected: true }));
          setTargetVehicles(newTargets as TransferBranchVehicle[]);
        }}
        fromBranchName={branches.find(b => b.id === formData.from_branch_id)?.branch_name}
      />
      <LookupModal open={!!modals.toBranch} title="เลือกสาขาปลายทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('to_branch_id', b.id); handleInputChange('to_warehouse_id', 0); setModal('toBranch', false); }} onClose={() => setModal('toBranch', false)} />
      <LookupModal open={!!modals.toWarehouse} title="เลือกคลังปลายทาง" data={toWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.id); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
      <LookupModal open={!!modals.receiver} title="เลือกพนักงานรับโอน" data={formattedUsers} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { handleInputChange('receiver_staff_id', `${s.emp_code} - ${s.name}`); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
      {!isLocked && (
        <div className="px-6 pb-6">
          <NotifySave
            triggerId="notifysave-submit-btn-tf"
            hideButtons={true}
            editingId={editingId ? Number(editingId) : null}
            onCancel={handleGoBack}
            onSubmit={handleActualSubmit}
            onBeforeSubmit={() => {
              if (!formData.from_branch_id || !formData.to_branch_id || !formData.to_warehouse_id || targetVehicles.length === 0) {
                Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุสาขาต้นทาง ปลายทาง คลังรับรถ และเลือกรถอย่างน้อย 1 คัน');
                return false;
              }
              return {
                'เลขที่ใบโอนย้าย': formData.transfer_no || 'สร้างใหม่อัตโนมัติ',
                'วันที่โอนย้าย': formData.transfer_date || '-',
                'ประเภทการโอน': formData.transfer_type === 'warehouse' ? 'โอนย้ายคลังภายใน' : 'โอนย้ายระหว่างสาขา',
                'สาขาต้นทาง': fromBranchName || '-',
                'คลังต้นทาง': fromWarehouseName || '-',
                'สาขาปลายทาง': toBranchName || '-',
                'คลังปลายทาง': toWarehouseName || '-',
                'พนักงานที่โอน': formData.transfer_staff_id || '-',
                'พนักงานที่รับ': formData.receiver_staff_id || '-',
                'หมายเหตุ': formData.remark || '-',
                'จำนวนรถ': `${targetVehicles.length} คัน`
              };
            }}
          />
        </div>
      )}

      <ScrollToTop />
    </StepFormLayout>
  );
};

export default BranchTransferFormContainer;
