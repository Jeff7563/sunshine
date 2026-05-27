import { useMemo, useState } from 'react';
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
import { LookupField, SearchBar, LookupModal } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import { useSetupBranch } from '../../../parameters';
import type { SalesFinanceAccessoryItem, SalesFinanceFormData, SalesFinanceItem, SalesFinancePaymentItem } from '../types';
import { DashboardMainTable, StatusBadge, FeatureCard, SummaryCard } from '@/components/data-display';
import { PageTitle, SectionTitle } from '@/components/data-display/Typography';
import { FormField as Field, FormSection, StickyFormHeader, LineTabs, InputField, ActionSpeedDial, ActionType } from '@/components';
import ScrollToTop from '@/components/layout/ScrollToTop';
import { inputCls } from '../../components/SalesUI';
const emptyAccessory: Omit<SalesFinanceAccessoryItem, 'id'> = {
	code: '',
	name: '',
	is_gift: 'N',
	quantity: 1,
	unit_price: 0,
	discount: 0,
	source: 'internal',
};

const emptyPaymentItem = (): SalesFinancePaymentItem => ({
	id: Date.now(),
	paidBy: '',
	label: '',
	hasTax: false,
	amount: 0,
	discount: 0,
});

const emptyForm = (): SalesFinanceFormData => ({
	accessories: [],
	branch_id: 0,
	contractDate: new Date().toISOString().split('T')[0] ?? '',
	bookingNo: '',
	creditApprovalNo: '',
	quotationNo: '',
	saleDocumentNo: '',
	customerId: '',
	customerCode: '',
	prefix: '',
	firstName: '',
	lastName: '',
	customerName: '',
	chassisNo: '',
	licensePlate: '',
	productCode: '',
	vatRate: 7,
	saleType: 'cash',
	vatType: 'include',
	paymentMethod: '',
	printAddress: '1',
	vehiclePrice: 0,
	cashDiscount: 0,
	invoiceNumber: '',
	invoiceDate: '',
	creditTerm: 0,
	dueDate: '',
	salespersonId: '',
	salespersonCommission: 0,
	releaseDocumentNo: '',
	releaseDate: '',
	externalCommission: 0,
	giftValue: 0,
	otherExpenses: 0,
	debitNoteNo: '',
	debitNoteAmount: 0,
	salesActivity: '',
	referrer: '',
	remark: '',
	prorateDocumentNo: '',
	insurancePolicyNo: '',
	prorateAmount: 0,
	prorateCost: 0,
	insuranceDocumentNo: '',
	insuranceAmount: 0,
	insuranceCost: 0,
	financeName: '',
	vehicleName: '',
	insuranceProvider: '',
	partner: '',
	bankName: '',
	distributorName: '',
	salesUserName: '',
	financeTermName: '',
	deliveryDate: '',
	referenceDocumentNo: '',
	balance: 0,
	paymentItems: [emptyPaymentItem()],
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



const buildItem = (payload: SalesFinanceFormData, id: number, status: SalesFinanceItem['status']): SalesFinanceItem => {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const accessoryTotal = (payload.accessories ?? []).reduce(
		(sum: any, a: any) => sum + (a.unit_price * a.quantity - a.discount),
		0,
	);
	const netVehiclePrice = (payload.vehiclePrice ?? 0) + accessoryTotal - (payload.cashDiscount ?? 0);
	const paid = (payload.paymentItems ?? []).reduce((sum: any, p: any) => sum + (p.amount - p.discount), 0);
	return {
		...payload,
		id,
		status,
		netVehiclePrice,
		balance: Math.max(netVehiclePrice - paid, 0),
		grand_total: payload.grand_total ?? 0,
		customerName: `${payload.firstName} ${payload.lastName}`.trim(),
	};
};

const SalesFinancePage = () => {
	const { items: branches } = useSetupBranch();

	const initialForm = useMemo(() => emptyForm(), []);
	const [formData, setFormData] = useState<SalesFinanceFormData>(initialForm);
	const [items, setItems] = useState<SalesFinanceItem[]>([
		buildItem(
			{
				...initialForm,
				saleDocumentNo: 'SF-2026-0001',
				customerCode: 'CUST-0001',
				customerId: 'CUST-0001',
				firstName: 'สมชาย',
				lastName: 'ใจดี',
				customerName: 'สมชาย ใจดี',
				productCode: 'MC-HONDA-W125',
				vehiclePrice: 58500,
				paymentItems: [{ id: 1, paidBy: 'เงินดาวน์', label: 'ดาวน์หน้าร้าน', hasTax: false, amount: 10000, discount: 0 }],
			},
			1,
			'pending',
		),
	]);

	const [viewMode, setViewMode] = useState<'dashboard' | 'finance_form'>('dashboard');
	const [activeTab, setActiveTab] = useState<'customer' | 'accessories' | 'pricing' | 'activities' | 'payment'>('customer');
	const [editingId, setEditingId] = useState<number | null>(null);
	const [searchTerm, setSearchTerm] = useState('');
	const [newAcc, setNewAcc] = useState<Omit<SalesFinanceAccessoryItem, 'id'>>({ ...emptyAccessory });

	const [branchModalOpen, setBranchModalOpen] = useState(false);
	const [bookingModalOpen, setBookingModalOpen] = useState(false);
	const [quotationModalOpen, setQuotationModalOpen] = useState(false);
	const [customerModalOpen, setCustomerModalOpen] = useState(false);
	const [prefixModalOpen, setPrefixModalOpen] = useState(false);
	const [chassisModalOpen, setChassisModalOpen] = useState(false);
	const [licensePlateModalOpen, setLicensePlateModalOpen] = useState(false);
	const [paymentMethodModalOpen, setPaymentMethodModalOpen] = useState(false);
	const [salespersonModalOpen, setSalespersonModalOpen] = useState(false);
	const [salesActivityModalOpen, setSalesActivityModalOpen] = useState(false);
	const [referrerModalOpen, setReferrerModalOpen] = useState(false);

	const setField = <K extends keyof SalesFinanceFormData>(key: K, value: SalesFinanceFormData[K]) => {
		setFormData((prev: any) => ({ ...prev, [key]: value }));
	};

	const filteredItems = items.filter(
		(item) =>
			item.saleDocumentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			item.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			item.customerCode?.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
		usePagination(filteredItems);

	const accessories = formData.accessories ?? [];
	const paymentItems = formData.paymentItems ?? [];
	const activeBranches = branches.filter((b) => b.is_active);

	const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') =>
		Swal.fire({
			title,
			text,
			icon,
		});

	const resetForm = () => {
		setFormData(emptyForm());
		setNewAcc({ ...emptyAccessory });
		setEditingId(null);
	};

	const openNew = () => {
		resetForm();
		setField('saleDocumentNo', `SF-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`);
		setActiveTab('customer');
		setViewMode('finance_form');
	};

	const openEdit = (id: number) => {
		const item = items.find((i) => i.id === id);
		if (!item) return;
		setEditingId(id);
		setFormData({ ...item });
		setActiveTab('customer');
		setViewMode('finance_form');
	};

	const handleSave = () => {
		if (!formData.contractDate) {
			fireOnTop('ข้อมูลไม่ครบ', 'กรุณาระบุวันทำสัญญาไฟแนนซ์', 'warning');
			return;
		}
		if (!formData.firstName || !formData.lastName) {
			fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning');
			return;
		}

		const payload: SalesFinanceFormData = {
			...formData,
			customerName: `${formData.firstName} ${formData.lastName}`.trim(),
		};

		if (editingId) {
			setItems((prev: any) => prev.map((row: any) => (row.id === editingId ? buildItem(payload, editingId, row.status) : row)));
			fireOnTop('สำเร็จ', 'แก้ไขรายการขายไฟแนนซ์เรียบร้อย', 'success');
		} else {
			setItems((prev: any) => [...prev, buildItem(payload, Date.now(), 'pending')]);
			fireOnTop('สำเร็จ', 'บันทึกรายการขายไฟแนนซ์เรียบร้อย', 'success');
		}
		setViewMode('dashboard');
	};

	const handleDelete = async (id: number) => {
		const r = await Swal.fire({
			title: 'ยืนยันการยกเลิก',
			text: 'ต้องการยกเลิกรายการขายไฟแนนซ์นี้?',
			icon: 'warning',
			showCancelButton: true,
			confirmButtonColor: '#ef4444',
			cancelButtonColor: '#6b7280',
			confirmButtonText: 'ยกเลิกรายการ',
			cancelButtonText: 'ไม่',
		});
		if (r.isConfirmed) {
			setItems((prev: any) => prev.filter((row: any) => row.id !== id));
			Swal.fire('ยกเลิกแล้ว', '', 'success');
		}
	};

	const handleComplete = async (id: number) => {
		const r = await Swal.fire({
			title: 'ยืนยันการปิดการขาย',
			text: 'ต้องการปิดรายการขายไฟแนนซ์นี้?',
			icon: 'question',
			showCancelButton: true,
			confirmButtonColor: '#10b981',
			cancelButtonColor: '#6b7280',
			confirmButtonText: 'ปิดการขาย',
			cancelButtonText: 'ยกเลิก',
		});
		if (r.isConfirmed) {
			setItems((prev: any) => prev.map((row: any) => (row.id === id ? { ...row, status: 'completed' } : row)));
			Swal.fire('สำเร็จ', 'ปิดรายการขายไฟแนนซ์เรียบร้อย', 'success');
		}
	};

	const addAccessory = (source: 'internal' | 'external') => {
		if (!newAcc.code || !newAcc.name) {
			fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์', 'warning');
			return;
		}
		setField('accessories', [...accessories, { ...newAcc, id: Date.now(), source }]);
		setNewAcc({ ...emptyAccessory });
	};

	const updatePaymentItem = (idx: number, key: keyof SalesFinancePaymentItem, value: any) => {
		setField('paymentItems', (formData.paymentItems ?? []).map((item: any, i: number) => 
			i === idx ? { ...item, [key]: value } : item
		));
	};

	const removePaymentItem = (idx: number) => {
		setField('paymentItems', (formData.paymentItems ?? []).filter((_: any, i: number) => i !== idx));
	};

	const branchLookupData = activeBranches.map((b: any) => ({
		id: b.branch_id,
		branch_code: b.branch_code ?? `BR-${b.branch_id}`,
		branch_name: b.branch_name,
	}));
	const bookingLookupData = Array.from(new Set(items.map((item) => item.bookingNo).filter(Boolean))).map((bookingNo) => ({ bookingNo }));
	const quotationLookupData = Array.from(new Set(items.map((item) => item.quotationNo).filter(Boolean))).map((quotationNo) => ({ quotationNo }));
	const customerLookupData = Array.from(
		new Map(
			items
				.filter((item) => item.customerCode || item.customerName)
				.map((item) => [item.customerCode, { customerCode: item.customerCode, customerName: item.customerName }]),
		).values(),
	);
	const prefixLookupData = Array.from(new Set(items.map((item) => item.prefix).filter(Boolean))).map((prefix) => ({ prefix }));
	const chassisLookupData = Array.from(new Set(items.map((item) => item.chassisNo).filter(Boolean))).map((chassisNo) => ({ chassisNo }));
	const licensePlateLookupData = Array.from(new Set(items.map((item) => item.licensePlate).filter(Boolean))).map((licensePlate) => ({ licensePlate }));
	const paymentMethodLookupData = Array.from(new Set(items.map((item) => item.paymentMethod).filter(Boolean))).map((paymentMethod) => ({ paymentMethod }));
	const salespersonLookupData = Array.from(new Set(items.map((item) => item.salespersonId).filter(Boolean))).map((salespersonId) => ({ salespersonId }));
	const salesActivityLookupData = Array.from(new Set(items.map((item) => item.salesActivity).filter(Boolean))).map((salesActivity) => ({ salesActivity }));
	const referrerLookupData = Array.from(new Set(items.map((item) => item.referrer).filter(Boolean))).map((referrer) => ({ referrer }));

	const renderContent = () => {
		if (viewMode === 'dashboard') {
			return (
				<div className="space-y-6 p-8">
					{/* Hero / Quick Actions */}
					<section className="space-y-4">
						<div className="flex items-center gap-3">
							<div className="p-2.5 bg-accent-50 rounded-lg border border-accent-100 text-accent-600 shadow-sm">
								<TbReceipt2 size={22} />
							</div>
							<div>
								<PageTitle>การจัดการบันทึกการขายไฟแนนซ์</PageTitle>
							</div>
						</div>

						<SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
						<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
							<FeatureCard
								icon={MdOutlineBookmarkAdd}
								title="บันทึกการขายไฟแนนซ์ใหม่"
								description="สร้างใบขายไฟแนนซ์ใหม่ กรอกข้อมูลลูกค้า รายละเอียดอุปกรณ์ และเงื่อนไขการขายต่างๆ"
								variant="accent"
								onClick={openNew}
							/>
						</div>
					</section>

					{/* ── Summary Cards ── */}
					<section className="grid grid-cols-1 md:grid-cols-4 gap-4">
						<SummaryCard
							icon={TbFileText}
							label="Total Bookings"
							value={filteredItems.length}
							unit="รายการ"
							color="gray"
						/>
						<SummaryCard
							icon={TbCurrencyBaht}
							label="มูลค่ารวม"
							value={filteredItems.reduce((s: number, i: any) => s + (i.grand_total ?? 0), 0).toLocaleString()}
							unit="บาท"
							color="blue"
						/>
						<SummaryCard
							icon={FaCircleCheck}
							label="COMPLETED / เสร็จสิ้น"
							value={filteredItems.filter(i => i.status === 'completed').length}
							unit="รายการ"
							color="emerald"
						/>
						<SummaryCard
							icon={TbActivity}
							label="PROCESSING / รอดำเนินการ"
							value={filteredItems.filter(i => i.status === 'pending').length}
							unit="รายการ"
							color="amber"
						/>
					</section>

					 
						<DashboardMainTable
							title="รายการขายไฟแนนซ์ (Finance Documents)"
							icon={TbReceipt2}
							headerActions={
								<>
									<div className="w-[1px] h-8 bg-gray-800 mx-1" />
									<SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่เอกสาร, ชื่อลูกค้า..." />
								</>
							}
							data={paginatedItems}
							onRowClick={(item) => openEdit(item.id)}
							columns={[
								{
									header: 'เลขที่เอกสาร',
									key: 'saleDocumentNo',
									width: '14%',
									render: (item) => (
										<span className="text-sm font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap font-mono">
											{item.saleDocumentNo}
										</span>
									),
								},
								{
									header: 'วันทำสัญญา',
									key: 'contractDate',
									width: '10%',
									render: (item) => (
										<span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
											{formatDate(item.contractDate)}
										</span>
									),
								},
								{
									header: 'ชื่อลูกค้า',
									width: '18%',
									render: (item) => (
										<span className="text-sm font-semibold text-gray-950">
											{item.customerName}
										</span>
									),
								},
								{
									header: 'รหัสสินค้า',
									width: '12%',
									render: (item) => (
										<span className="text-sm font-semibold text-gray-950 font-mono">
											{item.productCode}
										</span>
									),
								},
								{
									header: 'ราคาสุทธิ',
									align: 'right',
									width: '10%',
									render: (item) => (
										<span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
											฿{item.netVehiclePrice?.toLocaleString()}
										</span>
									),
								},
								{
									header: 'ยอดคงเหลือ',
									align: 'right',
									width: '10%',
									render: (item) => (
										<span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
											฿{item.balance?.toLocaleString()}
										</span>
									),
								},
								{
									header: 'สถานะ',
									align: 'center',
									width: '10%',
									render: (item) => <StatusBadge status={item.status ?? 'pending'} />,
								},
								{
									header: 'เครื่องมือ',
									align: 'right',
									width: '8%',
									render: (item) =>
										item.status === 'pending' || !item.status ? (
											<div className="flex justify-end gap-2">
												<button
													onClick={(e) => { e.stopPropagation(); openEdit(item.id); }}
													className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"
												>
													<FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
												</button>
												<button
													onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }}
													className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-emerald-600 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-lg transition-all group/btn"
												>
													<FaCircleCheck className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
												</button>
												<button
													onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
													className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"
												>
													<FaTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
												</button>
											</div>
										) : null,
								},
							]}
							pagination={{
								currentPage,
								totalItems,
								pageSize,
								onPageChange: setCurrentPage,
								onPageSizeChange: setPageSize,
							}}
						/>

				</div>

			);
		}

		const TABS = [
			{ id: 'customer', label: 'รายละเอียดผู้ซื้อรถ', icon: TbUser },
			{ id: 'accessories', label: 'อุปกรณ์ & ของแถม', icon: TbGift, badge: accessories.length },
			{ id: 'pricing', label: 'สรุปการขายไฟแนนซ์', icon: TbCurrencyBaht },
			{ id: 'activities', label: 'กิจกรรม & ประกัน', icon: TbShield },
			{ id: 'payment', label: 'สรุปรายการเก็บเงิน', icon: TbReportMoney, badge: paymentItems.length },
		];

		return (
			<div className="flex flex-col h-full bg-white">
				<StickyFormHeader
					title="บันทึกการขายไฟแนนซ์"
					icon={TbReceipt2}
					onBack={() => setViewMode('dashboard')}
					onNew={openNew}
					onSave={handleSave}
					saveLabel="บันทึกการขาย"
					recorderName="-"
					recordDate={formData.contractDate || '-'}
					docNo={formData.saleDocumentNo || '--'}
					docLabel="Finance No."
					isNew={!editingId}
				/>

				<div className="bg-white px-8 border-b border-gray-100 sticky top-[97px] z-20 flex items-center justify-between shrink-0">
					<LineTabs tabs={TABS} activeTab={activeTab} onChange={(id) => setActiveTab(id as any)} />
					<div className="pr-4 py-3 flex items-center shrink-0">
						<span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-[11px] font-black text-amber-600 uppercase shadow-sm">
							{editingId ? `Edit / ${formData.saleDocumentNo ?? ''}` : 'New Record'}
						</span>
					</div>
				</div>

				<div className="flex-1 min-h-0 overflow-y-auto bg-gray-50/30 p-8 space-y-4">

					{activeTab === 'customer' && (
						<>


								{/* กลุ่ม 1: ข้อมูลเอกสาร */}
								<FormSection title="ข้อมูลเอกสาร">

										<Field label="ทำสัญญาขายที่สาขา">
											<LookupField label="" value={activeBranches.find((b) => b.branch_id === formData.branch_id)?.branch_name ?? ''} placeholder="เลือกสาขา" onClick={() => setBranchModalOpen(true)} />
										</Field>
										<Field label="วันทำสัญญา *">
											<InputField hideLabel type="date" value={formData.contractDate ?? ''} onChange={(e) => setField('contractDate', e.target.value)} />
										</Field>
										<Field label="เลขที่ใบจอง">
											<LookupField label="" value={formData.bookingNo ?? ''} placeholder="เลือกใบจอง" onClick={() => setBookingModalOpen(true)} />
										</Field>
										<Field label="เลขที่สัญญา">
											<InputField hideLabel value={formData.saleDocumentNo ?? ''} onChange={(e) => setField('saleDocumentNo', e.target.value)} />
										</Field>
										<Field label="เลขที่ใบอนุมัติ">
											<InputField hideLabel value={formData.creditApprovalNo ?? ''} onChange={(e) => setField('creditApprovalNo', e.target.value)} />
										</Field>
										<Field label="เลขที่ใบเสนอราคา">
											<LookupField label="" value={formData.quotationNo ?? ''} placeholder="เลือกใบเสนอราคา" onClick={() => setQuotationModalOpen(true)} />
										</Field>
									</FormSection>

								

								{/* กลุ่ม 2: ข้อมูลลูกค้า */}
								<FormSection title="ข้อมูลลูกค้า">

										<Field label="รหัสลูกค้า">
											<LookupField label="" value={formData.customerId ?? ''} placeholder="เลือกลูกค้า" onClick={() => setCustomerModalOpen(true)} />
										</Field>
										<Field label="คำนำหน้า">
											<LookupField label="" value={formData.prefix ?? ''} placeholder="เลือกคำนำหน้า" onClick={() => setPrefixModalOpen(true)} />
										</Field>
										<div className="hidden lg:block" />
										<Field label="ชื่อจริง *">
											<InputField hideLabel type="text" placeholder="ชื่อจริง" value={formData.firstName ?? ''} onChange={(e) => setField('firstName', e.target.value)} />
										</Field>
										<Field label="นามสกุล *">
											<InputField hideLabel type="text" placeholder="นามสกุล" value={formData.lastName ?? ''} onChange={(e) => setField('lastName', e.target.value)} />
										</Field>
									</FormSection>

								

								{/* กลุ่ม 3: ข้อมูลสินค้า */}
								<FormSection title="ข้อมูลสินค้า">

										<Field label="เลขตัวถัง">
											<LookupField
												label=""
												value={formData.chassisNo ?? ''}
												placeholder="เลือกเลขตัวถัง"
												onClick={() => setChassisModalOpen(true)}
											/>
										</Field>
										<Field label="ทะเบียน">
											<InputField hideLabel type="text" value={formData.licensePlate ?? ''} onChange={(e) => setField('licensePlate', e.target.value)} placeholder="ทะเบียนรถ" />
										</Field>
										<Field label="รหัสสินค้า">
											<InputField hideLabel value={formData.productCode ?? ''} onChange={(e) => setField('productCode', e.target.value)} />
										</Field>
										<Field label="รหัสคลังสินค้า">
											<LookupField label="" value={(formData as any).warehouse_code ?? ''} placeholder="เลือกคลังสินค้า" onClick={() => { }} />
										</Field>
									</FormSection>

								

								{/* กลุ่ม 4: ตัวเลือกการขาย */}
								<FormSection title="ตัวเลือกการขาย">

										<Field label="อัตรา VAT (%)">
											<InputField hideLabel type="number" value={formData.vatRate ?? 7} onChange={(e) => setField('vatRate', Number(e.target.value))} />
										</Field>
										<Field label="รูปแบบการป้อนจำนวนเงิน">
											<div className="flex items-center gap-6 h-[42px]">
												{['include', 'exclude'].map((v) => (
													<label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
														<input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => setField('vatType', v as 'include' | 'exclude')} className="accent-gray-800" />
														{v === 'include' ? 'รวม VAT' : 'แยก VAT'}
													</label>
												))}
											</div>
										</Field>
										<div className="flex gap-2 items-end">
											<div className="flex-1">
												<Field label="วิธีการชำระเงิน">
													<LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setPaymentMethodModalOpen(true)} />
												</Field>
											</div>
											<div className="w-20">
												<Field label="ที่อยู่พิมพ์">
													<InputField hideLabel type="text" className={`${inputCls} text-center`} value={formData.printAddress ?? '1'} maxLength={1} onChange={(e) => setField('printAddress', e.target.value)} />
												</Field>
											</div>
										</div>
									</FormSection>

							</>
					)}

					{activeTab === 'accessories' && (
						<FormSection title="รายละเอียดอุปกรณ์และของแถม" cols={1}>

							<div className="bg-gray-50 rounded-xl p-4 mb-4">
								<p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">เพิ่มรายการใหม่</p>
								<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
									<Field label="รหัสอุปกรณ์">
										<input type="text" value={newAcc.code} className={inputCls} placeholder="ACC-001" onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })} />
									</Field>
									<div className="sm:col-span-2">
										<Field label="ชื่ออุปกรณ์">
											<input type="text" value={newAcc.name} className={inputCls} placeholder="ชื่ออุปกรณ์" onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} />
										</Field>
									</div>
									<Field label="สถานะของแถม">
										<select value={newAcc.is_gift} className={inputCls} onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' | 'A' })}>
											<option value="N">N</option>
											<option value="Y">Y</option>
											<option value="A">A</option>
										</select>
									</Field>
									<Field label="จำนวน">
										<input type="number" value={newAcc.quantity} min={1} className={inputCls} onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(e.target.value) })} />
									</Field>
									<Field label="ราคา/หน่วย">
										<input type="number" value={newAcc.unit_price} min={0} className={inputCls} onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(e.target.value) })} />
									</Field>
								</div>
								<div className="flex gap-2 mt-3">
									<button onClick={() => addAccessory('internal')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors">
										<FaPlus className="w-3 h-3" /> เพิ่มรายการภายใน
									</button>
									<button onClick={() => addAccessory('external')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 text-xs font-bold rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
										<FaPlus className="w-3 h-3" /> เพิ่มรายการภายนอก
									</button>
								</div>
							</div>

						</FormSection>
					)}

					{activeTab === 'pricing' && (
						<FormSection title="ราคาสินค้า" cols={4}>


								<Field label="ราคาขายมาตรฐาน">
									<input type="number" min={0} className={inputCls} value={formData.standardPrice ?? 0} onChange={(e) => setField('standardPrice', Number(e.target.value) || 0)} />
								</Field>

								<Field label="ส่วนลดเงินสด">
									<input type="number" min={0} className={inputCls} value={formData.cashDiscount ?? 0} onChange={(e) => setField('cashDiscount', Number(e.target.value) || 0)} />
								</Field>

								<Field label="ราคาอุปกรณ์">
									<input type="number" min={0} className={inputCls} value={formData.accessoryPrice ?? 0} onChange={(e) => setField('accessoryPrice', Number(e.target.value) || 0)} />
								</Field>


								<Field label="รหัสบริษัทไฟแนนซ์">
									<LookupField label="" value={(formData as any).financeCompanyCode ?? ''} placeholder="เลือกบริษัทไฟแนนซ์" onClick={() => { }} />
								</Field>

								<Field label="ค่าคอมไฟแนนซ์">
									<input type="number" min={0} className={inputCls} value={formData.financeCommission ?? 0} onChange={(e) => setField('financeCommission', Number(e.target.value) || 0)} />
								</Field>

								<Field label="รหัสพนักงานขาย">
									<LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setSalespersonModalOpen(true)} />
								</Field>

								<Field label="ค่าคอมพนักงานขาย">
									<input type="number" min={0} className={inputCls} value={formData.salesCommission ?? 0} onChange={(e) => setField('salesCommission', Number(e.target.value) || 0)} />
								</Field>

								<Field label="ราคาขายจริงรวมอุปกรณ์">
									<input type="number" min={0} className={inputCls} value={formData.netVehiclePrice ?? 0} onChange={(e) => setField('netVehiclePrice', Number(e.target.value) || 0)} />
								</Field>

								<Field label="เงินดาวน์">
									<input type="number" min={0} className={inputCls} value={formData.downPayment ?? 0} onChange={(e) => setField('downPayment', Number(e.target.value) || 0)} />
								</Field>

								<Field label="เลขที่กรมธรรม์ พ.ร.บ.">
									<InputField hideLabel value={formData.pratimaPolicyNo ?? ''} onChange={(e) => setField('pratimaPolicyNo', e.target.value)} />
								</Field>

								<Field label="เลขที่กรมธรรม์ ประกัน">
									<InputField hideLabel value={formData.insurancePolicyNo ?? ''} onChange={(e) => setField('insurancePolicyNo', e.target.value)} />
								</Field>

								<Field label="เลขที่ใบกำกับ">
									<InputField hideLabel value={formData.invoiceNumber ?? ''} onChange={(e) => setField('invoiceNumber', e.target.value)} />
								</Field>
							</FormSection>
					)}

					{activeTab === 'activities' && (
						<FormSection title="กิจกรรมและเอกสาร">

								<Field label="รหัสพนักงานขาย">
									<LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setSalespersonModalOpen(true)} />
								</Field>
								<Field label="กิจกรรมการขาย">
									<LookupField label="" value={formData.salesActivity ?? ''} placeholder="เลือกกิจกรรมการขาย" onClick={() => setSalesActivityModalOpen(true)} />
								</Field>
								<Field label="ผู้แนะนำการซื้อ">
									<LookupField label="" value={formData.referrer ?? ''} placeholder="เลือกผู้แนะนำการซื้อ" onClick={() => setReferrerModalOpen(true)} />
								</Field>
								<Field label="วิธีการชำระเงิน">
									<LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setPaymentMethodModalOpen(true)} />
								</Field>
								<Field label="หมายเหตุ">
									<InputField hideLabel value={formData.remark ?? ''} onChange={(e) => setField('remark', e.target.value)} />
								</Field>
							</FormSection>
					)}

					{activeTab === 'payment' && (
						<FormSection title="สรุปรายการเก็บเงิน" cols={1}>
							<div className="flex justify-end mb-3">
								<button
									type="button"
									onClick={() => setField('paymentItems', [...paymentItems, emptyPaymentItem()])}
									className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors"
								>
									<FaPlus className="w-3 h-3" /> เพิ่มรายการ
								</button>
							</div>

							<div className="overflow-x-auto rounded-xl border border-gray-200">
								<table className="w-full text-sm">
									<thead>
										<tr className="bg-gray-50 border-b border-gray-200">
											{['ชำระค่า', 'รายการชำระ', 'มีภาษี', 'จำนวนเงิน', 'ส่วนลด', ''].map((h) => (
												<th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">{h}</th>
											))}
										</tr>
									</thead>
									<tbody className="divide-y divide-gray-50">
										{(formData.paymentItems ?? []).map((row: any, idx: any) => (
											<tr key={row.id} className="hover:bg-gray-50/60 group transition-colors">
												<td className="px-4 py-2.5">
													<InputField hideLabel type="text" placeholder="ชำระค่า..." value={row.paidBy}
														onChange={(e) => updatePaymentItem(idx, 'paidBy', e.target.value)} />
												</td>
												<td className="px-4 py-2.5">
													<InputField hideLabel type="text" placeholder="รายการ..." value={row.label}
														onChange={(e) => updatePaymentItem(idx, 'label', e.target.value)} />
												</td>
												<td className="px-4 py-2.5 text-center">
													<input type="checkbox" checked={row.hasTax} className="w-4 h-4 accent-gray-800 cursor-pointer"
														onChange={(e) => updatePaymentItem(idx, 'hasTax', e.target.checked)} />
												</td>
												<td className="px-4 py-2.5">
													<InputField hideLabel type="number" min={0} className={`${inputCls} text-right`} value={row.amount}
														onChange={(e) => updatePaymentItem(idx, 'amount', Number(e.target.value) || 0)} />
												</td>
												<td className="px-4 py-2.5">
													<InputField hideLabel type="number" min={0} className={`${inputCls} text-right`} value={row.discount}
														onChange={(e) => updatePaymentItem(idx, 'discount', Number(e.target.value) || 0)} />
												</td>
												<td className="px-4 py-2.5">
													<button type="button" onClick={() => removePaymentItem(idx)}
														className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
														<FaTrash className="w-3.5 h-3.5" />
													</button>
												</td>
											</tr>
										))}
									</tbody>

								</table>

							</div>
							<p className="mt-3 text-xs text-gray-400 text-center">
								⚠️ โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
							</p>
						</FormSection>
						
					)}

					
				</div>

				<ActionSpeedDial
					actions={['tax_invoice', 'delivery_note', 'equipment', 'approval_sale', 'tax_dll']}
					onAction={(action: ActionType) => {
						if (action === 'tax_invoice') {
							Swal.fire({ title: 'ใบกำกับภาษี', text: 'กำลังสร้างใบกำกับ', icon: 'info' });
						} else if (action === 'delivery_note') {
							Swal.fire({ title: 'ใบส่งมอบ', text: 'กำลังสร้างใบส่งมอบ', icon: 'info' });
						} else if (action === 'equipment') {
							Swal.fire({ title: 'ใบเบิกอุปกรณ์', text: 'กำลังสร้างใบเบิก', icon: 'info' });
						} else if (action === 'approval_sale') {
							Swal.fire({ title: 'ใบอนุมัติการขาย', text: 'กำลังสร้างใบอนุมัติ', icon: 'info' });
						} else if (action === 'tax_dll') {
							Swal.fire({ title: 'Tax DLL', text: 'กำลังประมวลผล', icon: 'info' });
						}
					}}
				/>
				
				<ScrollToTop />
			</div>

			
		);
	};

	return (
		<div className="relative min-h-0">
			{renderContent()}

			<LookupModal open={branchModalOpen} title="เลือกสาขา" columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branchLookupData} onClose={() => setBranchModalOpen(false)} onSelect={(row: any) => { setField('branch_id', Number(row.id ?? 0)); setBranchModalOpen(false); }} />
			<LookupModal open={bookingModalOpen} title="เลือกใบจอง" columns={[{ key: 'bookingNo', label: 'เลขที่ใบจอง' }]} data={bookingLookupData} onClose={() => setBookingModalOpen(false)} onSelect={(row: any) => { setField('bookingNo', String(row.bookingNo ?? '')); setBookingModalOpen(false); }} />
			<LookupModal open={quotationModalOpen} title="เลือกใบเสนอราคา" columns={[{ key: 'quotationNo', label: 'เลขที่ใบเสนอราคา' }]} data={quotationLookupData} onClose={() => setQuotationModalOpen(false)} onSelect={(row: any) => { setField('quotationNo', String(row.quotationNo ?? '')); setQuotationModalOpen(false); }} />
			<LookupModal open={customerModalOpen} title="เลือกลูกค้า" columns={[{ key: 'customerCode', label: 'รหัสลูกค้า' }, { key: 'customerName', label: 'ชื่อลูกค้า' }]} data={customerLookupData} onClose={() => setCustomerModalOpen(false)} onSelect={(row: any) => { setField('customerId', String(row.customerCode ?? '')); setField('customerCode', String(row.customerCode ?? '')); setField('customerName', String(row.customerName ?? '')); setCustomerModalOpen(false); }} />
			<LookupModal open={prefixModalOpen} title="เลือกคำนำหน้า" columns={[{ key: 'prefix', label: 'คำนำหน้า' }]} data={prefixLookupData} onClose={() => setPrefixModalOpen(false)} onSelect={(row: any) => { setField('prefix', String(row.prefix ?? '')); setPrefixModalOpen(false); }} />
			<LookupModal open={chassisModalOpen} title="เลือกเลขตัวถัง" columns={[{ key: 'chassisNo', label: 'เลขตัวถัง' }]} data={chassisLookupData} onClose={() => setChassisModalOpen(false)} onSelect={(row: any) => { setField('chassisNo', String(row.chassisNo ?? '')); setChassisModalOpen(false); }} />
			<LookupModal open={licensePlateModalOpen} title="เลือกทะเบียน" columns={[{ key: 'licensePlate', label: 'ทะเบียน' }]} data={licensePlateLookupData} onClose={() => setLicensePlateModalOpen(false)} onSelect={(row: any) => { setField('licensePlate', String(row.licensePlate ?? '')); setLicensePlateModalOpen(false); }} />
			<LookupModal open={paymentMethodModalOpen} title="เลือกวิธีการชำระเงิน" columns={[{ key: 'paymentMethod', label: 'วิธีการชำระเงิน' }]} data={paymentMethodLookupData} onClose={() => setPaymentMethodModalOpen(false)} onSelect={(row: any) => { setField('paymentMethod', String(row.paymentMethod ?? '')); setPaymentMethodModalOpen(false); }} />
			<LookupModal open={salespersonModalOpen} title="เลือกพนักงานขาย" columns={[{ key: 'salespersonId', label: 'รหัสพนักงานขาย' }]} data={salespersonLookupData} onClose={() => setSalespersonModalOpen(false)} onSelect={(row: any) => { setField('salespersonId', String(row.salespersonId ?? '')); setSalespersonModalOpen(false); }} />
			<LookupModal open={salesActivityModalOpen} title="เลือกกิจกรรมการขาย" columns={[{ key: 'salesActivity', label: 'กิจกรรมการขาย' }]} data={salesActivityLookupData} onClose={() => setSalesActivityModalOpen(false)} onSelect={(row: any) => { setField('salesActivity', String(row.salesActivity ?? '')); setSalesActivityModalOpen(false); }} />
			<LookupModal open={referrerModalOpen} title="เลือกผู้แนะนำการซื้อ" columns={[{ key: 'referrer', label: 'ผู้แนะนำการซื้อ' }]} data={referrerLookupData} onClose={() => setReferrerModalOpen(false)} onSelect={(row: any) => { setField('referrer', String(row.referrer ?? '')); setReferrerModalOpen(false); }} />
		</div>
		
	);
	
};


export default SalesFinancePage;
