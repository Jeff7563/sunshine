/**
 * หน้า "บันทึกรับสินค้าพรีเมียม / อะไหล่" (Premiums Receive Page)
 * ทำหน้าที่จัดการการรับสินค้าเข้าสต๊อกพรีเมียมและอะไหล่จากผู้จัดจำหน่ายหรือสำนักงานใหญ่
 * คุณสมบัติหลัก:
 * 1. ระบบบันทึกรายการรับเข้า (Goods Receiving) พร้อมระบุเลขที่ใบรับและใบส่งของ
 * 2. รองรับการนำเข้าข้อมูลรายการสินค้าผ่านไฟล์ Excel (Import Excel)
 * 3. ระบบค้นหาและเลือกผู้จัดจำหน่าย (Vendor Selector) และคลังสินค้าปลายทาง
 * 4. จัดการรายการสินค้าย่อย (Receive Items) พร้อมคำนวณยอดรวมจำนวนและมูลค่าอัตโนมัติ
 * 5. ฟังก์ชันสอบถามประวัติการรับเข้า (Inquiry) และการพิมพ์ใบสำคัญรับสินค้า
 */
import { useState, useCallback } from 'react';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';

// Sub-components
import ReceiveList from './ReceiveList';
import ReceiveForm from './ReceiveForm';
import {
    ReceiveInquiryModal,
    SupplierModal,
    WarehouseModal,
    ProductLookupModal,
    ItemModal,
    BranchModal,
    EmployeeModal,
    POModal,
    ReceiveReviewModal
} from './ReceiveModals';

// Constants & uis
import {
    SUPPLIERS_UI_ONLY,
    PRODUCTS_UI_ONLY,
    WAREHOUSES_UI_ONLY,
    INITIAL_FORM,
    BRANCHES_UI_ONLY,
    EMPLOYEES_UI_ONLY
} from './constants';

// Region API Hooks
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';
import { useEmployee } from '@/features/parameters/setup-organization/employees';
import { useVendorCompany } from '@/regionAPI';

const PremiumsReceivePage = () => {
    // API Data
    const { data: apiBranches } = useOgBranch();
    const { data: apiEmployees } = useEmployee();
    const { data: apiVendors } = useVendorCompany();

    // Navigation & View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [receiveTab, setReceiveTab] = useState<'receive' | 'items'>('receive');

    // Modal States
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showWarehouseModal, setShowWarehouseModal] = useState(false);
    const [showProductLookup, setShowProductLookup] = useState(false);
    const [showItemModal, setShowItemModal] = useState(false);
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [showPOModal, setShowPOModal] = useState(false);

    // Search States
    const [search, setSearch] = useState('');
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [supplierSearch, setSupplierSearch] = useState('');
    const [warehouseSearch, setWarehouseSearch] = useState('');
    const [productSearch, setProductSearch] = useState('');
    const [branchSearch, setBranchSearch] = useState('');
    const [employeeSearch, setEmployeeSearch] = useState('');
    const [poSearch, setPOSearch] = useState('');

    // Data States
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: '99IP-260400042', receiveDate: '11/04/2026', supplier: 'บริษัท ไทยฮอนด้า จำกัด', productCode: '61100-K2J-TH0ZB', qty: 20, warehouse: 'RT', status: 'เรียบร้อย', recordedBy: 'SP137 (แอดมิน)', recordedAt: '11/04/2026 09:30' },
        { id: 2, docNo: '99IP-260400041', receiveDate: '10/04/2026', supplier: 'บริษัท เอ.พี. ฮอนด้า จำกัด', productCode: '64330-K58-TC0ZD', qty: 30, warehouse: 'WH1', status: 'เรียบร้อย', recordedBy: 'SP044 (เจ้าหน้าที่)', recordedAt: '10/04/2026 14:15' },
    ]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState(INITIAL_FORM);
    const [items, setItems] = useState<any[]>([]);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [pendingLineProduct, setPendingLineProduct] = useState<{ productCode: string; productName: string } | null>(null);

    const clearPendingLineProduct = useCallback(() => setPendingLineProduct(null), []);
    const filteredSuppliers = (apiVendors || []).filter((s: any) =>
        String(s.vendor_id || '').toLowerCase().includes(supplierSearch.toLowerCase()) ||
        s.vendor_name.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        (s.tax_id || '').includes(supplierSearch)
    );

    const filteredWarehouses = WAREHOUSES_UI_ONLY.filter((w: any) =>
        w.code.toLowerCase().includes(warehouseSearch.toLowerCase()) ||
        w.name.toLowerCase().includes(warehouseSearch.toLowerCase())
    );

    const filteredBranches = (apiBranches || []).filter((b: any) =>
        b.branch_code.toLowerCase().includes(branchSearch.toLowerCase()) ||
        b.branch_name.toLowerCase().includes(branchSearch.toLowerCase()) ||
        (b.province_name || '').toLowerCase().includes(branchSearch.toLowerCase())
    );

    const filteredEmployees = (apiEmployees || []).filter((emp: any) =>
        emp.employee_code.toLowerCase().includes(employeeSearch.toLowerCase()) ||
        emp.first_name.toLowerCase().includes(employeeSearch.toLowerCase()) ||
        emp.last_name.toLowerCase().includes(employeeSearch.toLowerCase()) ||
        (emp.nick_name || '').toLowerCase().includes(employeeSearch.toLowerCase())
    );

    // --- Business Logic & Handlers ---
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
            try {
                const bstr = evt.target?.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                if (!wsname) return;
                const ws = wb.Sheets[wsname];
                const data: any[] = XLSX.utils.sheet_to_json(ws!);

                if (data.length === 0) {
                    void Swal.fire('ผิดพลาด', 'ไม่พบข้อมูลในไฟล์ Excel', 'error');
                    return;
                }

                const newItems = data.map((row, idx) => ({
                    id: Date.now() + idx,
                    productCode: row['รหัสสินค้า'] || row['Product Code'] || 'N/A',
                    productName: row['ชื่อสินค้า'] || row['Product Name'] || 'สินค้าจากการนำเข้า',
                    qty: Number(row['จำนวน'] || row['Qty'] || 0),
                    unitPrice: Number(row['ราคาต่อหน่วย'] || row['Price'] || 0),
                    totalPrice: Number(row['จำนวน'] || 0) * Number(row['ราคาต่อหน่วย'] || 0),
                    warehouse: row['คลัง'] || row['Warehouse'] || 'RT'
                }));

                setItems([...items, ...newItems]);
                void Swal.fire('สำเร็จ', `นำเข้าข้อมูลสำเร็จ ${newItems.length} รายการ`, 'success');
            } catch (err) {
                void Swal.fire('ผิดพลาด', 'ไม่สามารถอ่านไฟล์ได้ กรุณาตรวจสอบรูปแบบไฟล์', 'error');
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleNewTransaction = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_FORM,
            receiveNo: `RCV-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        });
        setItems([]);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submitReceive = () => {
        const requiredFields = [
            { key: 'branch', label: 'สาขาที่รับสินค้า' },
            { key: 'poNo', label: 'เลขที่ P/O' },
            { key: 'employee', label: 'พนักงานรับ' },
            { key: 'warehouseCode', label: 'รหัสคลัง' },
            { key: 'deliveryNote', label: 'เลขที่ใบส่งของ' },
            { key: 'receiveDate', label: 'วันที่รับสินค้า' },
            { key: 'supplierCode', label: 'รหัสเจ้าหนี้' },
        ];

        const missingFields = requiredFields
            .filter((field) => !String(form[field.key as keyof typeof form] ?? '').trim())
            .map((field) => field.label);

        if (missingFields.length > 0) {
            setReceiveTab('receive');
            void Swal.fire({
                title: 'กรอกข้อมูลไม่ครบ',
                html: `กรุณากรอกข้อมูลที่จำเป็นให้ครบก่อนบันทึก<br/><span class="text-slate-500 text-sm">${missingFields.join(', ')}</span>`,
                icon: 'warning',
                confirmButtonColor: '#f97316',
                confirmButtonText: 'รับทราบ'
            });
            return;
        }

        if (items.length === 0) {
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            return;
        }

        setShowReviewModal(true);
    };

    const handleConfirmSubmit = () => {
        setShowReviewModal(false);
        // Business logic to save the data...
        if (editingId) {
            setRecords(records.map(r => r.id === editingId ? {
                ...r,
                docNo: form.receiveNo,
                receiveDate: form.receiveDate,
                supplier: form.supplierName,
                productCode: items[0]?.productCode || '-',
                qty: items.reduce((sum, it) => sum + it.qty, 0),
                warehouse: form.branch,
                updatedBy: 'SP137 (แอดมิน)',
                updatedAt: new Date().toLocaleString('th-TH')
            } : r));
            void Swal.fire('สำเร็จ', 'แก้ไขรายการเรียบร้อยแล้ว', 'success');
        } else {
            const newRecord = {
                id: Date.now(),
                docNo: form.receiveNo,
                receiveDate: form.receiveDate,
                supplier: form.supplierName,
                productCode: items[0]?.productCode || '-',
                qty: items.reduce((sum, it) => sum + it.qty, 0),
                warehouse: form.branch,
                status: 'เรียบร้อย',
                recordedBy: 'SP137 (แอดมิน)',
                recordedAt: new Date().toLocaleString('th-TH')
            };
            setRecords([newRecord, ...records]);
            void Swal.fire('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว', 'success');
        }
        setView('list');
        setEditingId(null);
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
        setEditingId(record.id);
        setForm({
            ...form,
            receiveNo: record.docNo || record.receiveNo,
            receiveDate: record.receiveDate,
            supplierName: record.supplier || record.supplierName,
            branch: record.warehouse
        });
        setItems([
            { id: Date.now(), productCode: record.productCode || 'PRD-001', productName: 'สินค้าพรีเมียมตัวอย่าง', qty: record.qty || 10, unitPrice: 150, totalPrice: (record.qty || 10) * 150, warehouse: record.warehouse || 'RT' }
        ]);
        setView('entry');
        setShowInquiryModal(false);
    };

    const downloadSampleExcel = () => {
        const sampleData = [
            { 'รหัสสินค้า': 'GIFT-001', 'ชื่อสินค้า': 'หมวกกันน็อค Sunshine V.1', 'จำนวน': 10, 'ราคาต่อหน่วย': 250, 'คลัง': 'RT' },
            { 'รหัสสินค้า': 'GIFT-002', 'ชื่อสินค้า': 'เสื้อแจ็คเก็ต Sunshine Racing', 'จำนวน': 5, 'ราคาต่อหน่วย': 850, 'คลัง': 'RT' },
        ];
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(sampleData);
        XLSX.utils.book_append_sheet(wb, ws, 'Template');
        XLSX.writeFile(wb, 'sample-receive-items.xlsx');
    };

    const loadDemoItems = () => {
        const demoItems = [
            { id: Date.now() + 1, productCode: 'GIFT-001', productName: 'หมวกกันน็อค Sunshine V.1', qty: 10, unitPrice: 250, totalPrice: 2500, warehouse: 'RT' },
            { id: Date.now() + 2, productCode: 'GIFT-002', productName: 'เสื้อแจ็คเก็ต Sunshine Racing', qty: 5, unitPrice: 850, totalPrice: 4250, warehouse: 'RT' }
        ];
        setItems([...items, ...demoItems]);
        void Swal.fire({ title: 'โหลดข้อมูลตัวอย่างสำเร็จ', icon: 'success', timer: 2000, showConfirmButton: false });
    };

    // --- Render Component ---
    return (
        <>
            {view === 'list' ? (
                <ReceiveList
                    records={records}
                    search={search}
                    setSearch={setSearch}
                    setView={setView}
                    onExport={exportToExcel}
                    onEdit={loadRecordIntoForm}
                    onDelete={handleDeleteRecord}
                    onBack={() => window.history.back()}
                />
            ) : (
                <ReceiveForm
                    form={form}
                    setForm={setForm}
                    receiveTab={receiveTab}
                    setReceiveTab={setReceiveTab}
                    items={items}
                    onSave={submitReceive}
                    onBack={() => setView('list')}
                    onNew={handleNewTransaction}
                    onInquiry={() => setShowInquiryModal(true)}
                    onLookupSupplier={() => { setSupplierSearch(''); setShowSupplierModal(true); }}
                    onLookupWarehouse={() => { setWarehouseSearch(''); setShowWarehouseModal(true); }}
                    onLookupBranch={() => { setBranchSearch(''); setShowBranchModal(true); }}
                    onLookupEmployee={() => { setEmployeeSearch(''); setShowEmployeeModal(true); }}
                    onLookupPO={() => { setPOSearch(''); setShowPOModal(true); }}
                    onImportExcel={handleImportExcel}
                    onEditItem={(item) => {
                        setPendingLineProduct(null);
                        setEditingItem(item);
                        setShowItemModal(true);
                    }}
                    onDeleteItem={(id) => setItems(items.filter(it => it.id !== id))}
                    onAddNewItem={() => {
                        setPendingLineProduct(null);
                        setEditingItem(null);
                        setShowItemModal(true);
                    }}
                    onLoadDemo={loadDemoItems}
                    onDownloadSample={downloadSampleExcel}
                    editingId={editingId}
                    records={records}
                />
            )}

            {/* Modals Container */}
            <ReceiveReviewModal
                show={showReviewModal}
                onClose={() => setShowReviewModal(false)}
                onConfirm={handleConfirmSubmit}
                form={form}
                items={items}
            />

            <ReceiveInquiryModal
                show={showInquiryModal}
                onClose={() => setShowInquiryModal(false)}
                search={inquirySearch}
                setSearch={setInquirySearch}
                searchType={inquirySearchType}
                setSearchType={setInquirySearchType}
                records={records}
                onSelect={loadRecordIntoForm}
            />

            <SupplierModal
                show={showSupplierModal}
                onClose={() => setShowSupplierModal(false)}
                search={supplierSearch}
                setSearch={setSupplierSearch}
                suppliers={filteredSuppliers}
                onSelect={(s: any) => {
                    setForm({ ...form, supplierCode: String(s.vendor_id), supplierName: s.vendor_name, credit: s.credit_term_days });
                    setShowSupplierModal(false);
                }}
            />

            <WarehouseModal
                show={showWarehouseModal}
                onClose={() => setShowWarehouseModal(false)}
                search={warehouseSearch}
                setSearch={setWarehouseSearch}
                warehouses={filteredWarehouses}
                onSelect={(w: any) => {
                    setForm((f: any) => ({ ...f, warehouseCode: w.code, warehouseName: w.name }));
                    setEditingItem((it: any) => (it ? { ...it, warehouse: w.code } : it));
                    setShowWarehouseModal(false);
                }}
            />

            <ProductLookupModal
                show={showProductLookup}
                onClose={() => setShowProductLookup(false)}
                search={productSearch}
                setSearch={setProductSearch}
                products={PRODUCTS_UI_ONLY}
                onSelect={(p: any) => {
                    if (editingItem) {
                        setEditingItem({ ...editingItem, productCode: p.code, productName: p.name });
                    } else {
                        setPendingLineProduct({ productCode: p.code, productName: p.name });
                    }
                    setShowProductLookup(false);
                }}
            />

            <ItemModal
                show={showItemModal}
                onClose={() => {
                    setShowItemModal(false);
                    setPendingLineProduct(null);
                }}
                editingItem={editingItem}
                form={form}
                pendingLineProduct={pendingLineProduct}
                onPendingLineProductConsumed={clearPendingLineProduct}
                onSave={(item: any) => {
                    if (editingItem) {
                        setItems(items.map(it => it.id === item.id ? item : it));
                    } else {
                        setItems([...items, { ...item, id: Date.now() }]);
                    }
                    setShowItemModal(false);
                    setEditingItem(null);
                    setPendingLineProduct(null);
                }}
                onLookupProduct={() => setShowProductLookup(true)}
                onLookupWarehouse={() => { setWarehouseSearch(''); setShowWarehouseModal(true); }}
            />

            <BranchModal
                show={showBranchModal}
                onClose={() => setShowBranchModal(false)}
                search={branchSearch}
                setSearch={setBranchSearch}
                branches={filteredBranches}
                onSelect={(b: any) => {
                    setForm({ ...form, branch: b.branch_code });
                    setShowBranchModal(false);
                }}
            />

            <EmployeeModal
                show={showEmployeeModal}
                onClose={() => setShowEmployeeModal(false)}
                search={employeeSearch}
                setSearch={setEmployeeSearch}
                employees={filteredEmployees}
                onSelect={(emp: any) => {
                    setForm({ ...form, employee: emp.employee_code });
                    setShowEmployeeModal(false);
                }}
            />

            <POModal
                show={showPOModal}
                onClose={() => setShowPOModal(false)}
                search={poSearch}
                setSearch={setPOSearch}
                poNumbers={[]}
                onSelect={(po) => {
                    setForm({ ...form, poNo: po.no });
                    setShowPOModal(false);
                    void Swal.fire({
                        title: 'ดึงข้อมูลจาก P/O สำเร็จ',
                        text: `เลขที่ ${po.no} จาก ${po.supplier}`,
                        icon: 'success',
                        timer: 1500,
                        showConfirmButton: false
                    });
                }}
            />
        </>
    );
};

export default PremiumsReceivePage;
