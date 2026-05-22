/**
 * หน้า "บันทึกใบเบิกสินค้าพรีเมียม / อะไหล่" (Premiums Withdrawal Page)
 * ทำหน้าที่จัดการการเบิกสินค้าพรีเมียมออกจากสต็อกเพื่อส่งมอบให้ลูกค้า (ของแถม) หรือใช้งานภายในหน่วยงาน
 */
import { useState, useRef } from 'react';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { ScrollToTop, StickyFormHeader } from '@/features/stock/components';
import { TbClipboardList } from 'react-icons/tb';

const WITHDRAWAL_RECORDS = [
    { docNo: '01PK-260400265', date: '2026-04-22', customer: 'นางสาว ดวงดาว ดาวค้างฟ้า', total: 0, status: 'สำเร็จ' },
    { docNo: '01PK-260400266', date: '2026-04-23', customer: 'นายสมชาย ใจดี', total: 0, status: 'รอดำเนินการ' }
];

const BRANCHES = [
    { code: '01', name: 'สำนักงานใหญ่' },
    { code: '02', name: 'สาขาเหนือ' }
];

const EMPLOYEES = [
    { code: 'SP137', name: 'แอดมิน' },
    { code: 'SP102', name: 'พนักงานขาย' }
];

const CUSTOMERS = [
    { code: '01ARS0010716', name: 'นางสาว ดวงดาว ดาวค้างฟ้า', phone: '0812345678' },
    { code: '01ARS0010717', name: 'นายสมชาย ใจดี', phone: '0899999999' }
];

const VEHICLES = [
    { tankNo: 'TNK-0001', model: 'Honda Wave 110i' },
    { tankNo: 'TNK-0002', model: 'Yamaha Fazzio' }
];

const CAMPAIGNS = [
    { code: 'CMP-01', name: 'แคมเปญเปิดตัวรุ่นใหม่' },
    { code: 'CMP-02', name: 'แคมเปญส่วนลดหน้าร้อน' }
];

const CONTRACTS = [
    {
        contractNo: 'CTR-2604001',
        freebies: [
            { code: 'GF-001', name: 'หมวกกันน็อก', qty: 1 },
            { code: 'GF-002', name: 'เสื้อกันฝน', qty: 1 }
        ]
    },
    {
        contractNo: 'CTR-2604002',
        freebies: [{ code: 'GF-003', name: 'กุญแจล็อกดิสก์', qty: 1 }]
    }
];

const INQUIRY_RECORDS = [...WITHDRAWAL_RECORDS];

const SALE_TYPES = [
    { code: '01', name: 'ขายสด' },
    { code: '02', name: 'ขายผ่อน' },
];

const SHIPPING_LOCATIONS = [
    { location: 'คลังสินค้ารัชดา (WH1)' },
    { location: 'ส่งที่บ้านลูกค้า' },
];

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

const INITIAL_WITHDRAWAL_ITEMS: WithdrawalItem[] = [];

// Import Modular Components
import WithdrawalHistory from './components/WithdrawalHistory';
import WithdrawalForm from './components/WithdrawalForm';
import WithdrawalSidebar from './components/WithdrawalSidebar';
import WithdrawalItemsTable from './components/WithdrawalItemsTable';
import { GenericLookupModal } from '../shared/components/GenericLookupModal';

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
      stock: uiStock
    };
  });

  const outOfStockItems = items.filter(i => i.bo === 'Y');
  if (outOfStockItems.length > 0) {
    return { 
        status: 'pending' as const, 
        message: 'สินค้าบางรายการไม่มีในสต็อก (ค้างจ่าย B/O)', 
        items 
    };
  }

  return { status: 'completed' as const, message: 'ดึงข้อมูลของแถมสำเร็จ', items };
};

const PremiumsWithdrawalPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [showAddItem, setShowAddItem] = useState(false);
    const [search, setSearch] = useState('');

    const [lookupConfig, setLookupConfig] = useState<{show: boolean, type: string, title: string, data: any[], columns: any[], onSelect: (item: any) => void}>({
        show: false, type: '', title: '', data: [], columns: [], onSelect: () => {}
    });
    const [lookupSearch, setLookupSearch] = useState('');
    const itemsSectionRef = useRef<HTMLDivElement>(null);

    const openLookup = (type: string, title: string, data: any[], columns: any[], onSelect: (item: any) => void) => {
        setLookupSearch('');
        setLookupConfig({ show: true, type, title, data, columns, onSelect });
    };

    // Data State
    const [records] = useState<any[]>(WITHDRAWAL_RECORDS);
    const [form, setForm] = useState({
        saleType: 'retail',
        saleTypeCode: '02',
        docNo: '01PK-260400265',
        date: '2026-04-22',
        branch: '01',
        salePerson: 'SP137',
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
        vatRate: 0.00,
        discountRate: 0.00,
        saleLevel: '2',
        autoInvoice: false,
        contractNo: ''
    });

    const [withdrawalItems, setWithdrawalItems] = useState<WithdrawalItem[]>(INITIAL_WITHDRAWAL_ITEMS);

    // Logic Functions
    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบเบิก': r.docNo,
            'วันที่': r.date,
            'ลูกค้า': r.customer,
            'ยอดรวม': r.total,
            'สถานะ': r.status
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `withdrawal-history.xlsx`);
    };

    const submitWithdrawal = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกใบเบิกสินค้าและตัดสต็อกเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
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
        }).then((res) => {
            if (res.isConfirmed && res.value) {
                const newItems = [...withdrawalItems];
                const targetItem = newItems[index];
                
                if (targetItem) {
                    newItems[index] = {
                        ...targetItem,
                        code: res.value,
                        name: res.value === 'GF-9999' ? 'ของแถมทดแทน (Premium A)' : 'ของแถมทดแทน (Premium B)',
                        bo: 'N',
                        receiveQty: targetItem.orderQty,
                        stock: 99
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
            <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
                <WithdrawalHistory 
                    records={records}
                    search={search}
                    setSearch={setSearch}
                    onNew={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    onExport={exportToExcel}
                    onRowClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                />
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <StickyFormHeader 
                title="บันทึกใบเบิกสินค้า (Picking Slip)"
                icon={TbClipboardList}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ใบเบิกสินค้า', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitWithdrawal}
                onExit={() => setView('list')}
                onNew={() => {}}
                recorderName="SP137 (แอดมิน)"
                recordDate="22 เม.ย. 2569"
                docNo={form.docNo}
                docLabel="เลขที่เอกสารเบิก"
                topOffset="top-[64px]"
            />

            <div className="max-w-[1600px] mx-auto p-10 space-y-10 flex flex-col">
                <div className="flex bg-white p-1.5 rounded-3xl border border-slate-200 shadow-sm w-fit">
                    <button 
                        onClick={() => { setTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className={`px-10 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'info' ? 'bg-gray-950 text-white shadow-lg shadow-orange-500/20' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        ข้อมูลการเบิกสินค้า
                    </button>
                    <button 
                        onClick={() => { 
                            setTab('items');
                            setTimeout(() => {
                                itemsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 50);
                        }}
                        className={`px-10 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'items' ? 'bg-gray-950 text-white shadow-lg shadow-orange-500/20' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        รายการสินค้า ({withdrawalItems.length})
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-10 min-w-0">
                        <WithdrawalForm 
                            form={form}
                            setForm={setForm}
                            handleContractLookup={handleContractLookup}
                            onLookupSaleType={() => openLookup('saleType', 'เลือกประเภทการขาย', SALE_TYPES, [{header: 'รหัส', key: 'code'}, {header: 'ประเภท', key: 'name'}], (item) => { setForm({...form, saleTypeCode: item.code}); setLookupConfig({...lookupConfig, show: false}); })}
                            onLookupBranch={() => openLookup('branch', 'เลือกสาขาที่เบิก', BRANCHES, [{header: 'รหัส', key: 'code'}, {header: 'สาขา', key: 'name'}], (item) => { setForm({...form, branch: item.code}); setLookupConfig({...lookupConfig, show: false}); })}
                            onLookupSalePerson={() => openLookup('salePerson', 'เลือกพนักงานขาย', EMPLOYEES, [{header: 'รหัส', key: 'code'}, {header: 'ชื่อพนักงาน', key: 'name'}], (item) => { setForm({...form, salePerson: item.code}); setLookupConfig({...lookupConfig, show: false}); })}
                            onLookupCustomer={() => openLookup('customer', 'เลือกรหัสลูกค้า', CUSTOMERS, [{header: 'รหัสลูกค้า', key: 'code'}, {header: 'ชื่อลูกค้า', key: 'name'}, {header: 'เบอร์โทร', key: 'phone'}], (item) => { setForm({...form, customerCode: item.code, customerName: item.name}); setLookupConfig({...lookupConfig, show: false}); })}
                            onLookupVehicle={() => openLookup('vehicle', 'เลือกเลขถังรถ', VEHICLES, [{header: 'เลขถังรถ', key: 'tankNo'}, {header: 'รุ่นรถ', key: 'model'}], (item) => { setForm({...form, tankNo: item.tankNo}); setLookupConfig({...lookupConfig, show: false}); })}
                            onLookupCampaign={() => openLookup('campaign', 'เลือกรหัสแคมเปญ', CAMPAIGNS, [{header: 'รหัสแคมเปญ', key: 'code'}, {header: 'ชื่อแคมเปญ', key: 'name'}], (item) => { setForm({...form, campaignCode: item.code}); setLookupConfig({...lookupConfig, show: false}); })}
                            onLookupLocation={() => openLookup('location', 'เลือกสถานที่ส่งสินค้า', SHIPPING_LOCATIONS, [{header: 'สถานที่ส่งสินค้า', key: 'location'}], (item) => { setForm({...form, shippingLocation: item.location}); setLookupConfig({...lookupConfig, show: false}); })}
                        />
                    </div>

                    <div className="lg:col-span-4 min-w-0">
                        <WithdrawalSidebar 
                            form={form}
                            setForm={setForm}
                            onInquiry={() => setShowInquiryModal(true)}
                        />
                    </div>
                </div>

                <div ref={itemsSectionRef} className="scroll-mt-32">
                    <WithdrawalItemsTable 
                        withdrawalItems={withdrawalItems}
                        showAddItem={showAddItem}
                        setShowAddItem={setShowAddItem}
                        handleSwapItem={handleSwapItem}
                    />
                </div>
            </div>

            {showInquiryModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/50 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setShowInquiryModal(false)}
                >
                    <div
                        className="bg-white rounded-[32px] shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-10 py-6 border-b border-slate-100 flex justify-between items-center gap-4">
                            <h3 className="text-lg font-black text-slate-800 tracking-tight">ค้นหาใบเบิกย้อนหลัง</h3>
                            <button
                                type="button"
                                onClick={() => setShowInquiryModal(false)}
                                className="text-2xl leading-none text-slate-300 hover:text-slate-600 px-2"
                                aria-label="ปิด"
                            >
                                ×
                            </button>
                        </div>
                        <div className="p-8 overflow-auto flex-1">
                            <input
                                type="search"
                                value={inquirySearch}
                                onChange={(e) => setInquirySearch(e.target.value)}
                                placeholder="ค้นหาเลขที่เอกสารหรือชื่อลูกค้า..."
                                className="w-full mb-6 px-5 py-4 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-700 outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-50"
                            />
                            <div className="rounded-2xl border border-slate-100 overflow-hidden">
                                <table className="w-full table-fixed">
                                    <thead className="bg-slate-50 text-[11px] font-black uppercase tracking-widest text-slate-400">
                                        <tr>
                                            <th className="px-6 py-4 w-14 text-center">#</th>
                                            <th className="px-6 py-4 text-left">เลขที่</th>
                                            <th className="px-6 py-4 text-left">วันที่</th>
                                            <th className="px-6 py-4 text-left">ลูกค้า</th>
                                            <th className="px-6 py-4 text-right">ยอดรวม</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {INQUIRY_RECORDS.filter(
                                            (r) =>
                                                r.docNo.toLowerCase().includes(inquirySearch.toLowerCase()) ||
                                                r.customer.toLowerCase().includes(inquirySearch.toLowerCase())
                                        ).map((r, index) => (
                                            <tr
                                                key={r.docNo}
                                                className="hover:bg-slate-50 transition-colors cursor-pointer"
                                                onDoubleClick={() => setShowInquiryModal(false)}
                                            >
                                                <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                                <td className="px-6 py-5 font-bold text-slate-800">{r.docNo}</td>
                                                <td className="px-6 py-5 font-medium text-slate-500">{r.date}</td>
                                                <td className="px-6 py-5 font-bold text-slate-800">{r.customer}</td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">
                                                    ฿{r.amount.toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-slate-50/30">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                                {INQUIRY_RECORDS.length} รายการ —{' '}
                                <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อปิด</span>
                            </span>
                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setShowInquiryModal(false)}
                                    className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowInquiryModal(false)}
                                    className="px-12 py-4 bg-orange-100 text-orange-600 rounded-[20px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-orange-200 transition-all active:scale-95 shadow-sm"
                                >
                                    ตกลง
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <GenericLookupModal 
                show={lookupConfig.show}
                onClose={() => setLookupConfig({ ...lookupConfig, show: false })}
                title={lookupConfig.title}
                search={lookupSearch}
                setSearch={setLookupSearch}
                data={lookupConfig.data}
                columns={lookupConfig.columns}
                onSelect={lookupConfig.onSelect}
            />

            {/* Scroll to Top button for Entry view */}
            <ScrollToTop />
        </div>
    );
};

export default PremiumsWithdrawalPage;
