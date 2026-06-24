/**
 * หน้า "บันทึกเบิกอุปกรณ์ + ของแถม" (Picking Slip)
 * โครงหน้าอิง ProductSalesPage + LookupModal จาก components
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { TbClipboardList, TbPrinter, TbEdit } from 'react-icons/tb';
import { LookupModal, type LookupColumn, BodyText } from '@/components';
import { ScrollToTop, StickyFormHeader } from '@/features/premiums/components';
import { StepFormLayout } from '@/components';

import WithdrawalHistory from './components/WithdrawalHistory';
import WithdrawalForm from './components/WithdrawalForm';
import WithdrawalSidebar from './components/WithdrawalSidebar';
import WithdrawalItemsTable from './components/WithdrawalItemsTable';
import WithdrawalInquiryModal from './components/WithdrawalInquiryModal';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useVatConfig } from '@/regionAPI/vat';

const WITHDRAWAL_RECORDS = [
    { docNo: '01PK-260400265', date: '2026-04-22', customer: 'นางสาว ดวงดาว ดาวค้างฟ้า', total: 1845, status: 'สำเร็จ' },
    { docNo: '01PK-260400266', date: '2026-04-23', customer: 'นายสมชาย ใจดี', total: 1250, status: 'รอดำเนินการ' },
];

const BRANCHES = [
    { code: '01', name: 'สำนักงานใหญ่' },
    { code: '02', name: 'สาขาเหนือ' },
];

// EMPLOYEES จะถูกโหลดจาก API แทน mock data

const CUSTOMERS = [
    { code: '01ARS0010716', name: 'นางสาว ดวงดาว ดาวค้างฟ้า', phone: '0812345678' },
    { code: '01ARS0010717', name: 'นายสมชาย ใจดี', phone: '0899999999' },
];

const VEHICLES = [
    { tankNo: 'TNK-0001', model: 'Honda Wave 110i' },
    { tankNo: 'TNK-0002', model: 'Yamaha Fazzio' },
];

const CAMPAIGNS = [
    { code: 'CMP-01', name: 'แคมเปญเปิดตัวรุ่นใหม่' },
    { code: 'CMP-02', name: 'แคมเปญส่วนลดหน้าร้อน' },
];

const CONTRACTS = [
    {
        contractNo: 'CTR-2604001',
        freebies: [
            { code: 'GF-001', name: 'หมวกกันน็อค', qty: 1 },
            { code: 'GF-002', name: 'เสื้อกันฝน', qty: 1 },
        ],
    },
    {
        contractNo: 'CTR-2604002',
        freebies: [{ code: 'GF-003', name: 'กุญแจล็อกดิสก์', qty: 1 }],
    },
];

const SALE_TYPES = [
    { code: '01', name: 'ขายสด' },
    { code: '02', name: 'ขายผ่อน' },
];

const SHIPPING_LOCATIONS = [{ location: 'คลังสินค้ารัชดา (WH1)' }, { location: 'ส่งที่บ้านลูกค้า' }];

interface WithdrawalItem {
    code: string;
    name: string;
    orderQty: number;
    receiveQty: number;
    net: number;
    bo: string;
    free: string;
    unitPrice: number;
    total: number;
    stock: number;
}

const INITIAL_FORM = {
    saleType: 'retail',
    saleTypeCode: '02',
    docNo: '01PK-260400265',
    date: '2026-04-22',
    branch: '01',
    salePerson: 'SP137',
    salePersonName: '',
    customerCode: '01ARS0010716',
    customerName: 'นางสาว ดวงดาว ดาวค้างฟ้า',
    campaignCode: '',
    tankNo: '',
    fromHistory: false,
    discountRule: 'A',
    shippingLocation: '',
    vatType: 'exclude',
    discountItemBaht: false,
    remark: '',
    invoiceRef: '01CS-260400243',
    vatRate: 7,
    discountRate: 0,
    saleLevel: '2',
    autoInvoice: false,
    contractNo: '',
};

const processContract = (contractNo: string) => {
    const contract = CONTRACTS.find(c => c.contractNo === contractNo);
    if (!contract) return { status: 'error' as const, message: 'ไม่พบเลขที่สัญญาที่ระบุ' };

    const items = contract.freebies.map(f => {
        const uiStock = Math.floor(Math.random() * 5);
        const isOutOfStock = uiStock < f.qty;
        return {
            code: f.code,
            name: f.name,
            orderQty: f.qty,
            receiveQty: isOutOfStock ? 0 : f.qty,
            net: 1,
            bo: isOutOfStock ? 'Y' : 'N',
            free: 'Y',
            unitPrice: 0,
            total: 0,
            stock: uiStock,
        };
    });

    const outOfStockItems = items.filter(i => i.bo === 'Y');
    if (outOfStockItems.length > 0) {
        return { status: 'pending' as const, message: 'สินค้าบางรายการไม่มีในสต็อก (ค้างจ่าย B/O)', items };
    }
    return { status: 'completed' as const, message: 'ดึงข้อมูลของแถมสำเร็จ', items };
};

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const PremiumsWithdrawalPage = () => {
    const navigate = useNavigate();
    const { data: vatConfigs } = useVatConfig();
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeTab, setActiveTab] = useState<'form' | 'items'>('form');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [showAddItem, setShowAddItem] = useState(false);
    const [search, setSearch] = useState('');

    // ดึงรายชื่อ System Users จาก regionAPI/ac
    const { data: employees, fetchUsers } = useSystemUsers();
    useEffect(() => { void fetchUsers(); }, [fetchUsers]);

    const [lookup, setLookup] = useState<LookupState>({
        open: false,
        title: '',
        columns: [],
        data: [],
        onSelect: () => {},
    });

    const openLookup = (
        title: string,
        columns: LookupColumn[],
        data: Record<string, unknown>[],
        onSelect: (row: Record<string, unknown>) => void
    ) => {
        setLookup({ open: true, title, columns, data, onSelect });
    };

    const [records] = useState(WITHDRAWAL_RECORDS);
    const [form, setForm] = useState(INITIAL_FORM);
    const [withdrawalItems, setWithdrawalItems] = useState<WithdrawalItem[]>([]);



    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบเบิก': r.docNo,
            'วันที่': r.date,
            'ลูกค้า': r.customer,
            'ยอดรวม': r.total,
            'สถานะ': r.status,
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, 'withdrawal-history.xlsx');
    };

    const submitWithdrawal = () => {
        if (withdrawalItems.length === 0) {
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            setActiveTab('items');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก',
        }).then(res => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกใบเบิกสินค้าและตัดสต็อกเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const handleNew = () => {
        setForm({
            ...INITIAL_FORM,
            docNo: `01PK-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
            date: new Date().toISOString().split('T')[0] ?? '',
        });
        setWithdrawalItems([]);
        setActiveTab('form');
    };

    const handleContractLookup = () => {
        if (!form.contractNo) {
            void Swal.fire('คำเตือน', 'กรุณาระบุเลขที่สัญญา', 'warning');
            return;
        }
        const result = processContract(form.contractNo);
        if (result.status === 'error') {
            void Swal.fire('ไม่พบข้อมูล', result.message, 'error');
        } else {
            setWithdrawalItems(result.items as WithdrawalItem[]);
            setActiveTab('items');
            void Swal.fire({
                title: result.status === 'completed' ? 'สำเร็จ' : 'แจ้งเตือนสต็อก',
                text: result.message,
                icon: result.status === 'completed' ? 'success' : 'info',
                confirmButtonColor: '#ea580c',
            });
        }
    };

    const handleSwapItem = (index: number) => {
        void Swal.fire({
            title: 'เปลี่ยนรายการสินค้า',
            text: 'กรุณาเลือกว่าจะเปลี่ยนเป็นสินค้าใด หรือจะรอกดรับสินค้าเดิมเมื่อมีของ',
            icon: 'question',
            input: 'select',
            inputOptions: {
                'GF-9999': 'ของแถมทดแทน (Premium A)',
                'GF-8888': 'ของแถมทดแทน (Premium B)',
            },
            inputPlaceholder: 'เลือกสินค้าทดแทน',
            showCancelButton: true,
            confirmButtonText: 'ยืนยันการเปลี่ยน',
            cancelButtonText: 'รอกดรับของเดิม',
            confirmButtonColor: '#ea580c',
        }).then(res => {
            if (res.isConfirmed && res.value) {
                const newItems = [...withdrawalItems];
                const targetItem = newItems[index];
                if (targetItem) {
                    newItems[index] = {
                        ...targetItem,
                        code: String(res.value),
                        name: res.value === 'GF-9999' ? 'ของแถมทดแทน (Premium A)' : 'ของแถมทดแทน (Premium B)',
                        bo: 'N',
                        receiveQty: targetItem.orderQty,
                        stock: 99,
                    };
                    setWithdrawalItems(newItems);
                    void Swal.fire('สำเร็จ', 'เปลี่ยนรายการสินค้าเรียบร้อยแล้ว', 'success');
                }
            } else if (res.dismiss === Swal.DismissReason.cancel) {
                void Swal.fire('บันทึก', 'รอกดรับสินค้าเดิม (Back-Order)', 'info');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
                <main className="flex-1">
                    <WithdrawalHistory
                        records={records}
                        search={search}
                        setSearch={setSearch}
                        onNew={() => {
                            setView('entry');
                            handleNew();
                            window.scrollTo(0, 0);
                        }}
                        onExport={exportToExcel}
                        onRowClick={() => {
                            setView('entry');
                            window.scrollTo(0, 0);
                        }}
                    />
                </main>
                <ScrollToTop />
            </div>
        );
    }

    const tools = (
        <>
            <button
                type="button"
                onClick={() => {
                    setActiveTab('items');
                    window.print();
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">พิมพ์ใบส่งสินค้า/ใบกำกับ</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">พิมพ์เอกสารใบส่งสินค้าและใบกำกับภาษี</BodyText>
                    </div>
                </div>
            </button>

            <button
                type="button"
                onClick={() => {
                    setActiveTab('form');
                    window.print();
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group mt-2"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">พิมพ์ใบเบิกสินค้า</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">พิมพ์ใบเบิกสินค้า (Picking Slip)</BodyText>
                    </div>
                </div>
            </button>

            <button
                type="button"
                onClick={() => {
                    setActiveTab(activeTab === 'form' ? 'items' : 'form');
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group mt-2"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbEdit size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">ปรับฟอร์ม</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">สลับโหมดฟอร์มข้อมูล / รายการสินค้า</BodyText>
                    </div>
                </div>
            </button>
        </>
    );

    return (
        <>
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="บันทึกเบิกอุปกรณ์ + ของแถม"
                        icon={TbClipboardList}
                        onBack={() => setView('list')}
                        onSave={submitWithdrawal}
                        onExit={() => setView('list')}
                        onNew={handleNew}
                        onInquiry={() => setShowInquiryModal(true)}
                        recorderName="SP137 (แอดมิน)"
                        recordDate={form.date}
                        docNo={form.docNo}
                        docLabel="เลขที่เอกสารเบิก"
                        saveLabel="บันทึกข้อมูล"
                        leftActions={null}
                    />
                }
                steps={[
                    { id: 'form', title: 'ฟอร์มการเบิก', subtitle: 'ข้อมูลใบเบิก', isActive: activeTab === 'form', onClick: () => setActiveTab('form') },
                    { id: 'items', title: 'รายการสินค้า', subtitle: `${withdrawalItems.length} รายการ`, isActive: activeTab === 'items', onClick: () => setActiveTab('items') },
                ]}
                tools={tools}
            >
                <main className="flex-1 p-6 overflow-auto">
                    {activeTab === 'form' ? (
                        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            <div className="lg:col-span-3">
                                <WithdrawalSidebar
                                    form={form}
                                    setForm={setForm}
                                    onInquiry={() => setShowInquiryModal(true)}
                                />
                            </div>
                            <div className="lg:col-span-9">
                                <WithdrawalForm
                                    form={form}
                                    setForm={setForm}
                                    vatConfigs={vatConfigs}
                                    handleContractLookup={handleContractLookup}
                                    onLookupSaleType={() =>
                                        openLookup(
                                            'เลือกประเภทการขาย',
                                            [
                                                { key: 'code', label: 'รหัส' },
                                                { key: 'name', label: 'ประเภท' },
                                            ],
                                            SALE_TYPES,
                                            item => {
                                                setForm(f => ({ ...f, saleTypeCode: String(item.code) }));
                                                setLookup(l => ({ ...l, open: false }));
                                            }
                                        )
                                    }
                                    onLookupBranch={() =>
                                        openLookup(
                                            'เลือกสาขาที่เบิก',
                                            [
                                                { key: 'code', label: 'รหัส' },
                                                { key: 'name', label: 'สาขา' },
                                            ],
                                            BRANCHES,
                                            item => {
                                                setForm(f => ({ ...f, branch: String(item.code) }));
                                                setLookup(l => ({ ...l, open: false }));
                                            }
                                        )
                                    }
                                    onLookupSalePerson={() =>
                                        openLookup(
                                            'เลือกพนักงานขาย',
                                            [
                                                { key: 'username',    label: 'Username' },
                                                { key: 'first_name',  label: 'ชื่อ' },
                                                { key: 'last_name',   label: 'นามสกุล' },
                                                { key: 'branch_name', label: 'สาขา' },
                                            ],
                                            employees.filter(u => u.is_active !== false) as unknown as Record<string, unknown>[],
                                            item => {
                                                setForm(f => ({
                                                    ...f,
                                                    salePerson: String(item.username),
                                                    salePersonName: [item.first_name, item.last_name].filter(Boolean).join(' ') || String(item.username),
                                                }));
                                                setLookup(l => ({ ...l, open: false }));
                                            }
                                        )
                                    }
                                    onLookupCustomer={() =>
                                        openLookup(
                                            'เลือกรหัสลูกค้า',
                                            [
                                                { key: 'code', label: 'รหัสลูกค้า' },
                                                { key: 'name', label: 'ชื่อลูกค้า' },
                                                { key: 'phone', label: 'เบอร์โทร' },
                                            ],
                                            CUSTOMERS,
                                            item => {
                                                setForm(f => ({
                                                    ...f,
                                                    customerCode: String(item.code),
                                                    customerName: String(item.name),
                                                }));
                                                setLookup(l => ({ ...l, open: false }));
                                            }
                                        )
                                    }
                                    onLookupVehicle={() =>
                                        openLookup(
                                            'เลือกเลขถังรถ',
                                            [
                                                { key: 'tankNo', label: 'เลขถังรถ' },
                                                { key: 'model', label: 'รุ่นรถ' },
                                            ],
                                            VEHICLES,
                                            item => {
                                                setForm(f => ({ ...f, tankNo: String(item.tankNo) }));
                                                setLookup(l => ({ ...l, open: false }));
                                            }
                                        )
                                    }
                                    onLookupCampaign={() =>
                                        openLookup(
                                            'เลือกรหัสแคมเปญ',
                                            [
                                                { key: 'code', label: 'รหัสแคมเปญ' },
                                                { key: 'name', label: 'ชื่อแคมเปญ' },
                                            ],
                                            CAMPAIGNS,
                                            item => {
                                                setForm(f => ({ ...f, campaignCode: String(item.code) }));
                                                setLookup(l => ({ ...l, open: false }));
                                            }
                                        )
                                    }
                                    onLookupLocation={() =>
                                        openLookup(
                                            'เลือกสถานที่ส่งสินค้า',
                                            [{ key: 'location', label: 'สถานที่ส่งสินค้า' }],
                                            SHIPPING_LOCATIONS,
                                            item => {
                                                setForm(f => ({ ...f, shippingLocation: String(item.location) }));
                                                setLookup(l => ({ ...l, open: false }));
                                            }
                                        )
                                    }
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-10">
                            <WithdrawalItemsTable
                                withdrawalItems={withdrawalItems}
                                showAddItem={showAddItem}
                                setShowAddItem={setShowAddItem}
                                handleSwapItem={handleSwapItem}
                            />
                        </div>
                    )}
                </main>
                <ScrollToTop />
            </StepFormLayout>

            <WithdrawalInquiryModal
                isOpen={showInquiryModal}
                onClose={() => setShowInquiryModal(false)}
                searchQuery={inquirySearch}
                setSearchQuery={setInquirySearch}
                searchType={inquirySearchType}
                setSearchType={setInquirySearchType}
                records={records}
                onSelect={record => {
                    setForm(f => ({
                        ...f,
                        docNo: record.docNo,
                        date: record.date,
                        customerName: record.customer,
                        fromHistory: true,
                    }));
                    setShowInquiryModal(false);
                }}
            />

            <LookupModal
                open={lookup.open}
                title={lookup.title}
                columns={lookup.columns}
                data={lookup.data}
                onSelect={lookup.onSelect}
                onClose={() => setLookup(l => ({ ...l, open: false }))}
                selectOnRowClick
            />
        </>
    );
};

export default PremiumsWithdrawalPage;
