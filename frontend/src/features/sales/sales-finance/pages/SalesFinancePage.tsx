import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
	FaPlus, FaTrash,
	FaPencil, FaCircleCheck,
} from 'react-icons/fa6';
import {
	TbReceipt2, TbUser, TbCurrencyBaht,
	TbFileText, TbShield, TbReportMoney, TbGift, TbActivity, TbPlus, TbX
} from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import Swal from 'sweetalert2';
import { Alert } from '@/utils/sweetalert';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import { useSetupBranch } from '../../../parameters';
import { DashboardMainTable, StatusBadge, FeatureCard, SummaryCard } from '@/components/data-display';
import { PageTitle, SectionTitle } from '@/components/data-display/Typography';
import { ActionSpeedDial, ActionType, StepFormLayout, StickyFormHeader } from '@/components';
import ScrollToTop from '@/components/layout/ScrollToTop';

import { useSalesFinanceForm, emptyForm } from '../hooks/useSalesFinanceForm';
import { SalesFinanceForm } from '../components/SalesFinance/SalesFinanceForm';
import { FinanceLookupModals } from '../components/SalesFinance/FinanceLookupModals';
import { SearchBar } from '../../../stock/components';

export const SalesFinancePage = () => {
	const navigate = useNavigate();
	const { branches } = useSetupBranch();
	const {
		formData, setFormData, setField,
		items, setItems,
		viewMode, setViewMode,
		activeTab, setActiveTab,
		editingId, setEditingId,
		searchTerm, setSearchTerm,
		newAcc, setNewAcc,
		modalStates, setModalOpen,
		handleNew, isTransactionActive, setIsTransactionActive
	} = useSalesFinanceForm();

	useEffect(() => {
		setViewMode('finance_form');
	}, [setViewMode]);

	// MOCK DATA
	const branchLookupData = [{ id: 1, branch_code: 'B001', branch_name: 'สาขาสำนักงานใหญ่' }];
	const bookingLookupData = [{ bookingNo: 'BK6705-0001' }];
	const quotationLookupData = [{ quotationNo: 'QT6705-0001' }];
	const customerLookupData = [{ customerCode: 'C001', customerName: 'บริษัท ตัวอย่าง จำกัด' }];
	const prefixLookupData = [{ prefix: 'นาย' }, { prefix: 'นาง' }, { prefix: 'นางสาว' }];
	const chassisLookupData = [{ chassisNo: 'CH123456789' }];
	const licensePlateLookupData = [{ licensePlate: '1กข 1234' }];
	const paymentMethodLookupData = [{ paymentMethod: 'เงินสด' }, { paymentMethod: 'เงินโอน' }];
	const salespersonLookupData = [{ salespersonId: 'SP001' }];
	const salesActivityLookupData = [{ salesActivity: 'กิจกรรม A' }];
	const referrerLookupData = [{ referrer: 'ผู้แนะนำ A' }];

	const addAccessory = () => {
		if (!newAcc.code || !newAcc.name) return;
		setField('accessories', [...(formData.accessories || []), { ...newAcc, id: Date.now() }]);
		setNewAcc({ code: '', name: '', is_gift: 'N', quantity: 1, price: 0, total: 0, discount: 0, net_price: 0 });
	};

	const removeAccessory = (id: number) => {
		setField('accessories', formData.accessories?.filter((a: any) => a.id !== id));
	};

	const {
		currentPage,
		pageSize,
		paginatedItems,
		totalPages,
		totalItems,
		setCurrentPage,
		setPageSize,
	} = usePagination(items, 10);


	const handleDelete = (id: number) => {
		Swal.fire({
			title: 'ยืนยันการลบ?',
			text: "คุณต้องการลบรายการนี้ใช่หรือไม่?",
			icon: 'warning',
			showCancelButton: true,
			confirmButtonColor: '#d33',
			cancelButtonColor: '#3085d6',
			confirmButtonText: 'ใช่, ลบเลย!',
			cancelButtonText: 'ยกเลิก'
		}).then((result) => {
			if (result.isConfirmed) {
				setItems(items.filter(i => i.id !== id));
				Swal.fire('ลบแล้ว!', 'รายการถูกลบเรียบร้อยแล้ว.', 'success');
			}
		});
	};

	const handleComplete = (id: number) => {
		Swal.fire({
			title: 'ยืนยันอนุมัติ?',
			text: "คุณต้องการอนุมัติรายการนี้ใช่หรือไม่?",
			icon: 'info',
			showCancelButton: true,
			confirmButtonText: 'ตกลง',
			cancelButtonText: 'ยกเลิก'
		}).then((result) => {
			if (result.isConfirmed) {
				setItems(items.map(i => i.id === id ? { ...i, status: 'เสร็จสิ้น' } : i));
			}
		});
	};

	const handleSubmit = () => {
		if (editingId) {
			setItems(items.map(i => i.id === editingId ? { ...formData, id: editingId } as any : i));
		} else {
			setItems([{ ...formData, id: Date.now(), document_no: 'FN6705-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0') } as any, ...items]);
		}
		navigate('/sales/order/dashboard');
	};

	const columns = [
		{ key: 'branch_name', header: 'สาขา' },
		{ key: 'date', header: 'วันที่', render: (item: any) => formatDate(item.date) },
		{ key: 'document_no', header: 'เลขที่เอกสาร' },
		{ key: 'customerName', header: 'ลูกค้า' },
		{ key: 'chassisNo', header: 'เลขตัวถัง' },
		{ key: 'financeCompany', header: 'ไฟแนนซ์' },
		{
			key: 'status', header: 'สถานะ', render: (item: any) => (
				<StatusBadge status={item.status as any} />
			)
		},
		{
			key: 'actions', header: 'จัดการ', align: 'center' as const, render: (item: any) => actions(item)
		}
	];

	const actions = (row: any) => (
		<div className="flex justify-center gap-2">
			<button onClick={() => handleComplete(row.id)} className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" title="อนุมัติ"><FaCircleCheck /></button>
			<button onClick={() => handleEdit(row.id)} className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 rounded-md transition-colors" title="แก้ไข"><FaPencil /></button>
			<button onClick={() => handleDelete(row.id)} className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-md transition-colors" title="ลบ"><FaTrash /></button>
		</div>
	);

	const stepItems = [
		{ id: 'customer', title: 'ข้อมูลผู้เช่าซื้อ' },
		{ id: 'accessories', title: 'ของแถมและอุปกรณ์' },
		{ id: 'pricing', title: 'เงื่อนไขการจัดไฟแนนซ์' },
		{ id: 'activities', title: 'กิจกรรมการขาย' },
		{ id: 'payment', title: 'ข้อมูลการชำระเงิน' }
	].map(t => ({
		id: t.id,
		title: t.title,
		subtitle: '',
		isActive: activeTab === t.id,
		onClick: () => setActiveTab(t.id as any)
	}));

	const handleGoBack = () => {
		if (isTransactionActive || editingId) {
			Swal.fire({
				title: 'ยืนยันการออก?',
				text: 'ข้อมูลที่คุณกรอกอาจไม่ถูกบันทึก',
				icon: 'warning',
				showCancelButton: true,
				confirmButtonText: 'ตกลง',
				cancelButtonText: 'ยกเลิก'
			}).then((result) => {
				if (result.isConfirmed) {
					setIsTransactionActive(false);
					setEditingId(null);
					navigate('/sales/order/dashboard');
				}
			});
		} else {
			navigate('/sales/order/dashboard');
		}
	};

	return (
		<>
			<ScrollToTop deps={[activeTab]} />
			<StepFormLayout
				header={
					<StickyFormHeader
						title="บันทึกจัดไฟแนนซ์"
						icon={TbReportMoney}
						onBack={handleGoBack}
						onSave={handleSubmit}
						onNew={handleNew}
						isNew={!editingId}
						newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
						newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
						saveLabel="บันทึกจัดไฟแนนซ์"
						docNo={formData.document_no || '--'}
					/>
				}
				steps={stepItems}
				tools={null}
			>
				<div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
					{(!isTransactionActive && !editingId) && (
						<div 
							className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
							onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มทำรายการ')}
						/>
					)}
					<div className="p-6">
						<SalesFinanceForm
							formData={formData} setField={setField} setModalOpen={setModalOpen}
							activeTab={activeTab} setActiveTab={setActiveTab}
							newAcc={newAcc} setNewAcc={setNewAcc} addAccessory={addAccessory} removeAccessory={removeAccessory}
							handleSubmit={handleSubmit} setViewMode={() => navigate('/sales/order/dashboard')}
						/>
					</div>
				</div>
			</StepFormLayout>

			<FinanceLookupModals
				formData={formData}
				modalStates={modalStates} setModalOpen={setModalOpen} setField={setField}
				branchLookupData={branchLookupData} bookingLookupData={bookingLookupData}
				quotationLookupData={quotationLookupData} customerLookupData={customerLookupData}
				prefixLookupData={prefixLookupData} chassisLookupData={chassisLookupData}
				licensePlateLookupData={licensePlateLookupData} paymentMethodLookupData={paymentMethodLookupData}
				salespersonLookupData={salespersonLookupData} salesActivityLookupData={salesActivityLookupData}
				referrerLookupData={referrerLookupData}
			/>
		</>
	);
};
export default SalesFinancePage;
