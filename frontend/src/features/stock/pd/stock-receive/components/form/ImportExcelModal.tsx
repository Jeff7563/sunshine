import { memo, useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { ModalFrame } from '@/components/ui/Modal';
import { Button, DataGrid } from '@/components';
import { TbUpload, TbCheck, TbX, TbFileExcel, TbTable, TbFilter, TbTrash, TbSettings } from 'react-icons/tb';
import ProductSetupWizard from '@/features/parameters/setup-product/pages/ProductSetupWizard';
import { BodyText } from '@/components/data-display/Typography';
import { importFromExcel } from '@/regionAPI/st/st_excel_utils/utils/excelUtils';
import { Alert } from '@/utils/alerts/sweetalert';
import { formatDateDMY } from '@/utils/core/format';
import type { StockReceiveFormData, ReceiveVehicleItem } from '@/regionAPI/st/st_stock_receive/types';
import type { ImportedFileInfo } from './ReceiveTabContent';
import {
  buildImportPreviewItems,
  revalidatePreviewItems,
  type ImportPreviewItem,
  type ImportValidationContext,
} from '@/regionAPI/st/st_stock_receive/utils/importValidation';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import type { StockTableColumnDef } from '@/features/stock/components/dashboard';

export interface BillContextInfo {
  branchName: string;
  warehouseName: string;
  receiveDate: string;
  condition: string;
  sourceFrom: string;
  vehicleSource: string;
  incomingCondition: string;
  outgoingGrade: string;
  deliveryNo: string;
  deliveryDate: string;
  taxInvoiceNo: string;
  taxInvoiceDate: string;
  invoiceIssuer: string;
  isSeparateInvoice: boolean;
}

interface ImportExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: StockReceiveFormData;
  billContext: BillContextInfo;
  validationContext: Omit<ImportValidationContext, 'formData'>;
  onImport: (items: ReceiveVehicleItem[], fileInfo: ImportedFileInfo) => void;
}

const EDITABLE_FIELDS: { key: keyof ReceiveVehicleItem; label: string; className?: string }[] = [
  { key: 'chassis_no', label: 'เลขตัวถัง', className: 'uppercase font-medium' },
  { key: 'engine_no', label: 'เลขเครื่อง', className: 'uppercase' },
  { key: 'brand', label: 'ยี่ห้อ' },
  { key: 'model_desc', label: 'รุ่นสินค้าย่อย' },
  { key: 'type_code', label: 'แบบ' },
  { key: 'color', label: 'สีรถ' },
  { key: 'invoice_no', label: 'เลข Invoice' },
  { key: 'tax_invoice_no', label: 'เลขใบกำกับ', className: 'font-semibold text-indigo-700' },
];

const IMPORT_PREVIEW_ALL_COLUMN_KEYS = ['index', ...EDITABLE_FIELDS.map((f) => f.key as string), 'status', 'actions'];
const IMPORT_PREVIEW_DEFAULT_VISIBLE_KEYS = [...IMPORT_PREVIEW_ALL_COLUMN_KEYS];

const ImportExcelModal = memo(({
  isOpen,
  onClose,
  formData,
  billContext,
  validationContext,
  onImport,
}: ImportExcelModalProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewItems, setPreviewItems] = useState<ImportPreviewItem[] | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [filterTaxInvoice, setFilterTaxInvoice] = useState<string>('all');
  // เก็บ id ของแถวที่ผู้ใช้กด "ดูเพิ่มเติม" เพื่อกางแสดง error ทุกบรรทัด
  const [expandedErrorRows, setExpandedErrorRows] = useState<Set<number>>(new Set());
  const [setupTarget, setSetupTarget] = useState<{ type: 'brand' | 'model' | 'color'; name: string; brandName?: string } | null>(null);
  // เลือกหลายแถว (กด # ในตาราง) เพื่อแก้ไขทีเดียวหลายคัน
  const [selectedRowIds, setSelectedRowIds] = useState<Set<number>>(new Set());
  const [bulkColumn, setBulkColumn] = useState<keyof ReceiveVehicleItem | ''>('');
  const [bulkValue, setBulkValue] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleRowSelect = (id: number) => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkReplace = () => {
    if (!previewItems || !bulkColumn || selectedRowIds.size === 0) return;
    const field = bulkColumn;
    const normalized = field === 'chassis_no' || field === 'engine_no' ? bulkValue.toUpperCase() : bulkValue;
    const next = previewItems.map((item) =>
      selectedRowIds.has(item.id) ? { ...item, [field]: normalized } : item,
    );
    setPreviewItems(revalidate(next));
    Alert.toast(`แทนที่ข้อมูล ${selectedRowIds.size} แถวเรียบร้อยแล้ว`, 'success');
  };

  // เจอ error แถวไหนเป็น "ไม่พบยี่ห้อ/รุ่น/สี ในระบบ" ให้คืน type+ค่าที่พิมพ์มา เพื่อเปิด Quick Add ตรงจุดได้เลย
  const getMissingSetup = (item: ImportPreviewItem) => {
    const errs = item.importErrors ?? [];
    if (errs.some((e) => e.startsWith('ไม่พบยี่ห้อ'))) {
      return { type: 'brand' as const, name: (item.brand || '').trim() };
    }
    if (errs.some((e) => e.startsWith('ไม่พบรุ่น'))) {
      return { type: 'model' as const, name: (item.model_desc || '').trim(), brandName: (item.brand || '').trim() };
    }
    if (errs.some((e) => e.startsWith('ไม่พบสี'))) {
      return { type: 'color' as const, name: (item.color || '').trim(), brandName: (item.brand || '').trim() };
    }
    return null;
  };

  const toggleErrorRow = (id: number) => {
    setExpandedErrorRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const groupedItems = useMemo(() => {
    if (!previewItems) return null;
    const groups: Record<string, ImportPreviewItem[]> = {};
    previewItems.forEach((item) => {
      const key = item.tax_invoice_no || 'ไม่ระบุเลขที่ใบกำกับ';
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  }, [previewItems]);

  const fullValidationContext: ImportValidationContext = useMemo(
    () => ({ ...validationContext, formData }),
    [validationContext, formData],
  );

  const revalidate = useCallback(
    (items: ImportPreviewItem[]) => revalidatePreviewItems(items, fullValidationContext),
    [fullValidationContext],
  );

  // master data (ยี่ห้อ/รุ่น/สี) เปลี่ยน เช่น หลังสร้างเพิ่มจากป็อปอัพตั้งค่าสินค้า -> เช็คซ้ำอัตโนมัติ
  // แถวที่เคย error เพราะไม่พบยี่ห้อ/รุ่น/สี จะเขียวเองโดยไม่ต้องแก้ตาราง
  // หมายเหตุ: ข้าม re-validate ระหว่างที่ popup ตั้งค่าสินค้ายังเปิดอยู่ (setupTarget ไม่ว่าง) เพราะการเปิด
  // ProductSetupWizard ทำให้ query ยี่ห้อ/รุ่น/สี refetch ใหม่ ถ้าคำนวณ error ทั้งตารางซ้ำๆ ตอนนั้นจะกระตุก
  // (ตารางนำเข้าอาจมีหลายสิบ-ร้อยแถว) จึงรอคำนวณครั้งเดียวตอนปิด popup แทน
  useEffect(() => {
    if (setupTarget) return;
    setPreviewItems((prev) => (prev ? revalidate(prev) : prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullValidationContext, setupTarget]);

  const processFile = async (file: File) => {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.xlsx') && !lower.endsWith('.xls') && !lower.endsWith('.csv')) {
      Alert.error('ไฟล์ไม่รองรับ', 'กรุณาอัปโหลดไฟล์นามสกุล .xlsx, .xls หรือ .csv');
      return;
    }
    setSelectedFile(file);
    setIsParsing(true);
    setFilterTaxInvoice('all');
    setSelectedRowIds(new Set());
    setBulkColumn('');
    setBulkValue('');
    try {
      const items = await importFromExcel(file);
      const preview = buildImportPreviewItems(items, fullValidationContext);
      setPreviewItems(preview);
    } catch (err) {
      console.error('[ImportExcelModal] อ่านไฟล์ไม่สำเร็จ:', file.name, err);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถอ่านไฟล์ได้ กรุณาตรวจสอบรูปแบบไฟล์');
      setSelectedFile(null);
      setPreviewItems(null);
    } finally {
      setIsParsing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleEditCell = (id: number, field: keyof ReceiveVehicleItem, value: string) => {
    if (!previewItems) return;
    const next = previewItems.map((item) => {
      if (item.id !== id) return item;
      const normalized =
        field === 'chassis_no' || field === 'engine_no' ? value.toUpperCase() : value;
      return { ...item, [field]: normalized };
    });
    setPreviewItems(revalidate(next));
  };

  const handleDeleteRow = (id: number) => {
    if (!previewItems) return;
    setPreviewItems(revalidate(previewItems.filter((item) => item.id !== id)));
    setSelectedRowIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleConfirm = () => {
    if (!previewItems || !selectedFile) return;
    const groupItems =
      filterTaxInvoice === 'all' ? previewItems : groupedItems?.[filterTaxInvoice] || previewItems;

    const validItems = groupItems
      .filter((i) => !i.importError)
      .map(({ importError: _e, ...rest }) => rest);

    if (validItems.length === 0) {
      Alert.warning('ไม่มีรายการที่นำเข้าได้', 'กรุณาแก้ไขข้อผิดพลาดหรือเลือกตัวกรองอื่น');
      return;
    }

    onImport(validItems, { fileName: selectedFile.name, vehicleCount: validItems.length });
    handleClose();
  };

  const handleClose = () => {
    setSelectedFile(null);
    setPreviewItems(null);
    setFilterTaxInvoice('all');
    setExpandedErrorRows(new Set());
    setIsDragging(false);
    setSelectedRowIds(new Set());
    setBulkColumn('');
    setBulkValue('');
    onClose();
  };

  const columnDefs: StockTableColumnDef<ImportPreviewItem>[] = [
    {
      key: 'index',
      header: '#',
      align: 'center',
      width: '40px',
      sortable: false,
      render: (item, index) => {
        const isSelected = selectedRowIds.has(item.id);
        return (
          <span
            className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-bold ${
              isSelected ? 'bg-primary-500 text-white' : 'text-slate-400'
            }`}
          >
            {(index ?? 0) + 1}
          </span>
        );
      },
    },
    ...EDITABLE_FIELDS.map((f) => ({
      key: f.key as string,
      header: f.label,
      render: (item: ImportPreviewItem) => {
        const cellVal = String(item[f.key] ?? '');
        return (
          <input
            type="text"
            value={cellVal}
            onChange={(e) => handleEditCell(item.id, f.key, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            size={Math.max(cellVal.length + 1, f.label.length)}
            className={`px-1 py-0.5 rounded border-0 hover:bg-slate-50 focus:bg-white focus:border focus:border-primary-400 focus:ring-0 outline-none bg-transparent text-xs ${f.className || ''}`}
          />
        );
      },
    })),
    {
      key: 'status',
      header: 'สถานะ',
      sortable: false,
      render: (item) => {
        const errs = item.importErrors ?? (item.importError ? [item.importError] : []);
        if (errs.length === 0) {
          return <span className="text-green-600 font-bold text-[11px]">พร้อมนำเข้า</span>;
        }
        const isExpanded = expandedErrorRows.has(item.id);
        // ถ้ามี error เดียว หรือกดกางแล้ว -> แสดงทุกบรรทัด, ไม่งั้นแสดงแค่บรรทัดแรก
        const shown = errs.length === 1 || isExpanded ? errs : errs.slice(0, 1);
        const missing = getMissingSetup(item);
        return (
          <div className="flex flex-col gap-0.5">
            {shown.map((err, i) => (
              <span key={i} className="text-red-600 font-bold text-[11px] leading-tight">
                {err}
              </span>
            ))}
            {errs.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleErrorRow(item.id);
                }}
                className="self-start text-[11px] font-semibold text-primary-600 hover:text-primary-700 hover:underline mt-0.5"
              >
                {isExpanded ? 'ย่อ' : `ดูเพิ่มเติม (+${errs.length - 1})`}
              </button>
            )}
            {missing && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSetupTarget(missing);
                }}
                className="self-start flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded px-1.5 py-0.5 mt-0.5"
              >
                <TbSettings size={12} />
                ตั้งค่า{missing.type === 'brand' ? 'ยี่ห้อ' : missing.type === 'model' ? 'รุ่น' : 'สี'}
              </button>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'ลบ',
      align: 'center',
      width: '40px',
      sortable: false,
      render: (item) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteRow(item.id);
          }}
          className="p-0.5 text-rose-500 hover:bg-rose-50 rounded transition-colors"
          title="ลบแถว"
        >
          <TbTrash size={14} />
        </button>
      ),
    },
  ];

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: IMPORT_PREVIEW_ALL_COLUMN_KEYS,
      defaultVisibleKeys: IMPORT_PREVIEW_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['index', 'status', 'actions'],
      storageKey: 'stock.receive.importExcel.columns',
    },
  );

  if (!isOpen) return null;

  const baseDisplayItems =
    filterTaxInvoice === 'all'
      ? previewItems || []
      : groupedItems?.[filterTaxInvoice] || [];

  const displayItems = baseDisplayItems;

  const validCount = baseDisplayItems.filter((i) => !i.importError).length;
  const errorCount = baseDisplayItems.filter((i) => i.importError).length;

  const taxInvoiceOptions = [
    { value: 'all', label: `แสดงทั้งหมด (${previewItems?.length ?? 0})` },
    ...Object.entries(groupedItems || {}).map(([key, items]) => ({
      value: key,
      label: `${key} (${items.length})`,
    })),
  ];

  // ใช้ ModalFrame ใบเดียว สลับเนื้อหาแทนการซ้อน popup อีกชั้น
  // (ซ้อน 2 ModalFrame = backdrop-blur ซ้อนกัน 2 ชั้น ทำให้เบราว์เซอร์กระตุกหนักเวลาพิมพ์/scroll)
  return (
    <ModalFrame
      onClose={setupTarget ? () => setSetupTarget(null) : handleClose}
      title={setupTarget ? 'ตั้งค่าสินค้า (Product Setup)' : 'นำเข้าข้อมูลจาก Excel / CSV'}
      subtitle={
        setupTarget
          ? 'เพิ่มข้อมูลที่ขาดหายให้ระบบ แล้วกลับมาที่หน้านำเข้านี้ได้ทันที ไม่ต้องเริ่มไฟล์ใหม่'
          : previewItems
            ? `พบรถทั้งหมด ${previewItems.length} คัน — ตรวจสอบ แก้ไข และยืนยันในหน้านี้`
            : 'อัปโหลดไฟล์เพื่อตรวจสอบและนำเข้ารถ'
      }
      maxWidth={setupTarget ? '8xl' : 'full'}
      disableAnimation
      flexBody={!setupTarget}
    >
      {setupTarget ? (
        <ProductSetupWizard initialBrandName={setupTarget.brandName} />
      ) : (
      <div className="flex flex-col md:flex-row w-full bg-slate-50 min-h-[500px] flex-1 overflow-hidden rounded-xl border border-slate-200">
        <div className="flex-1 flex flex-col bg-white border-r border-slate-200 overflow-hidden min-w-0">
          {!selectedFile || isParsing ? (
            <div
              className={`flex-1 flex flex-col items-center justify-center p-10 ${isDragging ? 'bg-primary-50' : 'bg-white'}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {isParsing ? (
                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  <BodyText as="p" className="text-sm font-medium text-slate-500 animate-pulse">
                    กำลังอ่านข้อมูลจากไฟล์...
                  </BodyText>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full max-w-md border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer ${
                    isDragging
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-300 hover:bg-slate-50 hover:border-primary-300'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileSelect}
                  />
                  <div
                    className={`p-5 rounded-2xl mb-6 transition-colors ${isDragging ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-400'}`}
                  >
                    <TbUpload size={40} />
                  </div>
                  <BodyText as="h3" className="text-base font-bold text-slate-700 mb-2 text-center">
                    ลากไฟล์ Excel / CSV มาวางที่นี่
                  </BodyText>
                  <BodyText as="p" className="text-sm text-slate-500 text-center">
                    หรือคลิกเพื่อเลือกไฟล์ (.xlsx, .xls, .csv)
                  </BodyText>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="px-4 py-3 bg-white border-b border-slate-200">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="flex items-center gap-2 shrink-0">
                    <TbTable className="text-slate-500" size={20} />
                    <BodyText as="h3" className="text-sm font-bold text-slate-800 whitespace-nowrap">
                      ตรวจสอบข้อมูลนำเข้า
                    </BodyText>
                  </div>

                  <div className="flex items-center gap-2 ml-auto flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <TbFilter size={14} className="text-slate-500" />
                      <select
                        value={filterTaxInvoice}
                        onChange={(e) => setFilterTaxInvoice(e.target.value)}
                        className="text-xs border border-slate-300 rounded-lg px-2 py-1.5 bg-white min-w-[140px] outline-none focus:border-primary-400"
                      >
                        {taxInvoiceOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                    <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded text-xs font-semibold">
                      {displayItems.length} แถว
                    </span>
                    {errorCount > 0 && (
                      <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-xs font-semibold">
                        ผิดพลาด {errorCount}
                      </span>
                    )}
                    <StockColumnPicker {...columnPickerProps} />
                  </div>
                </div>
              </div>
              {selectedRowIds.size > 0 && (
                <div className="px-4 py-2.5 bg-primary-50 border-b border-primary-100 flex flex-wrap items-center gap-2">
                  <BodyText as="span" className="text-xs font-bold text-primary-700 whitespace-nowrap">
                    เลือกแล้ว {selectedRowIds.size} แถว
                  </BodyText>
                  <select
                    value={bulkColumn}
                    onChange={(e) => setBulkColumn(e.target.value as keyof ReceiveVehicleItem | '')}
                    className="text-xs border border-slate-300 rounded-lg px-2 py-1.5 bg-white outline-none focus:border-primary-400"
                  >
                    <option value="">-- เลือกคอลัมน์ --</option>
                    {EDITABLE_FIELDS.map((f) => (
                      <option key={f.key as string} value={f.key as string}>{f.label}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={bulkValue}
                    onChange={(e) => setBulkValue(e.target.value)}
                    placeholder="กรอกค่าที่ต้องการแทนที่..."
                    disabled={!bulkColumn}
                    className="text-xs border border-slate-300 rounded-lg px-2 py-1.5 bg-white flex-1 min-w-[160px] outline-none focus:border-primary-400 disabled:opacity-50"
                  />
                  <Button
                    variant="primary"
                    onClick={handleBulkReplace}
                    disabled={!bulkColumn}
                    className="h-8 text-xs px-3 shrink-0"
                  >
                    แทนที่ทั้งหมด
                  </Button>
                  <button
                    type="button"
                    onClick={() => setSelectedRowIds(new Set())}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-700 hover:underline shrink-0"
                  >
                    ยกเลิกเลือก
                  </button>
                </div>
              )}
              <div className="flex-1 overflow-hidden bg-slate-50 p-4 flex flex-col min-h-0">
                {displayItems.length > 0 ? (
                  <div className="bg-white border border-slate-200 rounded shadow-sm flex-1 overflow-auto text-xs relative">
                    <DataGrid<ImportPreviewItem>
                      columns={visibleColumns}
                      data={displayItems}
                      enableColumnReorder
                      onColumnOrderChange={handleColumnOrderChange}
                      onRowClick={(item) => toggleRowSelect(item.id)}
                      rowClassName={(item) =>
                        `!border-b !border-gray-300 cursor-pointer ${item.importError ? '!bg-white border-l-4 !border-l-red-400' : ''} ${
                          selectedRowIds.has(item.id) ? '!bg-primary-50 hover:!bg-primary-100' : 'hover:!bg-slate-100'
                        }`
                      }
                    />
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                    <TbFilter size={48} className="opacity-50" />
                    <BodyText as="p">ไม่พบข้อมูลในกลุ่มหรือตัวกรองนี้</BodyText>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-full md:w-[300px] shrink-0 bg-white flex flex-col">
          <div className="p-5 flex-1 space-y-5 overflow-visible">
            <div>
              <BodyText as="h3" className="text-sm font-bold text-slate-800 mb-3">ข้อมูลจากบิลรับสินค้า</BodyText>
              <div className="bg-primary-50 border border-primary-100 rounded-lg p-3 space-y-1.5 text-xs">
                <p><span className="text-slate-500">สาขา:</span> <b>{billContext.branchName || '-'}</b></p>
                <p><span className="text-slate-500">คลังหลัก:</span> <b>{billContext.warehouseName || '-'}</b></p>
                <p><span className="text-slate-500">วันที่รับรถ:</span> <b>{billContext.receiveDate ? formatDateDMY(billContext.receiveDate) : '-'}</b></p>
                <p><span className="text-slate-500">สภาพรถ:</span> <b>{billContext.condition || '-'}</b></p>
                <p><span className="text-slate-500">กลุ่มประเภท:</span> <b>{billContext.sourceFrom || '-'}</b></p>
                <p><span className="text-slate-500">แหล่งที่มา:</span> <b>{billContext.vehicleSource || '-'}</b></p>
                <p><span className="text-slate-500">สภาพขาเข้า:</span> <b>{billContext.incomingCondition || '-'}</b></p>
                <p><span className="text-slate-500">เกรดขาออก:</span> <b>{billContext.outgoingGrade || '-'}</b></p>
                <p><span className="text-slate-500">ใบส่งสินค้า:</span> <b>{billContext.deliveryNo || '-'}</b> ({billContext.deliveryDate || '-'})</p>
                <p>
                  <span className="text-slate-500">ใบกำกับ:</span>{' '}
                  <b>{billContext.isSeparateInvoice ? billContext.taxInvoiceNo : billContext.deliveryNo || '-'}</b>
                  {!billContext.isSeparateInvoice && <span className="text-amber-600 ml-1">(ใช้เลขใบส่ง)</span>}
                </p>
                <p><span className="text-slate-500">ผู้ออกใบ:</span> <b>{billContext.invoiceIssuer || '-'}</b></p>
              </div>
              <BodyText as="p" className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                ข้อมูลรถที่นำเข้าจะอิงจากบิลรับสินค้าข้างต้น หากแก้ไขในตาราง ระบบจะตรวจสอบเลขซ้ำใหม่อัตโนมัติ
              </BodyText>
            </div>

            {selectedFile && (
              <div>
                <BodyText as="h3" className="text-sm font-bold text-slate-800 mb-3">รายละเอียดไฟล์</BodyText>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">ชื่อไฟล์</span>
                    <span className="font-medium text-slate-700 truncate max-w-[160px]" title={selectedFile.name}>
                      {selectedFile.name}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">ขนาด</span>
                    <span className="font-medium">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">รถในไฟล์</span>
                    <span className="font-bold">{previewItems?.length ?? 0} คัน</span>
                  </div>
                </div>
              </div>
            )}

            {!selectedFile && (
              <div className="flex flex-col items-center justify-center text-slate-400 py-6 gap-2">
                <TbFileExcel size={36} className="opacity-30" />
                <BodyText as="p" className="text-xs text-center">กรอกข้อมูลบิลรับสินค้าให้ครบก่อนนำเข้าไฟล์</BodyText>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col gap-2 shrink-0">
            {selectedFile && (
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewItems(null);
                  setSelectedGroupKey(null);
                  setFilterTaxInvoice('all');
                }}
                className="w-full h-10 text-sm border-rose-200 text-rose-600 hover:bg-rose-50"
                icon={TbX}
              >
                ลบไฟล์และเลือกใหม่
              </Button>
            )}
            <Button
              variant="primary"
              onClick={handleConfirm}
              disabled={!previewItems || previewItems.length === 0 || validCount === 0}
              className="w-full h-10 text-sm shadow-sm"
              icon={TbCheck}
            >
              ยืนยันนำเข้ารถ {validCount} คัน
            </Button>
            <Button variant="outline" onClick={handleClose} className="w-full h-10 text-sm">
              ยกเลิก
            </Button>
          </div>
        </div>
      </div>
      )}
    </ModalFrame>
  );
});

export default ImportExcelModal;
