import { useState, useMemo } from 'react';
import { FaPlus } from 'react-icons/fa6';
import { TbPackageImport } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { LookupModal, InquiryButton, PageHeader, SearchBar, ActionSpeedDial, ScrollToTop } from '@/components';
<<<<<<< HEAD:frontend/src/features/stock/stock-transfer/pages/TransferImportPage.tsx
import { usePagination } from '../../hooks/usePagination';
import type { ImportRecord } from '../types';
=======
import { usePagination } from '@/features/stock/hooks/usePagination';
export interface ImportRecord {
  id: number;
  import_code: string;
  import_date: string;
  transfer_no: string;
  from_branch_name?: string;
  from_warehouse_name?: string;
  to_branch_name?: string;
  to_warehouse_name?: string;
  vehicles: any[];
  status: string;
}
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/tf/stock-transfer/pages/TransferImportPage.tsx
import ImportSummaryCards from '../components/ImportSummaryCards';
import ImportSelectionForm from '../components/ImportSelectionForm';
import ImportMainTable from '../components/ImportMainTable';

const TransferImportPage = () => {
  const { items: transferItems } = useStockTransfer();
  useStockBranch();
  useStockWarehouse();

  const [importRecords, setImportRecords] = useState<ImportRecord[]>([]);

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

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredRecords);

  const summary = useMemo(() => ({
    total: importRecords.length,
    totalVehicles: importRecords.reduce((s, r) => s + r.vehicles.length, 0),
    imported: importRecords.filter((r) => r.status === 'imported').length,
    pendingCount: pendingTransfers.length,
  }), [importRecords, pendingTransfers]);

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

    Alert.fire({
      title: 'บันทึกสำเร็จ',
      text: `รับสินค้าจากใบโอน ${selectedTransfer.transfer_code} จำนวน ${selectedTransfer.vehicles.length} คัน เข้าสต๊อกเรียบร้อย`,
      icon: 'success',
      confirmButtonColor: '#10b981',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbPackageImport}
        title="บันทึกรับสินค้าจากการโอนย้ายระหว่างสาขา"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'การโอนย้ายสต็อก' },
          { label: 'บันทึกรับสินค้าจากการโอนย้ายระหว่างสาขา', active: true },
        ]}
      />

      <ImportSummaryCards
        totalDocs={summary.total}
        totalVehicles={summary.totalVehicles}
        importedDocs={summary.imported}
        pendingCount={summary.pendingCount}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      <div className="flex items-center justify-between">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่รับ, เลขที่โอน..." />
        <div className="flex items-center gap-3">
          <InquiryButton
            title="สอบถามรายการรับสินค้าจากโอนย้าย"
            columns={[
              { key: 'import_code', label: 'เลขที่ใบโอนย้าย' },
              { key: 'transfer_code', label: 'เลขที่โอนอ้างอิง' },
              { key: 'import_date', label: 'วันที่รับ' },
              { key: 'from_branch_name', label: 'จากสาขา' },
              { key: 'to_branch_name', label: 'ไปสาขา' },
              { key: 'status', label: 'สถานะ' },
            ]}
            data={importRecords}
            onSelect={() => {}}
            customTrigger={(onClick) => (
              <button type="button" onClick={onClick} className="px-5 py-2.5 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all  shadow-sm">
                <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-500 shadow-sm">?</div> สอบถาม
              </button>
            )}
          />
          <button onClick={() => { setIsFormOpen(true); setSelectedTransferId(null); }}
            className="bg-orange-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-orange-200/50 hover:bg-orange-600 hover:-translate-y-0.5 transition-all flex items-center gap-2  border border-orange-400">
            <FaPlus className="w-3.5 h-3.5" /> รับสินค้าจากใบโอน
          </button>
        </div>
      </div>

      {isFormOpen && (
        <ImportSelectionForm
          selectedTransfer={selectedTransfer}
          onOpenLookup={() => setTransferLookupOpen(true)}
          onCancel={() => { setIsFormOpen(false); setSelectedTransferId(null); }}
          onImport={handleImport}
          hasPending={pendingTransfers.length > 0}
        />
      )}

      <ImportMainTable
        filteredRecords={filteredRecords}
        paginatedItems={paginatedItems}
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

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
      <ScrollToTop />
      <ActionSpeedDial 
        onAction={(action: string) => {
          Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์');
        }} 
      />
    </div>
  );
};

export default TransferImportPage;
