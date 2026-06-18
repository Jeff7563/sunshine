import { LookupModal, StickyFormHeader, StepFormLayout } from '@/components';
import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbFileInvoice, TbReceipt, TbPlus, TbEdit } from 'react-icons/tb';
import { FaFloppyDisk } from 'react-icons/fa6';
import { Alert } from '@/utils/sweetalert';
import { useStockReceive } from '../hooks/useStockReceive';
import { formatDate } from '@/utils/format';

import RetroactiveSearch from '../components/RetroactiveSearch';
import RetroactiveBatchForm from '../components/RetroactiveBatchForm';
import RetroactiveVehicleTable, { type InvoiceVehicle } from '../components/RetroactiveVehicleTable';
import RetroactiveConfirmModal from '../components/RetroactiveConfirmModal';
import type { StockReceiveItem, ReceiveVehicleItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface ReceiveDocument {
  id: number;
  receive_id: string;
  receive_date: string;
  invoice_issuer_name: string;
}

const RetroactiveTaxInvoicePage = () => {
  const { account } = useAuth();
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';
  const { allItems: items, fetchItems, updateInvoices } = useStockReceive();

  const [mode, setMode] = useState<'add' | 'edit'>('add');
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

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [vehiclesToSave, setVehiclesToSave] = useState<InvoiceVehicle[]>([]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const processFoundItem = (found: StockReceiveItem, currentMode: 'add' | 'edit') => {
    const doc: ReceiveDocument = {
      id: found.id,
      receive_id: found.receive_id,
      receive_date: found.receive_date,
      invoice_issuer_name: found.creditor_name
    };

    let filteredVehicles = found.vehicles;
    if (currentMode === 'add') {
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

  const handleMockData = () => {
    // Generate mock receive document
    const mockDoc: ReceiveDocument = {
      id: 9999,
      receive_id: 'REC-202405-MOCK',
      receive_date: '2024-05-18T10:00:00Z',
      invoice_issuer_name: 'บริษัท ฮอนด้า ออโตโมบิล (ประเทศไทย) จำกัด'
    };

    // Generate mock vehicles
    const mockVehicles: InvoiceVehicle[] = [
      {
        id: 101,
        chassis_no: 'MOCK-CHASSIS-001',
        model_name: 'HONDA WAVE 110i',
        invoice_no: '',
        invoice_date: '',
        invoice_issuer_name: mockDoc.invoice_issuer_name,
        selected: false,
        isSold: false
      },
      {
        id: 102,
        chassis_no: 'MOCK-CHASSIS-002',
        model_name: 'HONDA CLICK 125i',
        invoice_no: 'INV-HND-999',
        invoice_date: '2024-05-18',
        invoice_issuer_name: mockDoc.invoice_issuer_name,
        selected: false,
        isSold: true // Simulate a sold vehicle
      },
      {
        id: 103,
        chassis_no: 'MOCK-CHASSIS-003',
        model_name: 'HONDA PCX 160',
        invoice_no: '',
        invoice_date: '',
        invoice_issuer_name: mockDoc.invoice_issuer_name,
        selected: false,
        isSold: false
      }
    ];

    setReceiveDoc(mockDoc);
    setVehicles(mockVehicles);
    setSearchValue(mockDoc.receive_id);
    Alert.toast('โหลดข้อมูลจำลองสำเร็จ', 'success');
  };

  const handleSearch = () => {
    if (!searchValue.trim()) {
      Alert.warning('กรุณากรอกเงื่อนไขค้นหา');
      return;
    }
    const searchStr = searchValue.trim().toUpperCase();
    if (searchType === 'receive_id') {
      const found = displayItems.find(item => item.receive_id.toUpperCase() === searchStr);
      if (!found) {
        Alert.error('ไม่พบเอกสาร', `ไม่พบเลขที่รับเข้า "${searchValue}"`);
        return;
      }
      processFoundItem(found, mode);
    } else {
      const foundItem = displayItems.find(item => item.vehicles.some(v => v.chassis_no.toUpperCase().includes(searchStr)));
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
      const parent = displayItems.find(i => i.receive_id === selected.receive_id);
      if (parent) {
        setSearchValue(selected.chassis_no);
        processFoundItem(parent, mode);
      }
    }
    setIsLookupOpen(false);
  };

  const toggleSelect = (id: number) => setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v)));
  const toggleSelectAll = (checked: boolean) => setVehicles((prev) => prev.map((v) => (v.isSold ? v : { ...v, selected: checked })));
  const updateVehicleField = (id: number, field: keyof InvoiceVehicle, value: string) => setVehicles((prev) => prev.map((v) => (v.id === id && !v.isSold ? { ...v, [field]: value, ...(field === 'invoice_no' ? { error: undefined } : {}) } : v)));

  const handleCheckDuplicate = (id: number, invoiceNo: string) => {
    if (!invoiceNo.trim()) {
      setVehicles(prev => prev.map(v => v.id === id ? { ...v, error: undefined } : v));
      return;
    }
    const trimmedNo = invoiceNo.trim().toUpperCase();
    const isDuplicateInDb = displayItems.some(item => 
      item.receive_id !== receiveDoc?.receive_id &&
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
    const isDuplicateInDb = newInvoiceNo ? displayItems.some(item => 
      item.receive_id !== receiveDoc?.receive_id &&
      (
        (item.invoice_no?.toUpperCase() === newInvoiceNo.toUpperCase()) ||
        item.vehicles.some(v => (v.invoice_no || v.tax_invoice_no)?.toUpperCase() === newInvoiceNo.toUpperCase())
      )
    ) : false;

    setVehicles(prev => prev.map(v => {
      if (v.isSold) return v;
      const finalInvoiceNo = newInvoiceNo || v.invoice_no;
      const errorMsg = (finalInvoiceNo.toUpperCase() === newInvoiceNo.toUpperCase() && isDuplicateInDb) ? 'เลขที่ใบกำกับนี้ใช้แล้ว' : undefined;
      return { ...v, invoice_no: finalInvoiceNo, invoice_date: batchForm.invoice_date || v.invoice_date, invoice_issuer_name: batchForm.invoice_issuer_name || v.invoice_issuer_name, error: errorMsg };
    }));
  };

  const handleApplySelected = () => {
    const newInvoiceNo = batchForm.invoice_no.trim();
    const isDuplicateInDb = newInvoiceNo ? displayItems.some(item => 
      item.receive_id !== receiveDoc?.receive_id &&
      (
        (item.invoice_no?.toUpperCase() === newInvoiceNo.toUpperCase()) || 
        item.vehicles.some(v => (v.invoice_no || v.tax_invoice_no)?.toUpperCase() === newInvoiceNo.toUpperCase())
      )
    ) : false;

    setVehicles(prev => prev.map(v => {
      if (!v.selected || v.isSold) return v;
      const finalInvoiceNo = newInvoiceNo || v.invoice_no;
      const errorMsg = (finalInvoiceNo.toUpperCase() === newInvoiceNo.toUpperCase() && isDuplicateInDb) ? 'เลขที่ใบกำกับนี้ใช้แล้ว' : undefined;
      return { ...v, invoice_no: finalInvoiceNo, invoice_date: batchForm.invoice_date || v.invoice_date, invoice_issuer_name: batchForm.invoice_issuer_name || v.invoice_issuer_name, error: errorMsg };
    }));
  };

  const handleSave = () => {
    if (!receiveDoc) {
      Alert.warning('กรุณาเลือกเอกสาร', 'ค้นหาและเลือกเอกสารรับเข้าที่ต้องการบันทึกก่อน');
      return;
    }
    const toUpdate = vehicles.filter(v => v.invoice_no.trim() !== '');
    if (toUpdate.length === 0) {
      Alert.warning('ไม่มีข้อมูล', 'กรุณาระบุเลขที่ใบกำกับภาษีอย่างน้อย 1 รายการ');
      return;
    }
    if (vehicles.some(v => v.error)) {
      Alert.error('ข้อมูลไม่ถูกต้อง', 'กรุณาแก้ไขเลขที่ใบกำกับที่ซ้ำกันก่อนบันทึก');
      return;
    }

    // Check for incomplete date or issuer when invoice_no is provided
    const incompleteVehicles = toUpdate.filter(v => !v.invoice_date || !v.invoice_issuer_name.trim());
    if (incompleteVehicles.length > 0) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', `พบ ${incompleteVehicles.length} คันที่ระบุเลขที่ใบกำกับแล้ว แต่ยังขาดวันที่หรือชื่อผู้ออกใบกำกับ`);
      return;
    }

    setVehiclesToSave(toUpdate);
    setIsConfirmModalOpen(true);
  };

  const executeSave = async () => {
    if (!receiveDoc) return;
    setIsConfirmModalOpen(false);

    try {
      await updateInvoices(receiveDoc.id.toString(), vehiclesToSave);
      Alert.success('บันทึกข้อมูลใบกำกับภาษีเรียบร้อย');
      setReceiveDoc(null);
      setVehicles([]);
      setSearchValue('');
      fetchItems();
    } catch (err) {
      console.error('Update invoices failed', err);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const handleTabChange = (newMode: 'add' | 'edit') => {
    if (newMode === mode) return;
    setMode(newMode);
    setReceiveDoc(null);
    setVehicles([]);
    setSearchValue('');
    setBatchForm({ invoice_no: '', invoice_date: '', invoice_issuer_name: '' });
  };

  const sideLabel = "text-[12px] font-bold text-gray-700 uppercase tracking-widest mb-2 block ml-1";
  const classicInput = "w-full px-5 py-3 rounded-2xl border border-gray-100 bg-white text-sm font-bold text-gray-800 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all shadow-sm";

  const allSelected = vehicles.length > 0 && vehicles.every((v) => v.selected);
  const someSelected = vehicles.some((v) => v.selected);

  const displayItems = items;

  const activeTabClass = (isActive: boolean) => `w-full text-left p-3 rounded-xl border-2 transition-all ${isActive ? 'border-primary-500 bg-primary-50/50' : 'border-transparent hover:bg-zinc-50'}`;
  const tabIconClass = (isActive: boolean) => `w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-black text-sm ${isActive ? 'bg-primary-500 text-white' : 'bg-zinc-100 text-zinc-400'}`;

  const stepItems = [
    {
      id: 'add',
      title: 'เพิ่มใบกำกับใหม่',
      subtitle: 'ลงบันทึกภาษีรถที่ยังไม่มี',
      isActive: mode === 'add',
      onClick: () => setMode('add')
    },
    {
      id: 'edit',
      title: 'แก้ไขใบกำกับ',
      subtitle: 'แก้ไขหรือลบภาษีที่มีอยู่',
      isActive: mode === 'edit',
      onClick: () => setMode('edit')
    }
  ];

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="ใบกำกับภาษีย้อนหลัง"
          icon={TbFileInvoice}
          onSave={vehicles.length > 0 ? handleSave : undefined}
          saveLabel="บันทึกข้อมูล"
          docNo={receiveDoc?.receive_id || '--'}
          docLabel="Receive ID"
          recorderName={userName}
        />
      }
      steps={stepItems}
      tools={
        <RetroactiveSearch
          searchType={searchType}
          setSearchType={setSearchType}
          searchValue={searchValue}
          setSearchValue={setSearchValue}
          onSearch={handleSearch}
          onLookup={() => setIsLookupOpen(true)}
          onMockData={handleMockData}
        />
      }
    >
      {/* Right Column (Main Form) */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-800">
                <TbFileInvoice className="text-primary-500 w-6 h-6" /> 
                <SectionTitle as="h2" className="text-lg font-bold">
                  {mode === 'add' ? 'บันทึกใบกำกับภาษีใหม่' : 'แก้ไขประวัติใบกำกับภาษี'}
                </SectionTitle>
              </div>
            </div>

            <div className="p-6 space-y-4">

              {/* Doc Info */}
              {receiveDoc && (
                <section className="pt-2 pb-8 border-b border-gray-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
                    <div className="flex items-center gap-4">
                      <div>
                        <SectionTitle as="h3" className="text-xs font-bold text-gray-600 uppercase tracking-widest mb-1">เลขที่รับเข้า (Receive ID)</SectionTitle>
                        <div className="text-2xl font-bold text-primary-600 tracking-wide">{receiveDoc.receive_id}</div>
                      </div>
                    </div>

                    <div className="flex flex-row flex-wrap items-center gap-6 md:gap-12">
                      <div className="flex flex-col gap-1 md:text-right">
                        <BodyText as="label" className="text-xs font-medium text-gray-600 uppercase tracking-widest">วันที่รับรถเข้าระบบ</BodyText>
                        <div className="text-base font-bold text-gray-800">{formatDate(receiveDoc.receive_date)}</div>
                      </div>
                      <div className="w-[1px] h-8 bg-gray-200 hidden md:block"></div>
                      <div className="flex flex-col gap-1 md:text-right">
                        <BodyText as="label" className="text-xs font-medium text-gray-600 uppercase tracking-widest">ผู้ออกใบกำกับ (เจ้าหนี้)</BodyText>
                        <div className="text-base font-bold text-gray-800 truncate max-w-[200px]" title={receiveDoc.invoice_issuer_name}>{receiveDoc.invoice_issuer_name || '-'}</div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Batch Form & Table */}
              {vehicles.length > 0 && (
                <div className="space-y-6">
                   <div className="pb-6 pt-2 border-b border-gray-100">
                     <SectionTitle as="h3" className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-4">อัปเดตข้อมูลแบบกลุ่ม (Batch Update)</SectionTitle>
                     <div className="px-1">
                       <RetroactiveBatchForm
                         batchForm={batchForm}
                         setBatchForm={setBatchForm}
                         onApplyAll={handleApplyAll}
                         onApplySelected={handleApplySelected}
                         someSelected={someSelected}
                         totalVehicles={vehicles.length}
                         selectedCount={vehicles.filter((v) => v.selected).length}
                       />
                     </div>
                   </div>

                   <RetroactiveVehicleTable
                     vehicles={vehicles}
                     onToggleSelect={toggleSelect}
                     onToggleSelectAll={toggleSelectAll}
                     onUpdateField={updateVehicleField}
                     onCheckDuplicate={handleCheckDuplicate}
                     onSave={handleSave}
                     allSelected={allSelected}
                   />
                </div>
              )}

              {/* Empty State */}
              {!receiveDoc && (
                <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 py-24 text-center">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100 shadow-sm">
                    <TbFileInvoice className="w-10 h-10 text-gray-300" />
                  </div>
                  <SectionTitle as="h4" className="text-xl font-bold text-gray-700">ค้นหาเอกสารรับเข้าเพื่อเริ่มต้น</SectionTitle>
                  <BodyText as="p" className="text-xs font-medium text-gray-400 mt-2">ใช้เลขที่ใบรับ หรือ เลขตัวถังรถ ในการค้นหา</BodyText>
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
            ? displayItems
                .filter(item => item.status !== 'cancelled')
                .filter(item => mode === 'edit' || !item.invoice_no || item.vehicles.some(v => !v.tax_invoice_no)) 
                .map(item => ({
                  ...item,
                  receive_date: formatDate(item.receive_date),
                  total_vehicles: item.vehicles.length
                }))
            : displayItems
                .filter(item => item.status !== 'cancelled')
                .flatMap(item => 
                item.vehicles
                  .filter(v => mode === 'edit' || !item.invoice_no || !v.tax_invoice_no)
                  .map(v => ({
                    ...v,
                    receive_id: item.receive_id,
                    receive_date: formatDate(item.receive_date),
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

        {/* Confirm Review Modal */}
        <RetroactiveConfirmModal
          open={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          onConfirm={executeSave}
          vehicles={vehiclesToSave}
          totalToSave={vehiclesToSave.length}
        />
      </div>
    </StepFormLayout>
  );
};

export default RetroactiveTaxInvoicePage;
