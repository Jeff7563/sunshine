import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { usePagination } from '../../../stock/hooks/usePagination';
import { useSetupBranch } from '../../../parameters';
import type { SalesFinanceFormData, SalesFinanceItem } from '../types';
import { SalesFinanceDashboard } from './SalesFinancePage.dashboard';
import { SalesFinanceForm } from './SalesFinancePage.form';
import { buildItem } from './SalesFinancePage.utils';
import { emptyForm, initialSalesFinanceItems } from './SalesFinancePage.mock';

const SalesFinancePage = () => {
    const { items: branches } = useSetupBranch();

    const initialForm = useMemo(() => emptyForm(), []);
    const [formData, setFormData] = useState<SalesFinanceFormData>(initialForm);
    const [items, setItems] = useState<SalesFinanceItem[]>(initialSalesFinanceItems);

    const [viewMode, setViewMode] = useState<'dashboard' | 'finance_form'>('dashboard');
    const [activeTab, setActiveTab] = useState<'customer' | 'accessories' | 'pricing' | 'activities' | 'payment'>('customer');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const setField = <K extends keyof SalesFinanceFormData>(key: K, value: SalesFinanceFormData[K]) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    const filteredItems = items.filter(
        (item) =>
            item.saleDocumentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.customerCode?.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
        usePagination(filteredItems);

    const activeBranches = branches.filter((b) => b.is_active);

    const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') =>
        Swal.fire({
            title,
            text,
            icon,
        });

    const resetForm = () => {
        setFormData(emptyForm());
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
        if (!formData.customerName) {
            fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning');
            return;
        }

        const payload: SalesFinanceFormData = {
            ...formData,
            customerName: formData.customerName,
        };

        if (editingId) {
            setItems((prev) => prev.map((row) => (row.id === editingId ? buildItem(payload, editingId, row.status) : row)));
            fireOnTop('สำเร็จ', 'แก้ไขรายการขายไฟแนนซ์เรียบร้อย', 'success');
        } else {
            setItems((prev) => [...prev, buildItem(payload, Date.now(), 'pending')]);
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
            setItems((prev) => prev.filter((row) => row.id !== id));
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
            setItems((prev) => prev.map((row) => (row.id === id ? { ...row, status: 'completed' } : row)));
            Swal.fire('สำเร็จ', 'ปิดรายการขายไฟแนนซ์เรียบร้อย', 'success');
        }
    };

    return (
        <div className="relative min-h-0">
            {viewMode === 'dashboard' ? (
                <SalesFinanceDashboard
                    filteredItems={filteredItems}
                    paginatedItems={paginatedItems}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    totalItems={totalItems}
                    setCurrentPage={setCurrentPage}
                    setPageSize={setPageSize}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onCreate={openNew}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onComplete={handleComplete}
                />
            ) : (
                <SalesFinanceForm
                    formData={formData}
                    setField={setField}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    onSave={handleSave}
                    onExit={() => setViewMode('dashboard')}
                    onNew={openNew}
                    resetForm={resetForm}
                    editingId={editingId}
                    items={items}
                    activeBranches={activeBranches}
                />
            )}
        </div>
    );
};

export default SalesFinancePage;
