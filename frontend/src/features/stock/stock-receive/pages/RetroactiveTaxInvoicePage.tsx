import { useState } from 'react';
import { TbFileInvoice, TbReceipt, TbCalendar, TbHash, TbUser, TbInfoCircle } from 'react-icons/tb';
import { FaFloppyDisk } from 'react-icons/fa6';
import Swal from 'sweetalert2';
import { useStockReceive } from '../hooks/useStockReceive';
import { PageHeader, LookupModal } from '../../components';
import RetroactiveSearch from '../components/RetroactiveSearch';
import RetroactiveBatchForm from '../components/RetroactiveBatchForm';
import RetroactiveVehicleTable, { type InvoiceVehicle } from '../components/RetroactiveVehicleTable';

interface ReceiveDocument {
  receive_id: string;
  receive_date: string;
  invoice_issuer_name: string;
}

const RetroactiveTaxInvoicePage = () => {
  const { items } = useStockReceive();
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
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเงื่อนไขค้นหา', confirmButtonColor: '#4f46e5' });
      return;
    }
    const searchStr = searchValue.trim().toUpperCase();
    if (searchType === 'receive_id') {
      const found = items.find(item => item.receive_code.toUpperCase() === searchStr);
      if (!found) {
        void Swal.fire({ icon: 'error', title: 'ไม่พบเอกสาร', text: `ไม่พบเลขที่รับเข้า "${searchValue}"`, confirmButtonColor: '#4f46e5' });
        return;
      }
      processFoundItem(found);
    } else {
      const foundItem = items.find(item => item.vehicles.some(v => v.chassis_no.toUpperCase().includes(searchStr)));
      if (!foundItem) {
        void Swal.fire({ icon: 'error', title: 'ไม่พบข้อมูล', text: `ไม่พบเลขตัวถัง "${searchValue}"`, confirmButtonColor: '#4f46e5' });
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

  const toggleSelect = (id: number) => setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v)));
  const toggleSelectAll = (checked: boolean) => setVehicles((prev) => prev.map((v) => ({ ...v, selected: checked })));
  const updateVehicleField = (id: number, field: keyof InvoiceVehicle, value: string) => setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, [field]: value } : v)));

  const handleApplyAll = () => {
    if (!batchForm.invoice_no) { void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขที่ใบกำกับภาษี', confirmButtonColor: '#4f46e5' }); return; }
    setVehicles((prev) => prev.map((v) => ({ ...v, invoice_no: batchForm.invoice_no, invoice_date: batchForm.invoice_date, invoice_issuer_name: batchForm.invoice_issuer_name })));
    void Swal.fire({ icon: 'success', title: 'อัปเดตทั้งบิลสำเร็จ', text: `ใบกำกับ ${batchForm.invoice_no} อัปเดตให้ทุกรายการแล้ว`, confirmButtonColor: '#4f46e5' });
  };

  const handleApplySelected = () => {
    const selected = vehicles.filter((v) => v.selected);
    if (!selected.length) { void Swal.fire({ icon: 'warning', title: 'กรุณาเลือกรายการที่ต้องการอัปเดต', confirmButtonColor: '#4f46e5' }); return; }
    if (!batchForm.invoice_no) { void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขที่ใบกำกับภาษี', confirmButtonColor: '#4f46e5' }); return; }
    setVehicles((prev) => prev.map((v) => v.selected ? { ...v, invoice_no: batchForm.invoice_no, invoice_date: batchForm.invoice_date, invoice_issuer_name: batchForm.invoice_issuer_name } : v));
    void Swal.fire({ icon: 'success', title: 'อัปเดตเฉพาะคันที่เลือกสำเร็จ', text: `อัปเดตใบกำกับให้ ${selected.length} รายการแล้ว`, confirmButtonColor: '#4f46e5' });
  };

  const handleSave = () => {
    const filled = vehicles.filter((v) => v.invoice_no);
    if (!filled.length) { void Swal.fire({ icon: 'warning', title: 'ยังไม่มีข้อมูลใบกำกับ', text: 'กรุณากรอกเลขที่ใบกำกับอย่างน้อย 1 รายการ', confirmButtonColor: '#4f46e5' }); return; }
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', text: `บันทึกใบกำกับภาษีย้อนหลัง ${filled.length} รายการเรียบร้อย`, confirmButtonColor: '#4f46e5' });
  };

  // 🚩 Standardized Sunshine Typography
  const sideLabel = "text-[12px] font-bold text-slate-700 uppercase tracking-widest mb-2 block ml-1";
  const classicInput = "w-full px-5 py-3 rounded-2xl border border-slate-100 bg-white text-sm font-bold text-slate-800 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm";

  const allSelected = vehicles.length > 0 && vehicles.every((v) => v.selected);
  const someSelected = vehicles.some((v) => v.selected);

  return (
    <div className="animate-in fade-in duration-500 relative min-h-0 bg-white font-sans text-slate-900 antialiased">
      <div className="flex flex-col h-full overflow-y-auto pb-10">
        {/* Header */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-5 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <PageHeader
            icon={TbFileInvoice}
            title="เพิ่มใบกำกับภาษีย้อนหลัง"
            breadcrumbs={[
              { label: 'รับสินค้าเข้าสต็อก' },
              { label: 'รับรถเข้าสต็อก' },
              { label: 'เพิ่มใบกำกับภาษีย้อนหลัง', active: true },
            ]}
          />
          <button onClick={handleSave} className="px-10 py-3.5 bg-indigo-600 text-white rounded-[24px] hover:bg-indigo-700 text-[15px] font-bold flex items-center gap-3 transition-all active:scale-95 border border-indigo-700"><FaFloppyDisk className="w-5 h-5" /> บันทึกข้อมูล</button>
        </div>

        {/* Content */}
        <div className="p-10 space-y-10">
          
          {/* Search Section */}
          <RetroactiveSearch
            searchType={searchType}
            setSearchType={setSearchType}
            searchValue={searchValue}
            setSearchValue={setSearchValue}
            onSearch={handleSearch}
            onLookup={() => setIsLookupOpen(true)}
          />

          {/* Doc Info */}
          {receiveDoc && (
            <section className="animate-in slide-in-from-top-4 duration-500 rounded-[40px] border border-slate-100 bg-white p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
              
              <div className="flex items-center gap-4 mb-10 pb-5 border-b border-slate-50 relative z-10">
                <div className="p-4 bg-indigo-600 text-white rounded-3xl">
                  <TbReceipt size={32} />
                </div>
                <div>
                   <h3 className="text-xl font-bold text-slate-900 tracking-tight">ข้อมูลเอกสารรับเข้า</h3>
                   <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">Source Document Information</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">เลขที่รับเข้า (RECEIVE ID)</label>
                  <div className="w-full rounded-[24px] border border-indigo-100 bg-indigo-50/20 px-6 py-4 text-[16px] text-indigo-700 font-bold tracking-tight font-mono outline-none group-hover:bg-indigo-50 transition-all">
                    {receiveDoc.receive_id}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">วันที่รับรถเข้าระบบ</label>
                  <div className="w-full rounded-[24px] border border-indigo-100 bg-indigo-50/20 px-6 py-4 text-[16px] text-indigo-700 font-bold tracking-tight outline-none group-hover:bg-indigo-50 transition-all">
                    {receiveDoc.receive_date}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">ผู้ออกใบกำกับ (เจ้าหนี้)</label>
                  <div className="w-full rounded-[24px] border border-indigo-100 bg-indigo-50/20 px-6 py-4 text-[16px] text-indigo-700 font-bold tracking-tight outline-none group-hover:bg-indigo-50 transition-all">
                    {receiveDoc.invoice_issuer_name || '-'}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Batch Form & Table */}
          {vehicles.length > 0 && (
            <div className="space-y-10 animate-in fade-in duration-700">
               <RetroactiveBatchForm
                 batchForm={batchForm}
                 setBatchForm={setBatchForm}
                 onApplyAll={handleApplyAll}
                 onApplySelected={handleApplySelected}
                 someSelected={someSelected}
                 totalVehicles={vehicles.length}
                 selectedCount={vehicles.filter((v) => v.selected).length}
                 labelCls={sideLabel}
                 inputCls={classicInput}
               />

               <RetroactiveVehicleTable
                 vehicles={vehicles}
                 onToggleSelect={toggleSelect}
                 onToggleSelectAll={toggleSelectAll}
                 onUpdateField={updateVehicleField}
                 onSave={handleSave}
                 allSelected={allSelected}
               />
            </div>
          )}

          {/* Empty State */}
          {!receiveDoc && (
            <div className="animate-in zoom-in duration-700 rounded-[50px] border-2 border-dashed border-slate-100 bg-white py-32 text-center mt-10">
              <div className="w-28 h-28 bg-slate-50 rounded-[40px] flex items-center justify-center mx-auto mb-8 border border-slate-100">
                <TbFileInvoice className="w-14 h-14 text-slate-300" />
              </div>
              <h4 className="text-2xl font-bold text-slate-800">ค้นหาเอกสารรับเข้าเพื่อเริ่มต้น</h4>
              <p className="text-sm font-bold text-slate-400 mt-3 uppercase tracking-[0.2em]">ใช้เลขที่ใบรับ หรือ เลขตัวถังรถ ในการค้นหา</p>
            </div>
          )}
        </div>

        {/* Lookup Modal */}
        <LookupModal
          open={isLookupOpen}
          onClose={() => setIsLookupOpen(false)}
          title={searchType === 'receive_id' ? 'เลือกเอกสารรับเข้า' : 'เลือกจากรายการรถยนต์'}
          data={
            searchType === 'receive_id'
            ? items.map(item => ({ ...item, total_vehicles: item.vehicles.length }))
            : items.flatMap(item => item.vehicles.map(v => ({ ...v, receive_code: item.receive_code, receive_date: item.receive_date, creditor_name: item.creditor_name })))
          }
          columns={
            searchType === 'receive_id' 
            ? [{ key: 'receive_code', label: 'เลขที่รับเข้า', width: '150px' }, { key: 'receive_date', label: 'วันที่รับเข้า' }, { key: 'creditor_name', label: 'เจ้าหนี้' }, { key: 'total_vehicles', label: 'จำนวนรถ' }]
            : [{ key: 'chassis_no', label: 'หมายเลขตัวถัง', width: '200px' }, { key: 'model', label: 'รุ่นรถ', width: '150px' }, { key: 'receive_code', label: 'จากเลขที่รับ', width: '150px' }, { key: 'receive_date', label: 'วันที่รับเข้า' }]
          }
          onSelect={handleLookupSelect}
        />
      </div>
    </div>
  );
};

export default RetroactiveTaxInvoicePage;
