import { useMemo, useRef, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import type { SalesFinanceAccessoryItem, SalesFinanceFormData, SalesFinanceItem } from '../types';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';

export interface SalesFinanceDraftPayload {
	formData: SalesFinanceFormData;
}

export const SALES_FINANCE_DRAFT_STORAGE_KEY = 'draft_sl_sales_finance';

export const emptyAccessory: Omit<SalesFinanceAccessoryItem, 'id'> = {
	code: '',
	name: '',
	is_gift: 'N',
	quantity: 1,
	unit_price: 0,
	discount: 0,
	source: 'internal',
};

export const emptyForm = (): SalesFinanceFormData => ({
	branch_id: 1,
	bookingNo: '',
	quotationNo: '',
	customerId: '',
	customerCode: '',
	customerName: '',
	prefix: '',
	firstName: '',
	lastName: '',
	chassisNo: '',
	licensePlate: '',
	accessories: [],
	salespersonId: '',
	salespersonName: '',
	salesActivity: '',
	referrer: '',
	paymentMethod: '',
	bankName: '',
	creditApprovalNo: '',
	saleDocumentNo: '',
	financeName: '',
	vehicleName: '',
	insuranceProvider: '',
	partner: '',
	distributorName: '',
	salesUserName: '',
	financeTermName: '',
	deliveryDate: '',
	referenceDocumentNo: '',
	balance: 0,
	productCode: '',
	vatRate: 0,
	saleType: 'finance',
	vatType: 'exclude',
	printAddress: '',
	vehiclePrice: 0,
	cashDiscount: 0,
	invoiceNumber: '',
	invoiceDate: '',
	creditTerm: 0,
	dueDate: '',
	salespersonCommission: 0,
	releaseDocumentNo: '',
	releaseDate: '',
	externalCommission: 0,
	giftValue: 0,
	otherExpenses: 0,
	debitNoteNo: '',
	debitNoteAmount: 0,
	remark: '',
	prorateDocumentNo: '',
	insurancePolicyNo: '',
	prorateAmount: 0,
	prorateCost: 0,
	insuranceDocumentNo: '',
	insuranceAmount: 0,
	insuranceCost: 0,
	paymentItems: [],
	standardPrice: 0,
	accessoryPrice: 0,
	financeCommission: 0,
	salesCommission: 0,
	netVehiclePrice: 0,
	downPayment: 0,
	pratimaPolicyNo: '',
	pratimaAmount: 0,
	pratimaCost: 0,
});

export const useSalesFinanceForm = () => {
	const { account } = useAuth();
	const userName = account
		? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
		: 'system';
	const initialForm = useMemo(() => emptyForm(), []);
	const [formData, setFormData] = useState<SalesFinanceFormData>(initialForm);
	const [items, setItems] = useState<SalesFinanceItem[]>([]);
	const [viewMode, setViewMode] = useState<'dashboard' | 'finance_form'>('dashboard');
	const [activeTab, setActiveTab] = useState<'customer' | 'accessories' | 'pricing' | 'activities' | 'payment'>('customer');
	const [editingId, setEditingId] = useState<number | null>(null);
	const [searchTerm, setSearchTerm] = useState('');

	const [newAcc, setNewAcc] = useState<Omit<SalesFinanceAccessoryItem, 'id'>>({ ...emptyAccessory });
	const [isTransactionActive, setIsTransactionActive] = useState(false);

	const currentDraftIdRef = useRef<string | null>(null);
	const draftStorage = useDraftStorage<SalesFinanceDraftPayload>(SALES_FINANCE_DRAFT_STORAGE_KEY);

	const saveDraft = () => {
		if (!formData.firstName || !formData.lastName) {
			Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณากรอกชื่อ-นามสกุลลูกค้าก่อนบันทึกร่าง');
			return;
		}
		if (!currentDraftIdRef.current) {
			currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
		}
		const customerName = `${formData.firstName} ${formData.lastName}`.trim();
		const draftName = `ร่าง: ${formData.saleDocumentNo || 'ยังไม่มีเลขที่'} - ${customerName} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
		draftStorage.saveDraft(currentDraftIdRef.current, draftName, { formData }, userName);
		Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
	};

	const loadDraft = (draftId: string) => {
		const draft = draftStorage.loadDraft(draftId);
		if (!draft) return;
		currentDraftIdRef.current = draftId;
		setFormData(draft.payload.formData);
		setEditingId(null);
		setActiveTab('customer');
		setIsTransactionActive(true);
	};

	const handleNew = () => {
		const startNew = () => {
			currentDraftIdRef.current = null;
			setFormData(emptyForm());
			setEditingId(null);
			setActiveTab('customer');
			setIsTransactionActive(true);
		};

		if (isTransactionActive || editingId) {
			Alert.confirm('ยกเลิกรายการ?', 'ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
				if (result.isConfirmed) startNew();
			});
			return;
		}

		startNew();
	};

	const handleEdit = (id: number) => {
		const item = items.find(i => i.id === id);
		if (item) {
			setFormData(item as any);
			setEditingId(id);
			setActiveTab('customer');
			setIsTransactionActive(true);
		}
	};

	const modals = {
		branchModalOpen: false,
		bookingModalOpen: false,
		quotationModalOpen: false,
		customerModalOpen: false,
		prefixModalOpen: false,
		chassisModalOpen: false,
		licensePlateModalOpen: false,
		paymentMethodModalOpen: false,
		salespersonModalOpen: false,
		salesActivityModalOpen: false,
		referrerModalOpen: false,
		customerDetailModalOpen: false,
		licenseDetailModalOpen: false,
	};

	const [modalStates, setModalStates] = useState(modals);

	const setModalOpen = (key: keyof typeof modals, value: boolean) => {
		setModalStates(prev => ({ ...prev, [key]: value }));
	};

	const setField = (field: keyof SalesFinanceFormData, value: any) => {
		setFormData(prev => ({ ...prev, [field]: value }));
	};

	return {
		formData, setFormData, setField,
		items, setItems,
		viewMode, setViewMode,
		activeTab, setActiveTab,
		editingId, setEditingId,
		searchTerm, setSearchTerm,
		newAcc, setNewAcc,
		modalStates, setModalOpen,
		handleNew, handleEdit, isTransactionActive, setIsTransactionActive,
		drafts: draftStorage.drafts, saveDraft, loadDraft, deleteDraft: draftStorage.deleteDraft,
	};
};
