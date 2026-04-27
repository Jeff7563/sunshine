import { useState, useEffect } from 'react';
import { FaMagnifyingGlass, FaRotateLeft, FaEye } from 'react-icons/fa6';
import { useInquiryInTransit, type InquiryInTransitResult } from '../hooks/useInquiryInTransit';
import { inquiryInTransitApi } from '../services/inquiryInTransitApi';
import type { LookupColumn } from '../../components/LookupModal';
import LookupInput from '../../components/LookupInput';
import Pagination from '../../components/Pagination';
import { ModalFrame } from '../../../../components/ui/Modal';

const InquiryInTransitPage = () => {
  const { results, loading, handleSearch, resetForm, hasSearched } = useInquiryInTransit();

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
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-gray-700 text-lg">สอบถามสินค้าระหว่างทาง</h3>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all"
          >
            <FaRotateLeft className="w-3.5 h-3.5" />
            รีเซ็ต
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">
              ระหว่างวันที่
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">
              ถึงวันที่
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            onClick={handleSearchClick}
            disabled={loading}
            className="flex items-center gap-2 bg-orangeUKH text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FaMagnifyingGlass className="w-4 h-4" />
            สอบถาม
          </button>
        </div>
      </div>

      {!loading && hasSearched && results.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <FaMagnifyingGlass className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-700">ไม่พบข้อมูลที่ค้นหา</h3>
            <p className="text-sm text-gray-500">ลองเปลี่ยนเงื่อนไขการค้นหาแล้วลองใหม่อีกครั้ง</p>
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50">
            <h3 className="font-bold text-gray-700 text-lg">ผลการค้นหา ({results.length} รายการ)</h3>
          </div>

          <div className="divide-y divide-gray-100">
            {paginatedResults.map((item, idx) => (
              <div key={idx} className="p-4 hover:bg-gray-50/50 transition-all">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 min-w-0">
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">เลขที่เอกสาร</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{item.documentNo}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">ยี่ห้อ/รุ่น</p>
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {item.brand} {item.model}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">วันที่โอน</p>
                      <p className="text-sm text-gray-600">{item.transferDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">สาขาต้นทาง → ปลายทาง</p>
                      <p className="text-sm text-gray-600">
                        {item.fromBranchName} → {item.toBranchCode}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedItem(item)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-orangeUKH hover:bg-orangeUKH/10 transition-all"
                  >
                    <FaEye className="w-4 h-4" />
                    ดูรายละเอียด
                  </button>
                </div>
              </div>
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={results.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
          />
        </div>
      )}

      {selectedItem && (
        <ModalFrame
          title="รายละเอียดสินค้าระหว่างทาง"
          onClose={() => setSelectedItem(null)}
        >
          <div className="space-y-5">
            <div className="rounded-2xl border border-orange-200 bg-orange-50/70 px-4 py-3">
              <p className="text-xs font-semibold text-orange-800">
                ลำดับการตรวจสอบ: 1) ข้อมูลเอกสารโอน 2) ข้อมูลรถ 3) เลขอ้างอิงรถ
              </p>
            </div>

            <section className="rounded-2xl border border-orange-100 bg-orange-50/40 p-5">
              <h4 className="text-sm font-bold text-orange-700 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-orange-600 text-white text-xs">1</span>
                ข้อมูลเอกสารโอน
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขที่เอกสาร</p>
                  <p className="text-sm font-bold text-gray-900">{selectedItem.documentNo}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">วันที่โอน</p>
                  <p className="text-sm text-gray-700">{selectedItem.transferDate}</p>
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
    </div>
  );
};

export default InquiryInTransitPage;