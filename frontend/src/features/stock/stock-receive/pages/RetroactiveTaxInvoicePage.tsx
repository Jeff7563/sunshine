import { useState } from 'react';
import { TbFileInvoice, TbReceipt, TbCalendar, TbHash, TbUser } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockReceive } from '../hooks/useStockReceive';
import { PageHeader, LookupModal } from '../../components';
import RetroactiveSearch from '../components/RetroactiveSearch';
import RetroactiveBatchForm from '../components/RetroactiveBatchForm';
import RetroactiveVehicleTable, { type InvoiceVehicle } from '../components/RetroactiveVehicleTable';

// ============================================================
//  Types
// ============================================================

interface ReceiveDocument {
  receive_id: string;
  receive_date: string;
  invoice_issuer_name: string; // default issuer from creditor
}

// Interface imported from RetroactiveVehicleTable.tsx

// ============================================================
//  Component
// ============================================================

const RetroactiveTaxInvoicePage = () => {
  const { items } = useStockReceive();
  const [searchType, setSearchType] = useState<'receive_id' | 'chassis_no'>('receive_id');
  const [searchValue, setSearchValue] = useState('');
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [receiveDoc, setReceiveDoc] = useState<ReceiveDocument | null>(null);
  const [vehicles, setVehicles] = useState<InvoiceVehicle[]>([]);

  // Batch invoice form (apply to all / selected)
  const [batchForm, setBatchForm] = useState({
    invoice_no: '',
    invoice_date: '',
    invoice_issuer_name: '',
  });

  // ── Search ───────────────────────────────────────────────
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
      // Search by chassis_no – find the document containing this chassis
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
      // Find the parent item that has this receive_code
      const parent = items.find(i => i.receive_code === selected.receive_code);
      if (parent) {
        setSearchValue(selected.chassis_no);
        processFoundItem(parent);
      }
    }
    setIsLookupOpen(false);
  };

  // ── Selection ────────────────────────────────────────────
  const toggleSelect = (id: number) =>
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v)));

  const toggleSelectAll = (checked: boolean) =>
    setVehicles((prev) => prev.map((v) => ({ ...v, selected: checked })));

  // ── Inline edit per row ──────────────────────────────────
  const updateVehicleField = (id: number, field: keyof InvoiceVehicle, value: string) =>
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, [field]: value } : v)));

  // ── Batch Apply ──────────────────────────────────────────
  const handleApplyAll = () => {
    if (!batchForm.invoice_no) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขที่ใบกำกับภาษี', confirmButtonColor: '#f97316' });
      return;
    }
    setVehicles((prev) =>
      prev.map((v) => ({
        ...v,
        invoice_no: batchForm.invoice_no,
        invoice_date: batchForm.invoice_date,
        invoice_issuer_name: batchForm.invoice_issuer_name,
      }))
    );
    void Swal.fire({ icon: 'success', title: 'อัปเดตทั้งบิลสำเร็จ', text: `ใบกำกับ ${batchForm.invoice_no} อัปเดตให้ทุกรายการแล้ว`, confirmButtonColor: '#f97316' });
  };

  const handleApplySelected = () => {
    const selected = vehicles.filter((v) => v.selected);
    if (!selected.length) {
      void Swal.fire({ icon: 'warning', title: 'กรุณาเลือกรายการที่ต้องการอัปเดต', confirmButtonColor: '#f97316' });
      return;
    }
    if (!batchForm.invoice_no) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขที่ใบกำกับภาษี', confirmButtonColor: '#f97316' });
      return;
    }
    setVehicles((prev) =>
      prev.map((v) =>
        v.selected
          ? { ...v, invoice_no: batchForm.invoice_no, invoice_date: batchForm.invoice_date, invoice_issuer_name: batchForm.invoice_issuer_name }
          : v
      )
    );
    void Swal.fire({ icon: 'success', title: 'อัปเดตเฉพาะคันที่เลือกสำเร็จ', text: `อัปเดตใบกำกับให้ ${selected.length} รายการแล้ว`, confirmButtonColor: '#f97316' });
  };

  // ── Save ─────────────────────────────────────────────────
  const handleSave = () => {
    const filled = vehicles.filter((v) => v.invoice_no);
    if (!filled.length) {
      void Swal.fire({ icon: 'warning', title: 'ยังไม่มีข้อมูลใบกำกับ', text: 'กรุณากรอกเลขที่ใบกำกับอย่างน้อย 1 รายการ', confirmButtonColor: '#f97316' });
      return;
    }
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', text: `บันทึกใบกำกับภาษีย้อนหลัง ${filled.length} รายการเรียบร้อย`, confirmButtonColor: '#f97316' });
  };

  // ── Styles ───────────────────────────────────────────────
  const inputCls = 'w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm focus:border-accent-400 focus:ring-2 focus:ring-accent-100 outline-none transition-all';
  const labelCls = 'text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1 block';
  const readonlyCls = 'w-full rounded-xl border border-gray-100 bg-gray-50 px-3 py-2 text-sm text-gray-700 font-medium';

  const allSelected = vehicles.length > 0 && vehicles.every((v) => v.selected);
  const someSelected = vehicles.some((v) => v.selected);

  return (
    <div className="space-y-5">
      <PageHeader
        icon={TbFileInvoice}
        title="เพิ่มใบกำกับภาษีย้อนหลัง"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'รับรถเข้าสต็อก' },
          { label: 'เพิ่มใบกำกับภาษีย้อนหลัง', active: true },
        ]}
      />

      {/* ── 1. Search Section ── */}
      <RetroactiveSearch
        searchType={searchType}
        setSearchType={setSearchType}
        searchValue={searchValue}
        setSearchValue={setSearchValue}
        onSearch={handleSearch}
        onLookup={() => setIsLookupOpen(true)}
      />

      {/* ── 2. Receive Document Info ── */}
      {receiveDoc && (
        <section className="animate-in slide-in-from-top-4 duration-500 rounded-[32px] border border-gray-100 bg-white p-8 shadow-xl shadow-indigo-500/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
          
          <div className="flex items-center gap-4 mb-8 pb-4 border-b border-gray-50">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 shadow-sm">
              <TbReceipt size={24} />
            </div>
            <div>
               <h3 className="text-xl font-semibold text-gray-800 tracking-tight">ข้อมูลเอกสารรับเข้า</h3>
               <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mt-0.5">Source Document Information</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            <div className="group/field">
              <label className="text-[11px] font-semibold text-indigo-900/40 uppercase tracking-widest mb-2 block ml-1">
                <TbHash className="inline w-3.5 h-3.5 mr-1" />
                เลขที่รับเข้า
              </label>
              <div className="truncate w-full rounded-2xl border border-indigo-100 bg-indigo-50/30 px-5 py-3 text-sm text-indigo-700 font-semibold tracking-tight font-mono outline-none shadow-inner group-hover/field:bg-indigo-50 transition-all">
                {receiveDoc.receive_id}
              </div>
            </div>
            <div className="group/field">
              <label className="text-[11px] font-semibold text-indigo-900/40 uppercase tracking-widest mb-2 block ml-1">
                <TbCalendar className="inline w-3.5 h-3.5 mr-1" />
                วันที่รับรถเข้าระบบ
              </label>
              <div className="truncate w-full rounded-2xl border border-indigo-100 bg-indigo-50/30 px-5 py-3 text-sm text-indigo-700 font-semibold tracking-tight outline-none shadow-inner group-hover/field:bg-indigo-50 transition-all">
                {receiveDoc.receive_date}
              </div>
            </div>
            <div className="group/field">
              <label className="text-[11px] font-semibold text-indigo-900/40 uppercase tracking-widest mb-2 block ml-1">
                <TbUser className="inline w-3.5 h-3.5 mr-1" />
                ผู้ออกใบกำกับ (เจ้าหนี้)
              </label>
              <div className="truncate w-full rounded-2xl border border-indigo-100 bg-indigo-50/30 px-5 py-3 text-sm text-indigo-700 font-semibold tracking-tight outline-none shadow-inner group-hover/field:bg-indigo-50 transition-all">
                {receiveDoc.invoice_issuer_name || '-'}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── 3. Batch Invoice Form ── */}
      {vehicles.length > 0 && (
        <RetroactiveBatchForm
          batchForm={batchForm}
          setBatchForm={setBatchForm}
          onApplyAll={handleApplyAll}
          onApplySelected={handleApplySelected}
          someSelected={someSelected}
          totalVehicles={vehicles.length}
          selectedCount={vehicles.filter((v) => v.selected).length}
          labelCls="text-[11px] font-semibold text-emerald-900/40 uppercase tracking-widest mb-2 block ml-1"
          inputCls="w-full rounded-2xl border border-emerald-100 bg-white px-5 py-3 text-sm font-semibold text-gray-800 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-sm"
        />
      )}

      {/* ── 4. Vehicle Table ── */}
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

      {/* Empty State */}
      {vehicles.length === 0 && (
        <div className="animate-in zoom-in duration-700 rounded-[40px] border-2 border-dashed border-gray-200 bg-white py-24 text-center mt-10">
          <div className="w-24 h-24 bg-gray-50 rounded-[32px] flex items-center justify-center mx-auto mb-6 border border-gray-100 shadow-inner">
            <TbFileInvoice className="w-12 h-12 text-gray-300" />
          </div>
          <h4 className="text-xl font-semibold text-gray-400">ค้นหาเอกสารรับเข้าเพื่อเริ่มต้น</h4>
          <p className="text-sm font-semibold text-gray-300 mt-2 uppercase tracking-widest">ทดลองค้นหาด้วยเลขที่ใบรับ หรือเลขตัวถังรถ</p>
        </div>
      )}

      {/* ── 5. Lookup Modal ── */}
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

export default RetroactiveTaxInvoicePage;
