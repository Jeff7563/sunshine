import { useState, useMemo } from 'react';
import { contracts, defaultForm, MonthlyIncomeForm } from '../constants';
import { Alert } from '@/utils/alerts/sweetalert';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';

export interface MonthlyIncomeRecordDraftPayload {
    formData: MonthlyIncomeForm;
}

export const MONTHLY_INCOME_RECORD_DRAFT_STORAGE_KEY = 'draft_sl_monthly_income_record';

export const useIncomeContract = () => {
    const { account } = useAuth();
    const userName = account
        ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
        : 'system';

    const [form, setForm] = useState<MonthlyIncomeForm>({ ...defaultForm });
    const [isTransactionActive, setIsTransactionActive] = useState(false);
    const [branchPickerOpen, setBranchPickerOpen] = useState(false);
    const [contractPickerOpen, setContractPickerOpen] = useState(false);
    const [inquiryOpen, setInquiryOpen] = useState(false);
    const [inquirySearchField, setInquirySearchField] = useState('contractNo');
    const [inquirySearchTerm, setInquirySearchTerm] = useState('');
    const [printModalOpen, setPrintModalOpen] = useState(false);

    const filteredInquiryData = useMemo(() => {
        if (!inquirySearchTerm) return contracts;
        return contracts.filter((c) => {
            const term = inquirySearchTerm.toLowerCase();
            const val = c[inquirySearchField as keyof typeof c];
            return String(val || '').toLowerCase().includes(term);
        });
    }, [inquirySearchTerm, inquirySearchField]);

    const handleSelectContract = (c: typeof contracts[0]) => {
        setForm((prev) => ({
            ...prev,
            contractNo: c.contractNo,
            chassisNo: c.chassisNo,
            customerName: c.customerName,
            purchaseCost: c.purchaseCost,
            financingCost: c.financingCost,
            giftCost: c.giftCost,
            serviceCost: c.serviceCost,
            otherCost: c.otherCost,
            revenueSale: c.revenueSale,
            revenueInterest: c.revenueInterest,
            revenuePenalty: c.revenuePenalty,
            revenueCollection: c.revenueCollection,
            revenueRegistration: c.revenueRegistration,
            revenueInsurance: c.revenueInsurance,
            revenuePromotion: c.revenuePromotion,
            revenueOther: c.revenueOther,
        }));
    };

    const totalCost = useMemo(
        () => form.purchaseCost + form.financingCost + form.giftCost + form.serviceCost + form.otherCost,
        [form],
    );

    const totalRevenue = useMemo(
        () => form.revenueSale + form.revenueInterest + form.revenuePenalty + form.revenueCollection + form.revenueRegistration + form.revenueInsurance + form.revenuePromotion + form.revenueOther,
        [form],
    );

    const handleChange = (key: keyof MonthlyIncomeForm, value: string | number) => {
        setForm((prev) => ({
            ...prev,
            [key]: typeof value === 'string' && key !== 'month' && key !== 'year' && key !== 'branch' && key !== 'contractNo' && key !== 'chassisNo' && key !== 'customerName' ? Number(value) : value,
        }));
    };

    const handleSave = async () => {
        if (!form.contractNo) {
            
            Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุเลขที่สัญญาก่อนบันทึก');
            return;
        }

        const { showSalesConfirmAlert } = await import('@/utils/alerts/salesConfirmAlert');

        const headerFields = [
            { label: 'เลขที่สัญญา', value: form.contractNo || '-' },
            { label: 'เดือน/ปี', value: form.month && form.year ? `${form.month}/${form.year}` : '-' },
            { label: 'ชื่อลูกค้า', value: form.customerName || '-' },
            { label: 'สาขา', value: form.branch || '-' },
        ];

        const summaryItems = [
            { label: 'รายได้รวม', value: Number(totalRevenue || 0) },
            { label: 'ต้นทุนรวม', value: Number(totalCost || 0) },
            { label: 'กำไรสุทธิ', value: Number((totalRevenue || 0) - (totalCost || 0)), isTotal: true, colorClass: 'text-primary-600' },
        ];

        const result = await showSalesConfirmAlert({
            title: 'ยืนยันบันทึกสรุปรายได้ประจำเดือน',
            headerTitle: 'ข้อมูลการบันทึก',
            headerFields,
            summaryItems,
            note: 'กรุณาตรวจสอบความถูกต้องของข้อมูลรายได้และต้นทุนก่อนยืนยันบันทึก'
        });

        if (result.isConfirmed) {
            
            Alert.success('สำเร็จ', 'บันทึกข้อมูลสรุปรายได้เรียบร้อยแล้ว');
            setIsTransactionActive(false);
        }
    };

    const draftStorage = useDraftStorage<MonthlyIncomeRecordDraftPayload>(MONTHLY_INCOME_RECORD_DRAFT_STORAGE_KEY);

    const saveDraft = () => {
        if (!form.contractNo) {
            Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาเลือกเลขที่สัญญาก่อนบันทึกร่าง');
            return;
        }
        const draftName = `ร่าง: ${form.contractNo} - ${form.customerName || 'ไม่ระบุชื่อ'} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
        draftStorage.saveDraft(form.contractNo, draftName, { formData: form }, userName);
        Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
    };

    const loadDraft = (draftId: string) => {
        const draft = draftStorage.loadDraft(draftId);
        if (!draft) return;
        setForm(draft.payload.formData);
        setIsTransactionActive(true);
    };

    const handleNew = () => {
        setForm({ ...defaultForm });
        setIsTransactionActive(true);
    };

    const handleReset = () => {
        setForm({ ...defaultForm });
        setIsTransactionActive(false);
    };

    const handleInquiry = () => {
        setInquiryOpen(true);
    };


  return { form, setForm, isTransactionActive, setIsTransactionActive, branchPickerOpen, setBranchPickerOpen, contractPickerOpen, setContractPickerOpen, inquiryOpen, setInquiryOpen, inquirySearchField, setInquirySearchField, inquirySearchTerm, setInquirySearchTerm, printModalOpen, setPrintModalOpen, filteredInquiryData, handleSelectContract, handleSave, handleNew, handleReset, handleInquiry, handleChange, drafts: draftStorage.drafts, saveDraft, loadDraft, deleteDraft: draftStorage.deleteDraft };
};
