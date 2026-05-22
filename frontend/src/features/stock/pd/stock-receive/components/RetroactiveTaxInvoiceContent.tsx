import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { TbFileInvoice, TbReceipt, TbCalendar, TbHash, TbUser, TbPlus, TbEdit } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { formatDate } from '@/features/stock/utils/formatDate';
import { useStockReceive } from '../hooks/useStockReceive';
import { LookupModal } from '@/features/stock/components';
import RetroactiveSearch from './RetroactiveSearch';
import RetroactiveBatchForm from './RetroactiveBatchForm';
import RetroactiveVehicleTable, { type InvoiceVehicle } from './RetroactiveVehicleTable';
import type { StockReceiveItem, ReceiveVehicleItem } from '../types';

interface ReceiveDocument {
  id: number;
  receive_id: string;
  receive_date: string;
  invoice_issuer_name: string;
}

const RetroactiveTaxInvoiceContent = forwardRef((_props, ref) => {
  const { allItems: items, fetchItems, updateInvoices } = useStockReceive();

  // 🛡️ EXPOSE SAVE HANDLER TO PARENT
  useImperativeHandle(ref, () => ({
    handleSave: async () => {
      if (!receiveDoc) {
        Alert.warning('กรุณาเลือกเอกสาร', 'ค้นหาและเลือกเอกสารรับเข้าที่ต้องการบันทึกก่อน');
        return;
      }
      
      const toUpdate = vehicles.filter(v => v.invoice_no.trim() !== '');
      if (toUpdate.length === 0) {
        Alert.warning('ไม่มีข้อมูลใหม่', 'กรุณาระบุเลขที่ใบกำกับภาษีอย่างน้อย 1 รายการ');
        return;
      }

      // Check for errors
      if (vehicles.some(v => v.error)) {
        Alert.error('ข้อมูลไม่ถูกต้อง', 'กรุณาแก้ไขเลขที่ใบกำกับที่ซ้ำกันก่อนบันทึก');
        return;
      }

      try {
        await updateInvoices(receiveDoc.id.toString(), toUpdate);
        Alert.success('บันทึกข้อมูลใบกำกับภาษีเรียบร้อย');
        // Clear state after success
        setReceiveDoc(null);
        setVehicles([]);
        setSearchValue('');
        fetchItems();
      } catch (err) {
        console.error('Update invoices failed', err);
      }
    }
  }));

  // 🔄 Auto-fetch receipts for lookup
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);
  const [mode, setMode] = useState<'add' | 'edit'>('add');
  const [searchType, setSearchType] = useState<'receive_id' | 'chassis_no'>('receive_id');
  const [searchValue, setSearchValue] = useState('');
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [receiveDoc, setReceiveDoc] = useState<ReceiveDocument | null>({
    id: 1,
    receive_id: 'RC-202605-001',
    receive_date: '2026-05-22',
    invoice_issuer_name: 'บจก. เอพี ฮอนด้า'
  });
  const [vehicles, setVehicles] = useState<InvoiceVehicle[]>([
    {
      id: 1,
      chassis_no: 'MLHJA123456789',
      model_name: 'WAVE 110i',
      invoice_no: '',
      invoice_date: '',
      invoice_issuer_name: 'บจก. เอพี ฮอนด้า',
      selected: false,
      isSold: false
    },
    {
      id: 2,
      chassis_no: 'MLHJA987654321',
      model_name: 'PCX 160',
      invoice_no: '',
      invoice_date: '',
      invoice_issuer_name: 'บจก. เอพี ฮอนด้า',
      selected: false,
      isSold: false
    }
  ]);

  const [batchForm, setBatchForm] = useState({
    invoice_no: '',
    invoice_date: '',
    invoice_issuer_name: '',
  });

  const processFoundItem = (found: StockReceiveItem, currentMode: 'add' | 'edit') => {
    const doc: ReceiveDocument = {
      id: found.id,
      receive_id: found.receive_id,
      receive_date: found.receive_date,
      invoice_issuer_name: found.creditor_name
    };

    let filteredVehicles = found.vehicles;
    if (currentMode === 'add') {
      // If the header itself is missing the invoice number, allow all vehicles in the list to be filled/synced
      const isHeaderEmpty = !found.invoice_no?.trim();
      if (!isHeaderEmpty) {
        filteredVehicles = found.vehicles.filter((v: ReceiveVehicleItem) => !v.tax_invoice_no);
      }
      if (filteredVehicles.length === 0) {
        Alert.warning('ไม่มีรถที่ต้องเพิ่มใบกำกับ', 'รถทุกคันในบิลนี้มีใบกำกับภาษีครบแล้ว (สามารถแก้ไขได้ในแท็บ "แก้ไขใบกำกับ")');
        setReceiveDoc(null);
        setVehicles([]);
        return;
      }
    }

    setReceiveDoc(doc);
    setVehicles(filteredVehicles.map((v: ReceiveVehicleItem) => ({ 
      id: v.id,
      chassis_no: v.chassis_no,
      model_name: v.model_desc,
      invoice_no: v.tax_invoice_no || v.invoice_no || '',
      invoice_date: v.tax_invoice_date || v.invoice_date || '',
      invoice_issuer_name: v.invoice_issuer_name || found.creditor_name,
      selected: false,
      isSold: !!v.contract_no
    })));
    setBatchForm({ invoice_no: '', invoice_date: '', invoice_issuer_name: doc.invoice_issuer_name });
  };

  const handleSearch = () => {
    if (!searchValue.trim()) {
      Alert.warning('กรุณากรอกเงื่อนไขค้นหา');
      return;
    }

    const searchStr = searchValue.trim().toUpperCase();

    if (searchType === 'receive_id') {
      const found = items.find(item => item.receive_id.toUpperCase() === searchStr);
      if (!found) {
        Alert.error('ไม่พบเอกสาร', `ไม่พบเลขที่รับเข้า "${searchValue}"`);
        return;
      }
      processFoundItem(found, mode);
    } else {
      const foundItem = items.find(item => 
        item.vehicles.some(v => v.chassis_no.toUpperCase().includes(searchStr))
      );

      if (!foundItem) {
        Alert.error('ไม่พบข้อมูล', `ไม่พบเลขตัวถัง "${searchValue}"`);
        return;
      }
      processFoundItem(foundItem, mode);
    }
  };

  const handleLookupSelect = (selected: Record<string, any>) => {
    if (searchType === 'receive_id') {
      setSearchValue(selected.receive_id);
      processFoundItem(selected as StockReceiveItem, mode);
    } else {
      const parent = items.find(i => i.receive_id === selected.receive_id);
      if (parent) {
        setSearchValue(selected.chassis_no);
        processFoundItem(parent, mode);
      }
    }
    setIsLookupOpen(false);
  };

  const toggleSelect = (id: number) => {
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, selected: !v.selected } : v));
  };

  const toggleSelectAll = (checked: boolean) => {
    setVehicles(prev => prev.map(v => ({ ...v, selected: checked })));
  };

  const updateVehicleField = (id: number, field: keyof InvoiceVehicle, value: string) => {
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, [field]: value, ...(field === 'invoice_no' ? { error: undefined } : {}) } : v));
  };

  const handleCheckDuplicate = (id: number, invoiceNo: string) => {
    if (!invoiceNo.trim()) {
      setVehicles(prev => prev.map(v => v.id === id ? { ...v, error: undefined } : v));
      return;
    }

    const trimmedNo = invoiceNo.trim().toUpperCase();

    // Check with global items (both header and vehicle level)
    const isDuplicateInDb = items.some(item => 
      item.receive_id !== receiveDoc?.receive_id && // ไม่เช็คกับบิลตัวเอง
      (
        (item.invoice_no?.toUpperCase() === trimmedNo) || 
        item.vehicles.some(v => (v.invoice_no || v.tax_invoice_no)?.toUpperCase() === trimmedNo)
      )
    );

    if (isDuplicateInDb) {
      setVehicles(prev => prev.map(v => v.id === id ? { ...v, error: 'เลขที่ใบกำกับนี้ใช้แล้ว' } : v));
    } else {
      setVehicles(prev => prev.map(v => v.id === id ? { ...v, error: undefined } : v));
    }
  };

  const handleApplyAll = () => {
    const newInvoiceNo = batchForm.invoice_no.trim();
    const isDuplicateInDb = newInvoiceNo ? items.some(item => 
      item.receive_id !== receiveDoc?.receive_id &&
      (
        (item.invoice_no?.toUpperCase() === newInvoiceNo.toUpperCase()) ||
        item.vehicles.some(v => (v.invoice_no || v.tax_invoice_no)?.toUpperCase() === newInvoiceNo.toUpperCase())
      )
    ) : false;

    setVehicles(prev => prev.map(v => {
      const finalInvoiceNo = newInvoiceNo || v.invoice_no;
      const errorMsg = (finalInvoiceNo.toUpperCase() === newInvoiceNo.toUpperCase() && isDuplicateInDb) 
        ? 'เลขที่ใบกำกับนี้ใช้แล้ว' 
        : undefined;

      return {
        ...v,
        invoice_no: finalInvoiceNo,
        invoice_date: batchForm.invoice_date || v.invoice_date,
        invoice_issuer_name: batchForm.invoice_issuer_name || v.invoice_issuer_name,
        error: errorMsg
      };
    }));
  };

  const handleApplySelected = () => {
    const newInvoiceNo = batchForm.invoice_no.trim();
    const isDuplicateInDb = newInvoiceNo ? items.some(item => 
      item.receive_id !== receiveDoc?.receive_id &&
      (
        (item.invoice_no?.toUpperCase() === newInvoiceNo.toUpperCase()) ||
        item.vehicles.some(v => (v.invoice_no || v.tax_invoice_no)?.toUpperCase() === newInvoiceNo.toUpperCase())
      )
    ) : false;

    setVehicles(prev => prev.map(v => {
      if (!v.selected) return v;
      
      const finalInvoiceNo = newInvoiceNo || v.invoice_no;
      const errorMsg = (finalInvoiceNo.toUpperCase() === newInvoiceNo.toUpperCase() && isDuplicateInDb) 
        ? 'เลขที่ใบกำกับนี้ใช้แล้ว' 
        : undefined;

      return {
        ...v,
        invoice_no: finalInvoiceNo,
        invoice_date: batchForm.invoice_date || v.invoice_date,
        invoice_issuer_name: batchForm.invoice_issuer_name || v.invoice_issuer_name,
        error: errorMsg
      };
    }));
  };



  const handleTabChange = (newMode: 'add' | 'edit') => {
    if (newMode === mode) return;
    setMode(newMode);
    setReceiveDoc(null);
    setVehicles([]);
    setSearchValue('');
    setBatchForm({ invoice_no: '', invoice_date: '', invoice_issuer_name: '' });
  };

  const allSelected = vehicles.length > 0 && vehicles.every(v => v.selected);
  const someSelected = vehicles.some(v => v.selected);

  const labelCls = 'text-sm font-semibold text-gray-500 uppercase tracking-widest block mb-1.5 ml-1';
  const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-sm font-semibold bg-white';
  const readonlyCls = 'w-full px-4 py-2.5 rounded-xl border-2 border-dashed text-sm font-semibold flex items-center min-h-[42px]';

  return (
    <div className="bg-transparent space-y-6">
      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => handleTabChange('add')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-all border-b-2 relative -mb-[1px] ${
            mode === 'add' ? 'text-orange-600 border-orange-500' : 'text-gray-400 border-transparent hover:text-gray-600'
          }`}
        >
          <TbPlus size={18} />
          เพิ่มใบกำกับใหม่
        </button>
        <button
          onClick={() => handleTabChange('edit')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-all border-b-2 relative -mb-[1px] ${
            mode === 'edit' ? 'text-orange-600 border-orange-500' : 'text-gray-400 border-transparent hover:text-gray-600'
          }`}
        >
          <TbEdit size={18} />
          แก้ไขใบกำกับ
        </button>
      </div>

      <RetroactiveSearch
        searchType={searchType}
        setSearchType={setSearchType}
        searchValue={searchValue}
        setSearchValue={setSearchValue}
        onSearch={handleSearch}
        onLookup={() => setIsLookupOpen(true)}
        inputCls={inputCls}
      />

      {receiveDoc && (
        <section className="mt-8 transition-all group/container">
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
              <TbReceipt size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 tracking-tight">ข้อมูลการรับเข้าที่เลือก</h3>
              <p className="text-sm font-semibold text-gray-500 mt-0.5">รายละเอียดเอกสารตั้งต้น</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            <div>
              <label className={`${labelCls} text-gray-600`}>
                <TbHash className="inline w-3.5 h-3.5 mr-1" />
                เลขที่รับเข้า
              </label>
              <div className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-600 text-sm font-semibold flex items-center min-h-[42px]">
                {receiveDoc.receive_id}
              </div>
            </div>
            <div>
              <label className={`${labelCls} text-gray-600`}>
                <TbCalendar className="inline w-3.5 h-3.5 mr-1" />
                วันที่รับรถเข้าระบบ
              </label>
              <div className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-600 text-sm font-semibold flex items-center min-h-[42px]">
                {receiveDoc.receive_date}
              </div>
            </div>
            <div>
              <label className={`${labelCls} text-gray-600`}>
                <TbUser className="inline w-3.5 h-3.5 mr-1" />
                ผู้ออกใบกำกับ (ค่าเดิมจากเจ้าหนี้)
              </label>
              <div className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-600 text-sm font-semibold flex items-center min-h-[42px]">
                {receiveDoc.invoice_issuer_name || '-'}
              </div>
            </div>
          </div>
        </section>
      )}

      {vehicles.length > 0 && (
        <RetroactiveBatchForm
          batchForm={batchForm}
          setBatchForm={setBatchForm}
          onApplyAll={handleApplyAll}
          onApplySelected={handleApplySelected}
          someSelected={someSelected}
          totalVehicles={vehicles.length}
          selectedCount={vehicles.filter((v) => v.selected).length}
          labelCls={labelCls}
          inputCls={inputCls}
        />
      )}

      {vehicles.length > 0 && (
        <RetroactiveVehicleTable
          vehicles={vehicles}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onUpdateField={updateVehicleField}
          onCheckDuplicate={handleCheckDuplicate}
          allSelected={allSelected}
        />
      )}

      {vehicles.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <TbFileInvoice className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 font-semibold text-sm">ค้นหาเอกสารรับเข้าเพื่อเริ่มต้น</p>
          <p className="text-sm font-semibold text-gray-300 mt-1">ทดลองค้นหาด้วยเลขที่ใบรับ เช่น RCV-2026-0001 หรือเลขตัวถังรถ</p>
        </div>
      )}

      <LookupModal
        open={isLookupOpen}
        onClose={() => setIsLookupOpen(false)}
        title={searchType === 'receive_id' ? 'เลือกเอกสารรับเข้า' : 'เลือกจากรายการรถยนต์'}
        data={
          searchType === 'receive_id'
          ? items
              .filter(item => item.status !== 'cancelled') // กรองใบที่ยกเลิกออก
              .filter(item => mode === 'edit' || !item.invoice_no || item.vehicles.some(v => !v.tax_invoice_no)) 
              .map(item => ({
                ...item,
                receive_date: formatDate(item.receive_date),
                total_vehicles: item.vehicles.length // แสดงจำนวนรถทั้งหมดในบิล
              }))
          : items
              .filter(item => item.status !== 'cancelled') // กรองใบที่ยกเลิกออก
              .flatMap(item => 
              item.vehicles
                .filter(v => mode === 'edit' || !item.invoice_no || !v.tax_invoice_no) // Mode edit/empty-header ให้เห็นทั้งหมด, Mode add ให้เห็นเฉพาะที่ยังไม่ครบ
                .map(v => ({
                  ...v,
                  receive_id: item.receive_id,
                  receive_date: formatDate(item.receive_date), // Format for display
                  creditor_name: item.creditor_name
                }))
            )
        }
        columns={
          searchType === 'receive_id' 
          ? [
              { key: 'receive_id', label: 'เลขที่รับเข้า', width: '200px' },
              { key: 'receive_date', label: 'วันที่รับเข้า', width: '150px' },
              { key: 'creditor_name', label: 'เจ้าหนี้' },
              { key: 'total_vehicles', label: 'จำนวนรถ' }
            ]
          : [
              { key: 'chassis_no', label: 'หมายเลขตัวถัง', width: '200px' },
              { key: 'model_desc', label: 'รุ่นรถ', width: '150px' },
              { key: 'receive_id', label: 'จากเลขที่รับ', width: '150px' },
              { key: 'receive_date', label: 'วันที่รับเข้า' }
            ]
        }
        onSelect={handleLookupSelect}
      />
    </div>
  );
});

export default RetroactiveTaxInvoiceContent;
