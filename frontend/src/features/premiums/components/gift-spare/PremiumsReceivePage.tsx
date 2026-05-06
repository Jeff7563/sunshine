/**
 * หน้า "บันทึกรับสินค้าของแถม" (Premiums Receiving)
 * ปรับปรุงระบบ Typography ให้อ้างอิงตาม ProductSalesPage
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbSearch, TbPlus,
    TbTruckDelivery, TbUser,
    TbX, TbFileText, TbCalendar,
    TbFolder, TbDownload, TbCheck
} from 'react-icons/tb';
import * as XLSX from 'xlsx';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader } from '../../../stock/components';

const PremiumsReceivePage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [supplierSearch, setSupplierSearch] = useState('');

    // Mock ข้อมูลเจ้าหนี้
    const MOCK_SUPPLIERS = [
        { code: 'P089', name: 'บริษัท ไทยฮอนด้า จำกัด', branch: 'สาขาที่ 0000', tel: '02-648-3000', credit: 30, taxId: '0105536071049' },
        { code: 'P045', name: 'บริษัท เอ.พี. ฮอนด้า จำกัด', branch: 'สำนักงานใหญ่', tel: '02-726-7100', credit: 45, taxId: '0105523000556' },
        { code: 'P112', name: 'บริษัท ฮอนด้า ออโตโมบิล (ประเทศไทย) จำกัด', branch: 'สาขาที่ 0001', tel: '038-490-999', credit: 60, taxId: '0107537002127' },
        { code: 'P033', name: 'บริษัท ไทยซูซูกิ มอเตอร์ จำกัด', branch: 'สำนักงานใหญ่', tel: '02-680-6000', credit: 30, taxId: '0105525001234' },
        { code: 'P077', name: 'บริษัท ยามาฮ่า มอเตอร์ เอเชีย จำกัด', branch: 'สาขาที่ 0000', tel: '02-674-0990', credit: 45, taxId: '0105531007890' },
        { code: 'P155', name: 'ห้างหุ้นส่วนจำกัด พีเอส อะไหล่ยนต์', branch: 'สำนักงานใหญ่', tel: '053-123-456', credit: 15, taxId: '0573542000321' },
    ];

    const filteredSuppliers = MOCK_SUPPLIERS.filter(s =>
        s.code.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        s.name.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        s.taxId.includes(supplierSearch)
    );

    const MOCK_PRODUCTS = [
        { code: '61100-K2J-TH0ZB', name: 'บังโคลนหน้า (Front Fender)', unit: 'ชิ้น' },
        { code: '64330-K58-TC0ZD', name: 'ฝาครอบตัวล่าง (Lower Cover)', unit: 'ชิ้น' },
        { code: '81131-K0G-900ZC', name: 'ฝาครอบถังน้ำมัน (Fuel Tank Cover)', unit: 'ชิ้น' },
        { code: '53205-K2J-T10ZE', name: 'ฝาครอบแฮนด์ตัวบน (Upper Handle Cover)', unit: 'ชิ้น' },
        { code: 'GIFT-001', name: 'หมวกกันน็อค Sunshine V.1', unit: 'ใบ' },
        { code: 'GIFT-002', name: 'เสื้อแจ็คเก็ต Sunshine Racing', unit: 'ตัว' },
    ];

    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: '99IP-260400042', receiveDate: '11/04/2026', supplier: 'บริษัท ไทยฮอนด้า จำกัด', productCode: '61100-K2J-TH0ZB', qty: 20, warehouse: 'RT', status: 'เรียบร้อย' },
        { id: 2, docNo: '99IP-260400041', receiveDate: '10/04/2026', supplier: 'บริษัท เอ.พี. ฮอนด้า จำกัด', productCode: '64330-K58-TC0ZD', qty: 30, warehouse: 'WH1', status: 'เรียบร้อย' },
    ]);
    const [search, setSearch] = useState('');
    const [receiveTab, setReceiveTab] = useState<'receive' | 'items'>('receive');

    // Entry Form States
    const [form, setForm] = useState({
        branch: 'RT',
        poNo: '',
        employee: 'SP137',
        deliveryNote: '2604027714',
        invoiceNo: '2604027714-SS',
        credit: 0,
        discountPercent: 0,
        receiveDate: '2026-04-11',
        supplierCode: 'P089',
        supplierName: 'บริษัท ไทยฮอนด้า จำกัด (สาขาที่ 0000)',
        refDoc: '',
        deliveryDate: '2026-04-11',
        invoiceDate: '2026-04-09',
        invoiceReceivedDate: '2026-04-11',
        dueDate: '2026-04-11',
        vatRate: 7.00,
        receiveNo: '99IP-260400042',
        paymentType: 'credit', // cash | credit
        vatType: 'exclude', // include | exclude
        discountItemBaht: true,
        remark: ''
    });

    const [items, setItems] = useState<any[]>([]);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [showItemModal, setShowItemModal] = useState(false);
    const [showProductLookup, setShowProductLookup] = useState(false);
    const [productSearch, setProductSearch] = useState('');

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบรับ': r.docNo,
            'วันที่รับ': r.receiveDate,
            'ผู้จำหน่าย': r.supplier,
            'รหัสสินค้า': r.productCode,
            'จำนวน': r.qty,
            'คลัง': r.warehouse
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `receive-history.xlsx`);
    };

    const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target?.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            if (!wsname) return;
            const ws = wb.Sheets[wsname];
            if (!ws) return;
            const data: any[] = XLSX.utils.sheet_to_json(ws);

            const newItems = data.map((row, idx) => ({
                id: Date.now() + idx,
                productCode: row['รหัสสินค้า'] || row['Product Code'] || '',
                productName: row['ชื่อสินค้า'] || row['Product Name'] || '',
                qty: Number(row['จำนวน'] || row['Qty'] || 0),
                unitPrice: Number(row['ราคาต่อหน่วย'] || row['Price'] || 0),
                totalPrice: Number(row['จำนวน'] || 0) * Number(row['ราคาต่อหน่วย'] || 0),
                warehouse: row['คลัง'] || row['Warehouse'] || 'RT'
            }));

            setItems([...items, ...newItems]);
            void Swal.fire('สำเร็จ', `นำเข้าข้อมูลสำเร็จ ${newItems.length} รายการ`, 'success');
        };
        reader.readAsBinaryString(file);
    };

    const handleEditItem = (item: any) => {
        setEditingItem(item);
        setShowItemModal(true);
    };

    const handleDeleteItem = (id: number) => {
        setItems(items.filter(it => it.id !== id));
    };

    const handleSaveItem = (item: any) => {
        if (editingItem) {
            setItems(items.map(it => it.id === item.id ? item : it));
        } else {
            setItems([...items, { ...item, id: Date.now() }]);
        }
        setShowItemModal(false);
        setEditingItem(null);
    };

    const handleNewTransaction = () => {
        setForm({
            branch: '', poNo: '', employee: '', deliveryNote: '', invoiceNo: '', credit: 0,
            discountPercent: 0, receiveDate: new Date().toISOString().split('T')[0] || '',
            supplierCode: '', supplierName: '', refDoc: '', deliveryDate: '', invoiceDate: '',
            invoiceReceivedDate: '', dueDate: '', vatRate: 7.00,
            receiveNo: `RCV-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
            paymentType: 'credit', vatType: 'exclude', discountItemBaht: false, remark: ''
        });
        setItems([]);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submitReceive = () => {
        if (items.length === 0) {
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล', 
            html: `คุณกำลังบันทึกรายการรับสินค้าจำนวน <span class="text-orange-600 font-bold">${items.length}</span> รายการ<br/>มูลค่ารวม <span class="text-orange-600 font-bold">฿${items.reduce((sum, it) => sum + it.totalPrice, 0).toLocaleString()}</span>`,
            icon: 'question', 
            showCancelButton: true,
            confirmButtonColor: '#ea580c', confirmButtonText: 'ยืนยัน', cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                const newRecord = {
                    id: Date.now(),
                    docNo: form.receiveNo,
                    receiveDate: form.receiveDate,
                    supplier: form.supplierName,
                    productCode: items[0]?.productCode || '-',
                    qty: items.reduce((sum, it) => sum + it.qty, 0),
                    warehouse: form.branch,
                    status: 'เรียบร้อย'
                };
                
                setRecords([newRecord, ...records]);
                void Swal.fire('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const handleDeleteRecord = (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        void Swal.fire({
            title: 'ยืนยันการลบข้อมูล',
            text: 'คุณต้องการลบข้อมูลการรับสินค้านี้ใช่หรือไม่? (การกระทำนี้ไม่สามารถย้อนกลับได้)',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบข้อมูล',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                setRecords(records.filter(r => r.id !== id));
                void Swal.fire('ลบแล้ว', 'ลบข้อมูลเรียบร้อยแล้ว', 'success');
            }
        });
    };

    const loadRecordIntoForm = (record: any) => {
        setForm({
            ...form,
            receiveNo: record.docNo || record.receiveNo,
            receiveDate: record.receiveDate,
            supplierName: record.supplier || record.supplierName,
            branch: record.warehouse
        });
        // Mocking items loading
        setItems([
            { id: Date.now(), productCode: record.productCode || 'PRD-001', productName: 'สินค้าตัวอย่างที่ดึงจากประวัติ', qty: record.qty || 10, unitPrice: 150, totalPrice: (record.qty || 10) * 150, warehouse: record.warehouse || 'RT' }
        ]);
        setView('entry');
        setShowInquiryModal(false);
    };

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Header Section Standard V4 */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbTruckDelivery} 
                            title="บันทึกรับสินค้าเข้าสต็อก" 
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'รับสินค้าเข้าสต็อก', active: true }
                            ]} 
                        />
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button 
                                onClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-bold hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                            >
                                <TbPlus size={20} /> รับสินค้าใหม่
                            </button>
                            <button 
                                onClick={exportToExcel} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-white border border-slate-200 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95"
                            >
                                <TbDownload size={20} /> Export
                            </button>
                        </div>
                    </div>

                    {/* History Table Standard V4 */}
                    <DashboardMainTable 
                        title="รายการประวัติการรับสินค้า"
                        subtitle="Recent Premiums Receiving History"
                        icon={TbFileText}
                        data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.supplier.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { 
                                header: 'เลขที่ใบรับ', 
                                key: 'docNo', 
                                className: 'text-orange-600 font-bold group-hover:underline',
                                width: '180px'
                            },
                            { header: 'วันที่รับ', key: 'receiveDate', width: '140px' },
                            { header: 'ผู้จำหน่าย', key: 'supplier' },
                            { header: 'จำนวน', key: 'qty', align: 'right', className: 'font-bold text-slate-900' },
                            { 
                                header: 'คลัง', 
                                render: (item: any) => (
                                    <span className="px-3 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-100 uppercase">
                                        {item.warehouse}
                                    </span>
                                ),
                                align: 'center'
                            },
                            { 
                                header: 'สถานะ', 
                                render: (item: any) => (
                                    <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${item.status === 'เรียบร้อย' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                        {item.status}
                                    </span>
                                ),
                                align: 'center'
                            },
                            {
                                header: 'จัดการ',
                                render: (item: any) => (
                                    <button 
                                        onClick={(e) => handleDeleteRecord(item.id, e)}
                                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                                    >
                                        <TbX size={18} />
                                    </button>
                                ),
                                align: 'center',
                                width: '80px'
                            }
                        ]}
                        headerActions={
                            <div className="relative w-full md:w-96">
                                <SearchBar 
                                    value={search}
                                    onChange={(val) => setSearch(val)}
                                    placeholder="ค้นหาเลขที่ใบรับ, ชื่อผู้จำหน่าย..."
                                />
                            </div>
                        }
                        onRowClick={(record) => { 
                            setForm({
                                ...form,
                                receiveNo: record.docNo,
                                receiveDate: record.receiveDate,
                                supplierName: record.supplier,
                                branch: record.warehouse
                            });
                            // Mock items for historical records
                            setItems([
                                { id: 1, productCode: record.productCode, productName: 'สินค้าตัวอย่างจากการแก้ไข', qty: record.qty, unitPrice: 100, totalPrice: record.qty * 100, warehouse: record.warehouse }
                            ]);
                            setView('entry'); 
                            window.scrollTo({ top: 0, behavior: 'smooth' }); 
                        }}
                    />
                </div>
                <ScrollToTop />
            </div>
        );
    }

    // --- VIEW: ENTRY ---
    return (
        <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
            {/* 📍 Sticky Header Standard V4 */}
            <StickyFormHeader 
                title="บันทึกรับสินค้าเข้าสต็อก"
                icon={TbTruckDelivery}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'รับสินค้าเข้าสต็อก', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitReceive}
                onExit={() => setView('list')}
                onNew={handleNewTransaction}
                onInquiry={() => setShowInquiryModal(true)}
                recorderName="SP137 (แอดมิน)"
                recordDate="30 เม.ย. 2569 07:00"
                docNo={form.receiveNo}
                docLabel="เลขที่เอกสารรับ"
                topOffset="top-[64px]"
            />

            <div className="max-w-[1600px] mx-auto p-10 space-y-10">

            {/* Navigation Tabs */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                <button 
                    onClick={() => {
                        setReceiveTab('receive');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${receiveTab === 'receive' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbTruckDelivery size={20} /> รับสินค้าเข้าสต็อก
                </button>
                <button 
                    onClick={() => {
                        setReceiveTab('items');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${receiveTab === 'items' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbFileText size={20} /> รายการสินค้า
                </button>
            </div>

            <div className="max-w-[1600px] mx-auto px-10 mt-10">
                {receiveTab === 'receive' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        
                        {/* Left & Middle Column (Card 1) */}
                        <div className="lg:col-span-8 bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                <TbTruckDelivery size={140} />
                            </div>

                            <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                    <TbTruckDelivery size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารรับสินค้า</h2>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Header Information & Vendor Data</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                {/* Form Row Helper Pattern */}
                                {[
                                    { label: 'สาขาที่รับสินค้า', val: form.branch, key: 'branch', icon: TbFolder, readonly: false },
                                    { label: 'เลขที่ P/O', val: form.poNo, key: 'poNo', icon: TbFolder, readonly: false },
                                    { label: 'พนักงานรับ', val: form.employee, key: 'employee', icon: TbFolder, readonly: false },
                                    { label: 'เลขที่ใบส่งของ', val: form.deliveryNote, key: 'deliveryNote', icon: null, readonly: false },
                                    { label: 'เลขที่ใบกำกับ', val: form.invoiceNo, key: 'invoiceNo', icon: null, readonly: false },
                                    { label: 'เครดิต (วัน)', val: form.credit, key: 'credit', icon: null, readonly: false, type: 'number' },
                                    { label: '% ส่วนลด', val: form.discountPercent, key: 'discountPercent', icon: null, readonly: false, type: 'number' },
                                    { label: 'วันที่รับสินค้า', val: form.receiveDate, key: 'receiveDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'รหัสเจ้าหนี้', val: form.supplierCode, key: 'supplierCode', icon: TbFolder, readonly: false, action: true },
                                    { label: 'บริษัท', val: form.supplierName, key: 'supplierName', icon: null, readonly: true },
                                    { label: 'เอกสารอ้างอิง', val: form.refDoc, key: 'refDoc', icon: null, readonly: false },
                                    { label: 'วันที่ส่งของ', val: form.deliveryDate, key: 'deliveryDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'วันที่ใบกำกับ', val: form.invoiceDate, key: 'invoiceDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'วันที่รับใบกำกับ', val: form.invoiceReceivedDate, key: 'invoiceReceivedDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'วัน DUE', val: form.dueDate, key: 'dueDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'อัตราภาษี', val: form.vatRate, key: 'vatRate', icon: null, readonly: false, type: 'number' },
                                ].map((field, i) => (
                                    <div key={i} className="flex flex-col md:flex-row md:items-center gap-3 group">
                                        <label className="text-sm font-bold text-slate-600 md:w-36 shrink-0">{field.label}</label>
                                        <div className="flex-1 flex">
                                            <input 
                                                type={field.type || 'text'}
                                                value={field.val} 
                                                readOnly={field.readonly}
                                                onChange={(e) => setForm({...form, [field.key]: e.target.value})} 
                                                className={`w-full px-4 py-2.5 text-sm font-bold outline-none transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden ${field.icon ? (field.readonly ? 'rounded-l-xl border border-r-0 bg-slate-50 text-slate-500 border-slate-100 border-dashed' : 'rounded-l-xl border border-r-0 border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-slate-800 shadow-sm') : (field.readonly ? 'rounded-xl bg-slate-50 text-slate-500 border border-slate-100 border-dashed' : 'rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-slate-800 shadow-sm')}`}
                                            />
                                            {field.icon && (
                                                <button 
                                                    onClick={field.action ? () => { setSupplierSearch(''); setShowSupplierModal(true); } : undefined}
                                                    className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95 shrink-0"
                                                >
                                                    <field.icon size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Column (Card 2) */}
                        <div className="lg:col-span-4 flex flex-col gap-8">
                            <div className="bg-[#fffbf2] border border-orange-200 shadow-xl shadow-orange-100/50 rounded-[32px] p-10 flex flex-col space-y-10 relative">
                                <div className="absolute top-0 right-0 p-6 text-orange-200/40 pointer-events-none">
                                    <TbFileText size={100} />
                                </div>

                                <div className="space-y-2 pb-6 border-b border-orange-200/60 relative z-10">
                                    <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">เลขที่เอกสารรับ</p>
                                    <p className="text-3xl font-bold text-orange-600 tracking-tight leading-none">{form.receiveNo}</p>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block flex items-center gap-2">
                                        <TbUser size={14} /> ประเภทการชำระ
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-100/60 rounded-2xl border border-orange-200/60">
                                        <button 
                                            onClick={() => setForm({...form, paymentType: 'cash'})}
                                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'cash' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                        >
                                            เงินสด
                                        </button>
                                        <button 
                                            onClick={() => setForm({...form, paymentType: 'credit'})}
                                            className={`py-3 rounded-xl text-xs font-bold transition-all ${form.paymentType === 'credit' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                        >
                                            เครดิต
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block flex items-center gap-2">
                                        <TbCalendar size={14} /> ป้อนจำนวนเงินแบบ
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-100/60 rounded-2xl border border-orange-200/60">
                                        <button 
                                            onClick={() => setForm({...form, vatType: 'include'})}
                                            className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'include' ? 'bg-orange-600 text-white shadow-md shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                        >
                                            รวม VAT
                                        </button>
                                        <button 
                                            onClick={() => setForm({...form, vatType: 'exclude'})}
                                            className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'exclude' ? 'bg-orange-600 text-white shadow-md shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                        >
                                            แยก VAT
                                        </button>
                                    </div>
                                </div>


                                <div className="space-y-3 relative z-10">
                                    <label className="text-[10px] font-bold text-orange-400 uppercase tracking-wider block flex items-center gap-2">
                                        <TbFileText size={14} /> หมายเหตุเพิ่มเติม
                                    </label>
                                    <textarea 
                                        value={form.remark} 
                                        onChange={(e) => setForm({...form, remark: e.target.value})} 
                                        className="w-full h-36 px-5 py-4 bg-white border border-orange-200 rounded-3xl text-sm font-bold text-slate-600 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-400 transition-all resize-none shadow-inner"
                                        placeholder="ระบุข้อความ..."
                                    />
                                </div>
                                
                                <button onClick={() => { setSupplierSearch(''); setShowSupplierModal(true); }} className="w-full py-4 bg-orange-50 text-orange-600 border border-orange-200 rounded-2xl text-sm font-bold hover:bg-orange-100 transition-all shadow-sm flex items-center justify-center gap-3 active:scale-95 relative z-10">
                                    <TbFolder size={20} /> ค้นหาเจ้าหนี้ / ผู้จำหน่าย
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Items Actions Bar */}
                        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shadow-inner">
                                    <TbFileText size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 tracking-tight">รายการสินค้าในใบรับ</h3>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider italic">Items Management & Excel Import</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <label className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm cursor-pointer active:scale-95">
                                    <TbDownload size={18} />
                                    <span>Import Excel</span>
                                    <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleImportExcel} />
                                </label>
                                <button 
                                    onClick={() => { setEditingItem(null); setShowItemModal(true); }}
                                    className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-100 active:scale-95"
                                >
                                    <TbPlus size={18} /> เพิ่มรายการสินค้า
                                </button>
                            </div>
                        </div>

                        {/* Items Table */}
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                    <tr>
                                        <th className="px-8 py-6 w-20">ลำดับ</th>
                                        <th className="px-6 py-6">รหัสสินค้า</th>
                                        <th className="px-6 py-6">ชื่อรายการสินค้า</th>
                                        <th className="px-6 py-6 text-right">จำนวน</th>
                                        <th className="px-6 py-6 text-right">ราคาต่อหน่วย</th>
                                        <th className="px-6 py-6 text-right">รวมเงิน</th>
                                        <th className="px-6 py-6 text-center">คลัง</th>
                                        <th className="px-8 py-6 text-center">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                    {items.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="px-8 py-24 text-center">
                                                <div className="flex flex-col items-center gap-4 opacity-30">
                                                    <TbFileText size={80} />
                                                    <p className="text-lg">ยังไม่มีรายการสินค้าในใบรับนี้</p>
                                                    <p className="text-xs italic uppercase">กรุณากดเพิ่มรายการสินค้าหรือนำเข้าจาก Excel</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        items.map((item, idx) => (
                                            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                                                <td className="px-8 py-5 text-slate-400">{idx + 1}</td>
                                                <td className="px-6 py-5 text-orange-600 font-bold">{item.productCode}</td>
                                                <td className="px-6 py-5 text-slate-800">{item.productName}</td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">{item.qty.toLocaleString()}</td>
                                                <td className="px-6 py-5 text-right text-slate-500">฿{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                <td className="px-6 py-5 text-right font-black text-orange-600">฿{item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                                <td className="px-6 py-5 text-center">
                                                    <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-200">
                                                        {item.warehouse}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-5 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button 
                                                            onClick={() => handleEditItem(item)}
                                                            className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-orange-600 hover:border-orange-200 rounded-xl transition-all shadow-sm active:scale-90"
                                                        >
                                                            <TbFileText size={18} />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteItem(item.id)}
                                                            className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm active:scale-90"
                                                        >
                                                            <TbX size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                                {items.length > 0 && (
                                    <tfoot className="bg-slate-50/50 border-t border-slate-100">
                                        <tr className="font-black text-slate-800">
                                            <td colSpan={3} className="px-8 py-6 text-right uppercase tracking-widest text-xs text-slate-400">ยอดรวมทั้งสิ้น</td>
                                            <td className="px-6 py-6 text-right text-lg">{items.reduce((sum, it) => sum + it.qty, 0).toLocaleString()}</td>
                                            <td className="px-6 py-6"></td>
                                            <td className="px-6 py-6 text-right text-xl text-orange-600">฿{items.reduce((sum, it) => sum + it.totalPrice, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                            <td colSpan={2}></td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>

            {/* Modal Components (Typography Update) */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-6xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-2xl font-bold text-slate-800 tracking-tight">สอบถามใบรับรถเข้าสต็อก</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Stock Receiving Query System</p>
                            </div>
                            <button onClick={() => setShowInquiryModal(false)} className="p-3 bg-white text-slate-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-slate-200">
                                <TbX size={24} />
                            </button>
                        </div>

                        <div className="p-10 bg-white space-y-8">
                            <div className="flex flex-col md:flex-row items-center gap-6 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">ค้นหาจาก</span>
                                    <select className="h-12 px-5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[180px]">
                                        <option>เลขที่ใบรับ</option>
                                        <option>วันที่รับ</option>
                                        <option>ผู้จำหน่าย</option>
                                        <option>เลขตัวถัง</option>
                                    </select>
                                </div>
                                <div className="flex-1 relative">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input 
                                        className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                        placeholder="พิมพ์คำค้นหา..." 
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                </div>
                                <button className="h-12 px-10 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3">
                                    <TbSearch size={20} /> ค้นหา
                                </button>
                            </div>

                            <div className="border border-slate-100 rounded-[32px] overflow-hidden shadow-sm">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                        <tr>
                                            <th className="px-6 py-5">เลขที่ใบรับ</th>
                                            <th className="px-6 py-5">วันที่รับ</th>
                                            <th className="px-6 py-5">ผู้จำหน่าย</th>
                                            <th className="px-6 py-5 text-right">จำนวน</th>
                                            <th className="px-6 py-5 text-center">สถานะ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700">
                                        {records.filter(r => 
                                            r.docNo.toLowerCase().includes(search.toLowerCase()) || 
                                            r.supplier.toLowerCase().includes(search.toLowerCase())
                                        ).map((r, index) => (
                                            <tr 
                                                key={index} 
                                                className="hover:bg-orange-50/50 border-b border-slate-50 transition-colors cursor-pointer group" 
                                                onDoubleClick={() => loadRecordIntoForm(r)}
                                            >
                                                <td className="px-6 py-5 font-bold text-orange-600 group-hover:underline">{r.receiveNo || r.docNo}</td>
                                                <td className="px-6 py-5 text-slate-500">{r.receiveDate}</td>
                                                <td className="px-6 py-5 text-slate-800">{r.supplier || r.supplierName}</td>
                                                <td className="px-6 py-5 text-right font-bold text-slate-900">{r.qty}</td>
                                                <td className="px-6 py-5 text-center">
                                                    <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${r.status === 'เรียบร้อย' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                                        {r.status || 'รอดำเนินการ'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-center pt-4">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    {records.length} รายการ — <span className="text-orange-500 italic underline">Double Click เพื่อเลือก</span>
                                </span>
                                <div className="flex gap-4">
                                    <button onClick={() => setShowInquiryModal(false)} className="px-8 py-3 text-sm font-bold text-slate-400 hover:text-slate-800 transition-all uppercase tracking-wider">ยกเลิก</button>
                                    <button disabled className="px-12 py-3 bg-slate-100 text-slate-300 rounded-2xl text-sm font-bold cursor-not-allowed uppercase tracking-wider">ตกลงเลือก</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Supplier Search Modal */}
            {showSupplierModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowSupplierModal(false)} />
                    <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
                        {/* Dark Header */}
                        <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-orange-500/40">
                                    <TbFolder size={22} className="text-orange-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white tracking-tight">เลือกเจ้าหนี้</h3>
                                    <p className="text-[11px] text-slate-400 mt-0.5">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</p>
                                </div>
                            </div>
                            <button onClick={() => setShowSupplierModal(false)} className="text-slate-400 hover:text-white transition-colors p-1">
                                <TbX size={22} />
                            </button>
                        </div>
                        {/* Orange top-border line */}
                        <div className="h-[3px] bg-orange-500" />

                        {/* Search Row */}
                        <div className="flex items-center gap-4 px-8 py-5 border-b border-slate-100">
                            <span className="text-sm font-bold text-slate-500 shrink-0">ค้นหาตาม</span>
                            <select className="h-10 px-4 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 shadow-sm min-w-[160px]">
                                <option>รหัสเจ้าหนี้</option>
                                <option>ชื่อบริษัท</option>
                                <option>เลขประจำตัวผู้เสียภาษี</option>
                            </select>
                            <div className="flex-1 relative">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    autoFocus
                                    type="text"
                                    value={supplierSearch}
                                    onChange={(e) => setSupplierSearch(e.target.value)}
                                    placeholder="พิมพ์คำค้นหา..."
                                    className="w-full pl-10 pr-4 py-2.5 bg-orange-50 border border-orange-200 rounded-lg text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all placeholder:text-slate-300"
                                />
                            </div>
                            <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
                                <TbSearch size={16} /> ค้นหา
                            </button>
                        </div>

                        {/* Table */}
                        <div className="overflow-auto max-h-[380px]">
                            <table className="w-full text-left">
                                <thead className="bg-white text-sm font-bold text-slate-600 sticky top-0 z-10 border-b border-slate-100">
                                    <tr>
                                        <th className="px-8 py-4 w-20">ลำดับ</th>
                                        <th className="px-6 py-4 bg-orange-50 text-orange-600">รหัสเจ้าหนี้</th>
                                        <th className="px-6 py-4">ชื่อบริษัทเจ้าหนี้</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-sm text-slate-700">
                                    {filteredSuppliers.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className="px-8 py-20 text-center text-slate-300 italic">ไม่พบข้อมูลเจ้าหนี้</td>
                                        </tr>
                                    ) : filteredSuppliers.map((s, index) => (
                                        <tr
                                            key={s.code}
                                            className="hover:bg-orange-50/40 cursor-pointer transition-all group"
                                            onDoubleClick={() => {
                                                setForm(f => ({ ...f, supplierCode: s.code, supplierName: `${s.name} (${s.branch})` }));
                                                setShowSupplierModal(false);
                                            }}
                                        >
                                            <td className="px-8 py-4 text-slate-400">{index + 1}</td>
                                            <td className="px-6 py-4 bg-orange-50/30 font-bold text-slate-700 group-hover:text-orange-600">{s.code}</td>
                                            <td className="px-6 py-4 font-bold text-slate-800">{s.name}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-between items-center px-8 py-5 border-t border-slate-100 bg-slate-50/50">
                            <span className="text-xs font-bold text-slate-400">
                                {filteredSuppliers.length} รายการ — <span className="text-slate-500">ดับเบิลคลิกเพื่อเลือก</span>
                            </span>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowSupplierModal(false)}
                                    className="px-6 py-2.5 bg-white border border-slate-200 text-slate-500 rounded-lg text-sm font-bold hover:bg-slate-100 transition-all"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    disabled
                                    className="px-8 py-2.5 bg-orange-200 text-orange-400 rounded-lg text-sm font-bold cursor-not-allowed"
                                >
                                    ตกลง
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Item Editor Modal */}
            {showItemModal && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowItemModal(false)} />
                    <div className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
                                    <TbPlus size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-800 tracking-tight">
                                        {editingItem ? 'แก้ไขรายการสินค้า' : 'เพิ่มรายการสินค้าใหม่'}
                                    </h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">
                                        Product Item Details & Pricing
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setShowItemModal(false)} className="p-3 bg-white text-slate-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-slate-200">
                                <TbX size={24} />
                            </button>
                        </div>

                        <div className="p-12 space-y-8 bg-white">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2.5">
                                    <label className="text-sm font-bold text-slate-600 ml-1">รหัสสินค้า</label>
                                    <div className="flex">
                                        <input 
                                            type="text"
                                            className="flex-1 px-6 py-3.5 bg-slate-50 border border-slate-200 rounded-l-2xl text-sm font-black text-slate-800 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-inner"
                                            placeholder="ระบุรหัสสินค้า..."
                                            defaultValue={editingItem?.productCode || ''}
                                            id="item_product_code"
                                        />
                                        <button 
                                            onClick={() => { setProductSearch(''); setShowProductLookup(true); }}
                                            className="px-4 bg-orange-500 text-white rounded-r-2xl hover:bg-orange-600 transition-all shadow-sm"
                                        >
                                            <TbSearch size={20} />
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2.5">
                                    <label className="text-sm font-bold text-slate-600 ml-1">คลังสินค้า</label>
                                    <input 
                                        type="text"
                                        className="w-full px-6 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black text-slate-800 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-inner"
                                        placeholder="ระบุรหัสคลัง..."
                                        defaultValue={editingItem?.warehouse || form.branch}
                                        id="item_warehouse"
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-2.5">
                                    <label className="text-sm font-bold text-slate-600 ml-1">ชื่อรายการสินค้า</label>
                                    <input 
                                        type="text"
                                        className="w-full px-6 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black text-slate-800 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-inner"
                                        placeholder="ระบุชื่อสินค้าอะไหล่ หรือ ของแถม..."
                                        defaultValue={editingItem?.productName || ''}
                                        id="item_product_name"
                                    />
                                </div>
                                <div className="space-y-2.5">
                                    <label className="text-sm font-bold text-slate-600 ml-1">จำนวนรับ</label>
                                    <input 
                                        type="number"
                                        className="w-full px-6 py-3.5 bg-white border-2 border-slate-200 rounded-2xl text-lg font-black text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm"
                                        defaultValue={editingItem?.qty || 0}
                                        id="item_qty"
                                    />
                                </div>
                                <div className="space-y-2.5">
                                    <label className="text-sm font-bold text-slate-600 ml-1">ราคาต่อหน่วย (฿)</label>
                                    <input 
                                        type="number"
                                        className="w-full px-6 py-3.5 bg-white border-2 border-slate-200 rounded-2xl text-lg font-black text-orange-600 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm"
                                        defaultValue={editingItem?.unitPrice || 0}
                                        id="item_unit_price"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button 
                                    onClick={() => setShowItemModal(false)}
                                    className="flex-1 py-4 bg-white border border-slate-200 text-slate-500 rounded-[2rem] font-bold text-sm hover:bg-slate-50 transition-all active:scale-95 uppercase tracking-widest"
                                >
                                    ยกเลิก
                                </button>
                                <button 
                                    onClick={() => {
                                        const code = (document.getElementById('item_product_code') as HTMLInputElement).value;
                                        const name = (document.getElementById('item_product_name') as HTMLInputElement).value;
                                        const qty = Number((document.getElementById('item_qty') as HTMLInputElement).value);
                                        const price = Number((document.getElementById('item_unit_price') as HTMLInputElement).value);
                                        const wh = (document.getElementById('item_warehouse') as HTMLInputElement).value;

                                        handleSaveItem({
                                            id: editingItem?.id,
                                            productCode: code,
                                            productName: name,
                                            qty: qty,
                                            unitPrice: price,
                                            totalPrice: qty * price,
                                            warehouse: wh
                                        });
                                    }}
                                    className="flex-1 py-4 bg-orange-600 text-white rounded-[2rem] font-black text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 uppercase tracking-widest flex items-center justify-center gap-2"
                                >
                                    <TbCheck size={20} /> บันทึกรายการ
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Product Lookup Modal */}
            {showProductLookup && (
                <div className="fixed inset-0 z-[130] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowProductLookup(false)} />
                    <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
                        <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-orange-500/40">
                                    <TbFolder size={22} className="text-orange-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white tracking-tight">เลือกรายการสินค้า</h3>
                                    <p className="text-[11px] text-slate-400 mt-0.5">ค้นหารหัสสินค้าหรือชื่อสินค้าที่ต้องการ</p>
                                </div>
                            </div>
                            <button onClick={() => setShowProductLookup(false)} className="text-slate-400 hover:text-white transition-colors p-1">
                                <TbX size={22} />
                            </button>
                        </div>
                        <div className="h-[3px] bg-orange-500" />

                        <div className="p-8 space-y-6">
                            <div className="relative">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input
                                    autoFocus
                                    type="text"
                                    value={productSearch}
                                    onChange={(e) => setProductSearch(e.target.value)}
                                    placeholder="พิมพ์รหัสหรือชื่อสินค้า..."
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-inner"
                                />
                            </div>

                            <div className="border border-slate-100 rounded-2xl overflow-hidden max-h-[350px] overflow-y-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                                        <tr>
                                            <th className="px-6 py-4">รหัสสินค้า</th>
                                            <th className="px-6 py-4">ชื่อสินค้า</th>
                                            <th className="px-6 py-4">หน่วย</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold divide-y divide-slate-50">
                                        {MOCK_PRODUCTS.filter(p => p.code.toLowerCase().includes(productSearch.toLowerCase()) || p.name.toLowerCase().includes(productSearch.toLowerCase())).map((p) => (
                                            <tr 
                                                key={p.code} 
                                                className="hover:bg-orange-50/50 cursor-pointer transition-colors group"
                                                onDoubleClick={() => {
                                                    const codeInput = document.getElementById('item_product_code') as HTMLInputElement;
                                                    const nameInput = document.getElementById('item_product_name') as HTMLInputElement;
                                                    if (codeInput) codeInput.value = p.code;
                                                    if (nameInput) nameInput.value = p.name;
                                                    setShowProductLookup(false);
                                                }}
                                            >
                                                <td className="px-6 py-4 text-orange-600">{p.code}</td>
                                                <td className="px-6 py-4 text-slate-700">{p.name}</td>
                                                <td className="px-6 py-4 text-slate-400 text-xs">{p.unit}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="flex justify-between items-center px-8 py-5 border-t border-slate-100 bg-slate-50/50">
                            <span className="text-xs font-bold text-slate-400">ดับเบิลคลิกเพื่อเลือกรายการ</span>
                            <button onClick={() => setShowProductLookup(false)} className="px-8 py-2 bg-white border border-slate-200 text-slate-500 rounded-lg text-xs font-bold hover:bg-slate-50 transition-all">ปิด</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PremiumsReceivePage;
