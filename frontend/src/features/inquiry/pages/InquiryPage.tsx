import { useState, useEffect } from 'react';
import { FaMagnifyingGlass, FaRotateLeft } from 'react-icons/fa6';
import { TbSearch } from 'react-icons/tb';
import { useInquiry } from '../hooks/useInquiry';
import { inquiryApi } from '../services/inquiryApi';
import type { LookupColumn } from '../../stock/components/LookupModal';
import LookupInput from '../components/LookupInput';

const InquiryPage = () => {
  const { results, loading, handleSearch, resetForm } = useInquiry();

  const [brands, setBrands] = useState<Record<string, unknown>[]>([]);
  const [models, setModels] = useState<Record<string, unknown>[]>([]);
  const [styles, setStyles] = useState<Record<string, unknown>[]>([]);
  const [colors, setColors] = useState<Record<string, unknown>[]>([]);
  const [branches, setBranches] = useState<Record<string, unknown>[]>([]);
  const [warehouses, setWarehouses] = useState<Record<string, unknown>[]>([]);

  const [brandCode, setBrandCode] = useState('');
  const [brandId, setBrandId] = useState<number | undefined>();
  const [modelCode, setModelCode] = useState('');
  const [modelId, setModelId] = useState<number | undefined>();
  const [styleCode, setStyleCode] = useState('');
  const [styleId, setStyleId] = useState<number | undefined>();
  const [colorCode, setColorCode] = useState('');
  const [colorId, setColorId] = useState<number | undefined>();
  const [ccMin, setCcMin] = useState<number | undefined>();
  const [branchCode, setBranchCode] = useState('');
  const [branchId, setBranchId] = useState<number | undefined>();
  const [warehouseCode, setWarehouseCode] = useState('');
  const [warehouseId, setWarehouseId] = useState<number | undefined>();
  const [status, setStatus] = useState('');
  const [totalCount, setTotalCount] = useState<number | undefined>();
  const [includeTransferring, setIncludeTransferring] = useState(false);

  useEffect(() => {
    const fetchReferenceData = async () => {
      try {
        const [
          brandsData,
          modelsData,
          stylesData,
          colorsData,
          branchesData,
          warehousesData,
        ] = await Promise.all([
          inquiryApi.getBrands(),
          inquiryApi.getModels(),
          inquiryApi.getStyles(),
          inquiryApi.getColors(),
          inquiryApi.getBranches(),
          inquiryApi.getWarehouses(),
        ]);

        setBrands(brandsData as unknown as Record<string, unknown>[]);
        setModels(modelsData as unknown as Record<string, unknown>[]);
        setStyles(stylesData as unknown as Record<string, unknown>[]);
        setColors(colorsData as unknown as Record<string, unknown>[]);
        setBranches(branchesData as unknown as Record<string, unknown>[]);
        setWarehouses(warehousesData as unknown as Record<string, unknown>[]);
      } catch (error) {
        console.error('Failed to fetch reference data:', error);
      }
    };

    fetchReferenceData();
  }, []);

  const brandColumns: LookupColumn[] = [
    { key: 'brand_id', label: 'รหัสยี่ห้อ' },
    { key: 'brand_name', label: 'ชื่อยี่ห้อ' },
  ];

  const modelColumns: LookupColumn[] = [
    { key: 'model_id', label: 'รหัสรุ่น' },
    { key: 'model_name', label: 'ชื่อรุ่น' },
    { key: 'brand_name', label: 'ชื่อยี่ห้อ' },
    { key: 'note', label: 'หมายเหตุ' },
  ];

  const styleColumns: LookupColumn[] = [
    { key: 'styleName', label: 'ชื่อแบบรถ' },
    { key: 'model', label: 'ชื่อรุ่น' },
    { key: 'brand', label: 'ชื่อยี่ห้อ' },
    { key: 'details', label: 'รายละเอียด' },
    { key: 'limit', label: 'Limit ของแถม' },
  ];

  const colorColumns: LookupColumn[] = [
    { key: 'coler_name', label: 'ชื่อสีรถ' },
  ];

  const branchColumns: LookupColumn[] = [
    { key: 'branch_code', label: 'รหัสสาขา' },
    { key: 'branch_name', label: 'ชื่อสาขา' },
    { key: 'address', label: 'ที่อยู่' },
  ];

  const warehouseColumns: LookupColumn[] = [
    { key: 'warehouse_code', label: 'รหัสคลัง' },
    { key: 'warehouse_name', label: 'คำอธิบาย' },
  ];

  const handleSearchClick = () => {
    handleSearch({
      brandId,
      modelId,
      styleId,
      colorId,
      ccMin,
      branchId,
      warehouseId,
      status,
      totalCount,
      includeTransferring,
    });
  };

  const handleReset = () => {
    setBrandCode('');
    setBrandId(undefined);
    setModelCode('');
    setModelId(undefined);
    setStyleCode('');
    setStyleId(undefined);
    setColorCode('');
    setColorId(undefined);
    setCcMin(undefined);
    setBranchCode('');
    setBranchId(undefined);
    setWarehouseCode('');
    setWarehouseId(undefined);
    setStatus('');
    setTotalCount(undefined);
    setIncludeTransferring(false);
    resetForm();
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'N':
        return (
          <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">
            N
          </span>
        );
      case 'O':
        return (
          <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold">
            O
          </span>
        );
      default:
        return <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <TbSearch className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-xl font-bold text-gray-800">สอบถาม</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>จัดการสต๊อก</span>
            <span>/</span>
            <span className="text-primary-500 font-semibold">สอบถาม</span>
          </nav>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-gray-700 text-lg">ค้นหาตามเงื่อนไข</h3>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all"
          >
            <FaRotateLeft className="w-3.5 h-3.5" />
            รีเซ็ต
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <LookupInput
            label="ยี่ห้อ"
            placeholder="เลือกยี่ห้อ"
            value={brandCode}
            displayValue={brandCode}
            onChange={setBrandCode}
            onSelect={(item) => {
              setBrandId((item.brand_id as number) || (item.id as number));
              setBrandCode((item.brand_name as string) || (item.brandCode as string) || '');
            }}
            lookupColumns={brandColumns}
            lookupData={brands}
            lookupTitle="ค้นหายี่ห้อ"
          />

          <LookupInput
            label="รุ่น"
            placeholder="เลือกรุ่น"
            value={modelCode}
            displayValue={modelCode}
            onChange={setModelCode}
            onSelect={(item) => {
              setModelId((item.model_id as number) || (item.id as number));
              setModelCode((item.model_name as string) || (item.modelName as string) || '');
            }}
            lookupColumns={modelColumns}
            lookupData={models}
            lookupTitle="ค้นหารุ่น"
          />

          <LookupInput
            label="แบบ"
            placeholder="เลือกแบบ"
            value={styleCode}
            displayValue={styleCode}
            onChange={setStyleCode}
            onSelect={(item) => {
              setStyleId(item.id as number);
              setStyleCode((item.styleName as string) || '');
            }}
            lookupColumns={styleColumns}
            lookupData={styles}
            lookupTitle="ค้นหาแบบ"
          />

          <LookupInput
            label="สี"
            placeholder="เลือกสี"
            value={colorCode}
            displayValue={colorCode}
            onChange={setColorCode}
            onSelect={(item) => {
              setColorId((item.coler_id as number) || (item.id as number));
              setColorCode((item.coler_name as string) || '');
            }}
            lookupColumns={colorColumns}
            lookupData={colors}
            lookupTitle="ค้นหาสี"
          />

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">
              ขนาด CC&gt;=
            </label>
            <input
              type="number"
              placeholder="ระบุขนาด CC"
              value={ccMin || ''}
              onChange={(e) => setCcMin(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
            />
          </div>

          <LookupInput
            label="สถานที่เก็บ"
            placeholder="เลือกสถานที่เก็บ"
            value={branchCode}
            displayValue={branchCode}
            onChange={setBranchCode}
            onSelect={(item) => {
              setBranchId(item.id as number);
              setBranchCode((item.branch_name as string) || (item.branchCode as string) || '');
            }}
            lookupColumns={branchColumns}
            lookupData={branches}
            lookupTitle="ค้นหาสถานที่เก็บ"
          />

          <LookupInput
            label="คลังที่เก็บ"
            placeholder="เลือกคลังที่เก็บ"
            value={warehouseCode}
            displayValue={warehouseCode}
            onChange={setWarehouseCode}
            onSelect={(item) => {
              setWarehouseId(item.id as number);
              setWarehouseCode((item.warehouse_name as string) || (item.warehouseCode as string) || '');
            }}
            lookupColumns={warehouseColumns}
            lookupData={warehouses}
            lookupTitle="ค้นหาคลังที่เก็บ"
          />

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">
              สถานะ
            </label>
            <input
              type="text"
              placeholder="N, O"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">
              รวม คัน
            </label>
            <input
              type="number"
              placeholder="ระบุจำนวน"
              value={totalCount || ''}
              onChange={(e) => setTotalCount(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
            />
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 mb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeTransferring}
                onChange={(e) => setIncludeTransferring(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
              />
              รวมรถกำลังโอนย้าย
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            onClick={handleSearchClick}
            disabled={loading}
            className="flex items-center gap-2 bg-orangeUKH text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FaMagnifyingGlass className="w-4 h-4" />
            เริ่มค้นหาตามเงื่อนไข
          </button>
        </div>
      </div>

      {results.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-50">
            <h3 className="font-bold text-gray-700 text-lg">ผลการค้นหา ({results.length} รายการ)</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-bold">รุ่น</th>
                  <th className="px-4 py-3 font-bold">แบบ</th>
                  <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                  <th className="px-4 py-3 font-bold">สี</th>
                  <th className="px-4 py-3 font-bold">CC</th>
                  <th className="px-4 py-3 font-bold">สถานะ</th>
                  <th className="px-4 py-3 font-bold">หมายเลขถัง</th>
                  <th className="px-4 py-3 font-bold">เลขเครื่อง</th>
                  <th className="px-4 py-3 font-bold">เลขกุญแจ</th>
                  <th className="px-4 py-3 font-bold">เลขที่แจ้งย้าย</th>
                  <th className="px-4 py-3 font-bold">วันที่แจ้งย้าย</th>
                  <th className="px-4 py-3 font-bold">สถานที่นับ</th>
                  <th className="px-4 py-3 font-bold">สถานที่รับ</th>
                  <th className="px-4 py-3 font-bold">รหัสผู้รับ</th>
                  <th className="px-4 py-3 font-bold">เลขที่รับ</th>
                  <th className="px-4 py-3 font-bold">วันที่รับ</th>
                  <th className="px-4 py-3 font-bold">วันที่ขาย</th>
                  <th className="px-4 py-3 font-bold">ประเภทขาย</th>
                  <th className="px-4 py-3 font-bold">เลขที่สัญญา</th>
                  <th className="px-4 py-3 font-bold">ค้างสต๊อก(วัน)</th>
                  <th className="px-4 py-3 font-bold">หมายเหตุ</th>
                  <th className="px-4 py-3 font-bold">เลขที่จอง</th>
                  <th className="px-4 py-3 font-bold">คลังที่เก็บ</th>
                  <th className="px-4 py-3 font-bold">กำลังโอนย้าย</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {results.map((item, idx) => (
                  <tr key={idx} className="hover:bg-primary-50/30 transition-all">
                    <td className="px-4 py-2.5 font-medium text-gray-900">{item.model}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.style}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.brand}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.color}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.cc}</td>
                    <td className="px-4 py-2.5">{statusBadge(item.status)}</td>
                    <td className="px-4 py-2.5 text-gray-500 font-mono text-xs">{item.chassisNo}</td>
                    <td className="px-4 py-2.5 text-gray-500 font-mono text-xs">{item.engineNo}</td>
                    <td className="px-4 py-2.5 text-gray-500 font-mono text-xs">{item.keyNo}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.transferNotifyNo || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.transferNotifyDate || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.countLocation || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.receivingLocation || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.recipientId || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.receivingNo || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.receivingDate || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.saleDate || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.saleType || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.contractNo || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.stockDays ?? '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600 max-w-xs truncate">{item.note || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.reservationNo || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">{item.warehouse || '-'}</td>
                    <td className="px-4 py-2.5 text-gray-600">
                      {item.isTransferring ? (
                        <span className="px-2 py-1 bg-primary-100 text-primary-600 rounded text-xs font-semibold">
                          ใช่
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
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

export default InquiryPage;
