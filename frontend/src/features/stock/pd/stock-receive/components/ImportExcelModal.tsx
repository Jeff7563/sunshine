import { useState, useRef, useMemo, useEffect } from 'react';
import { ModalFrame } from '@/components/ui/Modal';
import { Button } from '@/components';
import { TbUpload, TbCheck, TbX, TbFileExcel, TbTable, TbFilter } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';
import { importFromExcel } from '@/features/stock/utils/excelUtils';
import { Alert } from '@/utils/sweetalert';

interface ImportExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (items: any[], fileInfo: { fileName: string; vehicleCount: number }) => void;
}

const ImportExcelModal = ({ isOpen, onClose, onImport }: ImportExcelModalProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedItems, setParsedItems] = useState<any[] | null>(null);
<<<<<<< HEAD
=======

>>>>>>> Topper
  const [isParsing, setIsParsing] = useState(false);
  const [selectedGroupKey, setSelectedGroupKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const groupedItems = useMemo(() => {
    if (!parsedItems) return null;
    const groups: Record<string, any[]> = {};
    parsedItems.forEach(item => {
      const key = item.invoice_no || 'ไม่ระบุเลขที่ใบแจ้งหนี้';
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  }, [parsedItems]);

  useEffect(() => {
    if (parsedItems && parsedItems.length > 0) {
      setSelectedGroupKey('ALL');
    } else {
      setSelectedGroupKey(null);
    }
  }, [parsedItems]);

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
    if (parsedItems && selectedFile && selectedGroupKey) {
      const itemsToImport = selectedGroupKey === 'ALL' ? parsedItems : (groupedItems ? groupedItems[selectedGroupKey] : parsedItems);
      if (itemsToImport) {
        onImport(itemsToImport, { fileName: selectedFile.name, vehicleCount: itemsToImport.length });
        handleClose();
      }
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setParsedItems(null);
    setSelectedGroupKey(null);
    setIsDragging(false);
    onClose();
  };

  if (!isOpen) return null;

<<<<<<< HEAD
  const displayItems = selectedGroupKey === 'ALL' ? (parsedItems || []) : (selectedGroupKey && groupedItems ? (groupedItems[selectedGroupKey] || []) : (parsedItems || []));
=======
  const displayItems = selectedGroupKey === 'ALL' ? (parsedItems || []) : (selectedGroupKey && groupedItems ? groupedItems[selectedGroupKey] || [] : (parsedItems || []));
>>>>>>> Topper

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
                    พรีวิวข้อมูลในตาราง {selectedGroupKey && selectedGroupKey !== 'ALL' ? `(กลุ่ม: ${selectedGroupKey})` : '(ทั้งหมด)'}
                  </BodyText>
                </div>
                <div className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-semibold">
                  {displayItems.length} คัน
                </div>
              </div>
              <div className="flex-1 overflow-hidden bg-slate-50 p-4 flex flex-col min-h-0">
                {displayItems.length > 0 ? (
                  <div className="bg-white border border-slate-200 rounded shadow-sm flex-1 overflow-auto text-xs relative">
                    <table className="w-full text-left border-collapse whitespace-nowrap min-w-max">
                      <thead className="sticky top-0 bg-slate-100 z-10 outline outline-1 outline-slate-200">
                        <tr className="text-slate-600 shadow-sm">
                          <th className="px-3 py-2 border-r border-slate-200 font-semibold w-12 text-center">#</th>
                          <th className="px-3 py-2 border-r border-slate-200 font-semibold">รุ่น</th>
                          <th className="px-3 py-2 border-r border-slate-200 font-semibold">แบบ</th>
                          <th className="px-3 py-2 border-r border-slate-200 font-semibold">สี</th>
                          <th className="px-3 py-2 border-r border-slate-200 font-semibold">หมายเลขเครื่อง</th>
                          <th className="px-3 py-2 border-r border-slate-200 font-semibold">หมายเลขตัวถัง</th>
                          <th className="px-3 py-2 border-r border-slate-200 font-semibold">เลขที่ใบแจ้งหนี้</th>
                          <th className="px-3 py-2 border-r border-slate-200 font-semibold">เลขที่ใบกำกับภาษี</th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayItems.slice(0, 100).map((item, idx) => (
                          <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="px-3 py-2 border-r border-slate-100 text-slate-400 text-center">{idx + 1}</td>
                            <td className="px-3 py-2 border-r border-slate-100 text-slate-600 truncate max-w-[150px]" title={item.model_desc}>{item.model_desc || '-'}</td>
                            <td className="px-3 py-2 border-r border-slate-100 text-slate-600">{item.type_code || '-'}</td>
                            <td className="px-3 py-2 border-r border-slate-100 text-slate-600">{item.color || '-'}</td>
                            <td className="px-3 py-2 border-r border-slate-100 font-medium text-slate-700">{item.engine_no || '-'}</td>
                            <td className="px-3 py-2 border-r border-slate-100 text-slate-600">{item.chassis_no || '-'}</td>
                            <td className="px-3 py-2 border-r border-slate-100 text-slate-600">{item.invoice_no || '-'}</td>
                            <td className="px-3 py-2 border-r border-slate-100 text-slate-600">{item.tax_invoice_no || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {displayItems.length > 100 && (
                      <div className="px-4 py-3 text-center bg-slate-50 border-t border-slate-200 sticky bottom-0 z-10">
                        <BodyText as="p" className="text-slate-500 font-medium text-xs">
                          แสดงตัวอย่าง 100 รายการแรก จากทั้งหมด {displayItems.length} รายการในกลุ่มนี้
                        </BodyText>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                    <TbFilter size={48} className="opacity-50" />
                    <BodyText as="p">ไม่พบข้อมูลในกลุ่มนี้</BodyText>
                  </div>
                )}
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
                  {parsedItems && groupedItems && (
                    <>
                      <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-sm font-medium text-slate-500">สถานะการอ่าน</span>
                        <span className="text-sm font-medium text-emerald-600 flex items-center gap-1">
                          <TbCheck size={16} /> สำเร็จ
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-sm font-medium text-slate-500">รถในไฟล์ทั้งหมด</span>
                        <span className="text-base font-bold text-slate-700">{parsedItems.length} คัน</span>
                      </div>

                      <div className="mt-4 pt-2 border-t border-slate-200">
                        <div className="flex justify-between items-center mb-3">
                          <BodyText as="h4" className="text-sm font-bold text-primary-700">เลือกกลุ่มใบแจ้งหนี้</BodyText>
                          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold">{Object.keys(groupedItems).length} กลุ่ม</span>
                        </div>
                        <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1 stylish-scrollbar">
                          <button
                            type="button"
                            onClick={() => setSelectedGroupKey('ALL')}
                            className={`flex justify-between items-center px-3 py-2.5 text-left rounded-lg text-xs font-medium border transition-colors ${
                              selectedGroupKey === 'ALL' 
                                ? 'bg-primary-50 border-primary-500 text-primary-700 ring-1 ring-primary-500/20' 
                                : 'bg-white border-slate-200 text-slate-600 hover:border-primary-300 hover:bg-slate-50'
                            }`}
                          >
                            <span className="truncate pr-2 flex-1">รถทั้งหมด (ทุกใบแจ้งหนี้)</span>
                            <span className={`shrink-0 px-1.5 py-0.5 rounded-md border text-[10px] ${
                              selectedGroupKey === 'ALL' ? 'bg-primary-100 border-primary-200 text-primary-700' : 'bg-slate-100 border-slate-200 text-slate-500'
                            }`}>{parsedItems.length} คัน</span>
                          </button>
                          {Object.entries(groupedItems).map(([key, items]) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setSelectedGroupKey(key)}
                              className={`flex justify-between items-center px-3 py-2.5 text-left rounded-lg text-xs font-medium border transition-colors ${
                                selectedGroupKey === key 
                                  ? 'bg-primary-50 border-primary-500 text-primary-700 ring-1 ring-primary-500/20' 
                                  : 'bg-white border-slate-200 text-slate-600 hover:border-primary-300 hover:bg-slate-50'
                              }`}
                            >
                              <span className="truncate pr-2 flex-1" title={key}>{key}</span>
                              <span className={`shrink-0 px-1.5 py-0.5 rounded-md border text-[10px] ${
                                selectedGroupKey === key ? 'bg-primary-100 border-primary-200 text-primary-700' : 'bg-slate-100 border-slate-200 text-slate-500'
                              }`}>{items.length} คัน</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col gap-2 shrink-0">
            {selectedFile && (
              <Button 
                variant="outline" 
                onClick={() => { setSelectedFile(null); setParsedItems(null); setSelectedGroupKey(null); }}
                className="w-full h-11 text-sm border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                icon={TbX}
              >
                ลบไฟล์และเลือกใหม่
              </Button>
            )}
            <Button 
              variant="primary" 
              onClick={handleConfirm}
              disabled={!parsedItems || parsedItems.length === 0 || !selectedGroupKey}
              className="w-full h-11 text-sm shadow-sm"
              icon={TbCheck}
            >
              {selectedGroupKey === 'ALL' 
                ? `นำเข้ารถทั้งหมด (${parsedItems?.length || 0} คัน)` 
<<<<<<< HEAD
                : `นำเข้าเฉพาะกลุ่ม (${selectedGroupKey ? groupedItems?.[selectedGroupKey]?.length : 0} คัน)`}
=======
                : `นำเข้าเฉพาะกลุ่ม (${(selectedGroupKey && groupedItems?.[selectedGroupKey]?.length) || 0} คัน)`}
>>>>>>> Topper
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

export default ImportExcelModal;
