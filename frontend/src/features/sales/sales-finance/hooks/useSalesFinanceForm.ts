import { useState, useMemo } from 'react';
import type { SalesFinanceAccessoryItem, SalesFinanceFormData, SalesFinanceItem } from '../types';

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
	branch_code: '',
	branch_name: '',
	date: new Date().toISOString().split('T')[0],
	document_no: '',
	bookingNo: '',
	quotationNo: '',
	customerId: '',
	customerCode: '',
	customerName: '',
	prefix: '',
	firstName: '',
	lastName: '',
	idCard: '',
	birthDate: '',
	maritalStatus: '',
	occupation: '',
	income: 0,
	address: '',
	addressType: '',
	phone: '',
	fax: '',
	email: '',
	status: 'รอดำเนินการ',
	notes: '',
	chassisNo: '',
	engineNo: '',
	licensePlate: '',
	warrantyNo: '',
	mileage: 0,
	accessories: [],
	grossPrice: 0,
	vat: 0,
	netPrice: 0,
	downPayment: 0,
	financeAmount: 0,
	installments: 0,
	installmentAmount: 0,
	interestRate: 0,
	financeCompany: '',
	financeBranch: '',
	paymentMethod: '',
	bankName: '',
	checkNo: '',
	checkDate: '',
	salespersonId: '',
	salespersonName: '',
	salesActivity: '',
	referrer: '',
});

export const useSalesFinanceForm = () => {
	const initialForm = useMemo(() => emptyForm(), []);
	const [formData, setFormData] = useState<SalesFinanceFormData>(initialForm);
	const [items, setItems] = useState<SalesFinanceItem[]>([]);
	const [viewMode, setViewMode] = useState<'dashboard' | 'finance_form'>('dashboard');
	const [activeTab, setActiveTab] = useState<'customer' | 'accessories' | 'pricing' | 'activities' | 'payment'>('customer');
	const [editingId, setEditingId] = useState<number | null>(null);
	const [searchTerm, setSearchTerm] = useState('');

	const [newAcc, setNewAcc] = useState<Omit<SalesFinanceAccessoryItem, 'id'>>({ ...emptyAccessory });
	const [isTransactionActive, setIsTransactionActive] = useState(false);

	const handleNew = () => {
		setFormData(emptyForm());
		setEditingId(null);
		setActiveTab('customer');
		setIsTransactionActive(true);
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
		handleNew, handleEdit, isTransactionActive, setIsTransactionActive
	};
};
