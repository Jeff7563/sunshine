import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import {
	TbReportMoney, TbPlus, TbX
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { Alert } from '@/utils/sweetalert';
import { StepFormLayout, StickyFormHeader } from '@/components';
import ScrollToTop from '@/components/layout/ScrollToTop';

import { useSalesFinanceForm } from '../hooks/useSalesFinanceForm';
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
						docNo={formData.saleDocumentNo || '--'}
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
