import { useState } from 'react';
import {
  FaPlus, FaTrash, FaPencil, FaPrint,
  FaMagnifyingGlass, FaListUl, FaFloppyDisk, FaXmark,
} from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockCost } from '../hooks/useStockCost';
import { useStockBranch } from '../../branch/hooks/useStockBranch';
import { useStockReceive } from '../../receive/hooks/useStockReceive';
import type { StockCostFormData, CostVehicleFormData, CostVehicleItem } from '../types';
import LookupModal from '../../components/LookupModal';
import LookupField from '../../components/LookupField';
import InquiryButton from '../../components/InquiryButton';
import { formatDate } from '../../utils/formatDate';

const emptyCostForm: StockCostFormData = {
  cost_code: '', receive_code: '', cost_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0, creditor_code: '', creditor_name: '',
  payment_type: 'cash', credit_days: 0,
  tax_invoice_no: '', tax_invoice_date: '', tax_receive_date: '',
  vat_rate: 7, status: 'pending', note: '',
};

const StockCostPage = () => {
  const { items, addItem, updateItem, deleteItem } = useStockCost();
  const { items: branches } = useStockBranch();
  const { items: receiveItems } = useStockReceive();

  // === UI State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'cost' | 'vehicles'>('cost');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);

  // === Form State ===
  const [formData, setFormData] = useState<StockCostFormData>({ ...emptyCostForm });
  const [vehicleList, setVehicleList] = useState<CostVehicleItem[]>([]);

  // === Derived ===
  const filteredItems = items.filter(
    (item) =>
      item.cost_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.receive_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tax_invoice_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const goodsValue = vehicleList.reduce((s, v) => s + v.cost_price * v.quantity, 0);
  const vatAmount = Math.round(goodsValue * (formData.vat_rate / 100) * 100) / 100;
  const netTotal = goodsValue + vatAmount;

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
    // Map vehicles from receive to cost vehicle list
    setVehicleList(
      found.vehicles.map((v) => ({
        id: v.id,
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand: v.brand,
        model: v.model,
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

    const vehicleFormList: CostVehicleFormData[] = vehicleList.map(({ chassis_no, engine_no, brand, model, color, cc, quantity, cost_price, sell_price_vat }) => ({
      chassis_no, engine_no, brand, model, color, cc, quantity, cost_price, sell_price_vat,
    }));

    if (editingId) {
      updateItem(editingId, formData, vehicleFormList);
    } else {
      addItem(formData, vehicleFormList);
    }
    resetForm();
    setIsFormOpen(false);
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({
      cost_code: item.cost_code, receive_code: item.receive_code,
      cost_date: item.cost_date, branch_id: item.branch_id,
      creditor_code: item.creditor_code, creditor_name: item.creditor_name,
      payment_type: item.payment_type, credit_days: item.credit_days,
      tax_invoice_no: item.tax_invoice_no, tax_invoice_date: item.tax_invoice_date,
      tax_receive_date: item.tax_receive_date, vat_rate: item.vat_rate,
      status: item.status, note: item.note ?? '',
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

  const resetForm = () => {
    setFormData({ ...emptyCostForm });
    setVehicleList([]);
    setEditingId(null);
  };

  const handleVehicleCostChange = (vehicleId: number, costPrice: number) => {
    setVehicleList((prev) => prev.map((v) => (v.id === vehicleId ? { ...v, cost_price: costPrice } : v)));
  };

  // === Status Badge ===
  const statusBadge = (status: string) => {
    switch (status) {
      case 'recorded': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">บันทึกแล้ว</span>;
      case 'pending': return <span className="px-3 py-1 bg-primary-100 text-primary-600 rounded-full text-xs font-bold">รอบันทึก</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-500 rounded-full text-xs font-bold">ยกเลิก</span>;
      default: return null;
    }
  };

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all';
  const labelClass = 'text-sm font-semibold text-gray-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <TbCurrencyBaht className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-xl font-bold text-gray-800">บันทึกต้นทุนสินค้ารับ</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>จัดการสต๊อก</span><span>/</span><span>ต้นทุนรถ</span><span>/</span>
            <span className="text-primary-500 font-semibold">บันทึกต้นทุนสินค้ารับ</span>
          </nav>
        </div>
      </div>

      {/* Search + Add */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <input type="text" placeholder="ค้นหาเลขที่เอกสาร, ใบรับ, เจ้าหนี้..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-400 rounded-full text-sm w-80 transition-all outline-none border" />
          <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        </div>
        <div className="flex items-center gap-3">
          <InquiryButton
            title="สอบถามเอกสารต้นทุนสินค้ารับ"
            columns={[
              { key: 'cost_code', label: 'เลขที่เอกสาร' },
              { key: 'receive_code', label: 'เลขที่ใบรับ' },
              { key: 'cost_date', label: 'วันที่เอกสาร' },
              { key: 'creditor_name', label: 'ชื่อเจ้าหนี้' },
              { key: 'tax_invoice_no', label: 'เลขใบกำกับภาษี' },
              { key: 'status', label: 'สถานะ' },
            ]}
            data={items}
            onSelect={(row) => handleEdit(row)}
          />
          <button onClick={handleNewCost}
            className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
            <FaPlus className="w-4 h-4" />บันทึกต้นทุนใหม่
          </button>
        </div>
      </div>

      {/* ========== Form Section ========== */}
      {isFormOpen && (
        <section id="cost-form-section" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tab Header */}
          <div className="flex items-center border-b border-gray-100">
            <button onClick={() => setActiveTab('cost')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'cost' ? 'border-primary-400 text-primary-700 bg-primary-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbCurrencyBaht className="w-4 h-4" />ข้อมูลต้นทุน
            </button>
            <button onClick={() => setActiveTab('vehicles')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'vehicles' ? 'border-primary-400 text-primary-700 bg-primary-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbFileDescription className="w-4 h-4" />รายการรถ + ราคาต้นทุน
              {vehicleList.length > 0 && (
                <span className="bg-primary-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{vehicleList.length}</span>
              )}
            </button>
            <div className="flex-1" />
            <div className="pr-4 text-xs text-gray-400">
              {editingId ? `แก้ไข: ${formData.cost_code}` : 'สร้างเอกสารต้นทุนใหม่'}
            </div>
          </div>

          {/* ===== Tab 1: ข้อมูลต้นทุน ===== */}
          {activeTab === 'cost' && (
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* เลขที่เอกสาร */}
                <div className="space-y-2">
                  <label className={labelClass}>เลขที่เอกสาร <span className="text-red-500">*</span></label>
                  <input type="text" value={formData.cost_code} onChange={(e) => setFormData((p) => ({ ...p, cost_code: e.target.value }))}
                    className={inputClass} placeholder="เช่น CST-260400001" />
                </div>
                {/* เลขที่ใบรับ + lookup */}
                <div className="space-y-2">
                  <label className={labelClass}>เลขที่ใบรับอ้างอิง <span className="text-red-500">*</span></label>
                  <div className="flex gap-2">
                    <input type="text" value={formData.receive_code} onChange={(e) => setFormData((p) => ({ ...p, receive_code: e.target.value }))}
                      className={`${inputClass} flex-1`} placeholder="เช่น DIRC-260400001" />
                    <button onClick={handleLookupReceive}
                      className="px-4 py-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all text-sm font-bold flex items-center gap-1">
                      <FaMagnifyingGlass className="w-3 h-3" />ค้นหา
                    </button>
                  </div>
                </div>
                {/* วันที่เอกสาร */}
                <div className="space-y-2">
                  <label className={labelClass}>วันที่เอกสาร <span className="text-red-500">*</span></label>
                  <input type="date" value={formData.cost_date} onChange={(e) => setFormData((p) => ({ ...p, cost_date: e.target.value }))}
                    className={inputClass} />
                </div>
                {/* สาขา */}
                <div className="space-y-2">
                  <LookupField label="สาขา" value={branches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''} placeholder="-- เลือกสาขา --" onClick={() => setBranchModalOpen(true)} />
                </div>
                {/* รหัสเจ้าหนี้ */}
                <div className="space-y-2">
                  <label className={labelClass}>รหัสเจ้าหนี้</label>
                  <input type="text" value={formData.creditor_code} onChange={(e) => setFormData((p) => ({ ...p, creditor_code: e.target.value }))}
                    className={inputClass} placeholder="HONDA" />
                </div>
                {/* ชื่อเจ้าหนี้ */}
                <div className="space-y-2">
                  <label className={labelClass}>ชื่อบริษัทเจ้าหนี้</label>
                  <input type="text" value={formData.creditor_name} onChange={(e) => setFormData((p) => ({ ...p, creditor_name: e.target.value }))}
                    className={inputClass} placeholder="บริษัท เอ.พี.ฮอนด้า จำกัด" />
                </div>
                {/* ประเภทการชำระ */}
                <div className="space-y-2">
                  <label className={labelClass}>ประเภทการชำระเงิน</label>
                  <select value={formData.payment_type} onChange={(e) => setFormData((p) => ({ ...p, payment_type: e.target.value as 'cash' | 'credit' }))}
                    className={`${inputClass} bg-white cursor-pointer`}>
                    <option value="cash">เงินสด</option>
                    <option value="credit">เครดิต</option>
                  </select>
                </div>
                {/* จำนวนวันเครดิต */}
                {formData.payment_type === 'credit' && (
                  <div className="space-y-2">
                    <label className={labelClass}>จำนวนวันเครดิต</label>
                    <input type="number" value={formData.credit_days || ''} onChange={(e) => setFormData((p) => ({ ...p, credit_days: Number(e.target.value) }))}
                      className={inputClass} placeholder="30" />
                  </div>
                )}
                {/* เลขที่ใบกำกับภาษี */}
                <div className="space-y-2">
                  <label className={labelClass}>เลขที่ใบกำกับภาษี</label>
                  <input type="text" value={formData.tax_invoice_no} onChange={(e) => setFormData((p) => ({ ...p, tax_invoice_no: e.target.value }))}
                    className={inputClass} placeholder="IV-2604-0001" />
                </div>
                {/* วันที่ใบกำกับภาษี */}
                <div className="space-y-2">
                  <label className={labelClass}>วันที่ใบกำกับภาษี</label>
                  <input type="date" value={formData.tax_invoice_date} onChange={(e) => setFormData((p) => ({ ...p, tax_invoice_date: e.target.value }))}
                    className={inputClass} />
                </div>
                {/* วันที่รับใบกำกับภาษี */}
                <div className="space-y-2">
                  <label className={labelClass}>วันที่รับใบกำกับภาษี</label>
                  <input type="date" value={formData.tax_receive_date} onChange={(e) => setFormData((p) => ({ ...p, tax_receive_date: e.target.value }))}
                    className={inputClass} />
                </div>
                {/* อัตราภาษี */}
                <div className="space-y-2">
                  <label className={labelClass}>อัตราภาษี (%)</label>
                  <input type="number" value={formData.vat_rate} onChange={(e) => setFormData((p) => ({ ...p, vat_rate: Number(e.target.value) }))}
                    className={inputClass} placeholder="7" />
                </div>
                {/* สถานะ */}
                <div className="space-y-2">
                  <label className={labelClass}>สถานะ</label>
                  <select value={formData.status} onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value as StockCostFormData['status'] }))}
                    className={`${inputClass} bg-white cursor-pointer`}>
                    <option value="pending">รอบันทึก</option>
                    <option value="recorded">บันทึกแล้ว</option>
                    <option value="cancelled">ยกเลิก</option>
                  </select>
                </div>
                {/* หมายเหตุ */}
                <div className="space-y-2 lg:col-span-3">
                  <label className={labelClass}>หมายเหตุ</label>
                  <textarea rows={2} value={formData.note} onChange={(e) => setFormData((p) => ({ ...p, note: e.target.value }))}
                    className={`${inputClass} resize-none`} placeholder="ระบุรายละเอียดเพิ่มเติม..." />
                </div>
              </div>
              <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
                <button onClick={() => { resetForm(); setIsFormOpen(false); }}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                  <FaXmark className="w-3 h-3" />ยกเลิก
                </button>
                <button onClick={() => setActiveTab('vehicles')}
                  className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all">
                  ถัดไป → รายการรถ + ราคาต้นทุน
                </button>
              </div>
            </div>
          )}

          {/* ===== Tab 2: รายการรถ + ราคาต้นทุน ===== */}
          {activeTab === 'vehicles' && (
            <div className="p-8 space-y-6">
              {vehicleList.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <TbFileDescription className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="font-medium">ยังไม่มีรายการรถ</p>
                  <p className="text-sm mt-1">กรุณาค้นหาเลขที่ใบรับในแท็บ "ข้อมูลต้นทุน" เพื่อดึงรายการรถเข้ามา</p>
                </div>
              ) : (
                <>
                  {/* Vehicle Cost Table */}
                  <div className="overflow-x-auto border border-gray-100 rounded-xl">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-3 font-bold w-8">#</th>
                          <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                          <th className="px-4 py-3 font-bold">รุ่น</th>
                          <th className="px-4 py-3 font-bold">สี</th>
                          <th className="px-4 py-3 font-bold text-center">cc</th>
                          <th className="px-4 py-3 font-bold">เลขตัวถัง</th>
                          <th className="px-4 py-3 font-bold">เลขเครื่อง</th>
                          <th className="px-4 py-3 font-bold text-center">จำนวน</th>
                          <th className="px-4 py-3 font-bold text-right">ราคาต้นทุน</th>
                          <th className="px-4 py-3 font-bold text-right">ราคาขาย+VAT</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-sm">
                        {vehicleList.map((v, idx) => (
                          <tr key={v.id} className="hover:bg-primary-50/30 transition-all">
                            <td className="px-4 py-3 text-gray-400 text-xs">{idx + 1}</td>
                            <td className="px-4 py-3 text-gray-600">{v.brand}</td>
                            <td className="px-4 py-3 text-gray-600">{v.model}</td>
                            <td className="px-4 py-3 text-gray-600">{v.color}</td>
                            <td className="px-4 py-3 text-center text-gray-600">{v.cc}</td>
                            <td className="px-4 py-3 font-mono text-xs text-gray-900 font-medium">{v.chassis_no}</td>
                            <td className="px-4 py-3 font-mono text-xs text-gray-600">{v.engine_no}</td>
                            <td className="px-4 py-3 text-center text-gray-600">{v.quantity}</td>
                            <td className="px-4 py-3 text-right">
                              <input type="number" value={v.cost_price || ''} onChange={(e) => handleVehicleCostChange(v.id, Number(e.target.value))}
                                className="w-32 px-3 py-1.5 text-right rounded-lg border border-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 outline-none text-sm" placeholder="0.00" />
                            </td>
                            <td className="px-4 py-3 text-right text-gray-600">{v.sell_price_vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary Box */}
                  <div className="flex justify-end">
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 w-80 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">มูลค่าสินค้า</span>
                        <span className="font-medium text-gray-700">{goodsValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">ภาษีมูลค่าเพิ่ม {formData.vat_rate}%</span>
                        <span className="font-medium text-gray-700">{vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between text-base font-bold border-t pt-3">
                        <span className="text-gray-700">รวมมูลค่าสุทธิ</span>
                        <span className="text-primary-600">{netTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between border-t pt-6">
                <button onClick={() => setActiveTab('cost')}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
                  ← กลับไปข้อมูลต้นทุน
                </button>
                <div className="flex gap-3">
                  <button onClick={() => { resetForm(); setIsFormOpen(false); }}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                    <FaXmark className="w-3 h-3" />ยกเลิก
                  </button>
                  <button onClick={() => window.print()}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-2">
                    <FaPrint className="w-3 h-3" />พิมพ์ใบบันทึกราคาทุน
                  </button>
                  <button onClick={handleSubmit}
                    className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
                    <FaFloppyDisk className="w-3 h-3" />{editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ========== Data Table ========== */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-primary-500 w-4 h-4" />รายการเอกสารต้นทุน
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">เลขที่เอกสาร</th>
                <th className="px-6 py-4 font-bold">ใบรับอ้างอิง</th>
                <th className="px-6 py-4 font-bold">วันที่</th>
                <th className="px-6 py-4 font-bold">เจ้าหนี้</th>
                <th className="px-6 py-4 font-bold">ใบกำกับภาษี</th>
                <th className="px-6 py-4 font-bold text-center">การชำระ</th>
                <th className="px-6 py-4 font-bold text-center">จำนวนคัน</th>
                <th className="px-6 py-4 font-bold text-right">มูลค่าสุทธิ</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={10} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-primary-50/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.cost_code}</td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{item.receive_code}</td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(item.cost_date)}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <div>
                        <p className="font-medium">{item.creditor_code}</p>
                        <p className="text-xs text-gray-400">{item.creditor_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{item.tax_invoice_no || '-'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${item.payment_type === 'cash' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                        {item.payment_type === 'cash' ? 'เงินสด' : `เครดิต ${item.credit_days} วัน`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">{item.vehicles.length} คัน</span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">{item.net_total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-6 py-4 text-center">{statusBadge(item.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button onClick={() => handleEdit(item)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"><FaPencil className="w-3 h-3" /></button>
                        <button onClick={() => handleDelete(item.id)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"><FaTrash className="w-3 h-3" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
      {/* Lookup Modal */}
      <LookupModal open={branchModalOpen} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={branches.filter((b) => b.is_active) as any[]} onClose={() => setBranchModalOpen(false)}
        onSelect={(b) => { setFormData((p) => ({ ...p, branch_id: Number(b.id) })); setBranchModalOpen(false); }} />
    </div>
  );
};

export default StockCostPage;
