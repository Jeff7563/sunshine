import { useState } from 'react';
import { SalesInstallmentCreditRequestFormData, createEmptySalesInstallmentCreditRequestForm, SalesInstallmentGuarantor, SalesInstallmentCollateral } from '../type';
import { Alert } from '@/utils/sweetalert';

let _gid = 1;
let _cid = 1;

export const useCreditRequestForm = () => {
  const [activeTab, setActiveTab] = useState<'occupation' | 'address' | 'contact' | 'product' | 'accessories' | 'guarantor' | 'attachments'>('occupation');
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
          setActiveTab('occupation');
        }
      });
    } else {
      setIsTransactionActive(true);
      setField('creditRequestNo', `CR-${Date.now().toString().slice(-6)}`);
    }
  };
 
  const [modals, setModals] = useState<Record<string, boolean>>({
    productType: false,
    brand: false,
    model: false,
    variant: false,
    color: false,
    size: false,
    vehicleUser: false,
    prefix: false,
    branch: false,
    salesperson: false,
    financeCompany: false,
    primaryOccName: false,
    secondaryOccName: false,
    housingType: false,
    ref1Relation: false,
    ref2Relation: false,
    guarantorPrefix: false,
    guarantorMaritalStatus: false,
    guarantorRelation: false,
    guarantorHousingType: false,
    guarantorOccName: false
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

  return {
    activeTab, setActiveTab,
    editingId, setEditingId,
    isTransactionActive, setIsTransactionActive,
    handleNew,
    formData, setField,
    showBranchLookup, setShowBranchLookup,
    showCustomerLookup, setShowCustomerLookup,
    showSalespersonLookup, setShowSalespersonLookup,
    modals, setModalOpen,
    guarantors, selectedG, setSelectedG, addGuarantor, removeGuarantor, updateGuarantor,
    collaterals, selectedC, setSelectedC, addCollateral, removeCollateral, updateCollateral,
  };
};
