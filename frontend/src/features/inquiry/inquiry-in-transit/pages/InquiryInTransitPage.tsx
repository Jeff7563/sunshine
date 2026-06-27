import { useState, useEffect } from 'react';
import { FaMagnifyingGlass, FaRotateLeft, FaEye } from 'react-icons/fa6';
import { useInquiryInTransit, type InquiryInTransitResult } from '../hooks/useInquiryInTransit';
import { inquiryInTransitApi } from '../services/inquiryInTransitApi';
import { SectionTitle } from '@/components';
import type { LookupColumn } from '@/components/forms/LookupModal';
import { LookupInput } from '@/components';
import { Pagination } from '@/components';
import { ModalFrame } from '../../../../components/ui/Modal';
import { formatDateDMY } from '../../../../utils/format';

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
    { key: 'branch_code', label: 'เธฃเธซเธฑเธชเธชเธฒเธเธฒ' },
    { key: 'branch_name', label: 'เธเธทเนเธญเธชเธฒเธเธฒ' },
    { key: 'address', label: 'เธ—เธตเนเธญเธขเธนเน' },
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
          <SectionTitle as="h3" className="font-bold text-gray-700 text-lg">เธชเธญเธเธ–เธฒเธกเธชเธดเธเธเนเธฒเธฃเธฐเธซเธงเนเธฒเธเธ—เธฒเธ</SectionTitle>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all"
          >
            <FaRotateLeft className="w-3.5 h-3.5" />
            เธฃเธตเน€เธเนเธ•
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <LookupInput
            label="เธชเธฒเธเธฒเธ—เธตเนเนเธญเธ"
            placeholder="เน€เธฅเธทเธญเธเธชเธฒเธเธฒเธ•เนเธเธ—เธฒเธ"
            value={fromBranchCode}
            displayValue={fromBranchCode}
            onChange={setFromBranchCode}
            onSelect={(item) => {
              setFromBranchId(item.id as number);
              setFromBranchCode((item.branch_name as string) || (item.branchCode as string) || '');
            }}
            lookupColumns={branchColumns}
            lookupData={branches}
            lookupTitle="เธเนเธเธซเธฒเธชเธฒเธเธฒเธ•เนเธเธ—เธฒเธ"
          />

          <LookupInput
            label="เนเธเธชเธฒเธเธฒ"
            placeholder="เน€เธฅเธทเธญเธเธชเธฒเธเธฒเธเธฅเธฒเธขเธ—เธฒเธ"
            value={toBranchCode}
            displayValue={toBranchCode}
            onChange={setToBranchCode}
            onSelect={(item) => {
              setToBranchId(item.id as number);
              setToBranchCode((item.branch_name as string) || (item.branchCode as string) || '');
            }}
            lookupColumns={branchColumns}
            lookupData={branches}
            lookupTitle="เธเนเธเธซเธฒเธชเธฒเธเธฒเธเธฅเธฒเธขเธ—เธฒเธ"
          />

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              เธฃเธฐเธซเธงเนเธฒเธเธงเธฑเธเธ—เธตเน
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              เธ–เธถเธเธงเธฑเธเธ—เธตเน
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
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FaMagnifyingGlass className="w-4 h-4" />
            เธชเธญเธเธ–เธฒเธก
          </button>
        </div>
      </div>

      {!loading && hasSearched && results.length === 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <FaMagnifyingGlass className="w-8 h-8 text-gray-400" />
            </div>
            <SectionTitle as="h3" className="text-lg font-bold text-gray-700">เนเธกเนเธเธเธเนเธญเธกเธนเธฅเธ—เธตเนเธเนเธเธซเธฒ</SectionTitle>
            <p className="text-sm text-gray-500">เธฅเธญเธเน€เธเธฅเธตเนเธขเธเน€เธเธทเนเธญเธเนเธเธเธฒเธฃเธเนเธเธซเธฒเนเธฅเนเธงเธฅเธญเธเนเธซเธกเนเธญเธตเธเธเธฃเธฑเนเธ</p>
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50">
            <SectionTitle as="h3" className="font-bold text-gray-700 text-lg">เธเธฅเธเธฒเธฃเธเนเธเธซเธฒ ({results.length} เธฃเธฒเธขเธเธฒเธฃ)</SectionTitle>
          </div>

          <div className="divide-y divide-gray-100">
            {paginatedResults.map((item, idx) => (
              <div key={idx} className="p-4 hover:bg-gray-50/50 transition-all">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 min-w-0">
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">เน€เธฅเธเธ—เธตเนเน€เธญเธเธชเธฒเธฃ</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{item.documentNo}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">เธขเธตเนเธซเนเธญ/เธฃเธธเนเธ</p>
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {item.brand} {item.model}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">เธงเธฑเธเธ—เธตเนเนเธญเธ</p>
                      <p className="text-sm text-gray-600">{formatDateDMY(item.transferDate)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">เธชเธฒเธเธฒเธ•เนเธเธ—เธฒเธ โ’ เธเธฅเธฒเธขเธ—เธฒเธ</p>
                      <p className="text-sm text-gray-600">
                        {item.fromBranchName} โ’ {item.toBranchCode}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedItem(item)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-primary-500 hover:bg-primary-500/10 transition-all"
                  >
                    <FaEye className="w-4 h-4" />
                    เธ”เธนเธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”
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
          title="เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธชเธดเธเธเนเธฒเธฃเธฐเธซเธงเนเธฒเธเธ—เธฒเธ"
          onClose={() => setSelectedItem(null)}
        >
          <div className="space-y-5">
            

            <section className="rounded-2xl border border-primary-100 bg-primary-50/40 p-5">
              <SectionTitle as="h4" className="text-sm font-bold text-primary-700 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-primary-600 text-primary-text text-xs">1</span>
                เธเนเธญเธกเธนเธฅเน€เธญเธเธชเธฒเธฃเนเธญเธ
              </SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เน€เธฅเธเธ—เธตเนเน€เธญเธเธชเธฒเธฃ</p>
                  <p className="text-sm font-bold text-gray-900">{selectedItem.documentNo}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธงเธฑเธเธ—เธตเนเนเธญเธ</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedItem.transferDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธชเธฒเธเธฒเธ—เธตเนเนเธญเธ</p>
                  <p className="text-sm text-gray-700">{selectedItem.fromBranchName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธฃเธซเธฑเธชเธชเธฒเธเธฒเธ—เธตเนเธฃเธญเธฃเธฑเธ</p>
                  <p className="text-sm text-gray-700">{selectedItem.toBranchCode}</p>
                </div>
                <div className="md:col-span-2 lg:col-span-2">
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธซเธกเธฒเธขเน€เธซเธ•เธธ</p>
                  <p className="text-sm text-gray-700 break-words">{selectedItem.note || '-'}</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <SectionTitle as="h4" className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">2</span>
                เธเนเธญเธกเธนเธฅเธฃเธ–
              </SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธขเธตเนเธซเนเธญ</p>
                  <p className="text-sm font-medium text-gray-900">{selectedItem.brand}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธฃเธธเนเธ</p>
                  <p className="text-sm text-gray-700">{selectedItem.model}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เนเธเธ</p>
                  <p className="text-sm text-gray-700">{selectedItem.style}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธชเธต</p>
                  <p className="text-sm text-gray-700">{selectedItem.color}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธเธเธฒเธ”</p>
                  <p className="text-sm text-gray-700">{selectedItem.size}</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <SectionTitle as="h4" className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">3</span>
                เน€เธฅเธเธญเนเธฒเธเธญเธดเธเธฃเธ–
              </SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ</p>
                  <p className="text-sm font-mono text-gray-900 bg-gray-100 rounded px-3 py-2 break-all">
                    {selectedItem.chassisNo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เน€เธฅเธเน€เธเธฃเธทเนเธญเธ</p>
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
