import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDraftStorage, formatDraftOwnerName } from '@/regionAPI/shared/useDraftStorage';
import { TbX, TbFileInvoice, TbBox, TbCalculator, TbPrinter, TbMail, TbPlus, TbChevronDown, TbSearch, TbTrash, TbCopy } from 'react-icons/tb';
import { InputField as Input, SelectField as Select, DatePicker as InputDate } from '@/components/forms';
import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader, SALES_TOOLS_CATALOG } from '@/features/sales/components';
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';
import { ModalFrame } from '@/components/ui/Modal';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';
export interface QuotationProductItem {
  id: string;
  product_type: string;
  brand: string;
  model_code: string;
  model: string;
  type: string;
  color: string;
  size: string;
  condition: string;
  price: number;
  chassis_no?: string;
  is_in_stock?: boolean;
}

export interface QuotationItem {
  id: number;
  quotation_code: string;
  quotation_date: string;
  branch_name: string;
  salesperson_name: string;
  customer_id: number | null;
  customer_code: string;
  customer_name: string;
  customer_address: string;
  tax_id: string;
  products: QuotationProductItem[];
  quantity: number;
  unit_price: number;
  total_price: number;
  goods_value: number;
  vat_amount: number;
  grand_total: number;
  status: 'draft' | 'issued' | 'approved' | 'rejected' | 'cancelled';
}
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useCurrentBranch } from '@/regionAPI/auth/queries';
import { fetchDocNoByPurpose } from '@/regionAPI/doc/doc_set_document_prefixes';
import { useCtmCustomers } from '@/regionAPI/ctm';

import {
  usePdProductBrand,
  usePdProductModel,
  usePdProductDesignStyle,
  usePdProductColor,
  usePdProductSize,
  usePdProductType,
  usePdProductCondition,
  usePdProductPrice,
  usePdMasterVehicle
} from '@/regionAPI/pd';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/queries';
import { SectionTitle } from '@/components/data-display/Typography';
import { Alert } from '@/utils/alerts/sweetalert';
import { calcVat } from '@/utils/core/vat';

const PRODUCT_TABLE_ALL_COLUMN_KEYS = [
  'no',
  'product_type',
  'brand',
  'model_code',
  'model',
  'type',
  'color',
  'size',
  'condition',
  'price',
  'count',
  'tools',
];

const PRODUCT_TABLE_DEFAULT_VISIBLE_KEYS = [...PRODUCT_TABLE_ALL_COLUMN_KEYS];

interface QuotationFormProps {
  item?: QuotationItem;
  onClose: () => void;
  onSave: (data: any) => void;
}

export interface QuotationDraftPayload {
  formData: Partial<QuotationItem>;
}

export const QUOTATION_DRAFT_STORAGE_KEY = 'draft_sl_quotation';

export const QuotationForm: React.FC<QuotationFormProps> = ({ item, onClose, onSave }) => {
  const { account } = useAuth();
  const { branch_code, branch_name } = useCurrentBranch();
  const branchFromToken = branch_name ?? '';
  const salespersonFromToken = account?.acc_user ?? '';
  const userName = formatDraftOwnerName(account);

  const [isTransactionActive, setIsTransactionActive] = useState(!!item);
  const [searchParams] = useSearchParams();
  const currentDraftIdRef = useRef<string | null>(null);
  const draftStorage = useDraftStorage<QuotationDraftPayload>(QUOTATION_DRAFT_STORAGE_KEY);

  const handleNew = () => {
    if (isTransactionActive || item) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) {
          currentDraftIdRef.current = null;
          setFormData({
            quotation_code: '',
            quotation_date: new Date().toISOString().split('T')[0],
            branch_name: branchFromToken,
            salesperson_name: salespersonFromToken,
            customer_id: null,
            customer_code: '',
            customer_name: '',
            customer_address: '',
            tax_id: '',
            products: [],
            quantity: 1,
            unit_price: 0,
            total_price: 0,
            goods_value: 0,
            vat_amount: 0,
            grand_total: 0,
            status: 'draft',
          });
          setIsTransactionActive(false);
        }
      });
    } else {
      setIsTransactionActive(true);
    }
  };

  const [includeVat] = useState(true);
  const [isCustomerLookupOpen, setIsCustomerLookupOpen] = useState(false);
  const [isNewCustomerOpen, setIsNewCustomerOpen] = useState(false);
  const [isBrandLookupOpen, setIsBrandLookupOpen] = useState(false);
  const [isModelLookupOpen, setIsModelLookupOpen] = useState(false);
  const [isTypeLookupOpen, setIsTypeLookupOpen] = useState(false);
  const [isColorLookupOpen, setIsColorLookupOpen] = useState(false);
  const [isSizeLookupOpen, setIsSizeLookupOpen] = useState(false);
  const [isChassisLookupOpen, setIsChassisLookupOpen] = useState(false);
  const [selectedChassisTargetId, setSelectedChassisTargetId] = useState<string | null>(null);

  const { data: customers } = useCtmCustomers();

  // ตัวเลือกทั้งหมดขับเคลื่อนจาก catalog สินค้าจริง (pd_master_vehicles):
  // เลือกยี่ห้อ → เห็นเฉพาะรุ่น/แบบ/สี/ขนาดที่มีรถ spec นั้นจริง และราคาดึงจาก catalog
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const [selectedModelId, setSelectedModelId] = useState<number | null>(null);

  const { data: allBrands } = usePdProductBrand();
  const { data: allModels } = usePdProductModel(selectedBrandId ?? undefined);
  const { data: allStyles } = usePdProductDesignStyle(selectedBrandId ?? undefined);
  const { data: allColors } = usePdProductColor(selectedBrandId ?? undefined);
  const { data: allSizes } = usePdProductSize();
  const { data: productPrices } = usePdProductPrice();
  const { data: masterVehicles } = usePdMasterVehicle();

  const vehiclesForBrand = selectedBrandId
    ? masterVehicles.filter((v) => v.pd_product_brand_id === selectedBrandId)
    : masterVehicles;
  const vehiclesForModel = selectedModelId
    ? vehiclesForBrand.filter((v) => v.pd_product_model_id === selectedModelId)
    : vehiclesForBrand;

  // จำกัดรายการตามที่ผูกไว้ใน catalog: ถ้ายี่ห้อ/รุ่นที่เลือกมีรถใน catalog แล้ว
  // รายการต้องมาจาก catalog เท่านั้น — ยี่ห้อที่ไม่ได้ผูกแบบ/ขนาดไว้จะได้ list ว่าง ไม่ใช่โชว์ทั้งหมด
  const restrictTo = <T extends { id: number }>(
    rows: T[],
    ids: Array<number | undefined>,
    strict: boolean,
  ): T[] => {
    const idSet = new Set(ids.filter((x): x is number => typeof x === 'number'));
    if (idSet.size > 0) return rows.filter((r) => idSet.has(r.id));
    return strict ? [] : rows;
  };

  const brands = restrictTo(allBrands, masterVehicles.map((v) => v.pd_product_brand_id), false);
  const models = restrictTo(allModels, vehiclesForBrand.map((v) => v.pd_product_model_id), vehiclesForBrand.length > 0);
  const colors = restrictTo(allColors, vehiclesForModel.map((v) => v.pd_product_color_id), vehiclesForModel.length > 0);
  const styles = restrictTo(allStyles, vehiclesForModel.map((v) => v.pd_product_design_style_id), vehiclesForModel.length > 0);
  const sizes = restrictTo(allSizes, vehiclesForModel.map((v) => v.pd_product_size_id), vehiclesForModel.length > 0);

  const findPrice = (brandId: number | null, modelId: number | null, styleId?: number | null) => {
    if (!brandId || !modelId) return null;

    // 1) ราคาขายจาก catalog (pd_master_vehicles.selling_price / selling_price_vat)
    const catalogMatches = masterVehicles.filter(
      (v) => v.pd_product_brand_id === brandId && v.pd_product_model_id === modelId
    );
    const catalogMatch =
      (styleId ? catalogMatches.find((v) => v.pd_product_design_style_id === styleId) : undefined) ??
      catalogMatches.find((v) => (v.selling_price_vat ?? v.selling_price) != null);
    const catalogPrice = catalogMatch?.selling_price_vat ?? catalogMatch?.selling_price;
    if (catalogPrice != null && catalogPrice > 0) return catalogPrice;

    // 2) fallback: ตารางราคาขาย (pd_product_price) — บางแถวเก็บ id ไว้ที่ top-level บางแถวอยู่ในส่วน cash
    const rowBrandId = (p: (typeof productPrices)[number]) => p.brand_id ?? p.cash?.brand_id ?? null;
    const rowModelId = (p: (typeof productPrices)[number]) => p.model_id ?? p.cash?.model_id ?? null;
    const rowStyleId = (p: (typeof productPrices)[number]) => p.design_style_id ?? p.cash?.design_style_id ?? null;
    const candidates = productPrices.filter(
      (p) => rowBrandId(p) === brandId && rowModelId(p) === modelId && p.is_active !== false
    );
    const match =
      (styleId ? candidates.find((p) => rowStyleId(p) === styleId) : undefined) ??
      candidates[0];
    if (!match) return null;
    return match.cash?.cash_price ?? match.retail_price_inc_vat ?? null;
  };

  // เผื่อราคาโหลดมาช้ากว่าตอนกดเลือกรุ่น — เติมราคาให้ทีหลังเฉพาะตอนที่ผู้ใช้ยังไม่ได้กรอกเอง
  useEffect(() => {
    if (!selectedBrandId || !selectedModelId) return;
    setMasterProduct((prev) => {
      if (prev.price !== 0) return prev;
      const price = findPrice(selectedBrandId, selectedModelId);
      return price !== null ? { ...prev, price } : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productPrices, selectedBrandId, selectedModelId]);
  const { data: productTypes } = usePdProductType();
  const { data: productConditions } = usePdProductCondition();

  const { data: stockBalances } = useStVehicleStockBalance();
  const chassisList = stockBalances
    .filter((s) => !!s.chassis_number)
    .map((s) => ({
      chassis_no: s.chassis_number ?? '',
      engine_no: s.engine_number ?? '',
      status: s.status,
    }));

  const [formData, setFormData] = useState<Partial<QuotationItem>>({
    quotation_code: '',
    quotation_date: new Date().toISOString().split('T')[0],
    branch_name: branchFromToken,
    salesperson_name: salespersonFromToken,
    
    customer_id: null,
    customer_code: '',
    customer_name: '',
    customer_address: '',
    tax_id: '',

    products: [],

    quantity: 1,
    unit_price: 0,
    total_price: 0,
    goods_value: 0,
    vat_amount: 0,
    grand_total: 0,

    status: 'draft',
    ...item
  });

  // --- State สำหรับส่วนจัดการรถ (Tab 2) ---
  const [masterProduct, setMasterProduct] = useState<QuotationProductItem>({
    id: '',
    product_type: '',
    brand: '',
    model_code: '',
    model: '',
    type: '',
    color: '',
    size: '',
    condition: '',
    price: 0,
    chassis_no: '',
    is_in_stock: false
  });
  const [bulkAddQuantity, setBulkAddQuantity] = useState(1);
  const [selectedCells, setSelectedCells] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [isColorDropdownOpen, setIsColorDropdownOpen] = useState(false);
  const [tableFilterText, setTableFilterText] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  
  const [bulkDeleteField, setBulkDeleteField] = useState<keyof QuotationProductItem | ''>('');
  const [bulkDeleteValue, setBulkDeleteValue] = useState<string>('');

  const toggleGroupCell = useCallback((groupItems: QuotationProductItem[], field: string) => {
    const allSelected = groupItems.every(p => selectedCells.includes(`${p.id}.${field}`));
    if (allSelected) {
      const keysToRemove = groupItems.map(p => `${p.id}.${field}`);
      setSelectedCells(prev => prev.filter(k => !keysToRemove.includes(k)));
    } else {
      const keysToAdd = groupItems.map(p => `${p.id}.${field}`);
      setSelectedCells(prev => Array.from(new Set([...prev, ...keysToAdd])));
    }
  }, [selectedCells]);

  const isGroupCellSelected = useCallback((groupItems: QuotationProductItem[], field: string) => {
    if (groupItems.length === 0) return false;
    return groupItems.every(p => selectedCells.includes(`${p.id}.${field}`));
  }, [selectedCells]);

  const isFieldEnabled = (field: string) => {
    if (selectedCells.length === 0) return true;
    return selectedCells.some(cell => cell.endsWith(`.${field}`));
  };

  // สร้าง ID แบบสุ่มสำหรับการใช้งานใน Frontend
  const generateId = () => Math.random().toString(36).substr(2, 9);

  // --- Bulk Operations Logic ---
  const handleBulkAdd = () => {
    if (bulkAddQuantity < 1) return;
    
    // ราคาใน catalog แยกตามสี (brand+model+color) — เลือกหลายสีแล้วแต่ละสีใช้ราคาของตัวเอง
    const priceForColor = (colorName: string): number => {
      if (!selectedBrandId || !selectedModelId) return masterProduct.price;
      const colorId = allColors.find((c) => c.name === colorName)?.id;
      if (colorId != null) {
        const v = masterVehicles.find(
          (mv) =>
            mv.pd_product_brand_id === selectedBrandId &&
            mv.pd_product_model_id === selectedModelId &&
            mv.pd_product_color_id === colorId &&
            (mv.selling_price_vat ?? mv.selling_price) != null
        );
        const p = v?.selling_price_vat ?? v?.selling_price;
        if (p != null && p > 0) return p;
      }
      return masterProduct.price;
    };

    const newProducts: QuotationProductItem[] = [];
    if (selectedColors.length > 0) {
      selectedColors.forEach(color => {
        for (let i = 0; i < bulkAddQuantity; i++) {
          newProducts.push({
            ...masterProduct,
            color,
            price: priceForColor(color),
            id: generateId(),
            chassis_no: masterProduct.chassis_no && i === 0 ? masterProduct.chassis_no : '', // Only apply chassis to the first one if multiple are added
          });
        }
      });
    } else {
      for (let i = 0; i < bulkAddQuantity; i++) {
        newProducts.push({
          ...masterProduct,
          id: generateId(),
          chassis_no: masterProduct.chassis_no && i === 0 ? masterProduct.chassis_no : '',
        });
      }
    }
    
    const updated = [...(formData.products || []), ...newProducts];
    setFormData(prev => ({ ...prev, products: updated, quantity: updated.length }));
    setSelectedColors([]);
    setIsColorDropdownOpen(false);
  };

  const handleBulkUpdate = () => {
    if (selectedCells.length === 0) return;
    const updated = (formData.products || []).map(p => {
      const updates: any = {};
      if (selectedCells.includes(`${p.id}.product_type`)) updates.product_type = masterProduct.product_type;
      if (selectedCells.includes(`${p.id}.brand`)) updates.brand = masterProduct.brand;
      if (selectedCells.includes(`${p.id}.model`)) {
        updates.model = masterProduct.model;
        updates.model_code = masterProduct.model_code;
      }
      if (selectedCells.includes(`${p.id}.type`)) updates.type = masterProduct.type;
      if (selectedCells.includes(`${p.id}.color`)) updates.color = masterProduct.color;
      if (selectedCells.includes(`${p.id}.size`)) updates.size = masterProduct.size;
      if (selectedCells.includes(`${p.id}.condition`)) updates.condition = masterProduct.condition;
      if (selectedCells.includes(`${p.id}.price`)) updates.price = masterProduct.price;
      return { ...p, ...updates };
    });
    setFormData(prev => ({ ...prev, products: updated }));
    setSelectedCells([]);
  };

  const handleMasterChange = (field: keyof QuotationProductItem, value: any) => {
    setMasterProduct(prev => ({ ...prev, [field]: value }));
  };

  const handleInlineChange = (id: string, field: keyof QuotationProductItem, value: any) => {
    const updated = (formData.products || []).map(p => p.id === id ? { ...p, [field]: value } : p);
    setFormData(prev => ({ ...prev, products: updated }));
  };

  const filteredProducts = (formData.products || []).filter(p => {
    if (!tableFilterText) return true;
    const searchStr = tableFilterText.toLowerCase();
    return (p.brand || '').toLowerCase().includes(searchStr) ||
           (p.model || '').toLowerCase().includes(searchStr) ||
           (p.model_code || '').toLowerCase().includes(searchStr) ||
           (p.chassis_no || '').toLowerCase().includes(searchStr) ||
           (p.color || '').toLowerCase().includes(searchStr) ||
           (p.type || '').toLowerCase().includes(searchStr);
  });

  // Group products for display
  type ProductGroup = {
    id: string;
    key: string;
    product_type: string;
    brand: string;
    model_code: string;
    model: string;
    type: string;
    color: string;
    size: string;
    condition: string;
    items: QuotationProductItem[];
  };

  const groupedProducts = filteredProducts.reduce((acc, p) => {
    const key = `${p.product_type}-${p.brand}-${p.model_code}-${p.model}-${p.type}-${p.color}-${p.size}-${p.condition}`;
    if (!acc[key]) {
      acc[key] = {
        id: key,
        key,
        product_type: p.product_type,
        brand: p.brand,
        model_code: p.model_code,
        model: p.model,
        type: p.type,
        color: p.color,
        size: p.size,
        condition: p.condition,
        items: []
      };
    }
    acc[key].items.push(p);
    return acc;
  }, {} as Record<string, ProductGroup>);

  const groupRows = Object.values(groupedProducts);

  const toggleGroup = (key: string) => {
    setExpandedGroups(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const availableDeleteValues = bulkDeleteField 
    ? Array.from(new Set((formData.products || []).map(p => p[bulkDeleteField] as string).filter(Boolean))) 
    : [];

  const handleBulkDeleteExecute = () => {
    if (!bulkDeleteField || !bulkDeleteValue) return;
    const fieldLabel = bulkDeleteField === 'brand' ? 'ยี่ห้อ' : 
                       bulkDeleteField === 'model' ? 'รุ่น' : 
                       bulkDeleteField === 'type' ? 'แบบ' : 
                       bulkDeleteField === 'color' ? 'สี' : 'สภาพ';
    const count = (formData.products || []).filter(p => p[bulkDeleteField] === bulkDeleteValue).length;
    Alert.confirm('ยืนยันการลบแบบกลุ่ม', `คุณต้องการลบรถที่${fieldLabel}เป็น "${bulkDeleteValue}" ทั้งหมด ${count} คัน ใช่หรือไม่?`).then(result => {
      if (result.isConfirmed) {
        const updated = (formData.products || []).filter(p => p[bulkDeleteField] !== bulkDeleteValue);
        setFormData(prev => ({ ...prev, products: updated, quantity: updated.length }));
      }
    });
  };

  const rememberPreferences = useRememberPreference('sales.quotation.products.remember', true);

  const productColumnDefs = useMemo(
    () => [
      {
        key: 'no',
        header: 'ลำดับ',
        render: (_row: ProductGroup, index?: number) => (
          <span className="font-bold text-slate-600">{(index ?? 0) + 1}</span>
        ),
      },
      {
        key: 'product_type',
        header: 'ประเภทสินค้า',
        render: (group: ProductGroup) => (
          <label className="flex items-center gap-2 cursor-pointer font-medium">
            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-red-500 cursor-pointer" checked={isGroupCellSelected(group.items, 'product_type')} onChange={() => toggleGroupCell(group.items, 'product_type')} />
            <span>{group.product_type === 'part' ? 'อะไหล่' : 'รถจักรยานยนต์'}</span>
          </label>
        ),
      },
      {
        key: 'brand',
        header: 'ยี่ห้อ',
        render: (group: ProductGroup) => (
          <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-red-500 cursor-pointer" checked={isGroupCellSelected(group.items, 'brand')} onChange={() => toggleGroupCell(group.items, 'brand')} />
            <span>{group.brand}</span>
          </label>
        ),
      },
      {
        key: 'model_code',
        header: 'รหัสรุ่น',
        render: (group: ProductGroup) => group.model_code,
      },
      {
        key: 'model',
        header: 'รุ่น',
        render: (group: ProductGroup) => (
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-red-500 cursor-pointer" checked={isGroupCellSelected(group.items, 'model')} onChange={() => toggleGroupCell(group.items, 'model')} />
            <span>{group.model}</span>
          </label>
        ),
      },
      {
        key: 'type',
        header: 'แบบ',
        render: (group: ProductGroup) => (
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-red-500 cursor-pointer" checked={isGroupCellSelected(group.items, 'type')} onChange={() => toggleGroupCell(group.items, 'type')} />
            <span>{group.type}</span>
          </label>
        ),
      },
      {
        key: 'color',
        header: 'สี',
        render: (group: ProductGroup) => (
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-red-500 cursor-pointer" checked={isGroupCellSelected(group.items, 'color')} onChange={() => toggleGroupCell(group.items, 'color')} />
            <span>{group.color}</span>
          </label>
        ),
      },
      {
        key: 'size',
        header: 'ขนาด',
        render: (group: ProductGroup) => (
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-red-500 cursor-pointer" checked={isGroupCellSelected(group.items, 'size')} onChange={() => toggleGroupCell(group.items, 'size')} />
            <span>{group.size}</span>
          </label>
        ),
      },
      {
        key: 'condition',
        header: 'สภาพ',
        render: (group: ProductGroup) => (
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-red-500 cursor-pointer" checked={isGroupCellSelected(group.items, 'condition')} onChange={() => toggleGroupCell(group.items, 'condition')} />
            <span>{group.condition}</span>
          </label>
        ),
      },
      {
        key: 'price',
        header: 'ราคา',
        align: 'right' as const,
        render: (group: ProductGroup) => (
          <label className="flex items-center justify-end gap-2 cursor-pointer font-medium text-emerald-600">
            <span>
              {(() => {
                const prices = Array.from(new Set(group.items.map((p) => p.price)));
                if (prices.length === 1) return prices[0]! > 0 ? prices[0]!.toLocaleString() : '';
                return `${Math.min(...prices).toLocaleString()} - ${Math.max(...prices).toLocaleString()}`;
              })()}
            </span>
            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-red-500 cursor-pointer" checked={isGroupCellSelected(group.items, 'price')} onChange={() => toggleGroupCell(group.items, 'price')} />
          </label>
        ),
      },
      {
        key: 'count',
        header: 'จำนวน',
        align: 'center' as const,
        render: (group: ProductGroup) => (
          <span className="inline-flex items-center justify-center bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-bold">
            {group.items.length}
          </span>
        ),
      },
      {
        key: 'tools',
        header: 'จัดการ',
        align: 'center' as const,
        render: (group: ProductGroup) => (
          <div className="flex items-center justify-center gap-1">
            <button
              type="button"
              onClick={() => toggleGroup(group.key)}
              className={`p-1.5 rounded-lg transition-colors ${expandedGroups.includes(group.key) ? 'bg-blue-100 text-blue-600' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}
              title="ดูรายการคัน"
            >
              <TbChevronDown className={`transition-transform duration-200 ${expandedGroups.includes(group.key) ? 'rotate-180' : ''}`} size={18} />
            </button>
            <button
              type="button"
              title="คัดลอกกลุ่มนี้"
              onClick={() => {
                const duplicated = group.items.map((item: QuotationProductItem) => ({ ...item, id: generateId(), chassis_no: '' }));
                const updated = [...(formData.products || []), ...duplicated];
                setFormData(prev => ({ ...prev, products: updated, quantity: updated.length }));
              }}
              className="text-blue-400 hover:text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg transition-colors"
            >
              <TbCopy size={16} />
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => {
                const updated = (prev.products || []).filter(item => !group.items.find((gItem: QuotationProductItem) => gItem.id === item.id));
                return { ...prev, products: updated, quantity: updated.length };
              })}
              className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
              title="ลบกลุ่มนี้"
            >
              <TbTrash size={16} />
            </button>
          </div>
        ),
      },
    ],
    [expandedGroups, formData.products, isGroupCellSelected, toggleGroupCell],
  );

  const { visibleColumns: visibleProductColumns, handleColumnOrderChange: handleProductColumnOrderChange, columnPickerProps: productColumnPickerProps } = useStockTableColumns(
    productColumnDefs,
    {
      allKeys: PRODUCT_TABLE_ALL_COLUMN_KEYS,
      defaultVisibleKeys: PRODUCT_TABLE_DEFAULT_VISIBLE_KEYS,
      storageKey: 'sales.quotation.products.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  const renderExpandedProductRow = (group: ProductGroup, gIdx?: number) => (
    <div className="bg-slate-50/50 p-4 border-t border-blue-100/50 shadow-inner">
      <table className="w-full text-sm text-left bg-white border border-slate-200 rounded-lg overflow-hidden">
        <thead className="bg-slate-100 text-slate-600 text-xs">
          <tr>
            <th className="px-4 py-2 w-16 text-center border-b border-slate-200">ลำดับย่อย</th>
            <th className="px-4 py-2 w-32 border-b border-slate-200 text-center">สถานะสต๊อก</th>
            <th className="px-4 py-2 border-b border-slate-200">เลขตัวถัง</th>
            <th className="px-4 py-2 w-36 border-b border-slate-200 text-right">ราคาต่อคัน</th>
            <th className="px-4 py-2 w-24 text-center border-b border-slate-200">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {group.items.map((item: QuotationProductItem, iIdx: number) => (
            <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
              <td className="px-4 py-2 text-center text-slate-500 font-medium">
                {(gIdx ?? 0) + 1}.{iIdx + 1}
              </td>
              <td className="px-4 py-2 text-center">
                {item.chassis_no ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-green-100 text-green-700 w-full justify-center">
                    มีในคลัง
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-orange-100 text-orange-700 w-full justify-center">
                    ไม่มีรถในคลัง
                  </span>
                )}
              </td>
              <td className="px-4 py-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="ยังไม่มีเลขตัวถัง"
                    value={item.chassis_no || ''}
                    onChange={(e) => handleInlineChange(item.id, 'chassis_no', e.target.value)}
                    className="h-8 px-3 flex-1 max-w-[200px] border border-slate-300 rounded-md text-sm outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChassisTargetId(item.id);
                      setIsChassisLookupOpen(true);
                    }}
                    className="h-8 px-2 bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 rounded-md flex items-center justify-center transition-colors shadow-sm"
                    title="ค้นหาจากสต๊อก"
                  >
                    <TbSearch size={16} />
                  </button>
                </div>
              </td>
              <td className="px-4 py-2">
                <input
                  type="number"
                  min={0}
                  value={item.price || ''}
                  onChange={(e) => handleInlineChange(item.id, 'price', Number(e.target.value))}
                  className="h-8 px-3 w-full border border-slate-300 rounded-md text-sm outline-none focus:border-blue-500 text-right"
                />
              </td>
              <td className="px-4 py-2 text-center">
                <button
                  type="button"
                  onClick={() => setFormData(prev => {
                    const updated = (prev.products || []).filter(p => p.id !== item.id);
                    return { ...prev, products: updated, quantity: updated.length };
                  })}
                  className="text-red-400 hover:text-red-600 bg-white border border-red-100 shadow-sm p-1.5 rounded-lg transition-colors"
                  title="ลบคันนี้"
                >
                  <TbX size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  useEffect(() => {
    if (item || formData.quotation_code || !isTransactionActive) return;
    fetchDocNoByPurpose('quotation', [], branch_code ?? '').then(docNo => {
      if (docNo) setFormData(prev => ({ ...prev, quotation_code: docNo }));
    });
  }, [branch_code, item, isTransactionActive, formData.quotation_code]);

  const saveDraft = () => {
    if (!formData.customer_name) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณากรอกชื่อลูกค้าก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const draftName = `ร่าง: ${formData.quotation_code || 'ยังไม่มีเลขที่'} - ${formData.customer_name} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, { formData }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = useCallback((draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setFormData(draft.payload.formData);
    setIsTransactionActive(true);
    Alert.success('สำเร็จ', 'โหลดข้อมูลฉบับร่างเรียบร้อยแล้ว');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const { goodsValue, vatAmount, grandTotal } = calcVat(formData.unit_price || 0, formData.quantity || 0, includeVat);
    setFormData(prev => ({
      ...prev,
      total_price: grandTotal,
      goods_value: goodsValue,
      vat_amount: vatAmount,
      grand_total: grandTotal,
    }));
  }, [formData.quantity, formData.unit_price, includeVat]);

  const handleChange = (field: keyof QuotationItem, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title={item ? 'แก้ไขใบเสนอราคา' : 'ใบเสนอราคา'}
          icon={TbFileInvoice}
          onBack={onClose}
          onInquiry={onClose}
          onCancel={onClose}
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          notifySave={{
            triggerId: 'btn-quotation-save',
            editingId: item?.id ?? null,
            onCancel: onClose,
            onSubmit: () => onSave(formData),
            onDraft: saveDraft,
            formData,
          }}
          docNo={item ? item.quotation_code : formData.quotation_code}
          docLabel="เลขที่ใบเสนอราคา"
          leftActions={null}
          toolsScope="sales-quotation"
          toolsFullCatalog={SALES_TOOLS_CATALOG}
          toolsCatalog={[
            {
              id: 'print-quotation',
              label: 'พิมพ์ใบเสนอราคา',
              icon: TbPrinter,
              onClick: () => window.print(),
            },
            {
              id: 'send-email-quotation',
              label: 'ส่งอีเมลใบเสนอราคา',
              icon: TbMail,
              onClick: () => alert('กำลังส่งอีเมลให้ลูกค้า...'),
            },
          ]}
        />
      }
    >
      {/* Right Column (Main Form Content) */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
          <div className="flex items-center py-4">
            <span className="font-bold text-slate-800 text-lg">รายละเอียดใบเสนอราคา</span>
          </div>
          <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
            <span className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic whitespace-nowrap">
              {formData.status === 'draft' ? 'ฉบับร่าง (Draft)' : 'เผยแพร่แล้ว'}
            </span>
          </div>
        </div>

        <div className="p-6 space-y-12">
          {/* --- Section 1 --- */}
          <div className="space-y-6">
            <SectionTitle className="text-lg font-bold text-slate-800 pb-2 border-b border-slate-200 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">1</span> 
              ข้อมูลเอกสาร & ลูกค้า
            </SectionTitle>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Input 
                label="เลขที่ใบเสนอราคา" 
                value={formData.quotation_code} 
                disabled 
                placeholder="Auto Generate"
                className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
              />
              <InputDate 
                label="วันที่ใบเสนอราคา" 
                value={formData.quotation_date || ''} 
                onChange={(val) => handleChange('quotation_date', val)}
              />
              <Input
                label="สาขาที่ออกใบเสนอราคา"
                value={formData.branch_name}
                disabled
                className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
              />
              <Input 
                label="ผู้ออกใบเสนอราคา" 
                value={formData.salesperson_name} 
                onChange={(e) => handleChange('salesperson_name', e.target.value)}
                className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <LookupField
                label="รหัสลูกค้า"
                value={formData.customer_code}
                onClick={() => setIsCustomerLookupOpen(true)}
                readOnly={false}
                onChange={(e) => handleChange('customer_code', e.target.value)}
                compact
              />
              <Input 
                label="ชื่อ-นามสกุล" 
                value={formData.customer_name} 
                onChange={(e) => handleChange('customer_name', e.target.value)}
                className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
              />
              <Input 
                label="ที่อยู่" 
                value={formData.customer_address} 
                onChange={(e) => handleChange('customer_address', e.target.value)}
                className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
              />
              <Input 
                label="เลขประจำตัวผู้เสียภาษี" 
                value={formData.tax_id} 
                onChange={(e) => handleChange('tax_id', e.target.value)}
                className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
              />
            </div>
          </div>

          {/* --- Section 2 --- */}
          <div className="space-y-6">
            <SectionTitle className="text-lg font-bold text-slate-800 pb-2 border-b border-slate-200 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">2</span> 
              รายละเอียดสินค้า
            </SectionTitle>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">
                  เพิ่มรายการสินค้า (Master Form)
                </span>
                {selectedCells.length > 0 && (
                  <span className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                    เลือกอยู่ {selectedCells.length} ช่อง
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-x-8">
                <Select 
                  label="ประเภทสินค้า" 
                  value={masterProduct.product_type} 
                  onChange={(e) => handleMasterChange('product_type', e.target.value)}
                  disabled={!isFieldEnabled('product_type')}
                  options={productTypes.map((t) => ({
                    value: t.pd_product_type_code,
                    label: t.pd_product_type_name,
                  }))}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <LookupField
                  label="ยี่ห้อ"
                  value={masterProduct.brand}
                  onChange={(val: string | number) => handleMasterChange('brand', String(val))}
                  onClick={() => setIsBrandLookupOpen(true)}
                  disabled={!isFieldEnabled('brand')}
                  placeholder="พิมพ์ค้นหายี่ห้อ..."
                  options={(brands || []).map((b: any) => {
                    const name = b.name ?? b.brand_name;
                    return { value: name, label: name };
                  })}
                  compact
                />
                <LookupField
                  label="รุ่น"
                  value={masterProduct.model}
                  onChange={(val: string | number) => {
                    handleMasterChange('model', String(val));
                    const modelsList = models as Array<{ name?: string; model_name?: string; code?: string; model_code?: string }>;
                    const found = modelsList.find((m) => (m.name ?? m.model_name) === val);
                    if (found) handleMasterChange('model_code', found.code ?? found.model_code);
                  }}
                  onClick={() => setIsModelLookupOpen(true)}
                  disabled={!isFieldEnabled('model')}
                  placeholder="พิมพ์ค้นหารุ่น..."
                  options={(models || []).map((m: any) => {
                    const name = m.name ?? m.model_name;
                    return { value: name, label: name };
                  })}
                  compact
                />
                <LookupField
                  label="แบบ"
                  value={masterProduct.type}
                  onChange={(val: string | number) => handleMasterChange('type', String(val))}
                  onClick={() => setIsTypeLookupOpen(true)}
                  disabled={!isFieldEnabled('type')}
                  placeholder="พิมพ์ค้นหาแบบ..."
                  options={(styles || []).map((s: any) => {
                    const name = s.name ?? s.style_name;
                    return { value: name, label: name };
                  })}
                  compact
                />
                <div className="relative">
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5">สี (เลือกได้หลายสี)</label>
                  <div 
                    className={`h-[38px] px-3 py-2 text-sm rounded-lg border bg-white flex items-center justify-between cursor-pointer ${!isFieldEnabled('color') ? 'bg-slate-50 border-slate-200 cursor-not-allowed opacity-70' : 'border-slate-300 hover:border-blue-400'}`}
                    onClick={() => {
                      if (isFieldEnabled('color')) setIsColorDropdownOpen(!isColorDropdownOpen);
                    }}
                  >
                    <span className="truncate flex-1 text-slate-700">
                      {selectedColors.length > 0 ? `เลือกแล้ว ${selectedColors.length} สี` : (masterProduct.color || 'เลือกสี...')}
                    </span>
                    <TbChevronDown className="text-slate-400 shrink-0 ml-2" />
                  </div>
                  {isColorDropdownOpen && (
                    <div className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-xl p-2">
                      <div className="flex flex-col gap-1">
                        {colors?.map((c) => (
                          <label key={c.id} className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded cursor-pointer">
                            <input
                              type="checkbox"
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              checked={selectedColors.includes(c.name)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedColors(prev => [...prev, c.name]);
                                  handleMasterChange('color', '');
                                } else {
                                  setSelectedColors(prev => prev.filter(color => color !== c.name));
                                }
                              }}
                            />
                            <span className="text-sm text-slate-700">{c.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <LookupField
                  label="ขนาด"
                  value={masterProduct.size}
                  onChange={(val: string | number) => handleMasterChange('size', String(val))}
                  onClick={() => setIsSizeLookupOpen(true)}
                  disabled={!isFieldEnabled('size')}
                  placeholder="พิมพ์ค้นหาขนาด..."
                  options={(sizes || []).map((s: any) => {
                    const name = s.name ?? s.size_name;
                    return { value: name, label: name };
                  })}
                  compact
                />
                <Select 
                  label="สภาพสินค้า" 
                  value={masterProduct.condition} 
                  onChange={(e) => handleMasterChange('condition', e.target.value)}
                  disabled={!isFieldEnabled('condition')}
                  options={productConditions.map((c) => ({
                    value: c.name,
                    label: c.name,
                  }))}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <div className="relative">
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5">ราคาต่อคัน</label>
                  <input
                    type="number"
                    min={0}
                    value={masterProduct.price || ''}
                    onChange={(e) => handleMasterChange('price', Number(e.target.value))}
                    disabled={!isFieldEnabled('price')}
                    className={`w-full h-[38px] px-3 py-2 text-sm rounded-lg border outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${!isFieldEnabled('price') ? 'bg-slate-50 border-slate-200 cursor-not-allowed opacity-70' : 'border-slate-300 bg-white'}`}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMasterProduct({
                      id: '',
                      product_type: '',
                      brand: '',
                      model_code: '',
                      model: '',
                      type: '',
                      color: '',
                      size: '',
                      condition: '',
                      price: 0,
                      chassis_no: '',
                      is_in_stock: false
                    });
                    setSelectedColors([]);
                    setSelectedBrandId(null);
                    setSelectedModelId(null);
                    setBulkAddQuantity(1);
                  }}
                  className="h-9 px-4 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 rounded-lg text-sm font-medium transition-colors mr-auto flex items-center gap-1.5"
                >
                  <TbTrash size={16} className="text-slate-400" />
                  ล้างข้อมูล
                </button>

                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-600 font-medium">จำนวนที่ต้องการเพิ่ม:</span>
                  <input
                    type="number"
                    min={1}
                    value={bulkAddQuantity}
                    onChange={(e) => setBulkAddQuantity(Number(e.target.value))}
                    className="w-20 h-9 px-3 border border-slate-300 rounded-lg text-sm text-center outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleBulkAdd}
                  className="flex items-center gap-1 h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-all shadow-sm"
                >
                  <TbPlus size={16} />
                  เพิ่มรายการรถ
                </button>

                {selectedCells.length > 0 && (
                  <button
                    type="button"
                    onClick={handleBulkUpdate}
                    className="h-9 px-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors shadow-sm ml-auto"
                  >
                    อัปเดตช่องที่ติ๊ก
                  </button>
                )}
              </div>

              {/* Table Toolbar / Filter */}
              <div className="mt-8 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-800 whitespace-nowrap">
                    รายการรถในใบเสนอราคา ({formData.products?.length || 0} คัน)
                  </span>
                </div>

                <FilterPanel
                  variant="inline"
                  searchTerm={tableFilterText}
                  onSearchChange={setTableFilterText}
                  searchPlaceholder="ค้นหา ยี่ห้อ, รุ่น, สี..."
                  dateFrom=""
                  dateTo=""
                  onDateFromChange={() => undefined}
                  onDateToChange={() => undefined}
                  showDateInToolbar={false}
                  checkboxSections={[]}
                  onReset={() => setTableFilterText('')}
                  dropdownId="quotation-product-filter-dropdown"
                  rememberOptions={{
                    enabled: rememberPreferences.enabled,
                    onChange: rememberPreferences.setEnabled,
                    label: 'จำค่าคอลัมน์ของหน้านี้',
                  }}
                  extraActions={
                    <>
                      <ColumnPicker
                        {...productColumnPickerProps}
                        rememberOptions={{
                          enabled: rememberPreferences.enabled,
                          onChange: rememberPreferences.setEnabled,
                          label: 'จำค่าคอลัมน์ของหน้านี้',
                        }}
                      />
                      {(formData.products || []).length > 0 && (
                        <div className="flex items-center gap-2 bg-slate-50/50 p-1.5 rounded-lg border border-slate-200">
                          <select
                            value={bulkDeleteField}
                            onChange={(e) => { setBulkDeleteField(e.target.value as any); setBulkDeleteValue(''); }}
                            className="h-8 px-2 text-xs border border-slate-300 rounded-md outline-none focus:border-red-400 bg-white"
                          >
                            <option value="">-- เลือกลบตาม --</option>
                            <option value="brand">ยี่ห้อ</option>
                            <option value="model">รุ่น</option>
                            <option value="type">แบบ</option>
                            <option value="color">สี</option>
                            <option value="condition">สภาพ</option>
                          </select>

                          <select
                            value={bulkDeleteValue}
                            onChange={(e) => setBulkDeleteValue(e.target.value)}
                            disabled={!bulkDeleteField}
                            className="h-8 px-2 text-xs border border-slate-300 rounded-md outline-none focus:border-red-400 disabled:bg-slate-50 disabled:text-slate-400 bg-white max-w-[150px]"
                          >
                            <option value="">- เลือก -</option>
                            {availableDeleteValues.map(val => (
                              <option key={val} value={val}>{val}</option>
                            ))}
                          </select>

                          <button
                            type="button"
                            disabled={!bulkDeleteField || !bulkDeleteValue || !availableDeleteValues.includes(bulkDeleteValue)}
                            onClick={handleBulkDeleteExecute}
                            className="h-8 px-2.5 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded-md text-xs font-bold transition-colors shadow-sm flex items-center gap-1"
                            title="ลบตามเงื่อนไขที่เลือก"
                          >
                            <TbTrash size={14} /> ลบ
                          </button>

                          <div className="w-px h-5 bg-slate-200 mx-1"></div>

                          <button
                            type="button"
                            onClick={() => {
                              Alert.confirm('ยืนยันการล้างข้อมูล', 'คุณต้องการลบรถทั้งหมดในตารางใช่หรือไม่?').then(res => {
                                if (res.isConfirmed) {
                                  setFormData(prev => ({ ...prev, products: [], quantity: 0 }));
                                }
                              });
                            }}
                            className="h-8 px-2.5 bg-white border border-slate-300 text-red-600 hover:bg-slate-50 rounded-md text-xs font-bold transition-colors shadow-sm flex items-center gap-1"
                            title="ล้างข้อมูลทั้งหมดในตาราง"
                          >
                            <TbTrash size={14} /> ล้างทั้งหมด
                          </button>
                        </div>
                      )}
                    </>
                  }
                />
              </div>

              {/* Data Table */}
              <div className="mt-4">
                <HistoryTable
                  data={groupRows}
                  visibleColumns={visibleProductColumns}
                  onColumnOrderChange={handleProductColumnOrderChange}
                  nonSortableKeys={PRODUCT_TABLE_ALL_COLUMN_KEYS}
                  isRowExpanded={(group: ProductGroup) => expandedGroups.includes(group.key)}
                  renderExpandedRow={(group: ProductGroup, index?: number) => renderExpandedProductRow(group, index)}
                  emptyMessage={tableFilterText ? 'ไม่พบรถที่ค้นหา' : 'ยังไม่มีรายการสินค้า กรุณาเพิ่มข้อมูลด้านบน'}
                />
              </div>
            </div>
          </div>

          {/* --- Section 3 --- */}
          <div className="space-y-6">
            <SectionTitle className="text-lg font-bold text-slate-800 pb-2 border-b border-slate-200 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">3</span> 
              สรุปการคิดราคา
            </SectionTitle>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              {/* จำนวน */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700">รวมจำนวนรถทั้งหมด (คัน)</label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    value={formData.quantity}
                    onChange={(e) => handleChange('quantity', Number(e.target.value))}
                    className="w-full h-12 px-4 rounded-xl border border-slate-300 text-lg font-bold text-slate-800 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                  />
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                    <TbBox className="text-slate-400" size={20} />
                  </div>
                </div>
                <p className="text-xs text-slate-500">*ค่าเริ่มต้นมาจากจำนวนรายการในตาราง</p>
              </div>

              {/* ราคาสุทธิ */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700">ราคาสุทธิ (รวม VAT แล้ว)</label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    value={formData.grand_total}
                    onChange={(e) => handleChange('grand_total', Number(e.target.value))}
                    className="w-full h-12 px-4 rounded-xl border-2 border-primary-300 text-xl font-bold text-primary-700 shadow-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 bg-primary-50/30"
                  />
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none gap-2">
                    <span className="text-sm font-bold text-primary-500 uppercase">THB</span>
                    <TbCalculator className="text-primary-500" size={20} />
                  </div>
                </div>
                <p className="text-xs text-slate-500">*กรอกยอดเงินราคาสุทธิที่ต้องการเสนอ</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lookups */}
      <LookupModal
        open={isCustomerLookupOpen}
        title="ค้นหาลูกค้า"
        columns={[
          { key: 'customer_code', label: 'รหัสลูกค้า', width: '20%' },
          { key: 'full_name', label: 'ชื่อ-นามสกุล', width: '40%' },
          { key: 'phone_number_1', label: 'เบอร์โทร', width: '40%' },
        ]}
        data={customers?.map(c => ({
          ...c, 
          full_name: `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`
        })) || []}
        onSelect={(row) => {
          setFormData(prev => ({
            ...prev,
            customer_id: row.customer_id ?? null,
            customer_code: row.customer_code ?? '',
            customer_name: row.full_name ?? '',
            customer_address: row.current_address || '',
            tax_id: row.tax_id || ''
          }));
          setIsCustomerLookupOpen(false);
        }}
        onClose={() => setIsCustomerLookupOpen(false)}
        headerActions={
          <button
            type="button"
            onClick={() => setIsNewCustomerOpen(true)}
            className="h-8 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
          >
            + เพิ่มลูกค้าใหม่
          </button>
        }
      />

      {isNewCustomerOpen && (
        <ModalFrame title="เพิ่มลูกค้าใหม่" onClose={() => setIsNewCustomerOpen(false)} maxWidth="full">
          <CustomerProfilePage isModal />
        </ModalFrame>
      )}

      <LookupModal
        open={isBrandLookupOpen}
        title="เลือกยี่ห้อ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อยี่ห้อ' }]}
        data={brands || []}
        onSelect={(row) => {
          handleMasterChange('brand', row.name);
          setSelectedBrandId(row.id);
          setSelectedModelId(null);
          // เปลี่ยนยี่ห้อแล้ว รุ่น/แบบ/สี/ราคาเดิมใช้ไม่ได้ ต้องเลือกใหม่
          handleMasterChange('model', '');
          handleMasterChange('model_code', '');
          handleMasterChange('type', '');
          handleMasterChange('color', '');
          handleMasterChange('price', 0);
          setSelectedColors([]);
          setIsBrandLookupOpen(false);
        }}
        onClose={() => setIsBrandLookupOpen(false)}
      />

      <LookupModal
        open={isModelLookupOpen}
        title="เลือกรุ่น"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อรุ่น' }]}
        data={models || []}
        onSelect={(row) => {
          handleMasterChange('model', row.name);
          handleMasterChange('model_code', row.code ?? '');
          setSelectedModelId(row.id);
          const price = findPrice(selectedBrandId, row.id);
          if (price !== null) handleMasterChange('price', price);
          setIsModelLookupOpen(false);
        }}
        onClose={() => setIsModelLookupOpen(false)}
      />

      <LookupModal
        open={isTypeLookupOpen}
        title="เลือกแบบ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อแบบ' }]}
        data={styles || []}
        onSelect={(row) => {
          handleMasterChange('type', row.name);
          const price = findPrice(selectedBrandId, selectedModelId, row.id);
          if (price !== null) handleMasterChange('price', price);
          setIsTypeLookupOpen(false);
        }}
        onClose={() => setIsTypeLookupOpen(false)}
      />

      <LookupModal
        open={isColorLookupOpen}
        title="เลือกสี"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสี' }]}
        data={colors || []}
        onSelect={(row) => {
          handleMasterChange('color', row.name);
          setIsColorLookupOpen(false);
        }}
        onClose={() => setIsColorLookupOpen(false)}
      />

      <LookupModal
        open={isSizeLookupOpen}
        title="เลือกขนาด"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ขนาด' }]}
        data={sizes || []}
        onSelect={(row) => {
          handleMasterChange('size', row.name);
          setIsSizeLookupOpen(false);
        }}
        onClose={() => setIsSizeLookupOpen(false)}
      />

      <LookupModal
        open={isChassisLookupOpen}
        title="ค้นหารถจากสต๊อก (เลขตัวถัง)"
        columns={[
          { key: 'chassis_no', label: 'เลขตัวถัง', width: '40%' },
          { key: 'engine_no', label: 'เลขเครื่องยนต์', width: '40%' },
          { key: 'status', label: 'สถานะ', width: '20%' },
        ]}
        data={chassisList}
        onSelect={(row) => {
          if (selectedChassisTargetId) {
            handleInlineChange(selectedChassisTargetId, 'chassis_no', row.chassis_no);
          }
          setIsChassisLookupOpen(false);
          setSelectedChassisTargetId(null);
        }}
        onClose={() => {
          setIsChassisLookupOpen(false);
          setSelectedChassisTargetId(null);
        }}
      />
    </StepFormLayout>
  );
};
