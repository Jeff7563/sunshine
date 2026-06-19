/**
 * ส่วนแสดงผล: หน้าต่าง Pop-up (Modals)
 * รวมหน้าต่างค้นหาและหน้าต่างจัดการข้อมูลย่อย เช่น สอบถามประวัติ, ค้นหาเจ้าหนี้, คลังสินค้า และเพิ่มสินค้า
 */
import React from 'react';

import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

import {
    TbSearch, TbFolder, TbX, TbPlus, TbBuildingWarehouse, TbFileText
} from 'react-icons/tb';

interface ModalProps {
    show: boolean;
    onClose: () => void;
}

export * from './ReceiveReviewModal';

// --- 1. Inquiry Modal ---
interface InquiryModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    searchType: string;
    setSearchType: (val: string) => void;
    records: any[];
    onSelect: (record: any) => void;
}

export const ReceiveInquiryModal: React.FC<InquiryModalProps> = ({
    show, onClose, search, setSearch, searchType, setSearchType, records, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40">
                            <TbFolder size={22} className="text-primary-500" />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-lg font-bold text-white tracking-tight">สอบถามใบรับสินค้าเข้าสต็อก</SectionTitle>
                            <BodyText className="text-[11px] text-slate-400 mt-0.5">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</BodyText>
                        </div>
                    </div>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="text-slate-400 hover:text-white transition-colors p-1">
                        <TbX size={22} />
                    </button>
                </div>
                <div className="h-[3px] bg-primary-500" />
                <div className="p-0 bg-white">
                    <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-100">
                        <span id="receive-inquiry-search-type-label" className="text-sm font-bold text-slate-500 shrink-0">ค้นหาตาม</span>
                        <select
                            id="receive-inquiry-search-type"
                            aria-labelledby="receive-inquiry-search-type-label"
                            className="h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm min-w-[200px]"
                            value={searchType}
                            onChange={(e) => setSearchType(e.target.value)}
                        >
                            <option value="docNo">เลขที่เอกสาร</option>
                            <option value="date">วันที่ทำรายการ</option>
                            <option value="supplier">ผู้จำหน่าย</option>
                            <option value="product">รหัสสินค้า</option>
                        </select>
                        <div className="flex-1 relative">
                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                autoFocus
                                className="w-full h-11 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-normal outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm transition-all"
                                placeholder="พิมพ์คำค้นหา..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                <tr className="divide-x divide-slate-50">
                                    <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                    <th className={`px-6 py-6 ${searchType === 'docNo' ? 'bg-primary-50/60 text-primary-600' : ''}`}>เลขที่เอกสาร</th>
                                    <th className={`px-6 py-6 ${searchType === 'date' ? 'bg-primary-50/60 text-primary-600' : ''}`}>วันที่ทำรายการ</th>
                                    <th className={`px-6 py-6 ${searchType === 'supplier' ? 'bg-primary-50/60 text-primary-600' : ''}`}>ผู้จำหน่าย</th>
                                    <th className={`px-6 py-6 ${searchType === 'product' ? 'bg-primary-50/60 text-primary-600' : ''}`}>รหัสสินค้า (ตัวอย่าง)</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                {records.filter(r =>
                                    r.docNo.toLowerCase().includes(search.toLowerCase()) ||
                                    r.supplier.toLowerCase().includes(search.toLowerCase()) ||
                                    r.productCode.toLowerCase().includes(search.toLowerCase())
                                ).map((p, index) => (
                                    <tr key={index} className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" onDoubleClick={() => onSelect(p)}>
                                        <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                        <td className={`px-6 py-5 font-bold ${searchType === 'docNo' ? 'bg-primary-50/40 text-primary-600' : 'text-slate-800'}`}>{p.docNo}</td>
                                        <td className={`px-6 py-5 font-medium ${searchType === 'date' ? 'bg-primary-50/40 text-primary-600' : 'text-slate-500'}`}>{p.receiveDate}</td>
                                        <td className={`px-6 py-5 font-bold ${searchType === 'supplier' ? 'bg-primary-50/40 text-primary-600' : 'text-slate-800'}`}>{p.supplier}</td>
                                        <td className={`px-6 py-5 font-bold ${searchType === 'product' ? 'bg-primary-50/40 text-primary-600' : 'text-slate-800'}`}>{p.productCode}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                            {records.length} รายการ — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
                        </span>
                        <div className="flex gap-4">
                            <button type="button" onClick={onClose} className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                            <button type="button" onClick={onClose} className="px-12 py-4 bg-primary-100 text-primary-600 rounded-[20px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-primary-200 transition-all active:scale-95 shadow-sm">ตกลง</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 2. Supplier Modal ---
interface SupplierModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    suppliers: any[];
    onSelect: (supplier: any) => void;
}

export const SupplierModal: React.FC<SupplierModalProps> = ({
    show, onClose, search, setSearch, suppliers, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[145] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-8 py-6 border-b border-slate-800 flex items-center justify-between bg-[#1a1a1a]">
                    <SectionTitle as="h3" className="text-lg font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-[#2a2a2a] rounded-xl border border-primary-500/40 text-primary-500">
                            <TbFolder size={20} />
                        </div>
                        เลือกข้อมูลเจ้าหนี้ / ผู้จำหน่าย
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={20} />
                    </button>
                </div>
                <div className="p-8 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                            placeholder="ค้นหาเจ้าหนี้ด้วย รหัส, ชื่อบริษัท, หรือเลขผู้เสียภาษี..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left border-separate border-spacing-y-2">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <th className="px-6 py-2">รหัสเจ้าหนี้</th>
                                    <th className="px-6 py-2">ชื่อบริษัท</th>
                                    <th className="px-6 py-2">เบอร์โทรศัพท์</th>
                                    <th className="px-6 py-2">เลขผู้เสียภาษี</th>
                                </tr>
                            </thead>
                            <tbody>
                                {suppliers.map((s, i) => (
                                    <tr
                                        key={i}
                                        className="hover:bg-primary-50 cursor-pointer group transition-all"
                                        onClick={() => onSelect(s)}
                                    >
                                        <td className="px-6 py-4 rounded-l-2xl bg-slate-50 group-hover:bg-white border-y border-l border-transparent group-hover:border-primary-200 text-sm font-bold text-primary-600">
                                            {s.vendor_id}
                                        </td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-sm font-bold text-slate-800">
                                            {s.vendor_name}
                                        </td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-xs font-bold text-slate-500">
                                            {s.phone_no || '-'}
                                        </td>
                                        <td className="px-6 py-4 rounded-r-2xl bg-slate-50 group-hover:bg-white border-y border-r border-transparent group-hover:border-primary-200 text-sm font-bold text-slate-800">
                                            {s.tax_id || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 3. Warehouse Modal ---
interface WarehouseModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    warehouses: any[];
    onSelect: (warehouse: any) => void;
}

export const WarehouseModal: React.FC<WarehouseModalProps> = ({
    show, onClose, search, setSearch, warehouses, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-8 py-6 border-b border-slate-800 flex items-center justify-between bg-[#1a1a1a]">
                    <SectionTitle as="h3" className="text-lg font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-[#2a2a2a] rounded-xl border border-primary-500/40 text-primary-500">
                            <TbBuildingWarehouse size={20} />
                        </div>
                        เลือกคลังสินค้า (Warehouse)
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={20} />
                    </button>
                </div>
                <div className="p-8 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                            placeholder="ค้นหาด้วยรหัส หรือชื่อคลัง..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left border-separate border-spacing-y-2">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <th className="px-6 py-2">รหัสคลัง</th>
                                    <th className="px-6 py-2">ชื่อคลังสินค้า</th>
                                    <th className="px-6 py-2">สาขาที่สังกัด</th>
                                </tr>
                            </thead>
                            <tbody>
                                {warehouses.map((w, i) => (
                                    <tr
                                        key={i}
                                        className="hover:bg-primary-50 cursor-pointer group transition-all"
                                        onClick={() => onSelect(w)}
                                    >
                                        <td className="px-6 py-4 rounded-l-2xl bg-slate-50 group-hover:bg-white border-y border-l border-transparent group-hover:border-primary-200 text-sm font-bold text-primary-600">
                                            {w.warehouse_code}
                                        </td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-sm font-bold text-slate-800">
                                            {w.warehouse_name}
                                        </td>
                                        <td className="px-6 py-4 rounded-r-2xl bg-slate-50 group-hover:bg-white border-y border-r border-transparent group-hover:border-primary-200 text-xs font-bold text-slate-500">
                                            {w.branch_name || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 4. Product Lookup Modal ---
interface ProductLookupModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    products: any[];
    onSelect: (product: any) => void;
}

export const ProductLookupModal: React.FC<ProductLookupModalProps> = ({
    show, onClose, search, setSearch, products, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[155] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-8 py-6 border-b border-slate-800 flex items-center justify-between bg-[#1a1a1a]">
                    <SectionTitle as="h3" className="text-lg font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-[#2a2a2a] rounded-xl border border-primary-500/40 text-primary-500">
                            <TbSearch size={20} />
                        </div>
                        ค้นหารายการสินค้าพรีเมียม / อะไหล่
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={20} />
                    </button>
                </div>
                <div className="p-8 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                            placeholder="ระบุรหัส หรือชื่อสินค้าเพื่อค้นหา..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left border-separate border-spacing-y-2">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <th className="px-6 py-2">รหัสสินค้า</th>
                                    <th className="px-6 py-2">ชื่อรายการสินค้า</th>
                                    <th className="px-6 py-2">หน่วยนับ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.filter(p => p.code.toLowerCase().includes(search.toLowerCase()) || p.name.toLowerCase().includes(search.toLowerCase())).map((p, i) => (
                                    <tr
                                        key={i}
                                        className="hover:bg-primary-50 cursor-pointer group transition-all"
                                        onClick={() => onSelect(p)}
                                    >
                                        <td className="px-6 py-4 rounded-l-2xl bg-slate-50 group-hover:bg-white border-y border-l border-transparent group-hover:border-primary-200 text-sm font-bold text-primary-600">{p.code}</td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-sm font-bold text-slate-800">{p.name}</td>
                                        <td className="px-6 py-4 rounded-r-2xl bg-slate-50 group-hover:bg-white border-y border-r border-transparent group-hover:border-primary-200 text-xs font-bold text-slate-400 text-center">{p.unit}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 5. Product Type Modal ---
interface ProductTypeModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    productTypes: any[];
    onSelect: (type: any) => void;
}

export const ProductTypeModal: React.FC<ProductTypeModalProps> = ({
    show, onClose, search, setSearch, productTypes, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-8 py-6 border-b border-slate-800 flex items-center justify-between bg-[#1a1a1a]">
                    <SectionTitle as="h3" className="text-lg font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-[#2a2a2a] rounded-xl border border-primary-500/40 text-primary-500">
                            <TbFolder size={20} />
                        </div>
                        เลือกประเภทสินค้า (Product Type)
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={20} />
                    </button>
                </div>
                <div className="p-8 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                            placeholder="ค้นหาประเภทสินค้า..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left border-separate border-spacing-y-2">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <th className="px-6 py-2">ชื่อประเภทสินค้า</th>
                                    <th className="px-6 py-2">หมายเหตุ</th>
                                    <th className="px-6 py-2">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {productTypes.filter(t => t.category_name.toLowerCase().includes(search.toLowerCase())).map((t, i) => (
                                    <tr
                                        key={i}
                                        className="hover:bg-primary-50 cursor-pointer group transition-all"
                                        onClick={() => onSelect(t)}
                                    >
                                        <td className="px-6 py-4 rounded-l-2xl bg-slate-50 group-hover:bg-white border-y border-l border-transparent group-hover:border-primary-200 text-sm font-bold text-primary-600">
                                            {t.category_name}
                                        </td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-sm font-bold text-slate-800">
                                            {t.remark || '-'}
                                        </td>
                                        <td className="px-6 py-4 rounded-r-2xl bg-slate-50 group-hover:bg-white border-y border-r border-transparent group-hover:border-primary-200 text-xs font-bold text-center">
                                            <span className={t.is_active ? 'text-green-600' : 'text-red-600'}>
                                                {t.is_active ? 'เปิด' : 'ปิด'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 6. Item Modal (Add/Edit Item) ---
interface ItemModalProps extends ModalProps {
    editingItem: any;
    onSave: (item: any) => void;
    onLookupProduct: () => void;
    onLookupWarehouse: () => void;
    onLookupProductType: () => void;
    form: any;
    /** เลือกสินค้าจาก ProductLookup ตอนเพิ่มรายการใหม่ (editingItem เป็น null) */
    pendingLineProduct?: { productCode: string; productName: string } | null;
    onPendingLineProductConsumed?: () => void;
    pendingProductType?: string | null;
    onPendingProductTypeConsumed?: () => void;
}

export const ItemModal: React.FC<ItemModalProps> = ({
    show,
    onClose,
    editingItem,
    onSave,
    onLookupProduct,
    onLookupWarehouse,
    onLookupProductType,
    form,
    pendingLineProduct,
    onPendingLineProductConsumed,
    pendingProductType,
    onPendingProductTypeConsumed,
}) => {
    const [localItem, setLocalItem] = React.useState<any>({
        productCode: '', productName: '', qty: 1, unitPrice: 0, totalPrice: 0, warehouse: form.warehouseCode, productType: ''
    });

    React.useEffect(() => {
        if (editingItem) {
            setLocalItem(editingItem);
        } else {
            setLocalItem({ productCode: '', productName: '', qty: 1, unitPrice: 0, totalPrice: 0, warehouse: form.warehouseCode, productType: '' });
        }
    }, [editingItem, form.warehouseCode, show]);

    React.useEffect(() => {
        if (!pendingLineProduct) return;
        setLocalItem((li: any) => ({
            ...li,
            productCode: pendingLineProduct.productCode,
            productName: pendingLineProduct.productName,
        }));
        onPendingLineProductConsumed?.();
    }, [pendingLineProduct, onPendingLineProductConsumed]);

    React.useEffect(() => {
        if (!pendingProductType) return;
        setLocalItem((li: any) => ({
            ...li,
            productType: pendingProductType,
        }));
        onPendingProductTypeConsumed?.();
    }, [pendingProductType, onPendingProductTypeConsumed]);

    if (!show) return null;

    const handleSave = () => {
        if (!localItem.productCode || localItem.qty <= 0) return;
        onSave({ ...localItem, totalPrice: localItem.qty * localItem.unitPrice });
    };

    return (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-10 py-6 border-b border-slate-800 flex items-center justify-between bg-[#1a1a1a]">
                    <SectionTitle as="h3" className="text-xl font-bold text-white flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#2a2a2a] rounded-2xl border border-primary-500/40 flex items-center justify-center text-primary-500">
                            <TbFileText size={24} aria-hidden />
                        </div>
                        {editingItem ? 'แก้ไขรายการสินค้า' : 'เพิ่มรายการสินค้าใหม่'}
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2.5 text-slate-400 hover:text-white transition-colors">
                        <TbX size={24} aria-hidden />
                    </button>
                </div>
                <div className="p-10 space-y-8 max-h-[75vh] overflow-y-auto custom-scrollbar">
                    {/* Section: Setup สินค้า */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
                            <TbFileText size={18} className="text-primary-500" />
                            <SectionTitle as="h4" className="text-sm font-black text-slate-800 uppercase tracking-widest">Setup สินค้า</SectionTitle>
                        </div>
                        
                        <div className="space-y-3">
                            <label htmlFor="receive-item-product-code" className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">รหัสสินค้า / ชื่อสินค้า</label>
                            <div className="flex gap-2">
                                <input
                                    id="receive-item-product-code"
                                    className="flex-1 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                                    placeholder="เลือกจากระบบ..."
                                    value={localItem.productCode}
                                    readOnly
                                />
                                <button type="button" onClick={onLookupProduct} aria-label="ค้นหาสินค้า" className="px-5 bg-primary-600 text-white rounded-2xl hover:bg-primary-700 shadow-lg shadow-primary-100 transition-all active:scale-95">
                                    <TbSearch size={20} aria-hidden />
                                </button>
                            </div>
                            <BodyText className="text-sm font-medium text-slate-400 ml-1 italic">{localItem.productName || 'กรุณาเลือกรายการสินค้า'}</BodyText>
                        </div>

                        <div className="space-y-3">
                            <label htmlFor="receive-item-product-type" className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">ประเภทสินค้า (Product Type)</label>
                            <div className="flex gap-2">
                                <input
                                    id="receive-item-product-type"
                                    className="flex-1 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                                    placeholder="เลือกประเภทสินค้า..."
                                    value={localItem.productType}
                                    readOnly
                                />
                                <button type="button" onClick={onLookupProductType} aria-label="ค้นหาประเภทสินค้า" className="px-5 bg-primary-600 text-white rounded-2xl hover:bg-primary-700 shadow-lg shadow-primary-100 transition-all active:scale-95">
                                    <TbSearch size={20} aria-hidden />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Section: รายละเอียดการรับ */}
                    <div className="space-y-6 pt-2">
                        <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
                            <TbPlus size={18} className="text-primary-500" />
                            <SectionTitle as="h4" className="text-sm font-black text-slate-800 uppercase tracking-widest">รายละเอียดการรับ</SectionTitle>
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label htmlFor="receive-item-qty" className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">จำนวนรับ</label>
                                <input
                                    id="receive-item-qty"
                                    type="number"
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                                    value={localItem.qty}
                                    onChange={(e) => setLocalItem({ ...localItem, qty: Number(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-3">
                                <label htmlFor="receive-item-unit-price" className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">ราคาต่อหน่วย (฿)</label>
                                <input
                                    id="receive-item-unit-price"
                                    type="number"
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                                    value={localItem.unitPrice}
                                    onChange={(e) => setLocalItem({ ...localItem, unitPrice: Number(e.target.value) })}
                                />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <label htmlFor="receive-item-warehouse" className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">คลังที่จัดเก็บ</label>
                            <div className="flex gap-2">
                                <input
                                    id="receive-item-warehouse"
                                    className="flex-1 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                                    value={localItem.warehouse}
                                    readOnly
                                />
                                <button type="button" onClick={onLookupWarehouse} aria-label="เลือกคลังสินค้า" className="px-5 bg-primary-600 text-white rounded-2xl hover:bg-primary-700 shadow-lg shadow-primary-100 transition-all active:scale-95">
                                    <TbBuildingWarehouse size={20} aria-hidden />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="px-10 py-4 text-sm font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                        <button type="button" onClick={handleSave} className="px-12 py-4 bg-primary-600 text-white rounded-3xl text-sm font-bold hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 active:scale-95">บันทึกรายการ</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 7. Branch Modal ---
interface BranchModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    branches: any[];
    onSelect: (branch: any) => void;
}

export const BranchModal: React.FC<BranchModalProps> = ({
    show, onClose, search, setSearch, branches, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[145] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-8 py-6 border-b border-slate-800 flex items-center justify-between bg-[#1a1a1a]">
                    <SectionTitle as="h3" className="text-lg font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-[#2a2a2a] rounded-xl border border-primary-500/40 text-primary-500">
                            <TbFolder size={20} className="text-primary-500" />
                        </div>
                        เลือกสาขาที่รับสินค้า
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={20} />
                    </button>
                </div>
                <div className="p-8 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                            placeholder="ค้นหาสาขาด้วยรหัส, ชื่อ, หรือจังหวัด..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left border-separate border-spacing-y-2">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <th className="px-6 py-2">รหัสสาขา</th>
                                    <th className="px-6 py-2">ชื่อสาขา</th>
                                    <th className="px-6 py-2">จังหวัด</th>
                                    <th className="px-6 py-2">เขต (Zone)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {branches.map((b, i) => (
                                    <tr
                                        key={i}
                                        className="hover:bg-primary-50 cursor-pointer group transition-all"
                                        onClick={() => onSelect(b)}
                                    >
                                        <td className="px-6 py-4 rounded-l-2xl bg-slate-50 group-hover:bg-white border-y border-l border-transparent group-hover:border-primary-200 text-sm font-bold text-primary-600">
                                            {b.branch_code}
                                        </td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-sm font-bold text-slate-800">
                                            {b.branch_name}
                                        </td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-xs font-bold text-slate-500">
                                            {b.province_name || '-'}
                                        </td>
                                        <td className="px-6 py-4 rounded-r-2xl bg-slate-50 group-hover:bg-white border-y border-r border-transparent group-hover:border-primary-200 text-xs font-bold text-slate-400">
                                            {b.zone_name || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 7. Employee Modal ---
interface EmployeeModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    employees: any[];
    onSelect: (employee: any) => void;
}

export const EmployeeModal: React.FC<EmployeeModalProps> = ({
    show, onClose, search, setSearch, employees, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[145] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-8 py-6 border-b border-slate-800 flex items-center justify-between bg-[#1a1a1a]">
                    <SectionTitle as="h3" className="text-lg font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-[#2a2a2a] rounded-xl border border-primary-500/40 text-primary-500">
                            <TbFolder size={20} className="text-primary-500" />
                        </div>
                        เลือกพนักงานรับสินค้า
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={20} />
                    </button>
                </div>
                <div className="p-8 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                            placeholder="ค้นหาพนักงานด้วยรหัส, ชื่อ-นามสกุล, หรือชื่อเล่น..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left border-separate border-spacing-y-2">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <th className="px-6 py-2">รหัสพนักงาน</th>
                                    <th className="px-6 py-2">ชื่อ-นามสกุล</th>
                                    <th className="px-6 py-2">ชื่อเล่น</th>
                                    <th className="px-6 py-2">แผนก</th>
                                </tr>
                            </thead>
                            <tbody>
                                {employees.map((emp, i) => (
                                    <tr
                                        key={i}
                                        className="hover:bg-primary-50 cursor-pointer group transition-all"
                                        onClick={() => onSelect(emp)}
                                    >
                                        <td className="px-6 py-4 rounded-l-2xl bg-slate-50 group-hover:bg-white border-y border-l border-transparent group-hover:border-primary-200 text-sm font-bold text-primary-600">
                                            {emp.employee_code}
                                        </td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-sm font-bold text-slate-800">
                                            {emp.first_name ? `${emp.first_name} ${emp.last_name}` : emp.employee_name || '-'}
                                        </td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-xs font-bold text-slate-500">
                                            {emp.nick_name || '-'}
                                        </td>
                                        <td className="px-6 py-4 rounded-r-2xl bg-slate-50 group-hover:bg-white border-y border-r border-transparent group-hover:border-primary-200 text-xs font-bold text-slate-400">
                                            {emp.dept_id || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 8. PO Modal ---
interface POModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    poNumbers: any[];
    onSelect: (po: any) => void;
}

export const POModal: React.FC<POModalProps> = ({
    show, onClose, search, setSearch, poNumbers, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[145] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-8 py-6 border-b border-slate-800 flex items-center justify-between bg-[#1a1a1a]">
                    <SectionTitle as="h3" className="text-lg font-bold text-white flex items-center gap-3">
                        <div className="p-2 bg-[#2a2a2a] rounded-xl border border-primary-500/40 text-primary-500">
                            <TbFileText size={20} />
                        </div>
                        เลือกเลขที่ใบสั่งซื้อ / รหัสเอกสาร
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={20} />
                    </button>
                </div>
                <div className="p-8 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all"
                            placeholder="ค้นหาเลขที่ P/O หรือชื่อผู้จำหน่าย..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left border-separate border-spacing-y-2">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <th className="px-6 py-2">รหัสเอกสาร / เลขที่ P/O</th>
                                    <th className="px-6 py-2">รายละเอียด / ผู้จำหน่าย</th>
                                    <th className="px-6 py-2 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {poNumbers.filter(po => po.no.toLowerCase().includes(search.toLowerCase()) || po.supplier.toLowerCase().includes(search.toLowerCase())).map((po, i) => (
                                    <tr
                                        key={i}
                                        className="hover:bg-primary-50 cursor-pointer group transition-all"
                                        onClick={() => onSelect(po)}
                                    >
                                        <td className="px-6 py-4 rounded-l-2xl bg-slate-50 group-hover:bg-white border-y border-l border-transparent group-hover:border-primary-200 text-sm font-bold text-primary-600">
                                            {po.no}
                                        </td>
                                        <td className="px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-sm font-bold text-slate-800">
                                            {po.supplier}
                                        </td>
                                        <td className="px-6 py-4 rounded-r-2xl bg-slate-50 group-hover:bg-white border-y border-r border-transparent group-hover:border-primary-200 text-xs font-bold text-center">
                                            <span className={`px-2 py-0.5 rounded-md ${po.status === 'รอรับสินค้า' ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-500'}`}>
                                                {po.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};