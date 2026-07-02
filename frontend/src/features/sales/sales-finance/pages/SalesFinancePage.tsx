import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import {
	TbReportMoney, TbPlus, TbX
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { Alert } from '@/utils/alerts/sweetalert';
import { StepFormLayout, Button } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import ScrollToTop from '@/components/layout/ScrollToTop';

import { useSalesFinanceForm } from '@/regionAPI/sl/sl_sales_finance/hooks/useSalesFinanceForm';
import { SalesFinanceForm } from '../components/SalesFinance/SalesFinanceForm';
import { FinanceLookupModals } from '../components/SalesFinance/FinanceLookupModals';

export const SalesFinancePage = () => {
	const navigate = useNavigate();
	const {
		formData, setField,
		items, setItems,
		setViewMode,
		activeTab, setActiveTab,
		editingId, setEditingId,
		newAcc, setNewAcc,
		modalStates, setModalOpen,
		handleNew, isTransactionActive, setIsTransactionActive
	} = useSalesFinanceForm();

	useEffect(() => {
		setViewMode('finance_form');
	}, [setViewMode]);

	const branchLookupData: any[] = [];
	const bookingLookupData: any[] = [];
	const quotationLookupData: any[] = [];
	const customerLookupData: any[] = [];
	const prefixLookupData: any[] = [];
	const chassisLookupData: any[] = [];
	const licensePlateLookupData: any[] = [];
	const paymentMethodLookupData: any[] = [];
	const salespersonLookupData: any[] = [];
	const salesActivityLookupData: any[] = [];
	const referrerLookupData: any[] = [];

	const addAccessory = () => {
		if (!newAcc.code || !newAcc.name) return;
		setField('accessories', [...(formData.accessories || []), { ...newAcc, id: Date.now() }]);
		setNewAcc({ code: '', name: '', is_gift: 'N', quantity: 1, unit_price: 0, discount: 0, source: 'internal' });
	};

	const removeAccessory = (id: number) => {
		setField('accessories', formData.accessories?.filter((a: any) => a.id !== id));
	};

	const handleSubmit = () => {
		if (editingId) {
			setItems(items.map(i => i.id === editingId ? { ...formData, id: editingId } as any : i));
		} else {
			setItems([{ ...formData, id: Date.now(), document_no: 'FN6705-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0') } as any, ...items]);
		}
		navigate('/sales/order/dashboard');
	};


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
			<ScrollToTop />
			<StepFormLayout
				header={
					<SalesStickyFormHeader
						title="บันทึกจัดไฟแนนซ์"
						icon={TbReportMoney}
						onBack={handleGoBack}
						onInquiry={() => navigate('/sales/order/dashboard')}
						onCancel={handleGoBack}
						onNew={handleNew}
						newLabel="เพิ่มรายการใหม่"
						notifySave={{
							triggerId: 'btn-sales-finance-save',
							editingId,
							onCancel: handleGoBack,
							onSubmit: handleSubmit,
							formData,
						}}
						isNew={!editingId}
						saveLabel="บันทึกจัดไฟแนนซ์"
						docNo={formData.saleDocumentNo || '--'}
					/>
				}
			>
				<div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
					<div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
						<div className="flex-1 min-w-0">
							<LineTabs
								tabs={stepItems.map(s => ({
									id: s.id,
									label: s.title,
								}))}
								activeTab={activeTab}
								onChange={(id) => setActiveTab(id as any)}
								className="!z-10 !static !border-none !px-0 !pt-0"
							/>
						</div>
					</div>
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
