import { useState, useEffect } from 'react';
import { FaMagnifyingGlass, FaRotateLeft } from 'react-icons/fa6';
import { useInquiryInTransit } from '../hooks/useInquiryInTransit';
import { inquiryInTransitApi } from '../services/inquiryInTransitApi';
import type { LookupColumn } from '../../../stock/components/LookupModal';
import LookupInput from '../../components/LookupInput';

const InquiryInTransitPage = () => {
  const { results, loading, handleSearch, resetForm, hasSearched } = useInquiryInTransit();

  const [branches, setBranches] = useState<Record<string, unknown>[]>([]);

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
    resetForm();
  };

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

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-bold">สาขาที่โอน</th>
                  <th className="px-4 py-3 font-bold">รหัสสาขาที่รอรับ</th>
                  <th className="px-4 py-3 font-bold">เลขที่เอกสาร</th>
                  <th className="px-4 py-3 font-bold">วันที่โอน</th>
                  <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                  <th className="px-4 py-3 font-bold">รุ่น</th>
                  <th className="px-4 py-3 font-bold">แบบ</th>
                  <th className="px-4 py-3 font-bold">สี</th>
                  <th className="px-4 py-3 font-bold">ขนาด</th>
                  <th className="px-4 py-3 font-bold">เลขตัวถัง</th>
                  <th className="px-4 py-3 font-bold">เลขเครื่อง</th>
                  <th className="px-4 py-3 font-bold">หมายเหตุ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {results.map((item, idx) => (
                  <tr key={idx} className="hover:bg-primary-50/30 transition-all">
                    <td className="px-4 py-2.5 text-gray-600">{item.fromBranchName}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.toBranchCode}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.documentNo}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.transferDate}</td>
                    <td className="px-4 py-2.5 font-medium text-gray-900">{item.brand}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.model}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.style}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.color}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.size}</td>
                    <td className="px-4 py-2.5 text-gray-500 font-mono text-xs">{item.chassisNo}</td>
                    <td className="px-4 py-2.5 text-gray-500 font-mono text-xs">{item.engineNo}</td>
                    <td className="px-4 py-2.5 text-gray-600 max-w-xs truncate">{item.note || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default InquiryInTransitPage;