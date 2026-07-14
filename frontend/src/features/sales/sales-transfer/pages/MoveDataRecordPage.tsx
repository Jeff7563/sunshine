import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  TbDoorExit, TbFileInvoice, TbAlertTriangle
} from 'react-icons/tb';
import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader, SALES_TOOLS_CATALOG } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { SegmentedControl, LookupField, LookupModal } from '@/components/forms';
import { InstallmentTableModal } from '../components/InstallmentTableModal';
import { ContractDetailsModal } from '../components/ContractDetailsModal';
import Swal from 'sweetalert2';
import { Alert } from '@/utils/alerts/sweetalert';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useMemo } from 'react';
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';

type SaleType = 'installment' | 'cash_credit' | 'wholesale_finance' | 'wholesale_agent';

interface MovedGuarantorRow {
  id: string | number;
  customerCode: string;
  prefix: string;
  firstName: string;
  lastName: string;
}

const MOVED_GUARANTOR_ALL_COLUMN_KEYS = ['customerCode', 'prefix', 'firstName', 'lastName'];
const MOVED_GUARANTOR_DEFAULT_VISIBLE_KEYS = [...MOVED_GUARANTOR_ALL_COLUMN_KEYS];

// TODO: ยังไม่มี endpoint จริงสำหรับผู้ค้ำประกันของสัญญาที่ย้าย — ต่อ hook จริงเมื่อ backend พร้อม
const EMPTY_MOVED_GUARANTOR_ROWS: MovedGuarantorRow[] = [];

export interface MoveDataRecordDraftPayload {
  contractNo: string;
  branch: string;
  saleType: SaleType;
}

export const MOVE_DATA_RECORD_DRAFT_STORAGE_KEY = 'draft_sl_move_data_record';

const MoveDataRecordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { account } = useAuth();
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
  const [saleType, setSaleType] = useState<SaleType>('installment');
  const [contractNo, setContractNo] = useState('');
  const [branch, setBranch] = useState('');
  const draftStorage = useDraftStorage<MoveDataRecordDraftPayload>(MOVE_DATA_RECORD_DRAFT_STORAGE_KEY);
  
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isInstallmentModalOpen, setIsInstallmentModalOpen] = useState(false);
  const [isContractDetailsOpen, setIsContractDetailsOpen] = useState(false);

  const [isTransactionActive, setIsTransactionActive] = useState(false);

  const [guarantorFilterText, setGuarantorFilterText] = useState('');
  const rememberGuarantorPreferences = useRememberPreference('sales.sales-transfer.guarantors.remember', true);

  const filteredGuarantorRows = useMemo(() => {
    if (!guarantorFilterText) return EMPTY_MOVED_GUARANTOR_ROWS;
    const searchStr = guarantorFilterText.toLowerCase();
    return EMPTY_MOVED_GUARANTOR_ROWS.filter((g) =>
      (g.customerCode || '').toLowerCase().includes(searchStr) ||
      (g.firstName || '').toLowerCase().includes(searchStr) ||
      (g.lastName || '').toLowerCase().includes(searchStr),
    );
  }, [guarantorFilterText]);

  const guarantorColumnDefs = useMemo(() => [
    { key: 'customerCode', header: 'รหัสลูกค้า', render: (g: MovedGuarantorRow) => g.customerCode },
    { key: 'prefix', header: 'คำนำหน้า', render: (g: MovedGuarantorRow) => g.prefix },
    { key: 'firstName', header: 'ชื่อ', render: (g: MovedGuarantorRow) => g.firstName },
    { key: 'lastName', header: 'นามสกุล', render: (g: MovedGuarantorRow) => g.lastName },
  ], []);

  const {
    visibleColumns: visibleGuarantorColumns,
    handleColumnOrderChange: handleGuarantorColumnOrderChange,
    columnPickerProps: guarantorColumnPickerProps,
  } = useStockTableColumns(guarantorColumnDefs, {
    allKeys: MOVED_GUARANTOR_ALL_COLUMN_KEYS,
    defaultVisibleKeys: MOVED_GUARANTOR_DEFAULT_VISIBLE_KEYS,
    storageKey: 'sales.sales-transfer.guarantors.columns',
    persistenceEnabled: rememberGuarantorPreferences.enabled,
  });

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(contractNo),
    onConfirmLeave: () => {
      setIsTransactionActive(false);
      navigate('/sales-transfer/moved-system-data/dashboard');
    },
    backUrl: '/sales-transfer/moved-system-data/dashboard'
  });

  const handleStartNew = () => {
    if (isTransactionActive || contractNo) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) {
          setContractNo('');
          setBranch('');
          setSaleType('installment');
          setIsTransactionActive(false);
        }
      });
      return;
    }
    
    setContractNo('');
    setBranch('');
    setSaleType('installment');
    setIsTransactionActive(true);
  };

  const saveDraft = () => {
    if (!contractNo) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาค้นหาและเลือกสัญญาก่อนบันทึกร่าง');
      return;
    }
    const draftName = `ร่าง: ${contractNo} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(contractNo, draftName, { contractNo, branch, saleType }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    setContractNo(draft.payload.contractNo);
    setBranch(draft.payload.branch);
    setSaleType(draft.payload.saleType);
    setIsTransactionActive(true);
  };

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = () => {
    if (!contractNo) {
      Swal.fire({
        title: 'แจ้งเตือน',
        text: 'กรุณาค้นหาและตรวจสอบข้อมูลสัญญาก่อนบันทึก',
        icon: 'error',
        confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316'
      });
      return;
    }

    Swal.fire({
      title: 'ยืนยันการบันทึกย้ายข้อมูล?',
      text: `ต้องการย้ายข้อมูลสัญญา ${contractNo} ใช่หรือไม่?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'บันทึกข้อมูล',
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'กำลังบันทึก...',
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading()
        });
        
        setTimeout(() => {
          Swal.fire({
            title: 'บันทึกสำเร็จ',
            text: 'ระบบได้ทำการย้ายข้อมูลเรียบร้อยแล้ว',
            icon: 'success',
            confirmButtonColor: '#10b981'
          });
          setContractNo('');
          setBranch('');
          setIsTransactionActive(false);
        }, 1200);
      }
    });
  };

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={
          <SalesStickyFormHeader 
            title="บันทึกย้ายข้อมูล" 
            icon={TbDoorExit}
            onInquiry={() => setIsContractModalOpen(true)}
            onCancel={handleGoBack}
            onNew={handleStartNew}
            newLabel="เพิ่มรายการใหม่"
          notifySave={{
            triggerId: 'btn-move-data-save',
            editingId: contractNo ? 1 : null,
            onCancel: handleGoBack,
            onSubmit: handleSave,
            onDraft: saveDraft,
            formData: { contractNo, branch, saleType },
          }}
            saveLabel="บันทึกย้ายข้อมูล"
            isNew={!contractNo}
            onBack={handleGoBack}
            docNo={contractNo || '--'}
            toolsScope="sales-move-data"
            toolsFullCatalog={SALES_TOOLS_CATALOG}
            toolsCatalog={[
              {
                id: 'installment-table',
                label: 'ตารางค่างวด',
                icon: TbFileInvoice,
                onClick: () => setIsInstallmentModalOpen(true),
              },
            ]}
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <LineTabs
                tabs={[{ id: 'main', label: 'ข้อมูลหลัก' }]}
                activeTab="main"
                onChange={() => {}}
                className="!z-10 !static !border-none !px-0 !pt-0"
              />
            </div>
          </div>
          
          <div className="p-6 space-y-8">
            <div className="bg-red-50 border border-red-100 rounded-xl p-3.5 shadow-sm text-red-900 w-full animate-in fade-in duration-300">
              <div className="flex items-start gap-3">
                <TbAlertTriangle className="text-red-600 mt-0.5 shrink-0" size={18} />
                <div className="flex-1">
                  <h3 className="font-bold text-[13px] text-red-800 mb-0.5">โปรดอ่านคำเตือนก่อนทำรายการ</h3>
                  <p className="text-[12px] leading-relaxed text-red-700 font-medium">
                    หัวข้อนี้เป็นการย้ายข้อมูลที่ชำระเงินหมดแล้วออกจากระบบงานเดิม หลังจากทำรายการนี้แล้ว
                    <span className="font-bold">ข้อมูลต่างๆของสัญญานี้จะถูกลบออกจากระบบงานเดิมทั้งหมด</span> หากดูรายงานต่างๆ ย้อนหลังข้อมูล
                    อาจไม่ถูกต้อง และจะไม่สามารถดึงข้อมูลกลับเข้าสู่ระบบเดิมได้อีก และไม่สามารถแก้ไขรายการต่างๆ ของสัญญานี้ได้อีก
                  </p>
                  <p className="font-bold text-[12px] text-red-700 mt-1">
                    ** เฉพาะสัญญาที่ชำระหมดแล้วเท่านั้น **
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6 pt-4 border-t border-slate-100">
              <div className="w-full">
                <SegmentedControl<SaleType>
                  label="ประเภทการขาย"
                  options={[
                    { label: 'ขายผ่อน', value: 'installment' },
                    { label: 'ขายสด/เชื่อ', value: 'cash_credit' },
                    { label: 'ขายส่งไฟแนนซ์', value: 'wholesale_finance' },
                    { label: 'ขายส่งเอเย่นต์', value: 'wholesale_agent' }
                  ]}
                  value={saleType}
                  onChange={setSaleType}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LookupField
                  label="เลขที่สัญญา"
                  value={contractNo}
                  onClick={() => setIsContractModalOpen(true)}
                  placeholder="ค้นหาเลขที่สัญญา"
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-650 uppercase tracking-wide px-0.5">สาขา</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="h-[42px] w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-[15px] font-medium text-gray-800 focus:border-accent-400 focus:outline-none focus:ring-4 focus:ring-accent-500/10 shadow-sm transition-all"
                    placeholder="สาขาของสัญญา"
                  />
                </div>
              </div>

              {contractNo && (
                <div className="flex justify-end pt-4 border-t border-slate-100">
                  <button
                    onClick={() => setIsContractDetailsOpen(true)}
                    className="px-6 py-2.5 bg-accent-50 hover:bg-accent-100 text-accent-600 font-medium rounded-xl transition-all flex items-center gap-2 border border-accent-200"
                  >
                    <TbFileInvoice size={20} />
                    ดูข้อมูลสัญญาและรายละเอียดตัวรถ
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-4">
                <div className="flex flex-col">
                  <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <TbDoorExit className="text-slate-500" size={20} />
                    ผู้ค้ำประกัน
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">ข้อมูลผู้ค้ำประกันของสัญญาที่เลือก</p>
                </div>
                <FilterPanel
                  variant="inline"
                  searchTerm={guarantorFilterText}
                  onSearchChange={setGuarantorFilterText}
                  searchPlaceholder="ค้นหา รหัสลูกค้า, ชื่อ, นามสกุล..."
                  dateFrom=""
                  dateTo=""
                  onDateFromChange={() => undefined}
                  onDateToChange={() => undefined}
                  showDateInToolbar={false}
                  checkboxSections={[]}
                  onReset={() => setGuarantorFilterText('')}
                  dropdownId="sales-transfer-guarantors-filter-dropdown"
                  rememberOptions={{
                    enabled: rememberGuarantorPreferences.enabled,
                    onChange: rememberGuarantorPreferences.setEnabled,
                    label: 'จำค่าคอลัมน์ของหน้านี้',
                  }}
                  extraActions={
                    <ColumnPicker
                      {...guarantorColumnPickerProps}
                      rememberOptions={{
                        enabled: rememberGuarantorPreferences.enabled,
                        onChange: rememberGuarantorPreferences.setEnabled,
                        label: 'จำค่าคอลัมน์ของหน้านี้',
                      }}
                    />
                  }
                />
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-white">
                <HistoryTable
                  data={filteredGuarantorRows}
                  visibleColumns={visibleGuarantorColumns}
                  onColumnOrderChange={handleGuarantorColumnOrderChange}
                  nonSortableKeys={MOVED_GUARANTOR_ALL_COLUMN_KEYS}
                  emptyMessage={guarantorFilterText ? 'ไม่พบรายการที่ค้นหา' : 'ไม่พบข้อมูลในระบบ'}
                />
              </div>
            </div>
          </div>
        </div>
      </StepFormLayout>

      <LookupModal
        open={isContractModalOpen}
        onClose={() => setIsContractModalOpen(false)}
        title="ค้นหาเลขที่สัญญา"
        columns={[
          { key: 'branch', label: 'สาขา' },
          { key: 'contractNo', label: 'เลขสัญญา' },
          { key: 'customerCode', label: 'รหัสลูกค้า' },
          { key: 'firstName', label: 'ชื่อ' },
          { key: 'lastName', label: 'สกุล' },
          { key: 'chassisNo', label: 'เลขตัวถัง' },
          { key: 'reservationNo', label: 'เลขใบจอง' },
          { key: 'saleType', label: 'ประเภทการขาย' }
        ]}
        data={[]}
        onSelect={(item) => {
          setContractNo(item.contractNo);
          setIsContractModalOpen(false);
        }}
      />

      <InstallmentTableModal 
        isOpen={isInstallmentModalOpen}
        onClose={() => setIsInstallmentModalOpen(false)}
      />

      <ContractDetailsModal
        isOpen={isContractDetailsOpen}
        onClose={() => setIsContractDetailsOpen(false)}
      />
    </div>
  );
};

export default MoveDataRecordPage;
