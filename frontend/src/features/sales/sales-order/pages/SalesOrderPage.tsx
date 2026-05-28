import { useState, useMemo } from 'react';
import {
  FaFloppyDisk, FaPlus, FaTrash,
  FaPencil, FaCircleCheck, FaChevronDown, FaArrowLeft,
} from 'react-icons/fa6';
import { FaTimes } from 'react-icons/fa';

import {
  TbReceipt2, TbUser, TbTool, TbCurrencyBaht,
  TbFileText, TbShield, TbReportMoney, TbGift,
  TbSearch,
  TbActivity,
  TbReceipt,
  TbCar,
  TbInfoCircle,
  TbCalendarSearch, TbUserCircle
} from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import Swal from 'sweetalert2';
import { useSalesOrder } from '../hook/useSalesOrder';
import { usePagination } from '../../../stock/hooks/usePagination';
import type { SalesAccessoryItem } from '../types';
import SalesOrderDashboard from './SalesOrderDashboard';
import SalesOrderForm from './SalesOrderForm';
import { emptyAccessory } from '../mocks/SalesOrderPage.mock';

const SalesOrderPage = () => {
    const {
        formData,
        setField,
        resetForm,
        submitOrder,
        items,
        addItem,
        deleteItem,
        completeItem,
    } = useSalesOrder();

    const [viewMode, setViewMode] = useState<'dashboard' | 'sales_form'>('dashboard');
    const [newAcc, setNewAcc] = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });
    const [searchTerm, setSearchTerm] = useState('');

    const filteredItems = useMemo(() =>
        items.filter((item) => {
            const q = searchTerm.toLowerCase();
            return (
                (item.order_code ?? '').toLowerCase().includes(q) ||
                (item.first_name ?? '').toLowerCase().includes(q) ||
                (item.last_name ?? '').toLowerCase().includes(q) ||
                (item.salesperson_code ?? '').toLowerCase().includes(q)
            );
        }),
        [items, searchTerm],
    );

    const { currentPage, pageSize, paginatedItems, setCurrentPage, setPageSize } = usePagination(filteredItems);

    const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') => Swal.fire({ title, text, icon });

    const resetAndGoForm = () => {
        resetForm();
        setNewAcc({ ...emptyAccessory });
        setViewMode('sales_form');
    };

    const handleNew = (isQuick = false) => {
        if (isQuick) { resetAndGoForm(); return; }
        Swal.fire({
            title: 'เริ่มรายการใหม่?',
            text: 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก',
        }).then((r) => { if (r.isConfirmed) resetAndGoForm(); });
    };

    const handleEdit = (id: number) => {
        const item = (items as any[]).find((i: any) => i.id === id);
        if (!item) return;
        // keep it simple: open form (hook may populate form from selection elsewhere)
        setViewMode('sales_form');
    };

    const handleSave = () => {
        if (!formData.contractDate) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณาระบุวันทำสัญญา', 'warning'); return; }
        if (!formData.firstName || !formData.lastName) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning'); return; }
        const payload = submitOrder();
        if (addItem) { addItem(payload); fireOnTop('สำเร็จ', 'บันทึกรายการขายสดเรียบร้อย', 'success'); }
        setViewMode('dashboard');
    };

    const handleDelete = async (id: number) => {
        const r = await Swal.fire({ title: 'ยืนยันการยกเลิก', text: 'ต้องการยกเลิกรายการขายสดนี้?', icon: 'warning', showCancelButton: true, confirmButtonText: 'ยกเลิก' });
        if (r.isConfirmed && deleteItem) { deleteItem(id); Swal.fire('ยกเลิกแล้ว', '', 'success'); }
    };

    const handleComplete = async (id: number) => {
        const r = await Swal.fire({ title: 'ยืนยันการปิดการขาย', text: 'ต้องการปิดรายการขายสดนี้?', icon: 'question', showCancelButton: true, confirmButtonText: 'ปิดการขาย' });
        if (r.isConfirmed && completeItem) { completeItem(id); Swal.fire('สำเร็จ', 'ปิดรายการขายสดเรียบร้อย', 'success'); }
    };

    const addAccessory = (source: 'internal' | 'external') => {
        if (!newAcc.code || !newAcc.name) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์', 'warning'); return; }
        setField('accessories', [...(formData.accessories ?? []), { ...newAcc, id: Date.now(), source }]);
        setNewAcc({ ...emptyAccessory });
    };

    const removeAccessory = (id: number) =>
        setField('accessories', (formData.accessories ?? []).filter((a) => a.id !== id));

    return (
        <div className="relative min-h-0">
            {viewMode === 'sales_form' ? (
                <SalesOrderForm
                    formData={formData}
                    onChangeField={(k: string, v: any) => setField(k as any, v)}
                    accessories={formData.accessories ?? []}
                    newAccessory={newAcc}
                    setNewAccessory={setNewAcc}
                    addAccessory={addAccessory}
                    removeAccessory={removeAccessory}
                    onBack={() => setViewMode('dashboard')}
                    handleSave={handleSave}
                />
            ) : (
                <SalesOrderDashboard
                    paginatedItems={paginatedItems}
                    filteredItems={filteredItems}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    totalItems={filteredItems.length}
                    setCurrentPage={setCurrentPage}
                    setPageSize={setPageSize}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    handleNew={(open: boolean) => { if (open) resetAndGoForm(); else handleNew(false); }}
                    handleEdit={(id: number) => handleEdit(id)}
                    handleComplete={handleComplete}
                    handleDelete={handleDelete}
                />
            )}
        </div>
    );
};

export default SalesOrderPage;
