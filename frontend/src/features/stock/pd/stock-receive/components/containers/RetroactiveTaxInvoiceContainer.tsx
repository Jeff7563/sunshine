import { usePresence, getPresenceUserName } from '@/regionAPI/presence';
import { LookupModal, Button } from '@/components';
import { StockStickyFormHeader } from '@/features/stock/components';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { TbFileInvoice, TbFilePlus, TbEdit, TbSearch, TbFilter } from 'react-icons/tb';
import { Alert } from '@/utils/alerts/sweetalert';
import { useStStockReceive } from '@/regionAPI/st/st_stock_receive';
import type { StockReceiveItem, ReceiveVehicleItem } from '@/regionAPI/st/st_stock_receive/types';
import { formatDateDMY as formatDate } from '@/utils/core/format';
import RetroactiveBatchForm from '../retroactive/RetroactiveBatchForm';
import RetroactiveVehicleTable, { type InvoiceVehicle } from '../retroactive/RetroactiveVehicleTable';
import RetroactiveConfirmModal from '../retroactive/RetroactiveConfirmModal';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { isInvoiceNoDuplicate, applyBatchInvoiceNo } from '@/regionAPI/st/st_stock_receive/utils/retroactiveInvoiceBatch';
import { useDraftStorage, formatDraftOwnerName } from '@/regionAPI/shared/useDraftStorage';

interface ReceiveDocument {
  id: number;
  receive_id: string;
  receive_date: string;
  invoice_issuer_name: string;
}

export interface RetroactiveTaxInvoiceDraftPayload {
  mode: 'add' | 'edit';
  searchType: 'receive_id' | 'chassis_no';
  searchValue: string;
  receiveDoc: ReceiveDocument | null;
  vehicles: InvoiceVehicle[];
  batchForm: { invoice_no: string; invoice_date: string; invoice_issuer_name: string };
}

export const RETROACTIVE_TAX_INVOICE_DRAFT_STORAGE_KEY = 'draft_st_retroactive_tax_invoice';

export default function RetroactiveTaxInvoiceContainer() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { account } = useAuth();
  const userName = formatDraftOwnerName(account);
  const { allItems: items, fetchItems, updateInvoices } = useStStockReceive();

  const [mode, setMode] = useState<'add' | 'edit'>('add');
  const [searchType, setSearchType] = useState<'receive_id' | 'chassis_no'>('receive_id');
  const [searchValue, setSearchValue] = useState('');
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [receiveDoc, setReceiveDoc] = useState<ReceiveDocument | null>(null);
  const [vehicles, setVehicles] = useState<InvoiceVehicle[]>([]);

  const [batchForm, setBatchForm] = useState({
    invoice_no: '',
    invoice_date: '',
    invoice_issuer_name: '',
  });

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [vehiclesToSave, setVehiclesToSave] = useState<InvoiceVehicle[]>([]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const draftStorage = useDraftStorage<RetroactiveTaxInvoiceDraftPayload>(RETROACTIVE_TAX_INVOICE_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!receiveDoc) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาค้นหาและเลือกเอกสารรับเข้าก่อนบันทึกร่าง');
      return;
    }
    const draftName = `ร่าง: ${receiveDoc.receive_id} - ${mode === 'add' ? 'เพิ่มใบกำกับใหม่' : 'แก้ไขใบกำกับ'} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(receiveDoc.receive_id, draftName, {
      mode,
      searchType,
      searchValue,
      receiveDoc,
      vehicles,
      batchForm,
    }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    setMode(draft.payload.mode);
    setSearchType(draft.payload.searchType);
    setSearchValue(draft.payload.searchValue);
    setReceiveDoc(draft.payload.receiveDoc);
    setVehicles(draft.payload.vehicles);
    setBatchForm(draft.payload.batchForm);
    Alert.success('สำเร็จ', 'โหลดข้อมูลฉบับร่างเรียบร้อยแล้ว');
  };

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const processFoundItem = (found: StockReceiveItem, currentMode: 'add' | 'edit') => {
    const doc: ReceiveDocument = {
      id: found.id,
      receive_id: found.receive_id,
      receive_date: found.receive_date,
      invoice_issuer_name: found.creditor_name,
    };

    let filteredVehicles = found.vehicles;
    if (currentMode === 'add') {
      const isHeaderEmpty = !found.invoice_no?.trim();
      if (!isHeaderEmpty) {
        filteredVehicles = found.vehicles.filter((v: ReceiveVehicleItem) => !v.tax_invoice_no);
      }
      if (filteredVehicles.length === 0) {
        Alert.warning(
          'ไม่มีรถที่ต้องเพิ่มใบกำกับ',
          'รถทุกคันในบิลนี้มีใบกำกับภาษีครบแล้ว (สามารถแก้ไขได้ในแท็บ "แก้ไขใบกำกับ")',
        );
        setReceiveDoc(null);
        setVehicles([]);
        return;
      }
    }

    setReceiveDoc(doc);
    setVehicles(
      filteredVehicles.map((v: ReceiveVehicleItem) => ({
        id: v.id,
        chassis_no: v.chassis_no,
        model_name: v.model_desc,
        invoice_no: v.tax_invoice_no || v.invoice_no || '',
        invoice_date: v.tax_invoice_date || v.invoice_date || '',
        invoice_issuer_name: v.invoice_issuer_name || found.creditor_name,
        selected: false,
        isSold: !!v.contract_no,
      })),
    );
    setBatchForm({ invoice_no: '', invoice_date: '', invoice_issuer_name: doc.invoice_issuer_name });
  };

  const handleSearch = () => {
    if (!searchValue.trim()) {
      Alert.warning('กรุณากรอกเงื่อนไขค้นหา');
      return;
    }
    const searchStr = searchValue.trim().toUpperCase();
    if (searchType === 'receive_id') {
      const found = items.find((item) => item.receive_id.toUpperCase() === searchStr);
      if (!found) {
        Alert.error('ไม่พบเอกสาร', `ไม่พบเลขที่รับเข้า "${searchValue}"`);
        return;
      }
      processFoundItem(found, mode);
    } else {
      const foundItem = items.find((item) =>
        item.vehicles.some((v) => v.chassis_no.toUpperCase().includes(searchStr)),
      );
      if (!foundItem) {
        Alert.error('ไม่พบข้อมูล', `ไม่พบเลขตัวถัง "${searchValue}"`);
        return;
      }
      processFoundItem(foundItem, mode);
    }
  };

  const handleLookupSelect = (selected: Record<string, any>) => {
    if (searchType === 'receive_id') {
      setSearchValue(selected.receive_id);
      processFoundItem(selected as StockReceiveItem, mode);
    } else {
      const parent = items.find((i) => i.receive_id === selected.receive_id);
      if (parent) {
        setSearchValue(selected.chassis_no);
        processFoundItem(parent, mode);
      }
    }
    setIsLookupOpen(false);
  };

  const toggleSelect = (id: number) =>
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v)));
  const toggleSelectAll = (checked: boolean) =>
    setVehicles((prev) => prev.map((v) => (v.isSold ? v : { ...v, selected: checked })));
  const updateVehicleField = (id: number, field: keyof InvoiceVehicle, value: string) =>
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === id && !v.isSold ? { ...v, [field]: value, ...(field === 'invoice_no' ? { error: undefined } : {}) } : v,
      ),
    );

  const handleCheckDuplicate = (id: number, invoiceNo: string) => {
    if (!invoiceNo.trim()) {
      setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, error: undefined } : v)));
      return;
    }
    const hasDuplicate = isInvoiceNoDuplicate(items, invoiceNo, receiveDoc?.receive_id);
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, error: hasDuplicate ? 'เลขที่ใบกำกับนี้ใช้แล้ว' : undefined } : v)),
    );
  };

  const handleApplyAll = () => {
    const isDuplicate = isInvoiceNoDuplicate(items, batchForm.invoice_no, receiveDoc?.receive_id);
    setVehicles((prev) => applyBatchInvoiceNo(prev, batchForm, { onlySelected: false, isDuplicate }));
  };

  const handleApplySelected = () => {
    const isDuplicate = isInvoiceNoDuplicate(items, batchForm.invoice_no, receiveDoc?.receive_id);
    setVehicles((prev) => applyBatchInvoiceNo(prev, batchForm, { onlySelected: true, isDuplicate }));
  };

  const handleSave = () => {
    if (!receiveDoc) {
      Alert.warning('กรุณาเลือกเอกสาร', 'ค้นหาและเลือกเอกสารรับเข้าที่ต้องการบันทึกก่อน');
      return;
    }
    const toUpdate = vehicles.filter((v) => v.invoice_no.trim() !== '');
    if (toUpdate.length === 0) {
      Alert.warning('ไม่มีข้อมูล', 'กรุณาระบุเลขที่ใบกำกับภาษีอย่างน้อย 1 รายการ');
      return;
    }
    if (vehicles.some((v) => v.error)) {
      Alert.error('ข้อมูลไม่ถูกต้อง', 'กรุณาแก้ไขเลขที่ใบกำกับที่ซ้ำกันก่อนบันทึก');
      return;
    }

    const incompleteVehicles = toUpdate.filter((v) => !v.invoice_date || !v.invoice_issuer_name.trim());
    if (incompleteVehicles.length > 0) {
      Alert.warning(
        'ข้อมูลไม่ครบถ้วน',
        `พบ ${incompleteVehicles.length} คันที่ระบุเลขที่ใบกำกับแล้ว แต่ยังขาดวันที่หรือชื่อผู้ออกใบกำกับ`,
      );
      return;
    }

    setVehiclesToSave(toUpdate);
    setIsConfirmModalOpen(true);
  };

  const executeSave = async () => {
    if (!receiveDoc) return;
    setIsConfirmModalOpen(false);

    try {
      await updateInvoices(receiveDoc.id.toString(), vehiclesToSave);
      Alert.success('บันทึกข้อมูลใบกำกับภาษีเรียบร้อย');
      setReceiveDoc(null);
      setVehicles([]);
      setSearchValue('');
      fetchItems();
    } catch (err) {
      console.error('Update invoices failed', err);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const handleTabChange = (newMode: 'add' | 'edit') => {
    if (newMode === mode) return;
    setMode(newMode);
    setReceiveDoc(null);
    setVehicles([]);
    setSearchValue('');
    setBatchForm({ invoice_no: '', invoice_date: '', invoice_issuer_name: '' });
  };

  const allSelected = vehicles.length > 0 && vehicles.every((v) => v.selected);
  const someSelected = vehicles.some((v) => v.selected);

  const stepTabs = [
    {
      id: 'add' as const,
      label: 'เพิ่มใบกำกับใหม่',
      icon: TbFilePlus,
      onClick: () => handleTabChange('add'),
    },
    {
      id: 'edit' as const,
      label: 'แก้ไขใบกำกับ',
      icon: TbEdit,
      onClick: () => handleTabChange('edit'),
    },
  ];

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = getPresenceUserName(_presenceAccount);
  const _presenceDocId = receiveDoc?.receive_id || 'retroactive-tax-invoice';

  const { users: activeUsers } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก',
    _presenceAccount?.acc_user,
  );

  return (
    <>
      <div className="flex flex-col min-h-screen bg-slate-50/50 pb-10">
        <StockStickyFormHeader
          topOffset="top-0"
          activeUsers={activeUsers}
          title="ใบกำกับภาษีย้อนหลัง"
          icon={TbFileInvoice}
          onBack={() => navigate('/stock/receive/history')}
          notifySave={
            vehicles.length > 0
              ? {
                  editingId: receiveDoc?.id ?? null,
                  onCancel: () => navigate('/stock/receive/history'),
                  onSubmit: handleSave,
                  onDraft: saveDraft,
                  formData: { receiveDoc, vehicles, batchForm },
                }
              : undefined
          }
          saveLabel="บันทึกข้อมูล"
          docNo={receiveDoc?.receive_id || '--'}
          docLabel="Receive ID"
          recorderName={userName}
          leftActions={
            <div className="flex items-center gap-2">
              <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setSearchType('receive_id')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    searchType === 'receive_id'
                      ? 'bg-white text-primary-600 shadow-sm border border-slate-100'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  เลขที่รับเข้า
                </button>
                <button
                  type="button"
                  onClick={() => setSearchType('chassis_no')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    searchType === 'chassis_no'
                      ? 'bg-white text-primary-600 shadow-sm border border-slate-100'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  เลขตัวถัง
                </button>
              </div>
              <div className="relative w-[240px]">
                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch();
                  }}
                  placeholder={searchType === 'receive_id' ? 'ระบุเลขที่รับเข้า...' : 'ระบุหมายเลขตัวถัง...'}
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-semibold text-gray-800"
                />
                <button
                  type="button"
                  onClick={() => setIsLookupOpen(true)}
                  title="เลือกจากรายการ"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center bg-white border border-slate-200 rounded-md text-slate-400 hover:text-primary-600 hover:border-primary-200 transition-all cursor-pointer shadow-sm"
                >
                  <TbFilter size={14} />
                </button>
              </div>
              <Button variant="dark" onClick={handleSearch}>
                ค้นหา
              </Button>
            </div>
          }
        />

        <div className="flex-1 p-4 sm:p-6 lg:p-8 w-full mx-auto max-w-[calc(1600px-3rem)]">
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
          <div className="px-6 border-b border-zinc-200 flex flex-col xl:flex-row xl:items-end justify-between gap-4 bg-white pt-4">
            <div className="flex gap-6 self-start">
              {stepTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={tab.onClick}
                    className={`flex items-center gap-2 pb-3 border-b-2 transition-all cursor-pointer ${
                      isActive
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <Icon size={18} className={isActive ? 'text-primary-600' : 'text-slate-400'} />
                    <BodyText as="span" className={`font-semibold text-[13px] ${isActive ? 'text-primary-700' : 'text-slate-600'}`}>
                      {tab.label}
                    </BodyText>
                  </button>
                );
              })}
            </div>
          </div>

        <div className="p-6 space-y-4">
          {receiveDoc && (
            <section className="pt-2 pb-8 border-b border-gray-100">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
                <div className="flex items-center gap-4">
                  <div>
                    <SectionTitle as="h3" className="text-xs font-bold text-gray-600 uppercase tracking-widest mb-1">
                      เลขที่รับเข้า (Receive ID)
                    </SectionTitle>
                    <div className="text-2xl font-bold text-primary-600 tracking-wide">{receiveDoc.receive_id}</div>
                  </div>
                </div>

                <div className="flex flex-row flex-wrap items-center gap-6 md:gap-12">
                  <div className="flex flex-col gap-1 md:text-right">
                    <BodyText as="label" className="text-xs font-medium text-gray-600 uppercase tracking-widest">
                      วันที่รับรถเข้าระบบ
                    </BodyText>
                    <div className="text-base font-bold text-gray-800">{formatDate(receiveDoc.receive_date)}</div>
                  </div>
                  <div className="w-[1px] h-8 bg-gray-200 hidden md:block"></div>
                  <div className="flex flex-col gap-1 md:text-right">
                    <BodyText as="label" className="text-xs font-medium text-gray-600 uppercase tracking-widest">
                      ผู้ออกใบกำกับ
                    </BodyText>
                    <div className="text-base font-bold text-gray-800 truncate max-w-[200px]" title={receiveDoc.invoice_issuer_name}>
                      {receiveDoc.invoice_issuer_name || '-'}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {vehicles.length > 0 && (
            <div className="space-y-6">
              <div className="pb-6 pt-2 border-b border-gray-100">
                <SectionTitle as="h3" className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-4">
                  อัปเดตข้อมูลแบบกลุ่ม (Batch Update)
                </SectionTitle>
                <div className="px-1">
                  <RetroactiveBatchForm
                    batchForm={batchForm}
                    setBatchForm={setBatchForm}
                    onApplyAll={handleApplyAll}
                    onApplySelected={handleApplySelected}
                    someSelected={someSelected}
                    totalVehicles={vehicles.length}
                    selectedCount={vehicles.filter((v) => v.selected).length}
                  />
                </div>
              </div>

              <RetroactiveVehicleTable
                vehicles={vehicles}
                onToggleSelect={toggleSelect}
                onToggleSelectAll={toggleSelectAll}
                onUpdateField={updateVehicleField}
                onCheckDuplicate={handleCheckDuplicate}
                allSelected={allSelected}
              />
            </div>
          )}

          {!receiveDoc && (
            <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 py-24 text-center">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100 shadow-sm">
                <TbFileInvoice className="w-10 h-10 text-gray-300" />
              </div>
              <SectionTitle as="h4" className="text-xl font-bold text-gray-700">
                ค้นหาเอกสารรับเข้าเพื่อเริ่มต้น
              </SectionTitle>
              <BodyText as="p" className="text-xs font-medium text-gray-400 mt-2">
                ใช้เลขที่รับ หรือ เลขตัวถังรถ ในการค้นหา
              </BodyText>
            </div>
          )}
        </div>

        <LookupModal
          open={isLookupOpen}
          onClose={() => setIsLookupOpen(false)}
          title={searchType === 'receive_id' ? 'เลือกเอกสารรับเข้า' : 'เลือกจากรายการรถยนต์'}
          data={
            searchType === 'receive_id'
              ? items
                  .filter((item) => item.status !== 'cancelled')
                  .filter(
                    (item) => mode === 'edit' || !item.invoice_no || item.vehicles.some((v) => !v.tax_invoice_no),
                  )
                  .map((item) => ({
                    ...item,
                    receive_date: formatDate(item.receive_date),
                    total_vehicles: item.vehicles.length,
                  }))
              : items
                  .filter((item) => item.status !== 'cancelled')
                  .flatMap((item) =>
                    item.vehicles
                      .filter((v) => mode === 'edit' || !item.invoice_no || !v.tax_invoice_no)
                      .map((v) => ({
                        ...v,
                        receive_id: item.receive_id,
                        receive_date: formatDate(item.receive_date),
                        creditor_name: item.creditor_name,
                      })),
                  )
          }
          columns={
            searchType === 'receive_id'
              ? [
                  { key: 'receive_id', label: 'เลขที่รับเข้า', width: '200px' },
                  { key: 'receive_date', label: 'วันที่รับเข้า', width: '150px' },
                  { key: 'creditor_name', label: 'เจ้าหนี้' },
                  { key: 'total_vehicles', label: 'จำนวนรถ' },
                ]
              : [
                  { key: 'chassis_no', label: 'หมายเลขตัวถัง', width: '200px' },
                  { key: 'model_desc', label: 'รุ่นสินค้าย่อย', width: '150px' },
                  { key: 'receive_id', label: 'จากเลขที่รับ', width: '150px' },
                  { key: 'receive_date', label: 'วันที่รับเข้า' },
                ]
          }
          onSelect={handleLookupSelect}
        />

        <RetroactiveConfirmModal
          open={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          onConfirm={executeSave}
          vehicles={vehiclesToSave}
          totalToSave={vehiclesToSave.length}
        />
        </div>
        </div>
      </div>
    </>
  );
}
