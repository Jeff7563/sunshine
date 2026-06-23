/**
 * หน้า "บันทึกรับคืนสินค้าพรีเมียม / อะไหล่" (Return Exchange Page)
 * ทำหน้าที่จัดการการรับคืนสินค้าจากลูกค้า
 */
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

// Sub-components
import ReturnExchangeList from './ReturnExchangeList';
import ReturnExchangeForm from './ReturnExchangeForm';
import { ItemModal } from './ReturnExchangeModals';
import { INITIAL_FORM } from './constants';
import { useVatConfig } from '@/regionAPI/vat';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { LookupModal } from '@/features/premiums/components';
import type { LookupColumn } from '@/features/premiums/components';

const ReturnExchangePage = () => {
    // API Data
    const { data: vatConfigs, error: vatError } = useVatConfig();

    // View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeTab, setActiveTab] = useState<'header' | 'items'>('header');

    // Modal States
    const [showItemModal, setShowItemModal] = useState(false);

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

    const handleImportExcel = (_e: React.ChangeEvent<HTMLInputElement>) => {
        void Swal.fire('สำเร็จ', 'นำเข้าข้อมูลจาก Excel เรียบร้อยแล้ว (Mock)', 'success');
    };

    // ... (rest of the file is the same)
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
                    onLookupBranch={() => void Swal.fire('Lookup', 'ค้นหาสาขา (Mock)', 'info')}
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
        </>
    );
};

export default ReturnExchangePage;
