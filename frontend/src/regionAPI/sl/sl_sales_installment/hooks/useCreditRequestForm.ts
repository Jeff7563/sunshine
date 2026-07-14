import { useEffect, useState } from 'react';
import { SalesInstallmentCreditRequestFormData, createEmptySalesInstallmentCreditRequestForm, SalesInstallmentGuarantor, SalesInstallmentCollateral, RoundType } from '@/regionAPI/sl/sl_sales_installment/type';
import { Alert } from '@/utils/alerts/sweetalert';
import { docCreditRequestAPI } from '@/regionAPI/doc/doc_credit_request';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';

type CreditRequestTab = 'priceCalculation' | 'accessories' | 'attachments' | 'guarantor';

export interface CreditRequestDraftPayload {
  formData: SalesInstallmentCreditRequestFormData;
  guarantors: SalesInstallmentGuarantor[];
  collaterals: SalesInstallmentCollateral[];
}

const LEGACY_CREDIT_REQUEST_DRAFT_KEY = 'sunshine_credit_request_drafts';
export const CREDIT_REQUEST_DRAFT_STORAGE_KEY = 'draft_sl_credit_request';

interface LegacyCreditRequestDraft {
  id?: string;
  draftName?: string;
  formData?: SalesInstallmentCreditRequestFormData;
  guarantors?: SalesInstallmentGuarantor[];
  collaterals?: SalesInstallmentCollateral[];
}


const roundValue = (value: number, roundType: RoundType | ''): number => {
  if (!roundType || roundType === 'none') return value;
  const step = Number(roundType);
  return Math.round(value / step) * step;
};

let _gid = 1;
let _cid = 1;

export const useCreditRequestForm = () => {
  const { account } = useAuth();
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
  const [activeTab, setActiveTab] = useState<CreditRequestTab>('priceCalculation');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [showBranchLookup, setShowBranchLookup] = useState(false);
  const [showCustomerLookup, setShowCustomerLookup] = useState(false);
  const [showSalespersonLookup, setShowSalespersonLookup] = useState(false);
  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>({
    ...createEmptySalesInstallmentCreditRequestForm(),
    roundType: '' as any,
    interestRatePeriod: '' as any,
    carStatus: '' as any,
  });

  const handleNew = () => {
    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) {
          setFormData({
            ...createEmptySalesInstallmentCreditRequestForm(),
            roundType: '' as any,
            interestRatePeriod: '' as any,
            carStatus: '' as any,
          });
          setGuarantors([]);
          setCollaterals([]);
          setIsTransactionActive(false);
          setEditingId(null);
          setActiveTab('priceCalculation');
        }
      });
    } else {
      setIsTransactionActive(true);
      setField('creditRequestNo', `CR-${Date.now().toString().slice(-6)}`);
    }
  };
 
  const [activeTradeInIndex, setActiveTradeInIndex] = useState<number | null>(null);

  const [modals, setModals] = useState<Record<string, boolean>>({
    productType: false,
    brand: false,
    model: false,
    subModel: false,
    variant: false,
    color: false,
    size: false,
    grade: false,
    chassisNo: false,
    vehicleUser: false,
    prefix: false,
    branch: false,
    salesperson: false,
    financeCompany: false,
    primaryOccName: false,
    primaryOccType: false,
    secondaryOccName: false,
    secondaryOccType: false,
    housingType: false,
    ref1Relation: false,
    ref2Relation: false,
    guarantorPrefix: false,
    guarantorMaritalStatus: false,
    guarantorRelation: false,
    guarantorHousingType: false,
    guarantorOccName: false,
    previousCreditRequest: false,
    campaignCode: false,
    promotionCode: false,
    tradeIn: false,
    booking: false,
    company: false,
    helpDownPaymentApprover: false,
  });
  const setModalOpen = (key: keyof typeof modals, open: boolean) =>
    setModals((prev) => ({ ...prev, [key]: open }));

  const [guarantors, setGuarantors] = useState<SalesInstallmentGuarantor[]>([]);
  const [selectedG, setSelectedG] = useState<number | null>(null);
  const [collaterals, setCollaterals] = useState<SalesInstallmentCollateral[]>([]);
  const [selectedC, setSelectedC] = useState<number | null>(null);

  const setField = <K extends keyof SalesInstallmentCreditRequestFormData>(
    key: K, value: SalesInstallmentCreditRequestFormData[K]
  ) => setFormData((prev) => ({ ...prev, [key]: value }));

  const addGuarantor = () => {
    const r: SalesInstallmentGuarantor = { id: _gid++, code: '', name: '', relation: '' };
    setGuarantors((p) => [...p, r]);
    setSelectedG(r.id);
  };
  const removeGuarantor = () => {
    if (selectedG === null) return;
    setGuarantors((p) => p.filter((g) => g.id !== selectedG));
    setSelectedG(null);
  };
  const updateGuarantor = (id: number, key: keyof SalesInstallmentGuarantor, val: string) =>
    setGuarantors((p) => p.map((g) => (g.id === id ? { ...g, [key]: val } : g)));

  const addCollateral = () => {
    const r: SalesInstallmentCollateral = { id: _cid++, code: '', detail: '', note: '' };
    setCollaterals((p) => [...p, r]);
    setSelectedC(r.id);
  };
  const removeCollateral = () => {
    if (selectedC === null) return;
    setCollaterals((p) => p.filter((c) => c.id !== selectedC));
    setSelectedC(null);
  };
  const updateCollateral = (id: number, key: keyof SalesInstallmentCollateral, val: string) =>
    setCollaterals((p) => p.map((c) => (c.id === id ? { ...c, [key]: val } : c)));

  const handleCalculate = () => {
    const vatRate = Number(formData.vatRate) || 7;
    const vatMultiplier = 1 + vatRate / 100;

    let cashWithVat = Number(formData.cashPriceWithVat) || 0;
    let cashBeforeVat = Number(formData.cashPriceBeforeVat) || 0;
    let downWithVat = Number(formData.downPaymentWithVat) || 0;
    let downBeforeVat = Number(formData.downPaymentBeforeVat) || 0;

    if (cashWithVat && !cashBeforeVat) cashBeforeVat = cashWithVat / vatMultiplier;
    if (cashBeforeVat && !cashWithVat) cashWithVat = cashBeforeVat * vatMultiplier;
    if (downWithVat && !downBeforeVat) downBeforeVat = downWithVat / vatMultiplier;
    if (downBeforeVat && !downWithVat) downWithVat = downBeforeVat * vatMultiplier;

    const principalBeforeVat = cashBeforeVat - downBeforeVat;
    const principalWithVat = cashWithVat - downWithVat;

    const months = Number(formData.installmentMonths) || 0;
    const terms = months;
    const hireRate = Number(formData.hirePurchaseInterestRate) || 0;

    const totalInterest = principalBeforeVat * (hireRate / 100) * months;
    const installmentPriceBeforeVat = principalBeforeVat + totalInterest;
    const interestVat = totalInterest * (vatRate / 100);
    const installmentPriceWithVat = principalWithVat + totalInterest + interestVat;

    const roundType = (formData.roundType || 'none') as RoundType;
    let installmentPerTermBeforeVat = terms > 0 ? installmentPriceBeforeVat / terms : 0;
    let installmentPerTermWithVat = terms > 0 ? installmentPriceWithVat / terms : 0;
    installmentPerTermBeforeVat = roundValue(installmentPerTermBeforeVat, roundType);
    installmentPerTermWithVat = roundValue(installmentPerTermWithVat, roundType);

    const vatSummary = principalWithVat - principalBeforeVat + interestVat;
    const contractTotal = installmentPriceWithVat;

    setFormData((prev) => ({
      ...prev,
      cashPriceWithVat: Math.round(cashWithVat * 100) / 100,
      cashPriceBeforeVat: Math.round(cashBeforeVat * 100) / 100,
      downPaymentWithVat: Math.round(downWithVat * 100) / 100,
      downPaymentBeforeVat: Math.round(downBeforeVat * 100) / 100,
      principalBeforeVat: Math.round(principalBeforeVat * 100) / 100,
      principalWithVat: Math.round(principalWithVat * 100) / 100,
      installmentMonths: months,
      installmentTerms: terms,
      totalInterest: Math.round(totalInterest * 100) / 100,
      installmentPriceBeforeVat: Math.round(installmentPriceBeforeVat * 100) / 100,
      installmentPriceWithVat: Math.round(installmentPriceWithVat * 100) / 100,
      installmentPerTermBeforeVat,
      installmentPerTermWithVat,
      principalSummary: Math.round(principalBeforeVat * 100) / 100,
      vatSummary: Math.round(vatSummary * 100) / 100,
      interestSummary: Math.round(totalInterest * 100) / 100,
      contractTotal: Math.round(contractTotal * 100) / 100,
    }));
  };

  const handleProductCalculate = () => {
    const fd = formData as SalesInstallmentCreditRequestFormData & Record<string, unknown>;
    const financeAmount = Number(fd.financeAmount) || Number(fd.priceTotal) || 0;
    const downTotal = Number(fd.downTotal) || 0;
    const installments = Number(fd.installments) || 0;
    const rate = Number(fd.interestRate) || 0;
    const remaining = Math.max(financeAmount - downTotal, 0);
    const monthlyRate = rate / 100;
    const installmentAmount =
      installments > 0 && monthlyRate > 0
        ? (remaining * monthlyRate * Math.pow(1 + monthlyRate, installments)) /
          (Math.pow(1 + monthlyRate, installments) - 1)
        : installments > 0
          ? remaining / installments
          : 0;

    setFormData((prev) => ({
      ...prev,
      financeAmount: String(financeAmount),
      remainingPrice: String(remaining),
      installmentAmount: String(Math.round(installmentAmount * 100) / 100),
    }) as typeof prev);
  };

  const handleSave = async (onSuccess: () => void) => {
    try {
      await docCreditRequestAPI.create({
        credit_request_no: formData.creditRequestNo,
        request_date: formData.requestDate,
        previous_credit_request_no: formData.previousCreditRequestNo || null,
        application_type: formData.applicationType,
        branch_code: formData.branchCode || null,
        branch_name: formData.branchName || null,
        salesperson_id: formData.salespersonId || null,
        salesperson_name: formData.salespersonName || null,
        customer_id: formData.customerId ? Number(formData.customerId) : null,
        customer_code: formData.customerCode || null,
        customer_name: formData.customerName || null,
        first_name: formData.firstName || null,
        last_name: formData.lastName || null,
        finance_company: formData.financeCompany || null,
        credit_approval_no: formData.creditApprovalNo || null,
        credit_approver_id: formData.creditApproverId || null,
        credit_approver_name: formData.creditApproverName || null,
        rejection_reason: formData.rejectionReason || null,
        max_credit_score: formData.maxCreditScore || null,
        credit_score: formData.creditScore || null,
        approval_credit_score: formData.approvalCreditScore || null,
        product_type: formData.productType || null,
        brand: formData.brand || null,
        model: formData.model || null,
        variant: formData.variant || null,
        color: formData.color || null,
        size: formData.size || null,
        vehicle_user: formData.vehicleUser || null,
        car_status: formData.carStatus || null,
        cash_price_before_vat: String(formData.cashPriceBeforeVat ?? 0),
        cash_price_with_vat: String(formData.cashPriceWithVat ?? 0),
        down_payment_before_vat: String(formData.downPaymentBeforeVat ?? 0),
        down_payment_with_vat: String(formData.downPaymentWithVat ?? 0),
        principal_before_vat: String(formData.principalBeforeVat ?? 0),
        principal_with_vat: String(formData.principalWithVat ?? 0),
        installment_months: formData.installmentMonths ?? 0,
        installment_terms: formData.installmentTerms ?? 0,
        interest_rate: String(formData.interestRate ?? 0),
        interest_rate_period: formData.interestRatePeriod ?? 'month',
        hire_purchase_interest_rate: String(formData.hirePurchaseInterestRate ?? 0),
        total_interest: String(formData.totalInterest ?? 0),
        installment_price_before_vat: String(formData.installmentPriceBeforeVat ?? 0),
        installment_per_term_before_vat: String(formData.installmentPerTermBeforeVat ?? 0),
        installment_price_with_vat: String(formData.installmentPriceWithVat ?? 0),
        installment_per_term_with_vat: String(formData.installmentPerTermWithVat ?? 0),
        vat_rate: String(formData.vatRate ?? 7),
        late_fee_rate: String(formData.lateFeeRate ?? 0),
        grace_period_days: formData.gracePeriodDays ?? 0,
        round_type: formData.roundType ?? 'none',
        principal_summary: String(formData.principalSummary ?? 0),
        vat_summary: String(formData.vatSummary ?? 0),
        interest_summary: String(formData.interestSummary ?? 0),
        contract_total: String(formData.contractTotal ?? 0),
        remarks: formData.remarks || null,
        guarantors: guarantors.map(g => ({ code: g.code || null, name: g.name || null, relation: g.relation || null })),
        collaterals: collaterals.map(c => ({ code: c.code || null, detail: c.detail || null, note: c.note || null })),
      });
      Alert.success('สำเร็จ', 'บันทึกใบคำขอสินเชื่อเรียบร้อย');
      setIsTransactionActive(false);
      setEditingId(null);
      onSuccess();
    } catch {
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกใบคำขอสินเชื่อได้ กรุณาลองใหม่');
    }
  };

  const { drafts, saveDraft: saveDraftRecord, loadDraft: loadDraftRecord, deleteDraft } =
    useDraftStorage<CreditRequestDraftPayload>(CREDIT_REQUEST_DRAFT_STORAGE_KEY);

  // migrate one-off legacy draft storage (pre-useDraftStorage) into the shared shape, once.
  useEffect(() => {
    let legacy: LegacyCreditRequestDraft[] = [];
    try {
      const raw = localStorage.getItem(LEGACY_CREDIT_REQUEST_DRAFT_KEY);
      legacy = raw ? JSON.parse(raw) : [];
    } catch {
      legacy = [];
    }

    if (Array.isArray(legacy) && legacy.length > 0) {
      legacy.forEach((d) => {
        if (!d.id || !d.formData) return;
        saveDraftRecord(d.id, d.draftName || d.id, {
          formData: d.formData,
          guarantors: d.guarantors ?? [],
          collaterals: d.collaterals ?? [],
        });
      });
    }

    localStorage.removeItem(LEGACY_CREDIT_REQUEST_DRAFT_KEY);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveDraft = () => {
    if (!formData.creditRequestNo) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาระบุเลขที่ใบคำขอสินเชื่อก่อนบันทึกร่าง');
      return;
    }
    const draftName = `ร่าง: ${formData.creditRequestNo} - ${formData.customerName || `${formData.firstName || ''} ${formData.lastName || ''}`.trim() || 'ไม่ระบุชื่อ'} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    saveDraftRecord(formData.creditRequestNo, draftName, { formData, guarantors, collaterals }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = loadDraftRecord(draftId);
    if (!draft) return;
    setFormData(draft.payload.formData);
    setGuarantors(draft.payload.guarantors);
    setCollaterals(draft.payload.collaterals);
    setIsTransactionActive(true);
    setEditingId(draft.id);
    Alert.success('สำเร็จ', 'โหลดข้อมูลฉบับร่างเรียบร้อยแล้ว');
  };

  return {
    activeTab, setActiveTab,
    editingId, setEditingId,
    isTransactionActive, setIsTransactionActive,
    handleNew, handleSave, handleCalculate, handleProductCalculate,
    formData, setField,
    showBranchLookup, setShowBranchLookup,
    showCustomerLookup, setShowCustomerLookup,
    showSalespersonLookup, setShowSalespersonLookup,
    modals, setModalOpen,
    activeTradeInIndex, setActiveTradeInIndex,
    guarantors, selectedG, setSelectedG, addGuarantor, removeGuarantor, updateGuarantor,
    collaterals, selectedC, setSelectedC, addCollateral, removeCollateral, updateCollateral,
    drafts, saveDraft, loadDraft, deleteDraft,
  };
};
