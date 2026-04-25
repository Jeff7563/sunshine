import { useState } from 'react';
import {
  FaFloppyDisk, FaPlus, FaTrash, FaXmark,
  FaPencil, FaCircleCheck, FaArrowLeft, FaChevronDown,
} from 'react-icons/fa6';
import { TbReceipt2, TbUser, TbTool, TbCurrencyBaht, TbFileText, TbShield, TbReportMoney } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useSalesOrder } from '../hook/useSalesOrder';
import { LookupField, PageHeader, Pagination, SearchBar } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import type { SalesAccessoryItem } from '../types';
import { useSetupBranch } from '../../../parameters';

// ─── Shared Styles ─────────────────────────────────────────────────────────────

const inputCls =
  'w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:bg-white focus:border-gray-300 transition-all';
const readOnlyCls =
  'w-full px-3 py-2 text-sm bg-gray-100 border border-gray-200 rounded-xl text-gray-500 cursor-default select-none';
const labelCls = 'block text-xs font-medium text-gray-500 mb-1.5 tracking-wide';

// ─── Empty Accessory ───────────────────────────────────────────────────────────

const emptyAccessory: Omit<SalesAccessoryItem, 'id'> = {
  code: '',
  name: '',
  is_gift: 'N',
  quantity: 1,
  unit_price: 0,
  discount: 0,
  source: 'internal',
};

// ─── Field ─────────────────────────────────────────────────────────────────────

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

// ─── Collapsible Section ───────────────────────────────────────────────────────

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const CollapsibleSection = ({
  title, subtitle, icon, badge, defaultOpen = true, children,
}: CollapsibleSectionProps) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50/70 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-gray-100 text-gray-500 group-hover:bg-gray-200 transition-colors">
            {icon}
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-800 tracking-tight">{title}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>
          {badge && (
            <span className="ml-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
              {badge}
            </span>
          )}
        </div>
        <FaChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`transition-all duration-200 ease-in-out ${open ? 'opacity-100' : 'max-h-0 overflow-hidden opacity-0'}`}>
        <div className="border-t border-gray-100 px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

// ─── Status Badge ──────────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { cls: string; label: string }> = {
    pending:   { cls: 'bg-amber-50 text-amber-600 border-amber-200',       label: 'รอดำเนินการ' },
    completed: { cls: 'bg-emerald-50 text-emerald-600 border-emerald-200', label: 'เสร็จสิ้น' },
    cancelled: { cls: 'bg-red-50 text-red-500 border-red-200',             label: 'ยกเลิก' },
  };
  const { cls, label } = map[status] ?? { cls: 'bg-gray-100 text-gray-500 border-gray-200', label: status };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${cls}`}>
      {label}
    </span>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ✅ Hooks ทั้งหมดต้องอยู่ใน function component เท่านั้น ห้ามไว้นอก component
// ══════════════════════════════════════════════════════════════════════════════

const SalesOrderPage = () => {
  // ── Hooks (ทั้งหมดอยู่ใน component body) ──────────────────────────────────
  const {
    formData,
    summary,
    setField,
    resetForm,
    submitOrder,
    items = [],
    addItem,
    updateItem,
    deleteItem,
    completeItem,
  } = useSalesOrder();

  const { items: branches } = useSetupBranch();

  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newAcc, setNewAcc] = useState<Omit<SalesAccessoryItem, 'id'>>({ ...emptyAccessory });

  // ── Derived ────────────────────────────────────────────────────────────────
  const activeBranches = branches.filter((b) => b.is_active);
  const accessories: SalesAccessoryItem[] = formData.accessories ?? [];

  const filteredItems = (items as any[]).filter(
    (item) =>
      item.saleDocumentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customerCode?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
    usePagination(filteredItems);

  const accessoryTotal = accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount), 0,
  );
  const paymentItems: any[] = formData.paymentItems ?? [
  { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 },
];

  // ── Accessory Handlers ─────────────────────────────────────────────────────
  const addAccessory = (source: 'internal' | 'external') => {
    if (!newAcc.code || !newAcc.name) {
      Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์', 'warning');
      return;
    }
    setField('accessories', [...accessories, { ...newAcc, id: Date.now(), source }]);
    setNewAcc({ ...emptyAccessory });
  };

  const removeAccessory = (id: number) =>
    setField('accessories', accessories.filter((a) => a.id !== id));

  // ── View Handlers ──────────────────────────────────────────────────────────
  const openNew = () => { setEditingId(null); resetForm(); setView('form'); };
  const openEdit = (id: number) => { setEditingId(id); setView('form'); };

  const handleSave = () => {
    const payload = submitOrder();
    if (editingId && updateItem) {
      updateItem(editingId, payload);
      Swal.fire('สำเร็จ', 'แก้ไขรายการขายสดเรียบร้อย', 'success');
    } else if (addItem) {
      addItem(payload);
      Swal.fire('สำเร็จ', 'บันทึกรายการขายสดเรียบร้อย', 'success');
    } else {
      console.log('sales-order-submit', payload);
      Swal.fire('สำเร็จ', 'บันทึกรายการขายสดเรียบร้อย (Mockup)', 'success');
    }
    setView('list');
  };

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการยกเลิก', text: 'ต้องการยกเลิกรายการขายสดนี้?', icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ยกเลิกรายการ', cancelButtonText: 'ไม่',
    });
    if (r.isConfirmed && deleteItem) { deleteItem(id); Swal.fire('ยกเลิกแล้ว', '', 'success'); }
  };

  const handleComplete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการปิดการขาย', text: 'ต้องการปิดรายการขายสดนี้?', icon: 'question',
      showCancelButton: true, confirmButtonColor: '#10b981', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ปิดการขาย', cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed && completeItem) { completeItem(id); Swal.fire('สำเร็จ', 'ปิดรายการขายสดเรียบร้อย', 'success'); }
  };

  const handleCancel = () => { resetForm(); setView('list'); };

  // ══════════════════════════════════════════════════════════════════════════
  // LIST VIEW
  // ══════════════════════════════════════════════════════════════════════════
  if (view === 'list') {
    return (
      <div className="space-y-5">
        <PageHeader
          icon={TbReceipt2}
          title="บันทึกการขายสด"
          breadcrumbs={[{ label: 'การขาย', path: '/sales' }, { label: 'บันทึกการขายสด' }]}
        />

        <div className="flex justify-between items-center">
          <button onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-700 transition-colors">
            <FaPlus className="w-3.5 h-3.5" /> บันทึกการขายสดใหม่
          </button>
          <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหา เลขที่เอกสาร, ชื่อลูกค้า..." />
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['เลขที่เอกสาร', 'วันทำสัญญา', 'ชื่อลูกค้า', 'รหัสสินค้า', 'ราคาสุทธิ', 'ยอดคงเหลือ', 'สถานะ', ''].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-gray-400 tracking-wide uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedItems.map((item: any) => (
                <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-mono font-medium text-gray-700">{item.saleDocumentNo}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(item.contractDate)}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-700">{item.customerName}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600 font-mono">{item.productCode}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-gray-800 tabular-nums">฿{item.netVehiclePrice?.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-gray-800 tabular-nums">฿{item.balance?.toLocaleString()}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={item.status ?? 'pending'} /></td>
                  <td className="px-5 py-3.5">
                    {(item.status === 'pending' || !item.status) && (
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(item.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="แก้ไข">
                          <FaPencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleComplete(item.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors" title="ปิดการขาย">
                          <FaCircleCheck className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(item.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="ยกเลิก">
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginatedItems.length === 0 && (
            <div className="py-16 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-100 mb-3">
                <TbReceipt2 className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-sm text-gray-400">ยังไม่มีรายการขายสด</p>
            </div>
          )}
        </div>

        <Pagination
          currentPage={currentPage} pageSize={pageSize} totalItems={totalItems}
          onPageChange={setCurrentPage} onPageSizeChange={setPageSize}
        />
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // FORM VIEW
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div className="space-y-4 pb-10">
      <PageHeader
        icon={TbReceipt2}
        title={editingId ? 'แก้ไขการขายสด' : 'บันทึกการขายสดใหม่'}
        breadcrumbs={[
          { label: 'การขาย', path: '/sales' },
          { label: 'บันทึกการขายสด', path: '#', onClick: () => setView('list') },
          { label: editingId ? 'แก้ไขการขายสด' : 'สร้างรายการขายสดใหม่' },
        ]}
      />

      <button onClick={() => setView('list')}
        className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-700 transition-colors">
        <FaArrowLeft className="w-3 h-3" /> กลับรายการ
      </button>

      {/* ── Section 1: ผู้ซื้อและสินค้า ────────────────────────────────── */}
<CollapsibleSection
  title="ผู้ซื้อและสินค้า"
  subtitle="ข้อมูลสาขา วันทำสัญญา ลูกค้า และรายละเอียดสินค้า"
  icon={<TbUser className="w-4 h-4" />}
  defaultOpen
>
  <div className="space-y-6">

    {/* ── กลุ่ม 1: ข้อมูลเอกสาร ── */}
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลเอกสาร</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">

        <Field label="ทำสัญญาขายที่สาขา">
          <LookupField
            label=""
            value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''}
            placeholder="เลือกสาขา"
            onClick={() => setField('branch_id', 0)}
          />
        </Field>

        <Field label="วันทำสัญญา">
          <input
            type="date"
            className={inputCls}
            value={formData.contractDate ?? ''}
            onChange={(e) => setField('contractDate', e.target.value)}
          />
        </Field>

        <Field label="เลขที่ใบจอง">
          <LookupField
            label=""
            value={formData.bookingNo ?? ''}
            placeholder="เลือกใบจอง"
            onClick={() => setField('bookingNo', '')}
          />
        </Field>

        <Field label="เลขที่สัญญา">
          <input
            className={inputCls}
            value={formData.saleDocumentNo ?? ''}
            onChange={(e) => setField('saleDocumentNo', e.target.value)}
          />
        </Field>

        <Field label="เลขที่ใบอนุมัติ">
          <input
            className={inputCls}
            value={formData.creditApprovalNo ?? ''}
            onChange={(e) => setField('creditApprovalNo', e.target.value)}
          />
        </Field>

        <Field label="เลขที่ใบเสนอราคา">
          <LookupField
            label=""
            value={formData.quotationNo ?? ''}
            placeholder="เลือกใบเสนอราคา"
            onClick={() => setField('quotationNo', '')}
          />
        </Field>

      </div>
    </div>

    <div className="border-t border-dashed border-gray-200" />

    {/* ── กลุ่ม 2: ข้อมูลลูกค้า ── */}
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลลูกค้า</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">

        <Field label="รหัสลูกค้า">
          <LookupField
            label=""
            value={formData.customerId ?? ''}
            placeholder="เลือกลูกค้า"
            onClick={() => setField('customerId', '')}
          />
        </Field>

        <Field label="คำนำหน้า">
          <LookupField
            label=""
            value={formData.prefix ?? ''}
            placeholder="เลือกคำนำหน้า"
            onClick={() => setField('prefix', '')}
          />
        </Field>

        {/* spacer เพื่อดัน ชื่อ-นามสกุล ขึ้นแถวใหม่ใน lg */}
        <div className="hidden lg:block" />

        <Field label="ชื่อจริง *">
          <input
            type="text"
            className={inputCls}
            placeholder="ชื่อจริง"
            value={formData.firstName ?? ''}
            onChange={(e) => setField('firstName', e.target.value)}
          />
        </Field>

        <Field label="นามสกุล *">
          <input
            type="text"
            className={inputCls}
            placeholder="นามสกุล"
            value={formData.lastName ?? ''}
            onChange={(e) => setField('lastName', e.target.value)}
          />
        </Field>

      </div>
    </div>

    <div className="border-t border-dashed border-gray-200" />

    {/* ── กลุ่ม 3: ข้อมูลสินค้า ── */}
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลสินค้า</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">

        <Field label="เลขตัวถัง">
          <LookupField
            label=""
            value={formData.chassisNo ?? ''}
            placeholder="เลือกเลขตัวถัง"
            onClick={() => setField('chassisNo', '')}
          />
        </Field>

        <Field label="ทะเบียน">
          <LookupField
            label=""
            value={formData.licensePlate ?? ''}
            placeholder="เลือกทะเบียน"
            onClick={() => setField('licensePlate', '')}
          />
        </Field>

        
              <Field label="อัตราภาษี (%)">
          <input type="number"
            className={inputCls}
            value={formData.vatRate ?? 7}
            onChange={(e) => setField('vatRate', Number(e.target.value))}
          />
        </Field>


              <Field label="รหัสสินค้า">
          <input
            className={inputCls}
            value={formData.productCode ?? ''}
            onChange={(e) => setField('productCode', e.target.value)}
          />
        </Field>

      </div>
    </div>

    <div className="border-t border-dashed border-gray-200" />

    {/* ── กลุ่ม 4: ตัวเลือกการขาย ── */}
<div>
  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">ตัวเลือกการขาย</p>
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
        <Field label="ประเภทการขาย">
          <div className="flex items-center gap-6 h-[38px]">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="radio"
                name="saleType"
                value="cash"
                checked={formData.saleType === 'cash'}
                onChange={() => setField('saleType', 'cash')}
                className="accent-gray-800"
              />
              เงินสด
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="radio"
                name="saleType"
                value="credit"
                checked={formData.saleType === 'credit'}
                onChange={() => setField('saleType', 'credit')}
                className="accent-gray-800"
              />
              เครดิต
            </label>
          </div>
        </Field>

        <Field label="รูปแบบการป้อนจำนวนเงิน">
          <div className="flex items-center gap-6 h-[38px]">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="radio"
                name="vatType"
                value="include"
                checked={formData.vatType === 'include'}
                onChange={() => setField('vatType', 'include')}
                className="accent-gray-800"
              />
              รวม VAT
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="radio"
                name="vatType"
                value="exclude"
                checked={formData.vatType === 'exclude'}
                onChange={() => setField('vatType', 'exclude')}
                className="accent-gray-800"
              />
              แยก VAT
            </label>
          </div>
        </Field>

    <div className="flex gap-2 items-end">
      <div className="flex-1">
        <Field label="วิธีการชำระเงิน">
          <LookupField
            label=""
            value={formData.paymentMethod ?? ''}
            placeholder="เลือกวิธีการชำระเงิน"
            onClick={() => setField('paymentMethod', '')}
          />
        </Field>
      </div>
      <div className="w-20"> {/* กำหนดความกว้างคงที่สำหรับช่องเลข */}
        <Field label="ที่อยู่พิมพ์">
          <input
            type="text"
            className={`${inputCls} text-center`}
            value={formData.printAddress ?? '1'}
            maxLength={1}
            onChange={(e) => setField('printAddress', e.target.value)}
          />
        </Field>
      </div>
    </div>
    </div>
</div>
  </div>
</CollapsibleSection>

      {/* ── Section 2: อุปกรณ์และของแถม ────────────────────────────────── */}
      <CollapsibleSection
        title="รายละเอียดอุปกรณ์และของแถม"
        subtitle="เพิ่มอุปกรณ์ภายในและภายนอก"
        icon={<TbTool className="w-4 h-4" />}
        badge={accessories.length > 0 ? `${accessories.length} รายการ` : undefined}
        defaultOpen
      >
        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">เพิ่มรายการใหม่</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <Field label="รหัสอุปกรณ์">
              <input type="text" value={newAcc.code} className={inputCls} placeholder="ACC-001"
                onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="ชื่ออุปกรณ์">
                <input type="text" value={newAcc.name} className={inputCls} placeholder="ชื่ออุปกรณ์"
                  onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} />
              </Field>
            </div>
            <Field label="สถานะของแถม">
              <select value={newAcc.is_gift} className={inputCls}
                onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' | 'A' })}>
                <option value="N">N</option>
                <option value="Y">Y</option>
                <option value="A">A</option>
              </select>
            </Field>
            <Field label="จำนวน">
              <input type="number" value={newAcc.quantity} min={1} className={inputCls}
                onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(e.target.value) })} />
            </Field>
            <Field label="ราคา/หน่วย">
              <input type="number" value={newAcc.unit_price} min={0} className={inputCls}
                onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(e.target.value) })} />
            </Field>
            <Field label="ส่วนลด">
              <input type="number" value={newAcc.discount} min={0} className={inputCls}
                onChange={(e) => setNewAcc({ ...newAcc, discount: Number(e.target.value) })} />
            </Field>
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={() => addAccessory('internal')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gray-900 text-white text-xs font-medium rounded-lg hover:bg-gray-700 transition-colors">
              <FaPlus className="w-3 h-3" /> เพิ่มรายการภายใน
            </button>
            <button onClick={() => addAccessory('external')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white text-gray-700 text-xs font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <FaPlus className="w-3 h-3" /> เพิ่มรายการภายนอก
            </button>
          </div>
        </div>

        {accessories.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <TbTool className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p className="text-xs">ยังไม่มีรายการอุปกรณ์</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['รหัส', 'ชื่ออุปกรณ์', 'ที่มา', 'ของแถม', 'จำนวน', 'ราคา/หน่วย', 'ส่วนลด', 'ยอดรวม', ''].map((h) => (
                    <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-400 tracking-wide uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {accessories.map((acc) => {
                  const total = acc.unit_price * acc.quantity - acc.discount;
                  return (
                    <tr key={acc.id} className="hover:bg-gray-50/50 group">
                      <td className="px-3 py-2.5 text-xs font-mono text-gray-400">{acc.code}</td>
                      <td className="px-3 py-2.5 text-sm text-gray-700">{acc.name}</td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${acc.source === 'internal' ? 'bg-gray-100 text-gray-600' : 'bg-gray-800 text-gray-100'}`}>
                          {acc.source === 'internal' ? 'ภายใน' : 'ภายนอก'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${acc.is_gift === 'Y' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 text-gray-500'}`}>
                          {acc.is_gift}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-center">{acc.quantity}</td>
                      <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-right">{acc.unit_price.toLocaleString()}</td>
                      <td className="px-3 py-2.5 text-sm text-red-400 tabular-nums text-right">{acc.discount > 0 ? `-${acc.discount.toLocaleString()}` : '—'}</td>
                      <td className="px-3 py-2.5 text-sm font-semibold text-gray-800 tabular-nums text-right">{total.toLocaleString()}</td>
                      <td className="px-3 py-2.5">
                        <button onClick={() => removeAccessory(acc.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                          <FaTrash className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-gray-200">
                  <td colSpan={7} className="px-3 py-2.5 text-xs font-semibold text-gray-500 text-right uppercase tracking-wide">รวมอุปกรณ์</td>
                  <td className="px-3 py-2.5 text-sm font-bold text-gray-800 tabular-nums text-right">฿{accessoryTotal.toLocaleString()}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </CollapsibleSection>

      {/* ── Section 3: ราคาสินค้า ──────────────────────────────────────── */}
      <CollapsibleSection
        title="ราคาสินค้า"
        subtitle="ราคา ส่วนลด เงินดาวน์ และราคาสุทธิ"
        icon={<TbCurrencyBaht className="w-4 h-4" />}
        defaultOpen
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">

          <Field label="ราคาขายหน้าร้าน">
            <input type="number" min={0} className={inputCls} value={formData.vehiclePrice ?? 0}
              onChange={(e) => setField('vehiclePrice', Number(e.target.value) || 0)} />
          </Field>

          <Field label="ราคาขายรถ">
            <input
              type="number"
              min={0}
              className={inputCls}
              value={formData.vehiclePrice ?? 0}
              onChange={(e) => setField('vehiclePrice', Number(e.target.value) || 0)}
            />
          </Field>

            <Field label="ราคาขายจริงรวมอุปกรณ์">
            <input
              type="number"
              min={0}
              className={inputCls}
              value={(formData.vehiclePrice ?? 0) + accessoryTotal}
              onChange={(e) => {
                const newVehiclePrice = Number(e.target.value) - accessoryTotal;
                setField('vehiclePrice', newVehiclePrice > 0 ? newVehiclePrice : 0);
              }}
             />
          </Field>

          <Field label="ส่วนลดเงินสด">
            <input type="number" min={0} className={inputCls} value={formData.cashDiscount ?? 0}
              onChange={(e) => setField('cashDiscount', Number(e.target.value) || 0)}
             />
          </Field>


          <Field label="เลขที่ใบกำกับ">
            <input
              className={inputCls}
              value={formData.invoiceNumber ?? ''}
              onChange={(e) => setField('invoiceNumber', e.target.value)}
            />
          </Field>

          
          <Field label="วันที่ใบกำกับ">
            <input
              className={inputCls}
              value={formData.invoiceDate ?? ''}
              onChange={(e) => setField('invoiceDate', e.target.value)}
            />
          </Field>

            <Field label="เครดิต">
            <input
              type="number"
              min={0} 
              className={inputCls}
              value={formData.creditTerm ?? 0}
              onChange={(e) => setField('creditTerm', Number(e.target.value) || 0)}    
            /> 
          </Field>

            <Field label="วันครบกำหนดชำระ">
            <input
              type="date"
              className={inputCls}
              value={formData.dueDate ?? ''}
              onChange={(e) => setField('dueDate', e.target.value)}
            />
          </Field>

          <Field label="รหัสพนักงานขาย">
          <LookupField
            label=""
            value={formData.salespersonId ?? ''}
            placeholder="เลือกพนักงานขาย"
            onClick={() => setField('salespersonId', '')}
          />
        </Field>

         <Field label="ค่าคอมพนักงานขาย">
            <input
              type="number"
              min={0} 
              className={inputCls}
              value={formData.salespersonCommission ?? 0}
              onChange={(e) => setField('salespersonCommission', Number(e.target.value) || 0)}
            /> 
          </Field>

            <Field label="เลขที่ใบปล่อยรถ">
            <input
              className={inputCls}
              value={formData.releaseDocumentNo ?? ''}
              onChange={(e) => setField('releaseDocumentNo', e.target.value)}
            /> 
          </Field>

           <Field label="วันที่ปล่อยรถ">
            <input
              type="date"
              className={inputCls}
              value={formData.releaseDate ?? ''}
              onChange={(e) => setField('releaseDate', e.target.value)}  
            />
          </Field>
          
         
        </div>
      </CollapsibleSection>

      {/* ── Section 4: กิจกรรมและเอกสาร ──────────────────────────────── */}
      <CollapsibleSection
        title="กิจกรรมและเอกสาร"
        subtitle="กิจกรรมการขาย เลขที่เอกสาร และการรับเอกสาร"
        icon={<TbFileText className="w-4 h-4" />}
        defaultOpen
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">

          <Field label="ค่าคอมบุคคลนอก">
            <input 
              type="number"
              min={0} 
              className={inputCls}
              value={formData.externalCommission ?? 0}
              onChange={(e) => setField('externalCommission', Number(e.target.value) || 0)}
            />
          </Field>

          <Field label="ค่าของแถม">
            <input 
              type="number"
              min={0} 
              className={inputCls}
              value={formData.giftValue ?? 0}
              onChange={(e) => setField('giftValue', Number(e.target.value) || 0)}         
            />
          </Field>

          <Field label="ค่าใช้จ่ายอื่นๆ">
            <input 
              type="number"
              min={0} 
              className={inputCls}
              value={formData.otherExpenses ?? 0}
              onChange={(e) => setField('otherExpenses', Number(e.target.value) || 0)}   
            />
          </Field>

            <Field label="เลขที่ใบลดหนี้">
            <input 
              className={inputCls}
              value={formData.debitNoteNo ?? ''}
              onChange={(e) => setField('debitNoteNo', e.target.value)}             
            />
          </Field>

           <Field label="จำนวนเงินใบลดหนี้">
            <input 
              type="number"
              min={0} 
              className={inputCls}
              value={formData.debitNoteAmount ?? 0}
              onChange={(e) => setField('debitNoteAmount', Number(e.target.value) || 0)}     
            />
          </Field>

           <Field label="กิจกรรมการขาย">
           <LookupField
              label=""
              value={formData.salesActivity ?? ''}
              placeholder="เลือกกิจกรรมการขาย"
              onClick={() => setField('salesActivity', '')}
          />
          </Field>

           <Field label="ผู้แนะนำการซื้อ">
           <LookupField
              label=""
              value={formData.referrer ?? ''}
              placeholder="เลือกผู้แนะนำการซื้อ"
              onClick={() => setField('referrer', '')}  
          />
          </Field>

          <Field label="หมายเหตุ">
            <input className={inputCls} value={formData.remark ?? ''}
              onChange={(e) => setField('remark', e.target.value)} />
          </Field>

        </div>
       
      </CollapsibleSection>

      {/* ── Section 5: แถมประกันและ พ.ร.บ ───────────────────────────── */}
      <CollapsibleSection
        title="แถมประกันและ พ.ร.บ"
        subtitle="ค่าเบี้ยประกันและค่า พ.ร.บ ที่มอบให้ลูกค้า"
        icon={<TbShield className="w-4 h-4" />}
        defaultOpen
      >
           
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
          
          <Field label="เลขที่ใบเบิก พ.ร.บ">            
            <input
              className={inputCls}
              value={formData.prorateDocumentNo ?? ''}
              onChange={(e) => setField('prorateDocumentNo', e.target.value)}  
             />
          </Field>

            <Field label="เลขที่กรมธรรม์">            
            <input
              className={inputCls}
              value={formData.insurancePolicyNo ?? ''}
              onChange={(e) => setField('insurancePolicyNo', e.target.value)}
             />
          </Field>

          <Field label="ยอดเงินแถม พ.ร.บ">            
            <input
              type="number"
              min={0} 
              className={inputCls}
              value={formData.prorateAmount ?? 0}
              onChange={(e) => setField('prorateAmount', Number(e.target.value) || 0)}
                   />
          </Field>

          <Field label="ต้นทุน พ.ร.บ">            
            <input
              type="number"
              min={0} 
              className={inputCls}
              value={formData.prorateCost ?? 0}
              onChange={(e) => setField('prorateCost', Number(e.target.value) || 0)}
               />
          </Field>
            <Field label="เลขที่ใบเบิกประกัน">
              <input
                className={inputCls}
                value={formData.insuranceDocumentNo ?? ''}
                onChange={(e) => setField('insuranceDocumentNo', e.target.value)}  
              />
            </Field>

             <Field label="เลขที่กรมธรรม์ประกัน">
              <input
                className={inputCls}
                value={formData.insurancePolicyNo ?? ''}
                onChange={(e) => setField('insurancePolicyNo', e.target.value)}  
              />
            </Field>
              <Field label="ยอดเงินแถม ประกัน">
              <input
                type="number"
                min={0} 
                className={inputCls}
                value={formData.insuranceAmount ?? 0}
                onChange={(e) => setField('insuranceAmount', Number(e.target.value) || 0)}  
               />
            </Field>
            
              <Field label="ต้นทุน ประกัน">
              <input
                type="number"
                min={0} 
                className={inputCls}
                value={formData.insuranceCost ?? 0}
                onChange={(e) => setField('insuranceCost', Number(e.target.value) || 0)}  
              />
              </Field>               
         
        </div>
      </CollapsibleSection>

{/* ── Section 6: สรุปรายการเก็บเงิน ───────────────────────────── */}
<CollapsibleSection
  title="สรุปรายการเก็บเงิน"
  subtitle="ยอดรวมทั้งหมดและยอดที่ต้องชำระ"
  icon={<TbReportMoney className="w-4 h-4" />}
  defaultOpen
>
  {/* ปุ่มเพิ่มรายการ */}
  <div className="flex justify-end mb-3">
    <button
      type="button"
      onClick={() =>
        setField('paymentItems', [
  ...paymentItems,
          { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0  },
        ])
      }
      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gray-900 text-white text-xs font-medium rounded-lg hover:bg-gray-700 transition-colors"
    >
      <FaPlus className="w-3 h-3" /> เพิ่มรายการ
    </button>
  </div>

  {/* ตาราง */}
  <div className="overflow-x-auto rounded-xl border border-gray-200">
    <table className="w-full text-sm">
      <thead>
        <tr className="bg-gray-50 border-b border-gray-200">
          {['ชำระค่า', 'รายการชำระ', 'มีภาษี', 'จำนวนเงิน', 'ส่วนลด', ''].map((h) => (
            <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 tracking-wide uppercase whitespace-nowrap">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-50">
        {paymentItems.length === 0 ? (
          <tr>
            <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
              <TbReportMoney className="w-7 h-7 mx-auto mb-2 text-gray-300" />
              ยังไม่มีรายการชำระเงิน
            </td>
          </tr>
        ) : (
          (formData.paymentItems ?? []).map((row: any, idx: number) => (
            <tr key={row.id} className="hover:bg-gray-50/60 group transition-colors">
              {/* ชำระค่า */}
              <td className="px-4 py-2.5">
                <input
                  type="text"
                  className={inputCls}
                  placeholder="ชำระค่า..."
                  value={row.paidBy}
                  onChange={(e) => {
                    const updated = [...(formData.paymentItems ?? [])];
                    updated[idx] = { ...updated[idx], paidBy: e.target.value };
                    setField('paymentItems', updated);
                  }}
                />
              </td>
              {/* รายการชำระ */}
              <td className="px-4 py-2.5">
                <input
                  type="text"
                  className={inputCls}
                  placeholder="รายการ..."
                  value={row.label}
                  onChange={(e) => {
                    const updated = [...(formData.paymentItems ?? [])];
                    updated[idx] = { ...updated[idx], label: e.target.value };
                    setField('paymentItems', updated);
                  }}
                />
              </td>
              {/* มีภาษี */}
              <td className="px-4 py-2.5 text-center">
                <input
                  type="checkbox"
                  checked={row.hasTax}
                  className="w-4 h-4 accent-gray-800 cursor-pointer"
                  onChange={(e) => {
                    const updated = [...(formData.paymentItems ?? [])];
                    updated[idx] = { ...updated[idx], hasTax: e.target.checked };
                    setField('paymentItems', updated);
                  }}
                />
              </td>
              {/* จำนวนเงิน */}
              <td className="px-4 py-2.5">
                <input
                  type="number"
                  min={0}
                  className={`${inputCls} text-right`}
                  value={row.amount}
                  onChange={(e) => {
                    const updated = [...(formData.paymentItems ?? [])];
                    updated[idx] = { ...updated[idx], amount: Number(e.target.value) || 0 };
                    setField('paymentItems', updated);
                  }}
                />
              </td>
              {/* ส่วนลด */}
              <td className="px-4 py-2.5">
                <input
                  type="number"
                  min={0}
                  className={`${inputCls} text-right`}
                  value={row.discount}
                  onChange={(e) => {
                    const updated = [...(formData.paymentItems ?? [])];
                    updated[idx] = { ...updated[idx], discount: Number(e.target.value) || 0 };
                    setField('paymentItems', updated);
                  }}
                />
              </td>
              {/* ปุ่มลบ */}
              <td className="px-4 py-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      'paymentItems',
                      (formData.paymentItems ?? []).filter((_: any, i: number) => i !== idx),
                    )
                  }
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                  title="ลบรายการ"
                >
                  <FaTrash className="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          ))
        )}
      </tbody>
      {/* Footer รวมยอด */}
      {(formData.paymentItems ?? []).length > 0 && (
        <tfoot>
          <tr className="border-t border-gray-200 bg-gray-50">
            <td colSpan={3} className="px-4 py-3 text-xs font-semibold text-gray-500 text-right uppercase tracking-wide">
              รวมทั้งสิ้น
            </td>
            <td className="px-4 py-3 text-sm font-bold text-gray-800 tabular-nums text-right">
              ฿{(formData.paymentItems ?? [])
                .reduce((sum: number, r: any) => sum + (r.amount - r.discount), 0)
                .toLocaleString()}
            </td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      )}
    </table>
  </div>

  {/* คำเตือน */}
  <p className="mt-3 text-xs text-gray-400 text-center">
    ⚠️ โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
  </p>
</CollapsibleSection>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <div className="flex justify-end gap-2.5 pt-2">
        <button type="button" onClick={handleCancel}
          className="inline-flex items-center gap-2 px-5 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors">
          <FaXmark className="w-3.5 h-3.5" /> ยกเลิก
        </button>
        <button type="button" onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-700 transition-colors shadow-sm">
          <FaFloppyDisk className="w-3.5 h-3.5" /> บันทึก
        </button>
      </div>
    </div>
  );
};

export default SalesOrderPage;