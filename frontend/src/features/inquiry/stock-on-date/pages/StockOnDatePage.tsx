import { useState, useEffect } from 'react';
import { TbBoxMultiple } from 'react-icons/tb';
import { useStockOnDate } from '@/regionAPI/st/st_inquiry_ui/useStockOnDate';
import { stockOnDateApi } from '@/regionAPI/st/st_inquiry_stock_on_date';
import type { StockOnDateResultItem } from '@/regionAPI/st/st_inquiry_stock_on_date/types';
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

const formatDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const StockOnDatePage = () => {
  const { results, loading, handleSearch, resetForm, hasSearched } = useStockOnDate();
  const canEditDate = useCanEditDate();

  const defaultAsOfDate = formatDateInputValue(new Date());

  const [brands, setBrands] = useState<Record<string, unknown>[]>([]);
  const [models, setModels] = useState<Record<string, unknown>[]>([]);
  const [styles, setStyles] = useState<Record<string, unknown>[]>([]);
  const [colors, setColors] = useState<Record<string, unknown>[]>([]);
  const [branches, setBranches] = useState<Record<string, unknown>[]>([]);
  const [warehouses, setWarehouses] = useState<Record<string, unknown>[]>([]);

  const [asOfDate, setAsOfDate] = useState(defaultAsOfDate);
  const [brandCode, setBrandCode] = useState('');
  const [brandId, setBrandId] = useState<number | undefined>();
  const [modelCode, setModelCode] = useState('');
  const [modelId, setModelId] = useState<number | undefined>();
  const [styleCode, setStyleCode] = useState('');
  const [styleId, setStyleId] = useState<number | undefined>();
  const [colorCode, setColorCode] = useState('');
  const [colorId, setColorId] = useState<number | undefined>();
  const [branchCode, setBranchCode] = useState('');
  const [branchId, setBranchId] = useState<number | undefined>();
  const [warehouseCode, setWarehouseCode] = useState('');
  const [warehouseId, setWarehouseId] = useState<number | undefined>();
  const [status, setStatus] = useState('');
  const [remainingStockTotal, setRemainingStockTotal] = useState<number | undefined>();
  const [preOrderStockTotal, setPreOrderStockTotal] = useState<number | undefined>();
  const [includeTransferring, setIncludeTransferring] = useState(false);
  const [includeReserved, setIncludeReserved] = useState(false);
  const [selectedResult, setSelectedResult] = useState<StockOnDateResultItem | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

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
          stockOnDateApi.getBrands(),
          stockOnDateApi.getModels(),
          stockOnDateApi.getStyles(),
          stockOnDateApi.getColors(),
          stockOnDateApi.getBranches(),
          stockOnDateApi.getWarehouses(),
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
    setCurrentPage(1);
    handleSearch({
      asOfDate,
      brandId,
      modelId,
      styleId,
      colorId,
      branchId,
      warehouseId,
      status,
      remainingStockTotal,
      preOrderStockTotal,
      includeTransferring,
      includeReserved,
    });
  };

  const handleReset = () => {
    setAsOfDate(defaultAsOfDate);
    setBrandCode('');
    setBrandId(undefined);
    setModelCode('');
    setModelId(undefined);
    setStyleCode('');
    setStyleId(undefined);
    setColorCode('');
    setColorId(undefined);
    setBranchCode('');
    setBranchId(undefined);
    setWarehouseCode('');
    setWarehouseId(undefined);
    setStatus('');
    setRemainingStockTotal(undefined);
    setPreOrderStockTotal(undefined);
    setIncludeTransferring(false);
    setIncludeReserved(false);
    setSelectedResult(null);
    setCurrentPage(1);
    setPageSize(10);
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

  const paginatedResults = results.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <InquiryPageShell
      title="รถที่มีอยู่ในสต็อก ณ วันที่"
      icon={TbBoxMultiple}
      onSearch={handleSearchClick}
      onReset={handleReset}
      loading={loading}
      searchLabel="ค้นหา"
    >
      <InquiryFilterCard>
          <div>
            <label className={inquiryLabelClass}>ณ วันที่</label>
            <input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              disabled={!canEditDate}
              className={inquiryInputClass}
            />
          </div>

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

          <LookupInput
            label="สถานที่เก็บ, สาขาที่สั่ง"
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
            <label className={inquiryLabelClass}>สถานะ</label>
            <input
              type="text"
              placeholder="N, O"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={inquiryInputClass}
            />
          </div>

          <div>
            <label className={inquiryLabelClass}>สต็อกคงเหลือ</label>
            <input
              type="number"
              placeholder="ระบุจำนวน"
              value={remainingStockTotal || ''}
              onChange={(e) => setRemainingStockTotal(e.target.value ? Number(e.target.value) : undefined)}
              onWheel={(e) => e.currentTarget.blur()}
              className={inquiryInputClass}
            />
          </div>

          <div>
            <label className={inquiryLabelClass}>สต็อกล่วงหน้า</label>
            <input
              type="number"
              placeholder="ระบุจำนวน"
              value={preOrderStockTotal || ''}
              onChange={(e) => setPreOrderStockTotal(e.target.value ? Number(e.target.value) : undefined)}
              onWheel={(e) => e.currentTarget.blur()}
              className={inquiryInputClass}
            />
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeTransferring}
                onChange={(e) => setIncludeTransferring(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-primary-500 focus:ring-primary-500"
              />
              รวมรถกำลังโอนย้าย
            </label>
          </div>

          <div className="flex items-end">
            <p className="text-xs font-semibold text-rose-500">** รวมรถจอง **</p>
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
              <InquiryResultRow key={item.chassisNo || idx} onView={() => setSelectedResult(item)}>
                <InquiryResultField label="เลขที่สัญญา" value={item.contractNo || '-'} />
                <InquiryResultField label="ยี่ห้อ/รุ่น" value={`${item.brand} ${item.model}`} />
                <InquiryResultField label="สถานะ" value={statusBadge(item.status)} />
                <InquiryResultField label="คลังที่เก็บ" value={item.warehouse || '-'} />
              </InquiryResultRow>
            ))}
        </InquiryResultsCard>
      )}

      {selectedResult && (
        <ModalFrame
          title="รายละเอียดสต็อก ณ วันที่"
          onClose={() => setSelectedResult(null)}
        >
          <div className="space-y-5">
            <section className="rounded-2xl border border-primary-100 bg-primary-50/40 p-5">
              <h4 className="text-sm font-bold text-primary-700 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-primary-600 text-white text-xs">1</span>
                ข้อมูลสัญญา
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขที่สัญญา</p>
                  <p className="text-sm font-bold text-gray-900">{selectedResult.contractNo || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">สถานะ</p>
                  <div className="text-sm text-gray-700">{statusBadge(selectedResult.status)}</div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">ประเภทขาย</p>
                  <p className="text-sm text-gray-700">{selectedResult.saleType || '-'}</p>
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
                  <p className="text-sm font-medium text-gray-900">{selectedResult.brand}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">รุ่น</p>
                  <p className="text-sm text-gray-700">{selectedResult.model}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">แบบ</p>
                  <p className="text-sm text-gray-700">{selectedResult.style}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">สี</p>
                  <p className="text-sm text-gray-700">{selectedResult.color}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">CC</p>
                  <p className="text-sm text-gray-700">{selectedResult.cc}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">คลังที่เก็บ</p>
                  <p className="text-sm text-gray-700">{selectedResult.warehouse || '-'}</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">3</span>
                เลขอ้างอิงรถ
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">หมายเลขถัง</p>
                  <p className="text-sm font-mono text-gray-900 bg-gray-100 rounded px-3 py-2 break-all">
                    {selectedResult.chassisNo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขเครื่อง</p>
                  <p className="text-sm font-mono text-gray-900 bg-gray-100 rounded px-3 py-2 break-all">
                    {selectedResult.engineNo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขกุญแจ</p>
                  <p className="text-sm font-mono text-gray-900 bg-gray-100 rounded px-3 py-2 break-all">
                    {selectedResult.keyNo}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">4</span>
                ข้อมูลโอนย้ายและรับเข้า
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขที่แจ้งย้าย</p>
                  <p className="text-sm text-gray-700">{selectedResult.transferNotifyNo || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">วันที่แจ้งย้าย</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedResult.transferNotifyDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">สถานที่นับ</p>
                  <p className="text-sm text-gray-700">{selectedResult.countLocation || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">สถานที่รับ</p>
                  <p className="text-sm text-gray-700">{selectedResult.receivingLocation || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">รหัสผู้รับ</p>
                  <p className="text-sm text-gray-700">{selectedResult.recipientId || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขที่รับ</p>
                  <p className="text-sm text-gray-700">{selectedResult.receivingNo || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">วันที่รับ</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedResult.receivingDate)}</p>
                </div>
                <div className="md:col-span-2 lg:col-span-2">
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">หมายเหตุ</p>
                  <p className="text-sm text-gray-700 break-words">{selectedResult.note || '-'}</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">5</span>
                ข้อมูลการขายและจอง
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">วันที่ขาย</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedResult.saleDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เลขที่จอง</p>
                  <p className="text-sm text-gray-700">{selectedResult.reservationNo || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">วันที่จอง</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedResult.reservationDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">กำลังโอนย้าย</p>
                  <p className="text-sm text-gray-700">{selectedResult.isTransferring ? 'ใช่' : '-'}</p>
                </div>
              </div>
            </section>
          </div>
        </ModalFrame>
      )}
    </InquiryPageShell>
  );
};

export default StockOnDatePage;
