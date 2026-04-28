import { useState } from 'react';
import { TbFileInvoice, TbReceipt, TbCalendar, TbHash, TbUser } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockReceive } from '../hooks/useStockReceive';
import { LookupModal } from '../../components';
import RetroactiveSearch from './RetroactiveSearch';
import RetroactiveBatchForm from './RetroactiveBatchForm';
import RetroactiveVehicleTable, { type InvoiceVehicle } from './RetroactiveVehicleTable';

interface ReceiveDocument {
  receive_id: string;
  receive_date: string;
  invoice_issuer_name: string;
}

const RetroactiveTaxInvoiceContent = () => {
  const { items, updateInvoices } = useStockReceive();
  const [searchType, setSearchType] = useState<'receive_id' | 'chassis_no'>('receive_id');
  const [searchValue, setSearchValue] = useState('');
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [receiveDoc, setReceiveDoc] = useState<ReceiveDocument | null>(null);
  const [vehicles, setVehicles] = useState<InvoiceVehicle[]>([]);

  const [batchForm, setBatchForm] = useState({
    invoice_no: '',
    invoice_date: '',
    invoice_issuer_name: '',
  });

  const processFoundItem = (found: any) => {
    const doc: ReceiveDocument = {
      receive_id: found.receive_code,
      receive_date: found.receive_date,
      invoice_issuer_name: found.creditor_name
    };

    setReceiveDoc(doc);
    setVehicles(found.vehicles.map((v: any) => ({ 
      id: v.id,
      chassis_no: v.chassis_no,
      model_name: v.model,
      invoice_no: (found as any).invoice_no || '',
      invoice_date: (found as any).invoice_date || '',
      invoice_issuer_name: (found as any).invoice_issuer_name || found.creditor_name,
      selected: false 
    })));
    setBatchForm({ invoice_no: '', invoice_date: '', invoice_issuer_name: doc.invoice_issuer_name });
  };

  const handleSearch = () => {
    if (!searchValue.trim()) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเงื่อนไขค้นหา', confirmButtonColor: '#f97316' });
      return;
    }

    const searchStr = searchValue.trim().toUpperCase();

    if (searchType === 'receive_id') {
      const found = items.find(item => item.receive_code.toUpperCase() === searchStr);
      if (!found) {
        void Swal.fire({ icon: 'error', title: 'ไม่พบเอกสาร', text: `ไม่พบเลขที่รับเข้า "${searchValue}"`, confirmButtonColor: '#f97316' });
        return;
      }
      processFoundItem(found);
    } else {
      const foundItem = items.find(item => 
        item.vehicles.some(v => v.chassis_no.toUpperCase().includes(searchStr))
      );

      if (!foundItem) {
        void Swal.fire({ icon: 'error', title: 'ไม่พบข้อมูล', text: `ไม่พบเลขตัวถัง "${searchValue}"`, confirmButtonColor: '#f97316' });
        return;
      }
      processFoundItem(foundItem);
    }
  };

  const handleLookupSelect = (selected: any) => {
    if (searchType === 'receive_id') {
      setSearchValue(selected.receive_code);
      processFoundItem(selected);
    } else {
      const parent = items.find(i => i.receive_code === selected.receive_code);
      if (parent) {
        setSearchValue(selected.chassis_no);
        processFoundItem(parent);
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
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, [field]: value } : v));
  };

  const handleApplyAll = () => {
    setVehicles(prev => prev.map(v => ({
      ...v,
      invoice_no: batchForm.invoice_no || v.invoice_no,
      invoice_date: batchForm.invoice_date || v.invoice_date,
      invoice_issuer_name: batchForm.invoice_issuer_name || v.invoice_issuer_name
    })));
  };

  const handleApplySelected = () => {
    setVehicles(prev => prev.map(v => v.selected ? {
      ...v,
      invoice_no: batchForm.invoice_no || v.invoice_no,
      invoice_date: batchForm.invoice_date || v.invoice_date,
      invoice_issuer_name: batchForm.invoice_issuer_name || v.invoice_issuer_name
    } : v));
  };

  const handleSave = async () => {
    if (!receiveDoc) return;

    const result = await Swal.fire({
      title: 'ยืนยันการบันทึก?',
      text: 'ข้อมูลใบกำกับภาษีจะถูกบันทึกลงในระบบ',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'บันทึก',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#f97316'
    });

    if (result.isConfirmed) {
      updateInvoices(receiveDoc.receive_id, vehicles, batchForm);
      void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', showConfirmButton: false, timer: 1500 });
      setReceiveDoc(null);
      setVehicles([]);
      setBatchForm({ invoice_no: '', invoice_date: '', invoice_issuer_name: '' });
      setSearchValue('');
    }
  };

  const allSelected = vehicles.length > 0 && vehicles.every(v => v.selected);
  const someSelected = vehicles.some(v => v.selected);

  const labelCls = 'text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1.5 ml-1';
  const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-sm font-medium bg-white';
  const readonlyCls = 'w-full px-4 py-2.5 rounded-xl border-2 border-dashed text-sm font-semibold flex items-center min-h-[42px]';

  return (
    <div className="bg-transparent space-y-6">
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
        <section className="bg-blue-50/30 border border-blue-100 rounded-2xl p-5">
           <div className="flex items-center gap-2 mb-4">
             <TbReceipt className="text-blue-500" />
             <h4 className="text-sm font-semibold text-blue-900 uppercase tracking-wide">ข้อมูลการรับเข้าที่เลือก</h4>
           </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={`${labelCls} text-blue-600`}>
                <TbHash className="inline w-3 h-3 mr-0.5" />
                เลขที่รับเข้า
              </label>
              <div className={`${readonlyCls} border-blue-200 bg-blue-50 text-blue-800 font-mono`}>
                {receiveDoc.receive_id}
              </div>
            </div>
            <div>
              <label className={`${labelCls} text-blue-600`}>
                <TbCalendar className="inline w-3 h-3 mr-0.5" />
                วันที่รับรถเข้าระบบ
              </label>
              <div className={`${readonlyCls} border-blue-200 bg-blue-50 text-blue-800`}>
                {receiveDoc.receive_date}
              </div>
            </div>
            <div>
              <label className={`${labelCls} text-blue-600`}>
                <TbUser className="inline w-3 h-3 mr-0.5" />
                ผู้ออกใบกำกับ (ค่าเดิมจากเจ้าหนี้)
              </label>
              <div className={`${readonlyCls} border-blue-200 bg-blue-50 text-blue-800`}>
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
          onSave={handleSave}
          allSelected={allSelected}
        />
      )}

      {vehicles.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
          <TbFileInvoice className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">ค้นหาเอกสารรับเข้าเพื่อเริ่มต้น</p>
          <p className="text-xs text-gray-300 mt-1">ทดลองค้นหาด้วยเลขที่ใบรับ เช่น RCV-2026-0001 หรือเลขตัวถังรถ</p>
        </div>
      )}

      <LookupModal
        open={isLookupOpen}
        onClose={() => setIsLookupOpen(false)}
        title={searchType === 'receive_id' ? 'เลือกเอกสารรับเข้า' : 'เลือกจากรายการรถยนต์'}
        data={
          searchType === 'receive_id'
          ? items.map(item => ({
              ...item,
              total_vehicles: item.vehicles.length
            }))
          : items.flatMap(item => item.vehicles.map(v => ({
              ...v,
              receive_code: item.receive_code,
              receive_date: item.receive_date,
              creditor_name: item.creditor_name
            })))
        }
        columns={
          searchType === 'receive_id' 
          ? [
              { key: 'receive_code', label: 'เลขที่รับเข้า', width: '150px' },
              { key: 'receive_date', label: 'วันที่รับเข้า' },
              { key: 'creditor_name', label: 'เจ้าหนี้' },
              { key: 'total_vehicles', label: 'จำนวนรถ' }
            ]
          : [
              { key: 'chassis_no', label: 'หมายเลขตัวถัง', width: '200px' },
              { key: 'model', label: 'รุ่นรถ', width: '150px' },
              { key: 'receive_code', label: 'จากเลขที่รับ', width: '150px' },
              { key: 'receive_date', label: 'วันที่รับเข้า' }
            ]
        }
        onSelect={handleLookupSelect}
      />
    </div>
  );
};

export default RetroactiveTaxInvoiceContent;
