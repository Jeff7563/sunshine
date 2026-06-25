/**
 * หน้า "บันทึกรับคืนสินค้าพรีเมียม / อะไหล่" (Return Exchange Page)
 * ทำหน้าที่จัดการการรับคืนสินค้าจากลูกค้า
 */
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { TbArrowBackUp, TbPrinter, TbEdit, TbPlus, TbSearch, TbFileExcel, TbFileSpreadsheet } from 'react-icons/tb';

// Sub-components
import ReturnExchangeList from './ReturnExchangeList';
import ReturnExchangeForm from './ReturnExchangeForm';
import { ItemModal } from './ReturnExchangeModals';
import { INITIAL_FORM } from './constants';
import { useVatConfig } from '@/regionAPI/vat';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { LookupModal } from '@/features/premiums/components';
import type { LookupColumn } from '@/features/premiums/components';
import { StepFormLayout, InquiryButton, Button } from '@/components';
import { StickyFormHeader } from '@/features/premiums/components';
import { BodyText } from '@/components/data-display/Typography';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch';

const ReturnExchangePage = () => {
    // API Data
    const { data: vatConfigs, error: vatError } = useVatConfig();
    const { items: apiBranches } = useSetupBranch();

    // View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeTab, setActiveTab] = useState<'header' | 'items'>('header');

    // Modal States
    const [showItemModal, setShowItemModal] = useState(false);
    const [showBranchModal, setShowBranchModal] = useState(false);

    // Data States
    const [records, setRecords] = useState<any[]>([]);
    const [form, setForm] = useState(INITIAL_FORM);
    const [items, setItems] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [search, setSearch] = useState('');

    // ดึง System Users จาก regionAPI/ac
    const { data: systemUsers, fetchUsers } = useSystemUsers();
    useEffect(() => { void fetchUsers(); }, [fetchUsers]);

    // Lookup Modal State
    type LookupState = { open: boolean; title: string; columns: LookupColumn[]; data: Record<string, unknown>[]; onSelect: (row: Record<string, unknown>) => void; };
    const [lookup, setLookup] = useState<LookupState>({ open: false, title: '', columns: [], data: [], onSelect: () => {} });
    const openLookup = (title: string, columns: LookupColumn[], data: Record<string, unknown>[], onSelect: (row: Record<string, unknown>) => void) =>
        setLookup({ open: true, title, columns, data, onSelect });

    // --- Handlers ---
    const handleNewTransaction = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_FORM,
            returnNo: `RTN-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        });
        setItems([]);
        setView('entry');
        setActiveTab('header');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSave = () => {
        if (vatError) {
            void Swal.fire('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ เนื่องจากระบบดึงข้อมูล VAT ขัดข้อง', 'error');
            return;
        }
        const requiredFields = [
            { key: 'branch', label: 'สาขาที่คืน' },
            { key: 'requisitionStaff', label: 'พนักงานเบิก' },
            { key: 'customerId', label: 'รหัสลูกค้า' },
            { key: 'returnDate', label: 'วันที่คืน' },
        ];

        const missingFields = requiredFields
            .filter((field) => !String(form[field.key as keyof typeof form] ?? '').trim())
            .map((field) => field.label);

        if (missingFields.length > 0) {
            setActiveTab('header');
            void Swal.fire({
                title: 'กรอกข้อมูลไม่ครบ',
                html: `กรุณากรอกข้อมูลที่จำเป็นให้ครบก่อนบันทึก<br/><span class="text-slate-500 text-sm">${missingFields.join(', ')}</span>`,
                icon: 'warning',
                confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316'
            });
            return;
        }

        if (items.length === 0) {
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกข้อมูลการรับคืนนี้ใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            confirmButtonText: 'บันทึกรายการ',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                const newRecord = {
                    ...form,
                    id: editingId || Date.now(),
                    items,
                    recordedBy: 'SP137',
                    recordedAt: new Date().toLocaleString('th-TH')
                };

                if (editingId) {
                    setRecords(records.map(r => r.id === editingId ? newRecord : r));
                } else {
                    setRecords([newRecord, ...records]);
                }

                void Swal.fire('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const handleEdit = (record: any) => {
        setEditingId(record.id);
        setForm(record);
        setItems(record.items || []);
        setView('entry');
        setActiveTab('header');
    };

    const handleDelete = (id: number) => {
        void Swal.fire({
            title: 'ยืนยันการลบ',
            text: 'คุณต้องการลบข้อมูลการรับคืนนี้ใช่หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบข้อมูล'
        }).then((res) => {
            if (res.isConfirmed) {
                setRecords(records.filter(r => r.id !== id));
                void Swal.fire('ลบแล้ว', 'ลบข้อมูลเรียบร้อยแล้ว', 'success');
            }
        });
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
                }));

                setItems([...items, ...newItems]);
                void Swal.fire('สำเร็จ', `นำเข้าข้อมูลสำเร็จ ${newItems.length} รายการ`, 'success');
            } catch (err) {
                void Swal.fire('ผิดพลาด', 'ไม่สามารถอ่านไฟล์ได้ กรุณาตรวจสอบรูปแบบไฟล์', 'error');
            }
        };
        reader.readAsBinaryString(file);
    };

    const downloadSampleExcel = () => {
        const sampleData = [
            { 'รหัสสินค้า': 'GIFT-001', 'ชื่อสินค้า': 'หมวกกันน็อค Sunshine V.1', 'จำนวน': 10, 'ราคาต่อหน่วย': 250 },
            { 'รหัสสินค้า': 'GIFT-002', 'ชื่อสินค้า': 'เสื้อแจ็คเก็ต Sunshine Racing', 'จำนวน': 5, 'ราคาต่อหน่วย': 850 },
        ];
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(sampleData);
        XLSX.utils.book_append_sheet(wb, ws, 'Template');
        XLSX.writeFile(wb, 'sample-return-items.xlsx');
    };

    // Inquiry columns for lookup
    const inquiryColumns = [
        { key: 'returnNo', label: 'เลขที่ใบคืน', width: '25%' },
        { key: 'returnDate', label: 'วันที่คืน', width: '20%' },
        { key: 'customerName', label: 'ลูกค้า', width: '35%' },
        { key: 'returnReason', label: 'สาเหตุที่คืน', width: '20%' },
    ];

    // Step items for StepFormLayout
    const stepItems = [
        { id: 'header', title: 'ข้อมูลเอกสารรับคืนสินค้า', subtitle: 'บันทึกรายละเอียดเอกสาร', isActive: activeTab === 'header', onClick: () => setActiveTab('header') },
        { id: 'items', title: 'รายการคืนสินค้า', subtitle: `${items.length} รายการ`, isActive: activeTab === 'items', onClick: () => setActiveTab('items') }
    ];

    // Toolbar tools
    const tools = (
        <>
            <input
                type="file"
                id="return-excel-import-input"
                className="hidden"
                accept=".xlsx,.xls"
                onChange={handleImportExcel}
                onClick={(e) => { (e.target as HTMLInputElement).value = '' }}
            />

            <button
                type="button"
                onClick={() => document.getElementById('return-excel-import-input')?.click()}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbFileExcel size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">นำเข้าจาก Excel</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">อัปโหลดไฟล์ (.xlsx)</BodyText>
                    </div>
                </div>
            </button>

            <button onClick={downloadSampleExcel} className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-zinc-300 mt-2">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white text-zinc-600 flex items-center justify-center">
                        <TbFileSpreadsheet size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700">ดาวน์โหลดตัวอย่าง Excel</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">ตัวอย่างเทมเพลตสำหรับนำเข้า</BodyText>
                    </div>
                </div>
            </button>

            <button
                type="button"
                onClick={() => {
                    setActiveTab('items');
                    window.print();
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group mt-3"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">พิมพ์ใบส่งสินค้าคืน</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">พิมพ์เฉพาะรายการสินค้าที่คืน</BodyText>
                    </div>
                </div>
            </button>

            <button
                type="button"
                onClick={() => {
                    setActiveTab(activeTab === 'header' ? 'items' : 'header');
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

            <button
                type="button"
                onClick={handleNewTransaction}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group mt-2"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPlus size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">สร้างฟอร์ม</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">สร้างเอกสารรับคืนใหม่</BodyText>
                    </div>
                </div>
            </button>
        </>
    );

    return (
        <>
            {view === 'list' ? (
                <ReturnExchangeList
                    records={records}
                    search={search}
                    setSearch={setSearch}
                    setView={setView}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onBack={() => window.history.back()}
                />
            ) : (
                <StepFormLayout
                    header={
                        <StickyFormHeader
                            title="บันทึกรับคืนสินค้า"
                            icon={TbArrowBackUp}
                            onBack={() => setView('list')}
                            onSave={handleSave}
                            onNew={handleNewTransaction}
                            recorderName={editingId ? (records.find(r => r.id === editingId)?.recordedBy || 'SP137') : 'SP137'}
                            recordDate={editingId ? (records.find(r => r.id === editingId)?.recordedAt || '') : new Date().toLocaleString('th-TH')}
                            docNo={form.returnNo || 'Auto Generated'}
                            docLabel="เลขที่ใบรับคืน"
                            saveLabel="บันทึกข้อมูล"
                            leftActions={
                                <div className="flex items-center gap-2">
                                    <InquiryButton
                                        title="สอบถามใบรับคืนสินค้า"
                                        columns={inquiryColumns}
                                        data={records}
                                        onSelect={handleEdit}
                                        lazy={false}
                                        customTrigger={(onClick) => (
                                            <Button variant="outline" onClick={onClick} icon={TbSearch}>สอบถาม</Button>
                                        )}
                                    />
                                </div>
                            }
                        />
                    }
                    steps={stepItems}
                    tools={tools}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        <div className="p-6">
                            <ReturnExchangeForm
                                form={form}
                                setForm={setForm}
                                vatConfigs={vatConfigs}
                                activeTab={activeTab}
                                setActiveTab={setActiveTab}
                                items={items}
                                onSave={handleSave}
                                onBack={() => setView('list')}
                                onNew={handleNewTransaction}
                                onInquiry={() => void Swal.fire('Inquiry', 'ฟังก์ชันสอบถามข้อมูล (Mock)', 'info')}
                                onLookupBranch={() => setShowBranchModal(true)}
                                onLookupStaff={() =>
                                    openLookup(
                                        'เลือกพนักงานเบิก',
                                        [
                                            { key: 'username',    label: 'Username' },
                                            { key: 'first_name',  label: 'ชื่อ' },
                                            { key: 'last_name',   label: 'นามสกุล' },
                                            { key: 'branch_name', label: 'สาขา' },
                                        ],
                                        systemUsers.filter(u => u.is_active !== false) as unknown as Record<string, unknown>[],
                                        item => {
                                            setForm((f: typeof INITIAL_FORM) => ({
                                                ...f,
                                                requisitionStaff: String(item.username),
                                            }));
                                            setLookup(l => ({ ...l, open: false }));
                                        }
                                    )
                                }
                                onLookupCustomer={() => {
                                    setForm({ ...form, customerId: 'CUST-001', customerName: 'นายมั่งมี ศรีสุข' });
                                }}
                                onLookupRefRequisition={() => void Swal.fire('Lookup', 'ค้นหาใบเบิกอ้างอิง (Mock)', 'info')}
                                onAddNewItem={() => {
                                    setEditingItem(null);
                                    setShowItemModal(true);
                                }}
                                onEditItem={(item) => {
                                    setEditingItem(item);
                                    setShowItemModal(true);
                                }}
                                onDeleteItem={(id) => setItems(items.filter(it => it.id !== id))}
                                onImportExcel={handleImportExcel}
                                editingId={editingId}
                                records={records}
                            />
                        </div>
                    </div>
                </StepFormLayout>
            )}

            <ItemModal
                show={showItemModal}
                onClose={() => setShowItemModal(false)}
                editingItem={editingItem}
                onSave={(item) => {
                    if (editingItem) {
                        setItems(items.map(it => it.id === item.id ? item : it));
                    } else {
                        setItems([...items, { ...item, id: Date.now() }]);
                    }
                    setShowItemModal(false);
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

            <LookupModal
                open={showBranchModal}
                title="เลือกสาขา (Branch)"
                columns={[
                    { key: 'code', label: 'รหัสสาขา', width: '25%' },
                    { key: 'name', label: 'ชื่อสาขา', width: '45%' },
                    { key: 'location', label: 'จังหวัด / ข้อมูลเพิ่มเติม', width: '30%' }
                ]}
                data={(apiBranches || []).map(b => ({
                    code: b.branch_code || '-',
                    name: b.branch_name || '-',
                    location: b.province_name || '-',
                    _original: b
                }))}
                onSelect={(b) => {
                    setForm({ ...form, branch: b.name });
                    setShowBranchModal(false);
                }}
                onClose={() => setShowBranchModal(false)}
            />
        </>
    );
};

export default ReturnExchangePage;
