import { usePresence, getPresenceUserName } from '@/regionAPI/presence';
import { useMemo, useEffect, useState, useRef } from 'react';
import { LineTabs } from '@/components/navigation/LineTabs';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { TbBuildingWarehouse, TbArrowsLeftRight } from 'react-icons/tb';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { Alert } from '@/utils/alerts/sweetalert';
import { formatDateTimeThai as formatMetaDate } from '@/utils';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/queries';
import type { BranchItem, WarehouseItem } from '@/regionAPI/st/st_stock_shared/types';
import { InquiryButton, LookupModal, ScrollToTop, StepFormLayout } from '@/components';
import { StockStickyFormHeader, STOCK_TOOLS_CATALOG } from '@/features/stock/components';
import { RecordCreatorInfo } from '@/features/stock/components';
import { useTransferForm } from '@/regionAPI/st/st_stock_transfer/hooks/transferFormState';
import { useTransferVehicles } from '@/regionAPI/st/st_stock_transfer/hooks/transferVehicles';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/queries';
import type { TransferWarehouseFormData, TransferWarehouseVehicle, StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import WarehouseTransferHeaderForm from '../form/WarehouseTransferHeaderForm';
import TransferDashboardTab from '../dashboard/TransferDashboardTab';
import TransferVehicleSelection from '../TransferVehicleSelection';
import TransferWarehouseConfirmModal from '../form/TransferWarehouseConfirmModal';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/queries';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/queries';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/queries';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferWarehouseFormData = {
  transfer_date: today, transfer_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', remark: '',
  created_by: '', created_date: '',
};

export interface WarehouseTransferDraftPayload {
  formData: TransferWarehouseFormData;
  targetVehicles: TransferWarehouseVehicle[];
}

export const WAREHOUSE_TRANSFER_DRAFT_STORAGE_KEY = 'draft_st_warehouse_transfer';

const WarehouseTransferFormContainer = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';

  const { items: branches } = useSetupBranch();
  const { items: warehousesRaw } = useSetupWarehouse();
  const warehouses = warehousesRaw.map((w) => ({ ...w, id: w.st_warehouses_id }));
  const { items: savedItems, addItem } = useStStockTransfer();
  const { data: stockBalances, loadData: fetchStock } = useStVehicleStockBalance();
  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();
  const { data: colors } = usePdProductColor();

  const {
    formData, modals, setModal, handleInputChange, resetForm, confirmReset, setFormData,
  } = useTransferForm<TransferWarehouseFormData, Record<string, boolean>>(emptyForm, {
    branch: false, fromWarehouse: false, toWarehouse: false,
  });
  const [activeTab, setActiveTab] = useState<'form' | 'dashboard'>('form');

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = getPresenceUserName(_presenceAccount);

  const _fd = typeof formData !== 'undefined' ? formData : null;
  const _presenceDocId = _fd
    ? (_fd.transfer_no || (_fd as { receive_id?: string }).receive_id || (_fd as { recall_no?: string }).recall_no || (_fd as { id?: string }).id || 'new-document')
    : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก',
    _presenceAccount?.acc_user,
  );

  const {
    targetVehicles, filteredSource, searchTerm: stockSearchTerm, setSearchTerm: setStockSearchTerm,
    moveItemToTarget, moveItemToSource, resetSelection, setSourceVehicles, setTargetVehicles,
  } = useTransferVehicles<TransferWarehouseVehicle>([]);

  useEffect(() => {
    fetchStock();
  }, [fetchStock]);

  useEffect(() => {
    if (formData.from_warehouse_id > 0) {
      const availableInWarehouse = stockBalances
        .filter(s => s.warehouse_id === formData.from_warehouse_id && s.quantity > 0)
        .map(s => {
          const brand = brands.find(b => b.st_warehouses_id === (s as { brand_id?: number }).brand_id);
          const model = models.find(m => m.st_warehouses_id === (s as { model_id?: number }).model_id);
          const color = colors.find(c => c.st_warehouses_id === (s as { color_id?: number }).color_id);

          return {
            id: s.st_vehicle_stock_balance_id,
            brand: brand?.name || 'Unknown',
            model_name: model?.name || 'Unknown',
            model_desc: model?.name || 'Unknown',
            color: color?.name || '-',
            type_code: (s as { type_code?: string }).type_code || '',
            engine_size: String((s as { engine_size?: number }).engine_size || '0'),
            chassis_no: s.chassis_number || 'N/A',
            condition: (s as { condition?: string }).condition || 'รถใหม่',
            from_warehouse_id: s.warehouse_id,
            transfer_status: 'PS',
          } as TransferWarehouseVehicle;
        });

      setSourceVehicles(availableInWarehouse);
      setTargetVehicles([]);
    } else {
      setSourceVehicles([]);
    }
  }, [formData.from_warehouse_id, stockBalances, brands, models, colors, setSourceVehicles, setTargetVehicles]);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: Boolean(formData.transfer_no),
    onConfirmLeave: () => {
      resetForm({ ...emptyForm });
      resetSelection([]);
    },
    backUrl: '/stock/transfer',
  });

  const handleSubmit = async () => {
    const auditData = {
      ...formData,
      created_by: formData.created_by || userName,
      created_date: formData.created_date || new Date().toISOString(),
    };

    await addItem({
      ...auditData,
      vehicles: targetVehicles,
      status: 'completed',
    } as Partial<StockTransferItem>, 'warehouse');

    Alert.success('บันทึกโอนคลังสำเร็จ');
    navigate('/stock/transfer');
    return true;
  };

  const handleBeforeSubmit = () => {
    if (!formData.transfer_no || !formData.from_branch_id || !formData.from_warehouse_id || !formData.to_warehouse_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุคลังต้นทางและปลายทางให้เรียบร้อย');
      return false;
    }
    if (formData.from_warehouse_id === formData.to_warehouse_id) {
      Alert.warning('คลังซ้ำกัน', 'คลังต้นทางและคลังปลายทางต้องไม่เป็นคลังเดียวกัน');
      return false;
    }
    if (targetVehicles.length === 0) {
      Alert.warning('ยังไม่ได้เลือกรถ', 'กรุณาเลือกรถอย่างน้อย 1 คันเพื่อทำการโอน');
      return false;
    }

    return {
      formData,
      vehicles: targetVehicles,
      branches: branches || [],
      warehouses: warehouses || [],
      userName,
    };
  };

  const currentDraftIdRef = useRef<string | null>(null);
  const draftStorage = useDraftStorage<WarehouseTransferDraftPayload>(WAREHOUSE_TRANSFER_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.from_warehouse_id) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาเลือกคลังต้นทางก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const draftName = `ร่าง: ${formData.transfer_no || 'ยังไม่มีเลขที่'} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, { formData, targetVehicles }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setFormData(draft.payload.formData);
    setTargetVehicles(draft.payload.targetVehicles);
  };

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNew = () => {
    const isDirty = Boolean(formData.from_warehouse_id || formData.to_warehouse_id || targetVehicles.length > 0);
    if (!isDirty) {
      resetForm();
      resetSelection([]);
      return;
    }
    confirmReset(() => resetSelection([]));
  };

  const activeBranches = (branches || []).filter((b: BranchItem) => b.is_active);
  const branchWarehouses = (warehouses || []).filter(
    (w: WarehouseItem) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id),
  );

  const inquiryData = useMemo(() => {
    return savedItems.filter(i => i.transfer_type === 'warehouse').map(item => ({
      ...item,
      from_warehouse_name: (warehouses || []).find((w: WarehouseItem) => w.st_warehouses_id === item.from_warehouse_id)?.warehouse_name || '-',
      to_warehouse_name: (warehouses || []).find((w: WarehouseItem) => w.st_warehouses_id === item.to_warehouse_id)?.warehouse_name || '-',
    }));
  }, [savedItems, warehouses]);

  return (
    <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
        header={
          <StockStickyFormHeader
            topOffset="top-0"
            onCancel={handleGoBack}
            activeUsers={activeUsers}
            myPresenceId={presenceMyId}
            onVoid={() => Alert.info('Coming Soon', 'ระบบยกเลิกกำลังพัฒนา')}
            voidLabel="ยกเลิกเอกสาร"
            title="บันทึกโอนย้ายสินค้าระหว่างคลัง"
            icon={TbBuildingWarehouse}
            onBack={handleGoBack}
            notifySave={
              activeTab === 'form'
                ? {
                    triggerId: 'notifysave-submit-btn-wh',
                    editingId: null,
                    onCancel: handleGoBack,
                    onSubmit: handleSubmit,
                    onDraft: saveDraft,
                    onBeforeSubmit: handleBeforeSubmit,
                    ConfirmModalComponent: TransferWarehouseConfirmModal,
                    formData,
                  }
                : undefined
            }
            onNew={handleNew}
            newLabel="เพิ่มรายการใหม่"
            recorderName={formData.created_by || userName || '-'}
            recordDate={formatMetaDate(formData.created_date) || '-'}
            docNo={formData.transfer_no || '--'}
            docLabel="เลขที่โอนย้าย"
            saveLabel="บันทึกข้อมูล"
            leftActions={
              <div className="flex items-center gap-2">
                <InquiryButton
                  title="สอบถามการโอนย้ายคลัง"
                  columns={[
                    { key: 'transfer_no', label: 'เลขที่โอน' },
                    { key: 'from_warehouse_name', label: 'ย้ายจากคลัง' },
                    { key: 'to_warehouse_name', label: 'ไปยังคลัง' },
                  ]}
                  data={inquiryData}
                  onSelect={() => {}}
                />
              </div>
            }
            toolsScope="stock-transfer-warehouse"
            toolsFullCatalog={STOCK_TOOLS_CATALOG}
            toolsCatalog={
              activeTab === 'form'
                ? [
                    {
                      id: 'print-transfer',
                      label: 'พิมพ์ใบโอนย้าย',
                      icon: TbArrowsLeftRight,
                      onClick: () =>
                        Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
                    },
                  ]
                : undefined
            }
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative overflow-hidden">
          <div className="border-b border-zinc-100">
            <LineTabs
              tabs={[
                { id: 'form', label: 'บันทึกโอนย้าย' },
                { id: 'dashboard', label: 'แดชบอร์ดคลังสินค้า' },
              ]}
              activeTab={activeTab}
              onChange={(id) => setActiveTab(id as 'form' | 'dashboard')}
              className="bg-slate-50/50 border-none px-2"
            />
          </div>

          {activeTab === 'dashboard' ? (
            <TransferDashboardTab />
          ) : (
            <div className="p-6 space-y-8">
              <WarehouseTransferHeaderForm
                formData={formData}
                handleInputChange={handleInputChange}
                setModal={setModal}
                activeBranches={activeBranches}
                branchWarehouses={branchWarehouses}
              />

              <div className="pt-4 border-t border-gray-100">
                <TransferVehicleSelection
                  sourceVehicles={filteredSource}
                  targetVehicles={targetVehicles}
                  searchTerm={stockSearchTerm}
                  onSearchChange={setStockSearchTerm}
                  moveItemToTarget={moveItemToTarget}
                  moveItemToSource={moveItemToSource}
                  warehouses={warehouses}
                  fromWarehouseName={warehouses.find(w => Number(w.st_warehouses_id) === Number(formData.from_warehouse_id))?.warehouse_name}
                  toWarehouseName={warehouses.find(w => Number(w.st_warehouses_id) === Number(formData.to_warehouse_id))?.warehouse_name}
                  fromBranchName={(branches || []).find(b => Number(b.og_branch_id) === Number(formData.from_branch_id))?.og_branch_name}
                  toBranchName={(branches || []).find(b => Number(b.og_branch_id) === Number(formData.from_branch_id))?.og_branch_name}
                  isReadOnly={false}
                />
              </div>
            </div>
          )}
        </div>
        
        <RecordCreatorInfo 
          creatorName={formData.created_by || userName || '-'} 
          createdDate={formatMetaDate(formData.created_date) || '-'} 
        />

        <LookupModal open={!!modals.branch} title="เลือกสาขาที่โอน" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { handleInputChange('from_branch_id', b.st_warehouses_id); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
        <LookupModal open={!!modals.fromWarehouse} title="เลือกคลังต้นทาง" data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('from_warehouse_id', w.st_warehouses_id); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
        <LookupModal open={!!modals.toWarehouse} title="เลือกคลังปลายทาง" data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { handleInputChange('to_warehouse_id', w.st_warehouses_id); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
        <ScrollToTop />
      </StepFormLayout>
    </div>
  );
};

export default WarehouseTransferFormContainer;
