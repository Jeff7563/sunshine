import { useState, useRef } from 'react';
import { ModalFrame } from '@/components/ui/Modal';
import { Button, DataGrid } from '@/components';
import { TbUpload, TbCheck, TbX, TbFileExcel, TbTable } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';
import { importFromExcel } from '@/regionAPI/st/st_excel_utils/utils/excelUtils';
import { Alert } from '@/utils/alerts/sweetalert';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';

const REPAIR_IMPORT_ALL_COLUMN_KEYS = ['index', 'item_name', 'quantity', 'unit_cost'];
const REPAIR_IMPORT_DEFAULT_VISIBLE_KEYS = [...REPAIR_IMPORT_ALL_COLUMN_KEYS];

interface RepairImportExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (items: any[], fileInfo: { fileName: string; itemCount: number }) => void;
}

const RepairImportExcelModal = ({ isOpen, onClose, onImport }: RepairImportExcelModalProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedItems, setParsedItems] = useState<any[] | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = async (file: File) => {
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      Alert.error('ไฟล์ไม่รองรับ', 'กรุณาอัปโหลดไฟล์นามสกุล .xlsx หรือ .xls');
      return;
    }
    setSelectedFile(file);
    setIsParsing(true);
    try {
      const items = await importFromExcel(file);
      setParsedItems(items);
    } catch (e) {
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถอ่านไฟล์ Excel ได้ กรุณาตรวจสอบรูปแบบไฟล์');
      setSelectedFile(null);
      setParsedItems(null);
    } finally {
      setIsParsing(false);
    }
  };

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

  const handleConfirm = () => {
    if (parsedItems && selectedFile) {
      onImport(parsedItems, { fileName: selectedFile.name, itemCount: parsedItems.length });
      handleClose();
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setParsedItems(null);
    setIsDragging(false);
    onClose();
  };

  const displayItems = parsedItems || [];

  const columnDefs = [
    {
      key: 'index',
      header: '#',
      align: 'center' as const,
      width: '48px',
      sortable: false,
      render: (_item: any, index?: number) => <span className="text-slate-400">{(index ?? 0) + 1}</span>,
    },
    {
      key: 'item_name',
      header: 'ชื่ออะไหล่ / รายการซ่อม',
      render: (item: any) => (
        <span className="text-slate-600 truncate max-w-[200px] block" title={item.item_name || item.detail}>
          {item.item_name || item.detail || 'อะไหล่นำเข้า'}
        </span>
      ),
    },
    {
      key: 'quantity',
      header: 'จำนวน',
      align: 'right' as const,
      render: (item: any) => <span className="text-slate-600">{item.quantity || 1}</span>,
    },
    {
      key: 'unit_cost',
      header: 'ราคาต่อหน่วย',
      align: 'right' as const,
      render: (item: any) => <span className="text-slate-600">{item.unit_cost || item.price || 0}</span>,
    },
  ];

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: REPAIR_IMPORT_ALL_COLUMN_KEYS,
      defaultVisibleKeys: REPAIR_IMPORT_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['index'],
      storageKey: 'stock.repair.importExcel.columns',
    },
  );

  if (!isOpen) return null;

  return (
    <ModalFrame onClose={handleClose} title="นำเข้าข้อมูลจาก Excel" maxWidth="full">
      <div className="flex flex-col md:flex-row w-full bg-slate-50 min-h-[500px] h-[75vh] overflow-hidden rounded-xl border border-slate-200">
        
        {/* Left Side: Preview Area */}
        <div className="flex-1 flex flex-col bg-white border-r border-slate-200 overflow-hidden min-w-0">
          {!selectedFile || isParsing ? (
             <div
             className={`flex-1 flex flex-col items-center justify-center p-10 transition-all ${
               isDragging ? 'bg-primary-50' : 'bg-white'
             }`}
             onDragOver={handleDragOver}
             onDragLeave={handleDragLeave}
             onDrop={handleDrop}
           >
             {isParsing ? (
                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  <BodyText as="p" className="text-sm font-medium text-slate-500 animate-pulse">กำลังอ่านข้อมูลจากไฟล์ Excel...</BodyText>
                </div>
             ) : (
                <>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full max-w-md border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isDragging ? 'border-primary-500 bg-primary-50 scale-105' : 'border-slate-300 hover:bg-slate-50 hover:border-primary-300'
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept=".xlsx,.xls"
                      onChange={handleFileSelect}
                    />
                    <div className={`p-5 rounded-2xl mb-6 transition-colors ${isDragging ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-400 group-hover:text-primary-500'}`}>
                      <TbUpload size={40} />
                    </div>
                    <BodyText as="h3" className="text-base font-bold text-slate-700 mb-2 text-center">
                      ลากไฟล์ Excel มาวางที่นี่
                    </BodyText>
                    <BodyText as="p" className="text-sm text-slate-500 text-center">
                      หรือคลิกเพื่อเลือกไฟล์จากเครื่อง (รองรับ .xlsx, .xls)
                    </BodyText>
                  </div>
                </>
             )}
           </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-emerald-50 border-b border-emerald-100">
                <div className="flex items-center gap-2">
                  <TbTable className="text-emerald-600" size={20} />
                  <BodyText as="h3" className="text-sm font-bold text-emerald-800">
                    พรีวิวข้อมูลในตาราง
                  </BodyText>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-semibold">
                    {displayItems.length} รายการ
                  </span>
                  <StockColumnPicker {...columnPickerProps} />
                </div>
              </div>
              <div className="flex-1 overflow-hidden bg-slate-50 p-4 flex flex-col min-h-0">
                <div className="bg-white border border-slate-200 rounded shadow-sm flex-1 overflow-auto text-xs relative">
                  <DataGrid
                    columns={visibleColumns}
                    data={displayItems.slice(0, 100)}
                    enableColumnReorder
                    onColumnOrderChange={handleColumnOrderChange}
                  />
                  {displayItems.length > 100 && (
                    <div className="px-4 py-3 text-center bg-slate-50 border-t border-slate-200 sticky bottom-0 z-10">
                      <BodyText as="p" className="text-slate-500 font-medium text-xs">
                        แสดงตัวอย่าง 100 รายการแรก จากทั้งหมด {displayItems.length} รายการ
                      </BodyText>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Details & Action */}
        <div className="w-full md:w-[320px] shrink-0 bg-white flex flex-col">
          <div className="p-6 flex-1 overflow-y-auto">
            <BodyText as="h3" className="text-lg font-bold text-slate-800 mb-6">รายละเอียดไฟล์</BodyText>
            
            {!selectedFile ? (
              <div className="flex flex-col items-center justify-center text-slate-400 py-10 gap-3">
                <TbFileExcel size={40} className="opacity-30" />
                <BodyText as="p" className="text-sm">ยังไม่ได้เลือกไฟล์</BodyText>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-500">ชื่อไฟล์</span>
                    <span className="text-sm font-medium text-slate-700 truncate max-w-[140px]" title={selectedFile.name}>{selectedFile.name}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-500">ขนาดไฟล์</span>
                    <span className="text-sm font-medium text-slate-700">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-500">สถานะการอ่าน</span>
                    <span className="text-sm font-medium text-emerald-600 flex items-center gap-1">
                      <TbCheck size={16} /> สำเร็จ
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-500">ข้อมูลทั้งหมด</span>
                    <span className="text-base font-bold text-slate-700">{displayItems.length} รายการ</span>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col gap-2 shrink-0">
            {selectedFile && (
              <Button 
                variant="outline" 
                onClick={() => { setSelectedFile(null); setParsedItems(null); }}
                className="w-full h-11 text-sm border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                icon={TbX}
              >
                ลบไฟล์และเลือกใหม่
              </Button>
            )}
            <Button 
              variant="primary" 
              onClick={handleConfirm}
              disabled={!parsedItems || parsedItems.length === 0}
              className="w-full h-11 text-sm shadow-sm"
              icon={TbCheck}
            >
              นำเข้าข้อมูลทั้งหมด
            </Button>
            <Button variant="outline" onClick={handleClose} className="w-full h-11 text-sm border-slate-300 text-slate-600">
              ยกเลิก
            </Button>
          </div>
        </div>

      </div>
    </ModalFrame>
  );
};

export default RepairImportExcelModal;
