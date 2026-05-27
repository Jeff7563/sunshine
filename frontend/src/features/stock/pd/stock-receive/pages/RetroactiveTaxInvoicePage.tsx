import { PageHeader, LookupModal } from '@/components';
import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbFileInvoice, TbReceipt } from 'react-icons/tb';
import { FaFloppyDisk } from 'react-icons/fa6';
import { Alert } from '@/utils/sweetalert';
import { useStockReceive } from '../hooks/useStockReceive';


import RetroactiveSearch from '../components/RetroactiveSearch';
import RetroactiveBatchForm from '../components/RetroactiveBatchForm';
import RetroactiveVehicleTable, { type InvoiceVehicle } from '../components/RetroactiveVehicleTable';
import type { StockReceiveItem, ReceiveVehicleItem } from '../types';

interface ReceiveDocument {
  receive_id: string;
  receive_date: string;
  invoice_issuer_name: string;
}

const RetroactiveTaxInvoicePage = () => {
  const { account } = useAuth();
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';
  const { items } = useStockReceive();
  const [searchType, setSearchType] = useState<'receive_id' | 'chassis_no'>('receive_id');
  const [searchValue, setSearchValue] = useState('');
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [receiveDoc, setReceiveDoc] = useState<ReceiveDocument | null>({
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
      selected: false
    },
    {
      id: 2,
      chassis_no: 'MLHJA987654321',
      model_name: 'PCX 160',
      invoice_no: '',
      invoice_date: '',
      invoice_issuer_name: 'บจก. เอพี ฮอนด้า',
      selected: false
    }
  ]);

  const [batchForm, setBatchForm] = useState({
    invoice_no: '',
    invoice_date: '',
    invoice_issuer_name: '',
  });

  const processFoundItem = (found: StockReceiveItem) => {
    const doc: ReceiveDocument = {
      receive_id: found.receive_id,
      receive_date: found.receive_date,
      invoice_issuer_name: found.creditor_name
    };

    setReceiveDoc(doc);
    setVehicles(found.vehicles.map((v: ReceiveVehicleItem) => ({ 
      id: v.id,
      chassis_no: v.chassis_no,
      model_name: v.model_desc,
      invoice_no: v.tax_invoice_no || v.invoice_no || found.invoice_no || '',
      invoice_date: v.tax_invoice_date || v.invoice_date || found.invoice_date || '',
      invoice_issuer_name: v.invoice_issuer_name || found.invoice_issuer_name || found.creditor_name,
      selected: false 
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
      processFoundItem(found);
    } else {
      const foundItem = items.find(item => item.vehicles.some(v => v.chassis_no.toUpperCase().includes(searchStr)));
      if (!foundItem) {
        Alert.error('ไม่พบข้อมูล', `ไม่พบเลขตัวถัง "${searchValue}"`);
        return;
      }
      processFoundItem(foundItem);
    }
  };

  const handleLookupSelect = (selected: Record<string, any>) => {
    if (searchType === 'receive_id') {
      setSearchValue(selected.receive_id);
      processFoundItem(selected as StockReceiveItem);
    } else {
      const parent = items.find(i => i.receive_id === selected.receive_id);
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
    if (!batchForm.invoice_no) { Alert.warning('กรุณากรอกเลขที่ใบกำกับภาษี'); return; }
    setVehicles((prev) => prev.map((v) => ({ ...v, invoice_no: batchForm.invoice_no, invoice_date: batchForm.invoice_date, invoice_issuer_name: batchForm.invoice_issuer_name })));
    Alert.success('อัปเดตทั้งบิลสำเร็จ', `ใบกำกับ ${batchForm.invoice_no} อัปเดตให้ทุกรายการแล้ว`);
  };

  const handleApplySelected = () => {
    const selected = vehicles.filter((v) => v.selected);
    if (!selected.length) { Alert.warning('กรุณาเลือกรายการที่ต้องการอัปเดต'); return; }
    if (!batchForm.invoice_no) { Alert.warning('กรุณากรอกเลขที่ใบกำกับภาษี'); return; }
    setVehicles((prev) => prev.map((v) => v.selected ? { ...v, invoice_no: batchForm.invoice_no, invoice_date: batchForm.invoice_date, invoice_issuer_name: batchForm.invoice_issuer_name } : v));
    Alert.success('อัปเดตเฉพาะคันที่เลือกสำเร็จ', `อัปเดตใบกำกับให้ ${selected.length} รายการแล้ว`);
  };

  const handleSave = () => {
    const filled = vehicles.filter((v) => v.invoice_no);
    if (!filled.length) { Alert.warning('ยังไม่มีข้อมูลใบกำกับ', 'กรุณากรอกเลขที่ใบกำกับอย่างน้อย 1 รายการ'); return; }
    Alert.success('บันทึกสำเร็จ', `บันทึกใบกำกับภาษีย้อนหลัง ${filled.length} รายการเรียบร้อย`);
  };

  // 🚩 Standardized Sunshine Typography
  const sideLabel = "text-[12px] font-bold text-gray-700 uppercase tracking-widest mb-2 block ml-1";
  const classicInput = "w-full px-5 py-3 rounded-2xl border border-gray-100 bg-white text-sm font-bold text-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all shadow-sm";

  const allSelected = vehicles.length > 0 && vehicles.every((v) => v.selected);
  const someSelected = vehicles.some((v) => v.selected);

  return (
    <div className="   relative min-h-0 bg-white font-sans text-slate-900 antialiased">
      <div className="flex flex-col h-full overflow-y-auto pb-10">
        {/* Header */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-5 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
          <PageHeader
            icon={TbFileInvoice}
            title="เพิ่มใบกำกับภาษีย้อนหลัง"
            breadcrumbs={[
              { label: 'รับสินค้าเข้าสต็อก' },
              { label: 'รับรถเข้าสต็อก' },
              { label: 'เพิ่มใบกำกับภาษีย้อนหลัง', active: true },
            ]}
          />
          <button onClick={handleSave} className="px-10 py-3.5 bg-orange-500 text-white rounded-2xl hover:bg-orange-600 text-[15px] font-bold flex items-center gap-3 transition-all  shadow-lg shadow-orange-200/50 border border-orange-400"><FaFloppyDisk className="w-5 h-5" /> บันทึกข้อมูล</button>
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
            <section className="   rounded-[2.5rem] border border-gray-100 bg-white overflow-hidden group shadow-sm">
              <div className="bg-gray-950 px-10 py-6 border-b-2 border-orange-500 flex items-center gap-4 relative z-10">
                <div className="p-2 bg-gray-900 border border-gray-800 text-orange-500 rounded-xl shadow-inner">
                  <TbReceipt size={24} />
                </div>
                <div>
                   <h3 className="text-lg font-bold text-white tracking-tight uppercase">ข้อมูลเอกสารรับเข้า</h3>
                   <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mt-0.5">Source Document Information</p>
                </div>
              </div>

              <div className="p-10 grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
                <div className="space-y-3 group/field">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">เลขที่รับเข้า (RECEIVE ID)</label>
                  <div className="w-full rounded-[24px] border border-orange-100 bg-orange-50/20 px-6 py-4 text-[16px] text-orange-700 font-bold tracking-tight outline-none group-hover/field:bg-orange-50 transition-all shadow-inner">
                    {receiveDoc.receive_id}
                  </div>
                </div>
                <div className="space-y-3 group/field">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">วันที่รับรถเข้าระบบ</label>
                  <div className="w-full rounded-[24px] border border-gray-100 bg-gray-50/30 px-6 py-4 text-[16px] text-gray-700 font-bold tracking-tight outline-none group-hover/field:bg-gray-100 transition-all">
                    {receiveDoc.receive_date}
                  </div>
                </div>
                <div className="space-y-3 group/field">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] ml-1">ผู้ออกใบกำกับ (เจ้าหนี้)</label>
                  <div className="w-full rounded-[24px] border border-gray-100 bg-gray-50/30 px-6 py-4 text-[16px] text-gray-700 font-bold tracking-tight outline-none group-hover/field:bg-gray-100 transition-all">
                    {receiveDoc.invoice_issuer_name || '-'}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Batch Form & Table */}
          {vehicles.length > 0 && (
            <div className="space-y-10   ">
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
            <div className="   rounded-[3rem] border-2 border-dashed border-gray-100 bg-white py-32 text-center mt-10 shadow-sm">
              <div className="w-28 h-28 bg-gray-50 rounded-[40px] flex items-center justify-center mx-auto mb-8 border border-gray-100 shadow-inner">
                <TbFileInvoice className="w-14 h-14 text-gray-200" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 tracking-tight">ค้นหาเอกสารรับเข้าเพื่อเริ่มต้น</h4>
              <p className="text-sm font-bold text-gray-400 mt-3 uppercase tracking-[0.2em] opacity-80">ใช้เลขที่ใบรับ หรือ เลขตัวถังรถ ในการค้นหา</p>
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
            : items.flatMap(item => item.vehicles.map(v => ({ ...v, receive_id: item.receive_id, receive_date: item.receive_date, creditor_name: item.creditor_name })))
          }
          columns={
            searchType === 'receive_id' 
            ? [{ key: 'receive_id', label: 'เลขที่รับเข้า', width: '150px' }, { key: 'receive_date', label: 'วันที่รับเข้า' }, { key: 'creditor_name', label: 'เจ้าหนี้' }, { key: 'total_vehicles', label: 'จำนวนรถ' }]
            : [{ key: 'chassis_no', label: 'หมายเลขตัวถัง', width: '200px' }, { key: 'model', label: 'รุ่นรถ', width: '150px' }, { key: 'receive_id', label: 'จากเลขที่รับ', width: '150px' }, { key: 'receive_date', label: 'วันที่รับเข้า' }]
          }
          onSelect={handleLookupSelect}
        />
      </div>
    </div>
  );
};

export default RetroactiveTaxInvoicePage;
