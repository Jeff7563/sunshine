import { useState, useEffect } from 'react';
import { TbTruckDelivery } from 'react-icons/tb';
import { useInquiryInTransit, type InquiryInTransitResult } from '@/regionAPI/st/st_inquiry_ui/useInquiryInTransit';
import { inquiryInTransitApi } from '@/regionAPI/st/st_inquiry_in_transit';
import type { LookupColumn } from '@/components';
import { LookupInput } from '@/components';
import InquiryPageShell from '../../layout/InquiryPageShell';
import InquiryFilterCard from '../../components/InquiryFilterCard';
import InquiryEmptyState from '../../components/InquiryEmptyState';
import InquiryResultsCard from '../../components/InquiryResultsCard';
import InquiryResultRow, { InquiryResultField } from '../../components/InquiryResultRow';
import { inquiryInputClass, inquiryLabelClass } from '../../components/inquiryFormStyles';
import { Pagination } from '@/components/navigation/Pagination';
import { ModalFrame } from '../../../../components/ui/Modal';
import { formatDateDMY } from '@/utils/core/format';
import { useCanEditDate } from '@/regionAPI/auth/useCanEditDate';

const InquiryInTransitPage = () => {
  const { results, loading, handleSearch, resetForm, hasSearched } = useInquiryInTransit();
  const canEditDate = useCanEditDate();

  const [branches, setBranches] = useState<Record<string, unknown>[]>([]);
  const [selectedItem, setSelectedItem] = useState<InquiryInTransitResult | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [fromBranchCode, setFromBranchCode] = useState('');
  const [fromBranchId, setFromBranchId] = useState<number | undefined>();
  const [toBranchCode, setToBranchCode] = useState('');
  const [toBranchId, setToBranchId] = useState<number | undefined>();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const fetchReferenceData = async () => {
      try {
        const branchesData = await inquiryInTransitApi.getBranches();
        setBranches(branchesData as unknown as Record<string, unknown>[]);
      } catch (error) {
        console.error('Failed to fetch reference data:', error);
      }
    };

    fetchReferenceData();
  }, []);

  const branchColumns: LookupColumn[] = [
    { key: 'branch_code', label: 'รหัสสาขา' },
    { key: 'branch_name', label: 'ชื่อสาขา' },
    { key: 'address', label: 'ที่อยู่' },
  ];

  const handleSearchClick = () => {
    handleSearch({
      fromBranchId,
      toBranchId,
      startDate,
      endDate,
    });
  };

  const handleReset = () => {
    setFromBranchCode('');
    setFromBranchId(undefined);
    setToBranchCode('');
    setToBranchId(undefined);
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
    resetForm();
  };

  const paginatedResults = results.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <InquiryPageShell
      title="สอบถามสินค้าระหว่างทาง"
      icon={TbTruckDelivery}
      onSearch={handleSearchClick}
      onReset={handleReset}
      loading={loading}
      searchLabel="ค้นหา"
    >
      <InquiryFilterCard columns={4}>
          <LookupInput
            label="สาขาที่โอน"
            placeholder="เลือกสาขาต้นทาง"
            value={fromBranchCode}
            displayValue={fromBranchCode}
            onChange={setFromBranchCode}
            onSelect={(item) => {
              setFromBranchId(item.id as number);
              setFromBranchCode((item.branch_name as string) || (item.branchCode as string) || '');
            }}
            lookupColumns={branchColumns}
            lookupData={branches}
            lookupTitle="ค้นหาสาขาต้นทาง"
          />

          <LookupInput
            label="ไปสาขา"
            placeholder="เลือกสาขาปลายทาง"
            value={toBranchCode}
            displayValue={toBranchCode}
            onChange={setToBranchCode}
            onSelect={(item) => {
              setToBranchId(item.id as number);
              setToBranchCode((item.branch_name as string) || (item.branchCode as string) || '');
            }}
            lookupColumns={branchColumns}
            lookupData={branches}
            lookupTitle="ค้นหาสาขาปลายทาง"
          />

          <div>
            <label className={inquiryLabelClass}>ระหว่างวันที่</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={!canEditDate}
              className={inquiryInputClass}
            />
          </div>

          <div>
            <label className={inquiryLabelClass}>ถึงวันที่</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={!canEditDate}
              className={inquiryInputClass}
            />
          </div>
      </InquiryFilterCard>

      {!loading && hasSearched && results.length === 0 && <InquiryEmptyState />}

      {results.length > 0 && (
        <InquiryResultsCard
          count={results.length}
          footer={
            <Pagination
              currentPage={currentPage}
              totalItems={results.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
            />
          }
        >
            {paginatedResults.map((item, idx) => (
              <InquiryResultRow key={idx} onView={() => setSelectedItem(item)}>
                <InquiryResultField label="เลขที่เอกสาร" value={item.documentNo} />
                <InquiryResultField label="ยี่ห้อ/รุ่น" value={`${item.brand} ${item.model}`} />
                <InquiryResultField label="วันที่โอน" value={formatDateDMY(item.transferDate)} />
                <InquiryResultField
                  label="สาขาต้นทาง → ปลายทาง"
                  value={`${item.fromBranchName} → ${item.toBranchCode}`}
                />
              </InquiryResultRow>
            ))}
        </InquiryResultsCard>
      )}

      {selectedItem && (
        <ModalFrame
          title="รายละเอียดสินค้าระหว่างทาง"
          onClose={() => setSelectedItem(null)}
        >
          <div className="space-y-5">
            

            <section className="rounded-2xl border border-primary-100 bg-primary-50/40 p-5">
              <h4 className="text-sm font-bold text-primary-700 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-primary-600 text-white text-xs">1</span>
                ข้อมูลเอกสารโอน
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขที่เอกสาร</p>
                  <p className="text-sm font-bold text-gray-900">{selectedItem.documentNo}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">วันที่โอน</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedItem.transferDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">สาขาที่โอน</p>
                  <p className="text-sm text-gray-700">{selectedItem.fromBranchName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">รหัสสาขาที่รอรับ</p>
                  <p className="text-sm text-gray-700">{selectedItem.toBranchCode}</p>
                </div>
                <div className="md:col-span-2 lg:col-span-2">
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">หมายเหตุ</p>
                  <p className="text-sm text-gray-700 break-words">{selectedItem.note || '-'}</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">2</span>
                ข้อมูลรถ
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">ยี่ห้อ</p>
                  <p className="text-sm font-medium text-gray-900">{selectedItem.brand}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">รุ่น</p>
                  <p className="text-sm text-gray-700">{selectedItem.model}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">แบบ</p>
                  <p className="text-sm text-gray-700">{selectedItem.style}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">สี</p>
                  <p className="text-sm text-gray-700">{selectedItem.color}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">ขนาด</p>
                  <p className="text-sm text-gray-700">{selectedItem.size}</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">3</span>
                เลขอ้างอิงรถ
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขตัวถัง</p>
                  <p className="text-sm font-mono text-gray-900 bg-gray-100 rounded px-3 py-2 break-all">
                    {selectedItem.chassisNo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขเครื่อง</p>
                  <p className="text-sm font-mono text-gray-900 bg-gray-100 rounded px-3 py-2 break-all">
                    {selectedItem.engineNo}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </ModalFrame>
      )}
    </InquiryPageShell>
  );
};

export default InquiryInTransitPage;