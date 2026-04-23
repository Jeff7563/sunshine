import { useState } from 'react';
import { TbFileInvoice } from 'react-icons/tb';
import { FaMagnifyingGlass, FaFloppyDisk } from 'react-icons/fa6';
import Swal from 'sweetalert2';
import { PageHeader } from '../../components';

interface InvoiceVehicle {
  id: number;
  chassis_no: string;
  engine_no: string;
  brand: string;
  model: string;
  color: string;
  invoice_no: string;
  invoice_date: string;
  invoice_issuer_name: string;
  selected: boolean;
}

const mockSearchResults: InvoiceVehicle[] = [
  { id: 1, chassis_no: 'MLHKF1107R5100001', engine_no: 'KF11E-1100001', brand: 'HONDA', model: 'Wave 110i', color: 'แดง-ดำ', invoice_no: '', invoice_date: '', invoice_issuer_name: '', selected: false },
  { id: 2, chassis_no: 'MLHKF1107R5100002', engine_no: 'KF11E-1100002', brand: 'HONDA', model: 'Click 150i', color: 'ขาว', invoice_no: '', invoice_date: '', invoice_issuer_name: '', selected: false },
  { id: 3, chassis_no: 'MLHKF1107R5100003', engine_no: 'KF11E-1100003', brand: 'HONDA', model: 'PCX 160', color: 'น้ำเงิน', invoice_no: 'INV-2604001', invoice_date: '2026-03-15', invoice_issuer_name: 'บริษัท เอ.พี.ฮอนด้า จำกัด', selected: false },
];

const RetroactiveTaxInvoicePage = () => {
  const [searchType, setSearchType] = useState<'receive_id' | 'chassis_no'>('receive_id');
  const [searchValue, setSearchValue] = useState('');
  const [results, setResults] = useState<InvoiceVehicle[]>([]);
  const [invoiceForm, setInvoiceForm] = useState({ invoice_no: '', invoice_date: '', invoice_issuer_name: '' });

  const handleSearch = () => {
    if (!searchValue.trim()) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเงื่อนไขค้นหา', confirmButtonColor: '#6366f1' });
      return;
    }
    setResults(mockSearchResults.map((v) => ({ ...v, selected: false })));
  };

  const toggleSelect = (id: number) => {
    setResults((prev) => prev.map((v) => v.id === id ? { ...v, selected: !v.selected } : v));
  };

  const toggleSelectAll = (checked: boolean) => {
    setResults((prev) => prev.map((v) => ({ ...v, selected: checked })));
  };

  const handleApplyAll = () => {
    if (!invoiceForm.invoice_no) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขที่ใบกำกับ', confirmButtonColor: '#6366f1' });
      return;
    }
    setResults((prev) => prev.map((v) => ({
      ...v,
      invoice_no: invoiceForm.invoice_no,
      invoice_date: invoiceForm.invoice_date,
      invoice_issuer_name: invoiceForm.invoice_issuer_name,
    })));
    void Swal.fire({ icon: 'success', title: 'อัปเดตทั้งบิลสำเร็จ', text: `อัปเดตใบกำกับ ${invoiceForm.invoice_no} ให้ทุกรายการแล้ว`, confirmButtonColor: '#6366f1' });
  };

  const handleApplySelected = () => {
    const selectedItems = results.filter((v) => v.selected);
    if (selectedItems.length === 0) {
      void Swal.fire({ icon: 'warning', title: 'กรุณาเลือกรายการที่ต้องการอัปเดต', confirmButtonColor: '#6366f1' });
      return;
    }
    if (!invoiceForm.invoice_no) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขที่ใบกำกับ', confirmButtonColor: '#6366f1' });
      return;
    }
    setResults((prev) => prev.map((v) => v.selected ? {
      ...v,
      invoice_no: invoiceForm.invoice_no,
      invoice_date: invoiceForm.invoice_date,
      invoice_issuer_name: invoiceForm.invoice_issuer_name,
    } : v));
    void Swal.fire({ icon: 'success', title: 'อัปเดตเฉพาะคันสำเร็จ', text: `อัปเดตใบกำกับให้ ${selectedItems.length} รายการแล้ว`, confirmButtonColor: '#6366f1' });
  };

  const inputClass = 'w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none';

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbFileInvoice}
        title="เพิ่มใบกำกับภาษีย้อนหลัง"
        breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'รับรถเข้าสต็อก' }, { label: 'เพิ่มใบกำกับภาษีย้อนหลัง', active: true }]}
      />

      {/* Search Section */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-gray-700 mb-4">ค้นหาเอกสาร</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500 ml-1">ค้นหาด้วย</label>
            <select value={searchType} onChange={(e) => setSearchType(e.target.value as 'receive_id' | 'chassis_no')} className={`${inputClass} bg-white cursor-pointer`}>
              <option value="receive_id">เลขที่รับเข้า</option>
              <option value="chassis_no">เลขตัวถัง</option>
            </select>
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs font-semibold text-gray-500 ml-1">{searchType === 'receive_id' ? 'เลขที่รับเข้า' : 'เลขตัวถัง'}</label>
            <input value={searchValue} onChange={(e) => setSearchValue(e.target.value)} className={inputClass} placeholder={searchType === 'receive_id' ? 'เช่น DIRC-260400001' : 'เช่น MLHKF1107R5100001'} />
          </div>
          <button onClick={handleSearch} className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2 justify-center">
            <FaMagnifyingGlass className="w-3 h-3" />ค้นหา
          </button>
        </div>
      </section>

      {/* Invoice Form */}
      {results.length > 0 && (
        <>
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-bold text-gray-700 mb-4">ข้อมูลใบกำกับภาษี</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1">เลขที่ใบกำกับภาษี <span className="text-red-500">*</span></label>
                <input value={invoiceForm.invoice_no} onChange={(e) => setInvoiceForm((p) => ({ ...p, invoice_no: e.target.value }))} className={inputClass} placeholder="เลขที่ใบกำกับ" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1">วันที่ใบกำกับ</label>
                <input type="date" value={invoiceForm.invoice_date} onChange={(e) => setInvoiceForm((p) => ({ ...p, invoice_date: e.target.value }))} className={inputClass} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1">ชื่อผู้ออกใบกำกับ</label>
                <input value={invoiceForm.invoice_issuer_name} onChange={(e) => setInvoiceForm((p) => ({ ...p, invoice_issuer_name: e.target.value }))} className={inputClass} placeholder="ชื่อผู้ออกใบกำกับ" />
              </div>
            </div>
            <div className="flex gap-3 mt-4 pt-4 border-t border-gray-50">
              <button onClick={handleApplyAll} className="px-6 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all flex items-center gap-2">
                <FaFloppyDisk className="w-3 h-3" />อัปเดตทั้งบิล
              </button>
              <button onClick={handleApplySelected} className="px-6 py-2.5 rounded-xl text-sm font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all flex items-center gap-2">
                <FaFloppyDisk className="w-3 h-3" />อัปเดตเฉพาะคันที่เลือก
              </button>
            </div>
          </section>

          {/* Results Table */}
          <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50">
              <h3 className="font-bold text-gray-700">ผลการค้นหา ({results.length} รายการ)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 w-10"><input type="checkbox" onChange={(e) => toggleSelectAll(e.target.checked)} className="rounded" /></th>
                    <th className="px-4 py-3 font-bold">เลขตัวถัง</th>
                    <th className="px-4 py-3 font-bold">เลขเครื่อง</th>
                    <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                    <th className="px-4 py-3 font-bold">รุ่น</th>
                    <th className="px-4 py-3 font-bold">สี</th>
                    <th className="px-4 py-3 font-bold">เลขที่ใบกำกับ</th>
                    <th className="px-4 py-3 font-bold">วันที่ใบกำกับ</th>
                    <th className="px-4 py-3 font-bold">ผู้ออกใบกำกับ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {results.map((v) => (
                    <tr key={v.id} className={`hover:bg-gray-50 transition-colors cursor-pointer ${v.selected ? 'bg-indigo-50/50' : ''}`} onClick={() => toggleSelect(v.id)}>
                      <td className="px-4 py-3"><input type="checkbox" checked={v.selected} onChange={() => toggleSelect(v.id)} className="rounded" /></td>
                      <td className="px-4 py-3 font-mono text-xs font-medium text-gray-900">{v.chassis_no}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-600">{v.engine_no}</td>
                      <td className="px-4 py-3 text-gray-600">{v.brand}</td>
                      <td className="px-4 py-3 text-gray-600">{v.model}</td>
                      <td className="px-4 py-3 text-gray-600">{v.color}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{v.invoice_no || <span className="text-gray-300 italic">ยังไม่มี</span>}</td>
                      <td className="px-4 py-3 text-gray-600">{v.invoice_date || '-'}</td>
                      <td className="px-4 py-3 text-gray-600">{v.invoice_issuer_name || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default RetroactiveTaxInvoicePage;
