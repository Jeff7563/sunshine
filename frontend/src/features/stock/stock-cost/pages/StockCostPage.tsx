import { useState } from 'react';
import { FaPlus, FaXmark, FaPrint, FaFloppyDisk } from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription } from 'react-icons/tb';
import { useStockCost } from '../hooks/useStockCost';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { InquiryButton, PageHeader, SearchBar } from '../../components';
import { usePagination } from '../../hooks/usePagination';
import CostMainTable from '../components/CostMainTable';
import CostLookupModals from '../components/CostLookupModals';
import CostVehicleForm from '../components/CostVehicleForm';
import CostInformationForm from '../components/CostInformationForm';
import type { StockCostFormData, CostVehicleFormData, CostVehicleItem } from '../types';
import Swal from 'sweetalert2';

const emptyCostForm: StockCostFormData = {
  cost_code: '',
  receive_code: '',
  cost_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0,
  creditor_code: '',
  creditor_name: '',
  receiver_code: '',
  delivery_no: '',
  delivery_date: '',
  payment_type: 'credit',
  credit_days: 0,
  tax_invoice_no: '',
  tax_invoice_date: '',
  tax_receive_date: '',
  vat_rate: 7,
  status: 'pending',
  note: '',
};

const StockCostPage = () => {
  const { items, addItem, updateItem, deleteItem, requestCancel } = useStockCost();
  const { items: branches } = useStockBranch();
  const { items: receiveItems } = useStockReceive();

  // === UI State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'cost' | 'vehicles'>('cost');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [creditorModalOpen, setCreditorModalOpen] = useState(false);
  const [employeeModalOpen, setEmployeeModalOpen] = useState(false);

  // === Mock Employees ===
  const mockEmployees = [
    { id: 1, emp_code: 'EMP001', name: 'สมชาย รักดี', position: 'พนักงานคลังสินค้า' },
    { id: 2, emp_code: 'EMP002', name: 'สมหญิง จริงใจ', position: 'หัวหน้าคลังสินค้า' },
    { id: 3, emp_code: 'EMP003', name: 'วิชัย มีชัย', position: 'ผู้จัดการสาขา' },
  ];

  // === Form State ===
  const [formData, setFormData] = useState<StockCostFormData>({ ...emptyCostForm });
  const [vehicleList, setVehicleList] = useState<CostVehicleItem[]>([]);

  // === Derived ===
  const creditorOptions = Array.from(
    new Map(
      receiveItems
        .filter((i) => i.creditor_code || i.creditor_name)
        .map((i) => [
          `${i.creditor_code}-${i.creditor_name}`,
          { creditor_code: i.creditor_code, creditor_name: i.creditor_name },
        ])
    ).values()
  );

  const filteredItems = items.filter(
    (item) =>
      item.cost_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.receive_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tax_invoice_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
    usePagination(filteredItems);

  const goodsValue = vehicleList.reduce((s, v) => s + v.cost_price * v.quantity, 0);
  const vatAmount = Math.round(goodsValue * (formData.vat_rate / 100) * 100) / 100;
  const netTotal = goodsValue + vatAmount;
  const dueDate =
    formData.payment_type === 'credit' && formData.tax_invoice_date && formData.credit_days
      ? (() => {
          const d = new Date(formData.tax_invoice_date);
          d.setDate(d.getDate() + formData.credit_days);
          return d.toISOString().split('T')[0] ?? '';
        })()
      : '';

  // === Handlers ===
  const handleNewCost = () => {
    resetForm();
    setIsFormOpen(true);
    setActiveTab('cost');
    setTimeout(() => document.getElementById('cost-form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleLookupReceive = () => {
    const code = formData.receive_code.trim();
    const found = receiveItems.find((r) => r.receive_code === code);
    if (!found) return;
    setFormData((p) => ({
      ...p,
      branch_id: found.branch_id,
      creditor_code: found.creditor_code,
      creditor_name: found.creditor_name,
    }));
    setVehicleList(
      found.vehicles.map((v) => ({
        id: v.id,
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand: v.brand,
        model: v.model,
        variant: (v as any).variant ?? '',
        product_type: (v as any).product_type ?? '',
        color: v.color,
        cc: v.cc,
        quantity: 1,
        cost_price: 0,
        sell_price_vat: v.sell_price_vat,
      }))
    );
    setActiveTab('vehicles');
  };

  const handleSubmit = () => {
    if (!formData.cost_code || !formData.receive_code || !formData.branch_id) return;
    if (vehicleList.length === 0) { setActiveTab('vehicles'); return; }

    const vehicleFormList: CostVehicleFormData[] = vehicleList.map(({ chassis_no, engine_no, brand, model, variant, product_type, color, cc, quantity, cost_price, sell_price_vat }) => ({
      chassis_no, engine_no, brand, model, variant, product_type, color, cc, quantity, cost_price, sell_price_vat,
    }));

    if (editingId) {
      updateItem(editingId, formData, vehicleFormList);
    } else {
      addItem(formData, vehicleFormList);
    }
    resetForm();
    setIsFormOpen(false);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      cost_code: item.cost_code,
      receive_code: item.receive_code,
      cost_date: item.cost_date,
      branch_id: item.branch_id,
      creditor_code: item.creditor_code,
      creditor_name: item.creditor_name,
      receiver_code: item.receiver_code ?? '',
      delivery_no: (item as any).delivery_no ?? '',
      delivery_date: (item as any).delivery_date ?? '',
      payment_type: item.payment_type,
      credit_days: item.credit_days,
      tax_invoice_no: item.tax_invoice_no,
      tax_invoice_date: item.tax_invoice_date,
      tax_receive_date: item.tax_receive_date,
      vat_rate: item.vat_rate,
      status: item.status,
      note: item.note ?? '',
    });
    setVehicleList([...item.vehicles]);
    setIsFormOpen(true);
    setActiveTab('cost');
    setTimeout(() => document.getElementById('cost-form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณต้องการลบเอกสารต้นทุนนี้หรือไม่?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff6200',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ใช่, ลบเลย',
      cancelButtonText: 'ยกเลิก',
    });
    if (!result.isConfirmed) return;
    deleteItem(id);
  };

  const handleCancelRequest = (id: number, reason: string) => {
    requestCancel(id, reason);
  };

  const resetForm = () => {
    setFormData({ ...emptyCostForm });
    setVehicleList([]);
    setEditingId(null);
  };

  const handleVehicleCostChange = (vehicleId: number, costPrice: number) => {
    setVehicleList((prev) => prev.map((v) => (v.id === vehicleId ? { ...v, cost_price: costPrice } : v)));
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'recorded': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">บันทึกแล้ว</span>;
      case 'pending': return <span className="px-3 py-1 bg-accent-100 text-accent-600 rounded-full text-xs font-bold">รอบันทึก</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-500 rounded-full text-xs font-bold">ยกเลิก</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbCurrencyBaht}
        title="บันทึกต้นทุนสินค้ารับ"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'บันทึกต้นทุนสินค้ารับ' },
          { label: 'บันทึกต้นทุนสินค้ารับ', active: true },
        ]}
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่เอกสาร, ใบรับ, เจ้าหนี้..." />
        <div className="flex items-center gap-3 shrink-0">
          <InquiryButton
            title="สอบถามเอกสารต้นทุนสินค้ารับ"
            columns={[
              { key: 'receive_code', label: 'เลขที่ใบรับสินค้า' },
              { key: 'receive_date', label: 'วันที่รับสินค้า' },
              { key: 'creditor_code', label: 'รหัสผู้จำหน่าย' },
              { key: 'creditor_name', label: 'รายชื่อผู้จำหน่าย' },
              { key: 'chassis_no', label: 'เลขที่ตัวถัง' },
              { key: 'delivery_no', label: 'เลขที่ใบส่งสินค้า' },
              { key: 'tax_invoice_no', label: 'เลขที่ใบกำกับภาษี' },
            ]}
            data={items}
            onSelect={(row) => handleEdit(row)}
          />
          <button onClick={handleNewCost}
            className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2 whitespace-nowrap">
            <FaPlus className="w-4 h-4" />บันทึกต้นทุนใหม่
          </button>
        </div>
      </div>

      {isFormOpen && (
        <section id="cost-form-section" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center border-b border-gray-100">
            <button onClick={() => setActiveTab('cost')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'cost' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbCurrencyBaht className="w-4 h-4" />ข้อมูลต้นทุน
            </button>
            <button onClick={() => setActiveTab('vehicles')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'vehicles' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbFileDescription className="w-4 h-4" />รายการรถ + ราคาต้นทุน
              {vehicleList.length > 0 && (
                <span className="bg-accent-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{vehicleList.length}</span>
              )}
            </button>
            <div className="flex-1" />
            <div className="pr-4 text-xs text-gray-400">
              {editingId ? `แก้ไข: ${formData.cost_code}` : 'สร้างเอกสารต้นทุนใหม่'}
            </div>
          </div>

          {activeTab === 'cost' && (
            <CostInformationForm
              formData={formData}
              setFormData={setFormData}
              branches={branches}
              mockEmployees={mockEmployees}
              handleLookupReceive={handleLookupReceive}
              setBranchModalOpen={setBranchModalOpen}
              setEmployeeModalOpen={setEmployeeModalOpen}
              setCreditorModalOpen={setCreditorModalOpen}
              dueDate={dueDate}
              editingId={editingId}
              items={items}
              resetForm={resetForm}
              setIsFormOpen={setIsFormOpen}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'vehicles' && (
            <div className="p-6 space-y-5">
              <CostVehicleForm
                vehicleList={vehicleList}
                vatRate={formData.vat_rate}
                handleVehicleCostChange={handleVehicleCostChange}
                goodsValue={goodsValue}
                vatAmount={vatAmount}
                netTotal={netTotal}
              />
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t pt-6">
                <button onClick={() => setActiveTab('cost')}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                  ← กลับไปข้อมูลต้นทุน
                </button>
                <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                  <button onClick={() => { resetForm(); setIsFormOpen(false); }}
                    className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center justify-center gap-2">
                    <FaXmark className="w-3 h-3" />ยกเลิก
                  </button>
                  <button onClick={() => window.print()}
                    className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center justify-center gap-2">
                    <FaPrint className="w-3 h-3" />พิมพ์ใบบันทึกราคาทุน
                  </button>
                  <button onClick={handleSubmit}
                    className="flex-1 sm:flex-none bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2">
                    <FaFloppyDisk className="w-3 h-3" />{editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      <CostMainTable
        items={items}
        paginatedItems={paginatedItems}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onCancelRequest={handleCancelRequest}
        statusBadge={statusBadge}
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      <CostLookupModals
        branchModalOpen={branchModalOpen}
        onCloseBranch={() => setBranchModalOpen(false)}
        activeBranches={branches.filter(b => b.is_active)}
        onSelectBranch={(b: any) => { setFormData(p => ({ ...p, branch_id: Number(b.id) })); setBranchModalOpen(false); }}
        employeeModalOpen={employeeModalOpen}
        onCloseEmployee={() => setEmployeeModalOpen(false)}
        mockEmployees={mockEmployees}
        onSelectEmployee={(row: any) => { setFormData(p => ({ ...p, receiver_code: row.emp_code })); setEmployeeModalOpen(false); }}
        creditorModalOpen={creditorModalOpen}
        onCloseCreditor={() => setCreditorModalOpen(false)}
        creditorOptions={creditorOptions}
        onSelectCreditor={(row: any) => { setFormData(p => ({ ...p, creditor_name: String(row.creditor_name ?? ''), creditor_code: String(row.creditor_code ?? '') })); setCreditorModalOpen(false); }}
      />
    </div>
  );
};

export default StockCostPage;
