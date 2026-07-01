/**
 * หน้าการจัดการคืนสินค้าจากการบริการ (Service Return)
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { TbArrowBackUp, TbPrinter } from 'react-icons/tb';

import { StickyFormHeader } from '@/features/premiums/components';
import { ScrollToTop, StepFormLayout } from '@/components/layout';
import { useVatConfig } from '@/regionAPI/vat';
import ServiceReturnList from '../components/ServiceReturnList';
import ServiceReturnForm from '../components/ServiceReturnForm';
import ServiceReturnItems from '../components/ServiceReturnItems';
import { INITIAL_FORM, ServiceReturnItem, ServiceReturnFormType } from '@/regionAPI/pr/pageHooks/gift-spare_service-return/constants';

const ServiceReturnPage: React.FC = () => {
    const currentUser = localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน';
    const { data: vatConfigs } = useVatConfig();

    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [showAddItem, setShowAddItem] = useState(false);

    const [records, setRecords] = useState<any[]>([]);
    const [form, setForm] = useState<ServiceReturnFormType>(INITIAL_FORM);
    const [items, setItems] = useState<ServiceReturnItem[]>([]);

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบรับคืน': r.docNo,
            'วันที่': r.date,
            'ลูกค้า': r.customerName || r.customer,
            'ยอดรวม': r.total ?? 0,
            'สถานะ': r.status,
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, 'service-return-history.xlsx');
    };

    const handleNew = () => {
        setForm(INITIAL_FORM);
        setItems([]);
        setShowAddItem(false);
        setEntryTab('info');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEdit = (record: any) => {
        setForm({ ...INITIAL_FORM, ...record });
        setItems([]);
        setShowAddItem(false);
        setView('entry');
        setEntryTab('info');
    };

    const handleAddItem = () => {
        const nextItem: ServiceReturnItem = {
            id: Date.now().toString(),
            code: '',
            name: '',
            stock: 0,
            reqQty: 0,
            returnQty: 0,
            net: 0,
            unitPrice: 0,
            discountPercent: 0,
            netPrice: 0,
            totalAmount: 0,
        };
        setItems(prevItems => [...prevItems, nextItem]);
    };

    const calcGrandTotal = (list: ServiceReturnItem[]) => {
        const netBalance = list.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);
        if (form.vatType === 'ex') {
            return netBalance + netBalance * form.vatRate / 100;
        }
        return netBalance;
    };

    const handleSave = () => {
        if (!form.branch || !form.employeeCode || !form.customerCode) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูล สาขา พนักงาน และรหัสลูกค้า ให้ครบถ้วน', 'warning');
            setEntryTab('info');
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกใบรับคืนสินค้าจากศูนย์บริการใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'บันทึกข้อมูล',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                const total = calcGrandTotal(items);
                const newRecord = {
                    ...form,
                    id: Date.now(),
                    customer: form.customerName,
                    total,
                    status: 'สำเร็จ'
                };
                setRecords([newRecord, ...records]);
                void Swal.fire('สำเร็จ', 'บันทึกใบรับคืนสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const stepItems = [
        { id: 'info', title: 'ข้อมูลใบรับคืนสินค้า', subtitle: 'บันทึกรายละเอียดเอกสาร', isActive: entryTab === 'info', onClick: () => setEntryTab('info') },
        { id: 'items', title: 'รายการคืนสินค้า', subtitle: `${items.length} รายการ`, isActive: entryTab === 'items', onClick: () => setEntryTab('items') }
    ];

    const tools = (
        <div className="flex flex-col gap-3">
            <button
                type="button"
                onClick={() => window.print()}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-blue-500 hover:bg-blue-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <p className="text-[13px] font-medium text-zinc-700 group-hover:text-blue-700 leading-none">พิมพ์ใบรับคืนสินค้า</p>
                        <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">พิมพ์เอกสารใบรับคืนสินค้า</p>
                    </div>
                </div>
            </button>
        </div>
    );

    return (
        <>
            {view === 'list' ? (
                <ServiceReturnList
                    records={records}
                    search={search}
                    setSearch={setSearch}
                    onNew={handleNew}
                    onExport={exportToExcel}
                    onRowClick={handleEdit}
                />
            ) : (
                <StepFormLayout
                    header={
                        <StickyFormHeader
                            title="บันทึกใบรับคืนสินค้าจากศูนย์บริการ"
                            icon={TbArrowBackUp}
                            onBack={() => setView('list')}
                            onSave={handleSave}
                            recorderName={currentUser}
                            recordDate={new Date().toLocaleString('th-TH')}
                            docNo={form.docNo}
                            docLabel="เลขที่ใบรับคืน"
                            leftActions={null}
                        />
                    }
                    steps={stepItems}
                    tools={tools}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        <div className="p-6">
                            {entryTab === 'info' ? (
                                <ServiceReturnForm form={form} setForm={setForm} vatConfigs={vatConfigs} />
                            ) : (
                                <div className="max-w-full space-y-10">
                                    <ServiceReturnItems
                                        items={items}
                                        showAddItem={showAddItem}
                                        setShowAddItem={setShowAddItem}
                                        onConfirmAddItem={handleAddItem}
                                        onRemoveItem={(id) => setItems(items.filter(it => it.id !== id))}
                                        vatRate={form.vatRate}
                                        vatType={form.vatType}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </StepFormLayout>
            )}

            <ScrollToTop />
        </>
    );
};

export default ServiceReturnPage;
