import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePresence } from '@/regionAPI/presence/hook';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { useStStockCost } from '@/regionAPI/st/st_stock_cost';
import { useStStockReceive } from '@/regionAPI/st/st_stock_receive';
import { useVendorCompany } from '@/regionAPI/og/og_vendor_company/hook';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { showVehicleConfirmAlert } from '@/utils/vehicleConfirmAlert.tsx';
import { TbCurrencyBaht, TbUser } from 'react-icons/tb';
import { ScrollToTop, StepFormLayout, InquiryButton } from '@/components';
import {
  StockStickyFormHeader,
  ActionSpeedDial,
  VoidModal,
  VoidInformationBanner,
} from '@/features/stock/components';
import type { BranchItem } from '@/regionAPI/st/st_stock_shared/types';
import type { StockCostItem, StockCostFormData, CostVehicleItem } from '@/regionAPI/st/st_stock_cost/types';
import CostInformationForm from '../form/CostInformationForm';
import CostVehicleForm from '../form/CostVehicleForm';
import CostLookupModals from '../form/CostLookupModals';
import { createCostFormWithUser, computeDueDate } from '../../lib/costFormDefaults';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

interface ModalsState {
  branch: boolean;
  creditor: boolean;
  employee: boolean;
  taxReport: boolean;
  receive: boolean;
  void: boolean;
}

export default function CostFormContainer() {
  const auth = useAuth();
  const account = auth?.account;
  const location = useLocation();
  const navigate = useNavigate();

  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';

  const { items, deleteItem, requestCancel } = useStStockCost();
  const { items: branches } = useSetupBranch();
  const { items: receiveItems } = useStStockReceive();
  const { data: employees, fetchUsers } = useSystemUsers();
  const { data: vendorCompanies } = useVendorCompany();
  const { generateDocumentNumber } = useDocumentGenerator();

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [modals, setModals] = useState<ModalsState>({
    branch: false,
    creditor: false,
    employee: false,
    taxReport: false,
    receive: false,
    void: false,
  });
  const [formData, setFormData] = useState<StockCostFormData>(() => createCostFormWithUser(userName));
  const [vehicleList, setVehicleList] = useState<CostVehicleItem[]>([]);
  const [itemToVoid, setItemToVoid] = useState<number | null>(null);

  const setModalOpen = (key: keyof ModalsState, isOpen: boolean) => {
    setModals((p) => ({ ...p, [key]: isOpen }));
  };

  const resetForm = () => {
    setFormData(createCostFormWithUser(userName));
    setVehicleList([]);
    setEditingId(null);
  };

  const handleLookupReceive = (code?: string | unknown) => {
    const searchCode = typeof code === 'string' ? code : formData.receive_ref_no.trim();
    if (!searchCode) return;

    const found = receiveItems.find((r) => r.receive_id === searchCode);
    if (!found) {
      Alert.error('ไม่พบข้อมูล', `ไม่พบใบรับสินค้าเลขที่ ${searchCode}`);
      return;
    }

    setFormData((p) => ({
      ...p,
      receive_ref_no: found.receive_id,
      branch_id: found.branch_id,
      supplier_id: found.supplier_id,
      creditor_name: found.creditor_name,
      delivery_no: found.delivery_no || '',
      delivery_date: found.delivery_date || '',
    }));

    const availableVehicles = found.vehicles.filter(
      (v) => v.stock_status === 'พร้อมขาย' || !v.stock_status,
    );

    if (availableVehicles.length === 0) {
      Alert.warning('ไม่พบรถพร้อมขาย', 'ไม่พบรถที่มีสถานะ "พร้อมขาย" ในเอกสารใบรับนี้');
      return;
    }

    setVehicleList(
      availableVehicles.map((v) => ({
        id: v.id,
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand: v.brand,
        model_desc: (v as unknown as Record<string, unknown>).model as string || v.model_desc || '',
        variant: ((v as unknown as Record<string, unknown>).variant as string) ?? '',
        product_type: ((v as unknown as Record<string, unknown>).product_type as string) ?? '',
        color: v.color,
        cc: ((v as unknown as Record<string, unknown>).cc as number) || v.engine_size,
        quantity: 1,
        cost_price: ((v as unknown as Record<string, unknown>).cost_price as number) || 0,
        sell_price_vat: v.sale_price_vat,
        registration_date: v.registration_date,
        manufacture_year: v.manufacture_year,
      })),
    );
  };

  const handleEdit = (item: StockCostItem) => {
    setEditingId(item.id);
    setFormData({
      cost_code: item.cost_code,
      receive_ref_no: item.receive_ref_no,
      record_date: item.record_date,
      branch_id: item.branch_id,
      supplier_id: item.supplier_id,
      creditor_name: item.creditor_name,
      receiver_id: item.receiver_id ?? '',
      delivery_no: item.delivery_no ?? '',
      delivery_date: item.delivery_date ?? '',
      payment_type: item.payment_type || 2,
      credit_days: item.credit_days || 0,
      due_date: item.due_date || '',
      tax_invoice_no: item.tax_invoice_no || '',
      tax_invoice_date: item.tax_invoice_date || '',
      tax_received_date: item.tax_received_date || '',
      vat_rate: item.vat_rate || 7,
      status: item.status,
      note: item.note ?? '',
      cancel_reason: item.cancel_reason,
      cancelled_by: item.cancelled_by,
      cancelled_date: item.cancelled_date,
      amount_before_tax: item.amount_before_tax || 0,
      vat_amount: item.vat_amount || 0,
      total_amount_inc_tax: item.total_amount_inc_tax || 0,
      created_by: item.created_by || userName || 'SYSADMIN',
      created_date: item.created_date ? new Date(item.created_date).toISOString() : new Date().toISOString(),
    });
    setVehicleList([...item.vehicles]);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณต้องการลบรายการต้นทุนนี้หรือไม่?');
    if (result.isConfirmed) deleteItem(id);
  };

  const creditorOptions = Array.from(
    new Map(
      [
        ...(vendorCompanies || []).map((c) => ({
          creditor_code: c.vendor_id?.toString() || c.id?.toString(),
          creditor_name: c.vendor_name,
        })),
        ...receiveItems
          .filter((i) => i.supplier_id || i.creditor_name)
          .map((i) => ({ creditor_code: i.supplier_id, creditor_name: i.creditor_name })),
      ].map((i) => [`${i.creditor_code}-${i.creditor_name}`, i]),
    ).values(),
  );

  const availableReceiveItems = receiveItems.filter(
    (r) => !items.some((cost) => cost.receive_ref_no === r.receive_id && cost.status !== 'cancelled'),
  );
  const uiEmployees = employees || [];

  const amountBeforeTaxValue = vehicleList.reduce((sum, v) => {
    if ((v as CostVehicleItem & { _isSelected?: boolean })._isSelected === false) return sum;
    return sum + (Number(v.cost_price || 0) * Number(v.quantity || 1));
  }, 0);
  const vatAmountValue = (amountBeforeTaxValue * (formData.vat_rate || 0)) / 100;
  const totalAmountIncTaxValue = amountBeforeTaxValue + vatAmountValue;
  const dueDate = computeDueDate(formData);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      amount_before_tax: amountBeforeTaxValue,
      vat_amount: vatAmountValue,
      total_amount_inc_tax: totalAmountIncTaxValue,
      due_date: dueDate || '',
    }));
  }, [amountBeforeTaxValue, vatAmountValue, totalAmountIncTaxValue, dueDate]);

  const handleSave = async () => {
    if (!formData.receive_ref_no || !formData.branch_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเลขที่อ้างอิงใบรับและสาขา');
      return;
    }

    const activeVehicles = vehicleList.filter((v) => (v as CostVehicleItem & { _isSelected?: boolean })._isSelected !== false);
    if (activeVehicles.length === 0) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกอย่างน้อย 1 คันเพื่อบันทึกต้นทุน');
      return;
    }

    const branchName = branches.find((b) => b.id === formData.branch_id)?.branch_name || '-';

    const headerFields = [
      { label: 'เลขที่ต้นทุน (CST)', value: formData.cost_code || '-' },
      { label: 'อ้างอิงใบรับสินค้า (REC)', value: formData.receive_ref_no || '-' },
      { label: 'วันที่บันทึกรับต้นทุน', value: formData.record_date || '-' },
      { label: 'สาขาที่บันทึก', value: branchName },
      { label: 'ผู้จำหน่าย/เจ้าหนี้', value: formData.creditor_name || '-' },
      { label: 'ใบส่งสินค้า / วันที่', value: `${formData.delivery_no || '-'} (${formData.delivery_date || '-'})` },
      { label: 'ใบกำกับภาษี / วันที่', value: `${formData.tax_invoice_no || '-'} (${formData.tax_invoice_date || '-'})` },
      { label: 'ต้นทุนก่อนภาษีรวม', value: `${amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท` },
      { label: 'ภาษีมูลค่าเพิ่มรวม', value: `${vatAmountValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท` },
      { label: 'ยอดสุทธิรวมทั้งสิ้น', value: `${totalAmountIncTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท` },
    ];

    const confirmVehicleList = activeVehicles.map((v) => {
      const vatVal = Math.round(((v.cost_price * formData.vat_rate) / 100) * 100) / 100;
      const totalVal = v.cost_price + vatVal;
      return {
        brand: v.brand,
        model_desc: v.model_desc || '-',
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        color: v.color,
        engine_size: v.cc,
        cost_total: v.cost_price,
        total_cost: totalVal,
        sale_price_vat: v.sell_price_vat,
        receive_condition: v.product_type || 'รถจักรยานยนต์',
        remark: `CC: ${v.cc || '-'}`,
      };
    });

    const confirmResult = (await showVehicleConfirmAlert({
      headerFields,
      vehicleList: confirmVehicleList,
      title: 'ตรวจสอบและยืนยันการบันทึกต้นทุน',
      headerTitle: 'บันทึกข้อมูลเอกสารต้นทุนมอเตอร์ไซค์',
    })) as { isConfirmed?: boolean } | undefined;

    if (!confirmResult?.isConfirmed) return;

    resetForm();
    setIsFormOpen(false);
    Alert.success('บันทึกข้อมูลสำเร็จ');
  };

  const presenceUserName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';

  const presenceDocId = formData.cost_code || formData.receive_ref_no || 'stock-cost-new';

  const { users: activeUsers } = usePresence(
    presenceUserName,
    presenceDocId,
    account?.branch_name || 'Sunshine',
    account?.department || 'ไม่ระบุแผนก',
  );

  useEffect(() => {
    setIsFormOpen(true);
    if (location.state?.editItem) {
      handleEdit(location.state.editItem as StockCostItem);
      window.history.replaceState({}, document.title);
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isTransactionActive = isFormOpen && Boolean(formData.cost_code || editingId);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive,
    onConfirmLeave: () => {
      setIsFormOpen(false);
      resetForm();
    },
    backUrl: '/stock/cost/history',
  });

  const handleNew = (isQuickAction = false) => {
    const startNew = () => {
      resetForm();
      setIsFormOpen(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm(
        'ยกเลิกรายการ?',
        'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด',
      ).then((result) => {
        if (result.isConfirmed) {
          resetForm();
        }
      });
      return;
    }

    if (isQuickAction) {
      startNew();
    }
  };

  const handleSaveRedirect = () => {
    if (!formData.receive_ref_no || !formData.branch_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเอกสารอ้างอิงและสาขา');
      return;
    }
    if (vehicleList.length === 0) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'ต้องมีรายการรถอย่างน้อย 1 รายการ');
      return;
    }
    handleSave();
    navigate('/stock/cost/history');
  };

  const handleOpenVoidModal = (id: number) => {
    setItemToVoid(id);
    setModalOpen('void', true);
  };

  const handleConfirmVoid = (reason: string) => {
    if (itemToVoid) {
      requestCancel(itemToVoid, reason);
      setModalOpen('void', false);
      setItemToVoid(null);
      Alert.success('ยกเลิกรายการสำเร็จ');
    }
  };

  useEffect(() => {
    if (isFormOpen && !editingId && !formData.cost_code) {
      const defaultBranchId = formData.branch_id || account?.branch_id || branches[0]?.id;
      const newCode = generateDocumentNumber('CST');
      setFormData((prev) => ({
        ...prev,
        cost_code: newCode,
        branch_id: defaultBranchId || 0,
      }));
    }
  }, [
    isFormOpen,
    editingId,
    formData.cost_code,
    formData.branch_id,
    branches,
    generateDocumentNumber,
    setFormData,
    account?.branch_id,
  ]);

  const savedItem = editingId ? items.find((i) => i.id === editingId) : null;
  const isCancelled = savedItem ? savedItem.status === 'cancelled' : false;
  const isReadOnly = isCancelled || formData.status !== 'pending';

  const handleVehicleCostChange = (id: number, val: number) => {
    setVehicleList((prev) =>
      prev.map((v) => (v.id === id ? { ...v, cost_price: val } : v)),
    );
  };

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0"
            title="บันทึกต้นทุนสินค้ารับ"
            icon={TbCurrencyBaht}
            onBack={handleGoBack}
            onCancel={handleGoBack}
            notifySave={
              isCancelled || isReadOnly
                ? undefined
                : {
                    editingId,
                    onCancel: handleGoBack,
                    onSubmit: handleSaveRedirect,
                    onBeforeSubmit: () => ({
                      'เลขที่บันทึกต้นทุน': formData.cost_code || 'รายการใหม่',
                      'อ้างอิงเลขรับรถ': formData.receive_ref_no || '-',
                      'วันที่บันทึก': formData.record_date || '-',
                      'ผู้จำหน่าย (เจ้าหนี้)': formData.creditor_name || '-',
                      'พนักงานผู้รับรถ': (() => {
                        const emp = uiEmployees?.find((e) => e.user_id === Number(formData.receiver_id));
                        const name = emp ? `${emp.first_name ?? ''} ${emp.last_name ?? ''}`.trim() : '';
                        return name || formData.receiver_id || '-';
                      })(),
                      'ใบกำกับภาษี': formData.tax_invoice_no || '-',
                      'วันที่ใบกำกับ': formData.tax_invoice_date || '-',
                      'ใบส่งของ': formData.delivery_no || '-',
                      'จำนวนรถ (คัน)': `${vehicleList?.length || 0} คัน`,
                      'จำนวนเงินรวม (ก่อนภาษี)': `${Number(formData.amount_before_tax || 0).toLocaleString()} บาท`,
                      'ภาษีมูลค่าเพิ่ม': `${Number(formData.vat_amount || 0).toLocaleString()} บาท`,
                      'จำนวนเงินรวมทั้งสิ้น': `${Number(formData.total_amount_inc_tax || 0).toLocaleString()} บาท`,
                    }),
                    formData,
                  }
            }
            onNew={() => handleNew(true)}
            onVoid={
              !editingId || isCancelled
                ? undefined
                : () => handleOpenVoidModal(editingId)
            }
            voidLabel="ยกเลิกเอกสาร"
            recorderName={formData.created_by || userName || '-'}
            recordDate={formatMetaDate(formData.created_date) || '-'}
            docNo={formData.cost_code || '--'}
            docLabel="Cost ID"
            saveLabel="บันทึกข้อมูล"
            newLabel="เพิ่มรายการใหม่"
            activeUsers={activeUsers}
            leftActions={
              <InquiryButton
                title="สอบถามเอกสารต้นทุน"
                columns={[
                  { key: 'cost_code', label: 'เลขที่ต้นทุน' },
                  { key: 'receive_ref_no', label: 'เลขใบรับ' },
                  { key: 'creditor_name', label: 'ผู้จำหน่าย' },
                  { key: 'delivery_no', label: 'เลขใบส่ง' },
                  { key: 'chassis_list', label: 'เลขตัวถัง' },
                ]}
                data={items.map((i) => ({
                  ...i,
                  chassis_list: i.vehicles?.map((v) => v.chassis_no).filter(Boolean).join(', ') || '-',
                }))}
                onSelect={handleEdit}
              />
            }
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="p-4">
            <div className="min-h-[500px] flex flex-col gap-8">
              {isCancelled && savedItem && (
                <div>
                  <VoidInformationBanner
                    reason={savedItem.cancel_reason || formData.cancel_reason}
                    cancelledBy={savedItem.cancelled_by || formData.cancelled_by || 'System'}
                    recordDate={savedItem.cancelled_date || formData.cancelled_date}
                  />
                </div>
              )}

              <CostInformationForm
                formData={formData}
                setFormData={setFormData}
                branches={branches as Record<string, unknown>[]}
                uiEmployees={uiEmployees as unknown as Record<string, unknown>[]}
                creditorOptions={creditorOptions as Record<string, unknown>[]}
                openReceiveModal={() => setModalOpen('receive', true)}
                setBranchModalOpen={() => setModalOpen('branch', true)}
                setEmployeeModalOpen={() => setModalOpen('employee', true)}
                setCreditorModalOpen={() => setModalOpen('creditor', true)}
                dueDate={dueDate}
                isReadOnly={isReadOnly}
              />

              <CostVehicleForm
                embedded
                vehicleList={vehicleList}
                setVehicleList={setVehicleList}
                vatRate={formData.vat_rate}
                isReadOnly={isReadOnly}
                handleVehicleCostChange={handleVehicleCostChange}
                amountBeforeTaxValue={amountBeforeTaxValue}
                vatAmountValue={vatAmountValue}
                totalAmountIncTaxValue={totalAmountIncTaxValue}
              />

            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center justify-between mt-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center text-primary-600 border border-primary-100">
              <TbUser size={24} />
            </div>
            <div>
              <div className="text-sm text-gray-500 font-medium">ผู้ทำรายการ (พนักงานที่ล็อกอิน)</div>
              <div className="text-base font-bold text-gray-900">{formData.created_by || userName || '-'}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 font-medium">วัน-เวลาที่บันทึกข้อมูล</div>
            <div className="text-base font-semibold text-gray-900">{formatMetaDate(formData.created_date) || '-'}</div>
          </div>
        </div>
      </StepFormLayout>

      <CostLookupModals
        branchModalOpen={modals.branch}
        onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={branches.filter((b: BranchItem) => b.is_active)}
        onSelectBranch={(b: Record<string, unknown>) => {
          setFormData((p) => ({ ...p, branch_id: Number(b.branch_id ?? b.id) }));
          setModalOpen('branch', false);
        }}
        employeeModalOpen={modals.employee}
        onCloseEmployee={() => setModalOpen('employee', false)}
        uiEmployees={uiEmployees as unknown as Record<string, unknown>[]}
        onSelectEmployee={(row: Record<string, unknown>) => {
          setFormData((p) => ({ ...p, receiver_id: row.employee_code as string }));
          setModalOpen('employee', false);
        }}
        creditorModalOpen={modals.creditor}
        onCloseCreditor={() => setModalOpen('creditor', false)}
        creditorOptions={creditorOptions as Record<string, unknown>[]}
        onSelectCreditor={(row: Record<string, unknown>) => {
          setFormData((p) => ({
            ...p,
            creditor_name: String(row.creditor_name ?? ''),
            supplier_id: String(row.creditor_code ?? ''),
          }));
          setModalOpen('creditor', false);
        }}
        receiveModalOpen={modals.receive}
        onCloseReceive={() => setModalOpen('receive', false)}
        receiveItems={availableReceiveItems}
        onSelectReceive={(row: Record<string, unknown>) => {
          handleLookupReceive(row.receive_id as string);
          setModalOpen('receive', false);
        }}
      />

      <VoidModal
        open={modals.void}
        onClose={() => setModalOpen('void', false)}
        onConfirm={handleConfirmVoid}
        title="ยกเลิกบันทึกต้นทุน"
        docNo={items.find((i) => i.id === itemToVoid)?.cost_code || '--'}
        docType="ใบบันทึกต้นทุนมอเตอร์ไซค์"
        requestedBy={userName}
        voidDate={new Date().toLocaleDateString('th-TH')}
      />

      <ScrollToTop />
      <ActionSpeedDial
        actions={['receipt']}
        onAction={(action) => {
          if (action === 'receipt') {
            Alert.info(
              'กำลังเตรียมใบรับสินค้า...',
              'ระบบกำลังประมวลผลเอกสารเพื่อดาวน์โหลด',
            );
          }
        }}
      />
    </div>
  );
}
