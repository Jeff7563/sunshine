import { useState, useMemo } from 'react';
import {
  FaPlus, FaMagnifyingGlass, FaListUl, FaFloppyDisk, FaXmark,
} from 'react-icons/fa6';
import { TbPackageImport, TbFileCheck, TbTruck, TbClockHour4 } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useStockBranch } from '../../branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../warehouse/hooks/useStockWarehouse';
import LookupModal from '../../components/LookupModal';
import InquiryButton from '../../components/InquiryButton';
import type { TransferVehicleItem } from '../types';

interface ImportRecord {
  id: number;
  import_code: string;
  import_date: string;
  transfer_code: string;
  from_branch_name: string;
  from_warehouse_name: string;
  to_branch_name: string;
  to_warehouse_name: string;
  vehicles: TransferVehicleItem[];
  status: 'imported' | 'pending';
}

const TransferImportPage = () => {
  const { items: transferItems } = useStockTransfer();
  useStockBranch();
  useStockWarehouse();

  const [importRecords, setImportRecords] = useState<ImportRecord[]>([
    {
      id: 1, import_code: '01MC-260400001', import_date: '2026-04-11',
      transfer_code: '01TS-260400001',
      from_branch_name: 'สาขา 1 (สำนักงานใหญ่)', from_warehouse_name: 'SNC01 คลังกลางสำนักงานใหญ่',
      to_branch_name: 'สาขา 2', to_warehouse_name: 'SNC02 คลังสาขา 2',
      vehicles: [
        { id: 501, chassis_no: 'TYNO000007', engine_no: 'JA10E-1100007', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
        { id: 502, chassis_no: 'TYNO000008', engine_no: 'JA10E-1100008', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
        { id: 503, chassis_no: 'TYNO000009', engine_no: 'JA10E-1100009', brand: 'HONDA', model: 'NS110D', color: 'R-W', cc: 110, type: 'Automatic' },
      ],
      status: 'imported',
    },
  ]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTransferId, setSelectedTransferId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [transferLookupOpen, setTransferLookupOpen] = useState(false);

  // Pending transfers that haven't been imported yet
  const pendingTransfers = transferItems.filter(
    (t) => t.status === 'completed' && !importRecords.some((r) => r.transfer_code === t.transfer_code)
  );

  const selectedTransfer = pendingTransfers.find((t) => t.id === selectedTransferId) ?? null;

  const filteredRecords = importRecords
    .filter((r) => statusFilter === 'all' || r.status === statusFilter)
    .filter(
      (r) =>
        r.import_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.transfer_code.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const summary = useMemo(() => ({
    total: importRecords.length,
    totalVehicles: importRecords.reduce((s, r) => s + r.vehicles.length, 0),
    imported: importRecords.filter((r) => r.status === 'imported').length,
    pending: importRecords.filter((r) => r.status === 'pending').length,
  }), [importRecords]);

  const handleImport = async () => {
    if (!selectedTransfer) return;

    const newRecord: ImportRecord = {
      id: Math.max(...importRecords.map((r) => r.id), 0) + 1,
      import_code: `01MC-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}${String(importRecords.length + 1).padStart(3, '0')}`,
      import_date: new Date().toISOString().split('T')[0] ?? '',
      transfer_code: selectedTransfer.transfer_code,
      from_branch_name: selectedTransfer.from_branch_name,
      from_warehouse_name: selectedTransfer.from_warehouse_name,
      to_branch_name: selectedTransfer.to_branch_name,
      to_warehouse_name: selectedTransfer.to_warehouse_name,
      vehicles: [...selectedTransfer.vehicles],
      status: 'imported',
    };
    setImportRecords((prev) => [...prev, newRecord]);
    setIsFormOpen(false);
    setSelectedTransferId(null);

    await Swal.fire({
      title: 'บันทึกสำเร็จ',
      text: `รับสินค้าจากใบโอน ${selectedTransfer.transfer_code} จำนวน ${selectedTransfer.vehicles.length} คัน เข้าสต๊อกเรียบร้อย`,
      icon: 'success',
      confirmButtonColor: '#ff6200',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <TbPackageImport className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-xl font-bold text-gray-800">บันทึกการรับสินค้าจากการโอนย้ายระหว่างสาขา</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>จัดการสต๊อก</span><span>/</span><span>โอนย้ายรถ</span><span>/</span>
            <span className="text-primary-500 font-semibold">รับสินค้าจากการโอนย้าย</span>
          </nav>
        </div>
      </div>

      {/* Summary Cards (clickable for status filter) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button onClick={() => setStatusFilter('all')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'all' ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><TbFileCheck className="w-5 h-5 text-blue-600" /></div>
            <div><p className="text-xs text-gray-400">เอกสารรับทั้งหมด</p><p className="text-xl font-bold text-gray-900">{summary.total}</p></div>
          </div>
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><TbTruck className="w-5 h-5 text-purple-600" /></div>
            <div><p className="text-xs text-gray-400">รถที่รับทั้งหมด</p><p className="text-xl font-bold text-gray-900">{summary.totalVehicles} คัน</p></div>
          </div>
        </div>
        <button onClick={() => setStatusFilter('imported')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'imported' ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><TbFileCheck className="w-5 h-5 text-green-600" /></div>
            <div><p className="text-xs text-gray-400">รับแล้ว</p><p className="text-xl font-bold text-green-600">{summary.imported}</p></div>
          </div>
        </button>
        <button onClick={() => setStatusFilter('pending')}
          className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'pending' ? 'border-primary-400 ring-2 ring-primary-100' : 'border-gray-100 hover:border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center"><TbClockHour4 className="w-5 h-5 text-primary-600" /></div>
            <div><p className="text-xs text-gray-400">รอโอนเข้า</p><p className="text-xl font-bold text-primary-600">{pendingTransfers.length}</p></div>
          </div>
        </button>
      </div>

      {/* Search + Add */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <input type="text" placeholder="ค้นหาเลขที่รับ, เลขที่โอน..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-400 rounded-full text-sm w-80 transition-all outline-none border" />
          <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        </div>
        <div className="flex items-center gap-3">
          <InquiryButton
            title="สอบถามรายการรับสินค้าจากโอนย้าย"
            columns={[
              { key: 'import_code', label: 'เลขที่รับ' },
              { key: 'transfer_code', label: 'เลขที่โอน' },
              { key: 'import_date', label: 'วันที่รับ' },
              { key: 'from_branch_name', label: 'จากสาขา' },
              { key: 'to_branch_name', label: 'ไปสาขา' },
              { key: 'status', label: 'สถานะ' },
            ]}
            data={importRecords}
            onSelect={() => {}}
          />
          <button onClick={() => { setIsFormOpen(true); setSelectedTransferId(null); }}
            className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
            <FaPlus className="w-4 h-4" />รับสินค้าจากใบโอน
          </button>
        </div>
      </div>

      {/* ===== Import Form ===== */}
      {isFormOpen && (
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50 bg-primary-50/50">
            <h3 className="font-bold text-gray-700 flex items-center gap-2">
              <TbPackageImport className="w-4 h-4 text-primary-500" />เลือกเลขที่โอนที่ต้องการรับเข้า
            </h3>
          </div>
          <div className="p-8 space-y-6">
            {/* Transfer Selection via Lookup */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600">เลขที่โอนย้าย <span className="text-red-500">*</span></label>
              <div className="flex items-center gap-2 max-w-md">
                <input type="text" readOnly
                  value={selectedTransfer ? `${selectedTransfer.transfer_code} — จาก ${selectedTransfer.from_branch_name} → ${selectedTransfer.to_branch_name}` : ''}
                  placeholder="-- เลือกเลขที่โอนย้าย --"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all bg-white cursor-pointer"
                  onClick={() => setTransferLookupOpen(true)} />
                <button onClick={() => setTransferLookupOpen(true)}
                  className="bg-primary-500 text-white p-2.5 rounded-xl hover:bg-primary-600 transition-all flex-shrink-0">
                  <FaMagnifyingGlass className="w-4 h-4" />
                </button>
              </div>
              {pendingTransfers.length === 0 && (
                <p className="text-xs text-gray-400">ไม่มีรายการโอนย้ายที่รอรับเข้า</p>
              )}
            </div>

            {/* Selected transfer detail */}
            {selectedTransfer && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-xl">
                  <div><p className="text-xs text-gray-400">เลขที่โอน</p><p className="font-bold text-gray-900">{selectedTransfer.transfer_code}</p></div>
                  <div><p className="text-xs text-gray-400">วันที่โอน</p><p className="font-medium text-gray-700">{selectedTransfer.transfer_date}</p></div>
                  <div><p className="text-xs text-gray-400">จากสาขา/คลัง</p><p className="font-medium text-gray-700">{selectedTransfer.from_branch_name}</p><p className="text-xs text-gray-400">{selectedTransfer.from_warehouse_name}</p></div>
                  <div><p className="text-xs text-gray-400">ไปยังสาขา/คลัง</p><p className="font-medium text-gray-700">{selectedTransfer.to_branch_name}</p><p className="text-xs text-gray-400">{selectedTransfer.to_warehouse_name}</p></div>
                </div>

                {/* Vehicles Table */}
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="bg-green-50 px-4 py-3 border-b border-green-100">
                    <h4 className="text-sm font-bold text-green-700">รายการรถที่จะรับเข้าสต๊อก ({selectedTransfer.vehicles.length} คัน)</h4>
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-2 font-bold">ลำดับ</th>
                        <th className="px-4 py-2 font-bold">ยี่ห้อ</th>
                        <th className="px-4 py-2 font-bold">รุ่น</th>
                        <th className="px-4 py-2 font-bold">แบบ</th>
                        <th className="px-4 py-2 font-bold">สี</th>
                        <th className="px-4 py-2 font-bold">CC</th>
                        <th className="px-4 py-2 font-bold">เลขตัวถัง</th>
                        <th className="px-4 py-2 font-bold">เลขเครื่อง</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedTransfer.vehicles.map((v, idx) => (
                        <tr key={v.id} className="hover:bg-green-50/30">
                          <td className="px-4 py-2 text-gray-500">{idx + 1}</td>
                          <td className="px-4 py-2 text-gray-900 font-medium">{v.brand}</td>
                          <td className="px-4 py-2 text-gray-600">{v.model}</td>
                          <td className="px-4 py-2 text-gray-600">{v.type}</td>
                          <td className="px-4 py-2 text-gray-600">{v.color}</td>
                          <td className="px-4 py-2 text-gray-600">{v.cc}</td>
                          <td className="px-4 py-2 font-mono text-gray-900">{v.chassis_no}</td>
                          <td className="px-4 py-2 font-mono text-gray-600">{v.engine_no}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 border-t pt-6">
              <button onClick={() => { setIsFormOpen(false); setSelectedTransferId(null); }}
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                <FaXmark className="w-3 h-3" />ยกเลิก
              </button>
              <button onClick={handleImport} disabled={!selectedTransfer}
                className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 flex items-center gap-2">
                <FaFloppyDisk className="w-3 h-3" />บันทึกรับเข้าสต๊อก
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ===== Data Table ===== */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-primary-500 w-4 h-4" />รายการรับสินค้าจากโอนย้าย
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">เลขที่รับ</th>
                <th className="px-6 py-4 font-bold">วันที่รับ</th>
                <th className="px-6 py-4 font-bold">อ้างอิงเลขที่โอน</th>
                <th className="px-6 py-4 font-bold">จากสาขา/คลัง</th>
                <th className="px-6 py-4 font-bold">ไปยังสาขา/คลัง</th>
                <th className="px-6 py-4 font-bold text-center">จำนวนคัน</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredRecords.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-primary-50/30 transition-all">
                    <td className="px-6 py-4 font-medium text-gray-900">{r.import_code}</td>
                    <td className="px-6 py-4 text-gray-600">{r.import_date}</td>
                    <td className="px-6 py-4 text-blue-600 font-medium">{r.transfer_code}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <p className="font-medium">{r.from_warehouse_name}</p>
                      <p className="text-xs text-gray-400">{r.from_branch_name}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <p className="font-medium">{r.to_warehouse_name}</p>
                      <p className="text-xs text-gray-400">{r.to_branch_name}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">{r.vehicles.length} คัน</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">รับแล้ว</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Transfer Lookup Modal */}
      <LookupModal
        open={transferLookupOpen}
        title="เลือกเลขที่โอนย้าย"
        columns={[
          { key: 'transfer_code', label: 'เลขที่โอน' },
          { key: 'from_branch_name', label: 'จากสาขา' },
          { key: 'to_branch_name', label: 'ไปยังสาขา' },
          { key: 'vehicle_count', label: 'จำนวนคัน' },
        ]}
        data={pendingTransfers.map((t) => ({ ...t, vehicle_count: `${t.vehicles.length} คัน` }))}
        onClose={() => setTransferLookupOpen(false)}
        onSelect={(row) => { setSelectedTransferId(Number(row.id)); setTransferLookupOpen(false); }}
      />
    </div>
  );
};

export default TransferImportPage;
