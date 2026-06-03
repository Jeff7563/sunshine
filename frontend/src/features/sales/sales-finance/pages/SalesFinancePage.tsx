import { useState } from 'react';
import {
	FaPlus, FaTrash,
	FaPencil, FaCircleCheck,
} from 'react-icons/fa6';
import {
	TbReceipt2, TbUser, TbCurrencyBaht,
	TbFileText, TbShield, TbReportMoney, TbGift, TbActivity
} from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import Swal from 'sweetalert2';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import { useSetupBranch } from '../../../parameters';
import { DashboardMainTable, StatusBadge, FeatureCard, SummaryCard } from '@/components/data-display';
import { PageTitle, SectionTitle } from '@/components/data-display/Typography';
import { ActionSpeedDial, ActionType } from '@/components';
import ScrollToTop from '@/components/layout/ScrollToTop';

import { useSalesFinanceForm, emptyAccessory, emptyForm } from '../hooks/useSalesFinanceForm';
import { SalesFinanceForm } from '../components/SalesFinance/SalesFinanceForm';
import { FinanceLookupModals } from '../components/SalesFinance/FinanceLookupModals';
import { SearchBar } from '../../../stock/components';
import LookupModal from '@/components/forms/LookupModal';

export const SalesFinancePage = () => {
	const [inquiryOpen, setInquiryOpen] = useState(false);
	const { branches } = useSetupBranch();
	const {
		formData, setFormData, setField,
		items, setItems,
		viewMode, setViewMode,
		activeTab, setActiveTab,
		editingId, setEditingId,
		searchTerm, setSearchTerm,
		newAcc, setNewAcc,
		modalStates, setModalOpen
	} = useSalesFinanceForm();

	// MOCK DATA
	const branchLookupData = [{ id: 1, branch_code: 'B001', branch_name: 'สาขาสำนักงานใหญ่' }];
	const bookingLookupData = [{ bookingNo: 'BK6705-0001' }];
	const quotationLookupData = [{ quotationNo: 'QT6705-0001' }];
	const customerLookupData = [{ customerCode: 'C001', customerName: 'บริษัท ตัวอย่าง จำกัด' }];
	const prefixLookupData = [{ prefix: 'นาย' }, { prefix: 'นาง' }, { prefix: 'นางสาว' }];
	const chassisLookupData = [
		{ chassisNo: 'CH123456789', brand: 'HONDA', model_name: 'Wave 110', model: 'Wave110', engine_no: 'ENG-110001', engine_size: '110', branch_name: 'สาขาสำนักงานใหญ่', key_no: 'KEY-001', sale_price_vat: 179000 },
		{ chassisNo: 'CH987654321', brand: 'YAMAHA', model_name: 'Fino 125', model: 'Fino125', engine_no: 'ENG-125009', engine_size: '125', branch_name: 'สาขาเชียงใหม่', key_no: 'KEY-009', sale_price_vat: 189000 }
	];
	const licensePlateLookupData = [{ licensePlate: '1กข 1234' }];
	const paymentMethodLookupData = [{ paymentMethod: 'เงินสด' }, { paymentMethod: 'เงินโอน' }];
	const salespersonLookupData = [{ salespersonId: 'SP001' }];
	const salesActivityLookupData = [{ salesActivity: 'กิจกรรม A' }];
	const referrerLookupData = [{ referrer: 'ผู้แนะนำ A' }];

	const addAccessory = (source: 'internal' | 'external') => {
		if (!newAcc.code || !newAcc.name) return;
		setField('accessories', [...(formData.accessories || []), { ...newAcc, source, id: Date.now() }]);
		setNewAcc({ ...emptyAccessory });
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

	const handleNew = () => {
		setFormData(emptyForm());
		setEditingId(null);
		setViewMode('finance_form');
	};

	const handleInquiry = () => {
		setInquiryOpen(true);
	};

	const handleEdit = (id: number) => {
		const item = items.find(i => i.id === id);
		if (item) {
			setFormData({ ...item });
			setEditingId(id);
			setViewMode('finance_form');
		}
	};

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
		Swal.fire({
			icon: 'success',
			title: 'บันทึกสำเร็จ',
			showConfirmButton: false,
			timer: 1500
		});
		setViewMode('dashboard');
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

	const actionConfig: ActionType[] = [
		{ label: 'บันทึกจัดไฟแนนซ์ใหม่', icon: MdOutlineBookmarkAdd, onClick: handleNew, color: 'bg-orange-500 hover:bg-orange-600' }
	];

	return (
		<>
			<ScrollToTop deps={[viewMode, activeTab]} />
			{viewMode === 'dashboard' ? (
				<div className="space-y-6 p-8">
					<section className="space-y-4">
						<div className="flex items-center gap-3">
							<div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
								<TbReceipt2 size={22} />
							</div>
							<div>
								<PageTitle>การจัดการบันทึกจัดไฟแนนซ์</PageTitle>
							</div>
						</div>

						<SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
						<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
							<FeatureCard
								icon={MdOutlineBookmarkAdd}
								title="บันทึกจัดไฟแนนซ์ใหม่"
								description="สร้างใบจัดไฟแนนซ์ ข้อมูลลูกค้า รถยนต์ และรายละเอียดสินเชื่อ"
								variant="accent"
								onClick={() => handleNew()}
							/>
						</div>
					</section>

					<section className="space-y-4 pt-4">
						<DashboardMainTable
							title="รายการจัดไฟแนนซ์ทั้งหมด"
							icon={TbReceipt2}
							onAsk={() => {
								// TODO: Implement inquiry
								console.log('สอบถาม');
							}}
							dateFilter={{
								value: { mode: 'all' },
								onChange: () => {
									// TODO: Implement date filter
								},
								label: 'กรองวันที่'
							}}
							searchConfig={{
								value: searchTerm,
								onChange: setSearchTerm,
								placeholder: "ค้นหาเอกสาร/ลูกค้า..."
							}}
							columns={columns}
							data={paginatedItems}
							pagination={{
								currentPage: currentPage,
								totalItems: totalItems,
								pageSize: pageSize,
								onPageChange: setCurrentPage,
								onPageSizeChange: setPageSize
							}}
						/>
					</section>
					<ActionSpeedDial actions={actionConfig} />
				</div>
			) : (
				<SalesFinanceForm
					formData={formData} setField={setField} setModalOpen={setModalOpen}
					activeTab={activeTab} setActiveTab={setActiveTab}
					newAcc={newAcc} setNewAcc={setNewAcc} addAccessory={addAccessory} removeAccessory={removeAccessory}
					handleSubmit={handleSubmit} setViewMode={setViewMode}
					onNew={handleNew} onInquiry={handleInquiry}
				/>
			)}

			<FinanceLookupModals
				modalStates={modalStates} setModalOpen={setModalOpen} setField={setField} formData={formData}
				branchLookupData={branchLookupData} bookingLookupData={bookingLookupData}
				quotationLookupData={quotationLookupData} customerLookupData={customerLookupData}
				prefixLookupData={prefixLookupData} chassisLookupData={chassisLookupData}
				licensePlateLookupData={licensePlateLookupData} paymentMethodLookupData={paymentMethodLookupData}
				salespersonLookupData={salespersonLookupData} salesActivityLookupData={salesActivityLookupData}
				referrerLookupData={referrerLookupData}
			/>

			<LookupModal
				open={inquiryOpen}
				title="สอบถามรายการขายไฟแนนซ์"
				columns={[
					{ key: 'document_no', label: 'เลขที่เอกสาร' },
					{ key: 'customerName', label: 'ชื่อลูกค้า' },
					{ key: 'chassisNo', label: 'เลขตัวถัง' },
					{ key: 'status', label: 'สถานะ' },
				]}
				data={items}
				onSelect={(row) => {
					setInquiryOpen(false);
					handleEdit(row.id);
				}}
				onClose={() => setInquiryOpen(false)}
				lazy={false}
			/>
		</>
	);
};
export default SalesFinancePage;
