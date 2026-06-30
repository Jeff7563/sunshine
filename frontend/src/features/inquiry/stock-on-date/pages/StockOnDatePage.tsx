import { useState, useEffect } from 'react';
import { FaMagnifyingGlass, FaRotateLeft, FaEye } from 'react-icons/fa6';
import { useStockOnDate } from '../hooks/useStockOnDate';
import { stockOnDateApi } from '../services/stockOnDateApi';
import type { StockOnDateResultItem } from '../types';
import { SectionTitle } from '@/components';
import type { LookupColumn } from '@/components/forms/LookupModal';
import { LookupInput } from '@/components';
import { Pagination } from '@/components';
import { ModalFrame } from '../../../../components/ui/Modal';
import { formatDateDMY } from '../../../../utils/format';

const formatDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const StockOnDatePage = () => {
  const { results, loading, handleSearch, resetForm, hasSearched } = useStockOnDate();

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
    { key: 'brand_id', label: 'เธฃเธซเธฑเธชเธขเธตเนเธซเนเธญ' },
    { key: 'brand_name', label: 'เธเธทเนเธญเธขเธตเนเธซเนเธญ' },
  ];

  const modelColumns: LookupColumn[] = [
    { key: 'model_id', label: 'เธฃเธซเธฑเธชเธฃเธธเนเธ' },
    { key: 'model_name', label: 'เธเธทเนเธญเธฃเธธเนเธ' },
    { key: 'brand_name', label: 'เธเธทเนเธญเธขเธตเนเธซเนเธญ' },
    { key: 'note', label: 'เธซเธกเธฒเธขเน€เธซเธ•เธธ' },
  ];

  const styleColumns: LookupColumn[] = [
    { key: 'styleName', label: 'เธเธทเนเธญเนเธเธเธฃเธ–' },
    { key: 'model', label: 'เธเธทเนเธญเธฃเธธเนเธ' },
    { key: 'brand', label: 'เธเธทเนเธญเธขเธตเนเธซเนเธญ' },
    { key: 'details', label: 'เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”' },
    { key: 'limit', label: 'Limit เธเธญเธเนเธ–เธก' },
  ];

  const colorColumns: LookupColumn[] = [
    { key: 'coler_name', label: 'เธเธทเนเธญเธชเธตเธฃเธ–' },
  ];

  const branchColumns: LookupColumn[] = [
    { key: 'branch_code', label: 'เธฃเธซเธฑเธชเธชเธฒเธเธฒ' },
    { key: 'branch_name', label: 'เธเธทเนเธญเธชเธฒเธเธฒ' },
    { key: 'address', label: 'เธ—เธตเนเธญเธขเธนเน' },
  ];

  const warehouseColumns: LookupColumn[] = [
    { key: 'warehouse_code', label: 'เธฃเธซเธฑเธชเธเธฅเธฑเธ' },
    { key: 'warehouse_name', label: 'เธเธณเธญเธเธดเธเธฒเธข' },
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
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <SectionTitle as="h3" className="font-bold text-gray-700 text-lg">เธเนเธเธซเธฒเธ•เธฒเธกเน€เธเธทเนเธญเธเนเธ</SectionTitle>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all"
          >
            <FaRotateLeft className="w-3.5 h-3.5" />
            เธฃเธตเน€เธเนเธ•
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              เธ“ เธงเธฑเธเธ—เธตเน
            </label>
            <div className="relative">
              <input
                type="date"
                value={asOfDate}
                onChange={(e) => setAsOfDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
              />
            </div>
          </div>

          <LookupInput
            label="เธขเธตเนเธซเนเธญ"
            placeholder="เน€เธฅเธทเธญเธเธขเธตเนเธซเนเธญ"
            value={brandCode}
            displayValue={brandCode}
            onChange={setBrandCode}
            onSelect={(item) => {
              setBrandId((item.brand_id as number) || (item.id as number));
              setBrandCode((item.brand_name as string) || (item.brandCode as string) || '');
            }}
            lookupColumns={brandColumns}
            lookupData={brands}
            lookupTitle="เธเนเธเธซเธฒเธขเธตเนเธซเนเธญ"
          />

          <LookupInput
            label="เธฃเธธเนเธ"
            placeholder="เน€เธฅเธทเธญเธเธฃเธธเนเธ"
            value={modelCode}
            displayValue={modelCode}
            onChange={setModelCode}
            onSelect={(item) => {
              setModelId((item.model_id as number) || (item.id as number));
              setModelCode((item.model_name as string) || (item.modelName as string) || '');
            }}
            lookupColumns={modelColumns}
            lookupData={models}
            lookupTitle="เธเนเธเธซเธฒเธฃเธธเนเธ"
          />

          <LookupInput
            label="เนเธเธ"
            placeholder="เน€เธฅเธทเธญเธเนเธเธ"
            value={styleCode}
            displayValue={styleCode}
            onChange={setStyleCode}
            onSelect={(item) => {
              setStyleId(item.id as number);
              setStyleCode((item.styleName as string) || '');
            }}
            lookupColumns={styleColumns}
            lookupData={styles}
            lookupTitle="เธเนเธเธซเธฒเนเธเธ"
          />

          <LookupInput
            label="เธชเธต"
            placeholder="เน€เธฅเธทเธญเธเธชเธต"
            value={colorCode}
            displayValue={colorCode}
            onChange={setColorCode}
            onSelect={(item) => {
              setColorId((item.coler_id as number) || (item.id as number));
              setColorCode((item.coler_name as string) || '');
            }}
            lookupColumns={colorColumns}
            lookupData={colors}
            lookupTitle="เธเนเธเธซเธฒเธชเธต"
          />

          <LookupInput
            label="เธชเธ–เธฒเธเธ—เธตเนเน€เธเนเธ, เธชเธฒเธเธฒเธ—เธตเนเธชเธฑเนเธ"
            placeholder="เน€เธฅเธทเธญเธเธชเธ–เธฒเธเธ—เธตเนเน€เธเนเธ"
            value={branchCode}
            displayValue={branchCode}
            onChange={setBranchCode}
            onSelect={(item) => {
              setBranchId(item.id as number);
              setBranchCode((item.branch_name as string) || (item.branchCode as string) || '');
            }}
            lookupColumns={branchColumns}
            lookupData={branches}
            lookupTitle="เธเนเธเธซเธฒเธชเธ–เธฒเธเธ—เธตเนเน€เธเนเธ"
          />

          <LookupInput
            label="เธเธฅเธฑเธเธ—เธตเนเน€เธเนเธ"
            placeholder="เน€เธฅเธทเธญเธเธเธฅเธฑเธเธ—เธตเนเน€เธเนเธ"
            value={warehouseCode}
            displayValue={warehouseCode}
            onChange={setWarehouseCode}
            onSelect={(item) => {
              setWarehouseId(item.id as number);
              setWarehouseCode((item.warehouse_name as string) || (item.warehouseCode as string) || '');
            }}
            lookupColumns={warehouseColumns}
            lookupData={warehouses}
            lookupTitle="เธเนเธเธซเธฒเธเธฅเธฑเธเธ—เธตเนเน€เธเนเธ"
          />

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              เธชเธ–เธฒเธเธฐ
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
            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              เธชเธ•เนเธญเธเธเธเน€เธซเธฅเธทเธญ
            </label>
            <input
              type="number"
              placeholder="เธฃเธฐเธเธธเธเธณเธเธงเธ"
              value={remainingStockTotal || ''}
              onChange={(e) => setRemainingStockTotal(e.target.value ? Number(e.target.value) : undefined)}
                onWheel={(e) => e.currentTarget.blur()} // เธเนเธญเธเธเธฑเธเนเธกเนเนเธซเนเธเนเธฒเน€เธเธฅเธตเนเธขเธเน€เธกเธทเนเธญเน€เธฅเธทเนเธญเธเน€เธกเธฒเธชเน
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              เธชเธ•เนเธญเธเธฅเนเธงเธเธซเธเนเธฒ
            </label>
            <input
              type="number"
              placeholder="เธฃเธฐเธเธธเธเธณเธเธงเธ"
              value={preOrderStockTotal || ''}
              onChange={(e) => setPreOrderStockTotal(e.target.value ? Number(e.target.value) : undefined)}
                onWheel={(e) => e.currentTarget.blur()} // เธเนเธญเธเธเธฑเธเนเธกเนเนเธซเนเธเนเธฒเน€เธเธฅเธตเนเธขเธเน€เธกเธทเนเธญเน€เธฅเธทเนเธญเธเน€เธกเธฒเธชเน
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-200 focus:border-primary-400 outline-none transition-all"
            />
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeTransferring}
                onChange={(e) => setIncludeTransferring(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
              />
              เธฃเธงเธกเธฃเธ–เธเธณเธฅเธฑเธเนเธญเธเธขเนเธฒเธข
            </label>
          </div>

          <div className="flex items-end">
            <p className='text-red-500'>** เธฃเธงเธกเธฃเธ–เธเธญเธ **</p>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            onClick={handleSearchClick}
            disabled={loading}
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FaMagnifyingGlass className="w-4 h-4" />
            เน€เธฃเธดเนเธกเธเนเธเธซเธฒเธ•เธฒเธกเน€เธเธทเนเธญเธเนเธ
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
              <div key={item.chassisNo || idx} className="p-4 hover:bg-gray-50/50 transition-all">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 min-w-0">
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">เน€เธฅเธเธ—เธตเนเธชเธฑเธเธเธฒ</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{item.contractNo || '-'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">เธขเธตเนเธซเนเธญ/เธฃเธธเนเธ</p>
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {item.brand} {item.model}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">เธชเธ–เธฒเธเธฐ</p>
                      <div className="text-sm text-gray-600">{statusBadge(item.status)}</div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-1">เธเธฅเธฑเธเธ—เธตเนเน€เธเนเธ</p>
                      <p className="text-sm text-gray-600">{item.warehouse || '-'}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedResult(item)}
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

      {selectedResult && (
        <ModalFrame
          title="เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธชเธ•เนเธญเธ เธ“ เธงเธฑเธเธ—เธตเน"
          onClose={() => setSelectedResult(null)}
        >
          <div className="space-y-5">
            <section className="rounded-2xl border border-primary-100 bg-primary-50/40 p-5">
              <SectionTitle as="h4" className="text-sm font-bold text-primary-700 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-primary-600 text-primary-text text-xs">1</span>
                เธเนเธญเธกเธนเธฅเธชเธฑเธเธเธฒ
              </SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เน€เธฅเธเธ—เธตเนเธชเธฑเธเธเธฒ</p>
                  <p className="text-sm font-bold text-gray-900">{selectedResult.contractNo || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธชเธ–เธฒเธเธฐ</p>
                  <div className="text-sm text-gray-700">{statusBadge(selectedResult.status)}</div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธเธฃเธฐเน€เธ เธ—เธเธฒเธข</p>
                  <p className="text-sm text-gray-700">{selectedResult.saleType || '-'}</p>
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
                  <p className="text-sm font-medium text-gray-900">{selectedResult.brand}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธฃเธธเนเธ</p>
                  <p className="text-sm text-gray-700">{selectedResult.model}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เนเธเธ</p>
                  <p className="text-sm text-gray-700">{selectedResult.style}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธชเธต</p>
                  <p className="text-sm text-gray-700">{selectedResult.color}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">CC</p>
                  <p className="text-sm text-gray-700">{selectedResult.cc}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธเธฅเธฑเธเธ—เธตเนเน€เธเนเธ</p>
                  <p className="text-sm text-gray-700">{selectedResult.warehouse || '-'}</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <SectionTitle as="h4" className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">3</span>
                เน€เธฅเธเธญเนเธฒเธเธญเธดเธเธฃเธ–
              </SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธซเธกเธฒเธขเน€เธฅเธเธ–เธฑเธ</p>
                  <p className="text-sm font-mono text-gray-900 bg-gray-100 rounded px-3 py-2 break-all">
                    {selectedResult.chassisNo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เน€เธฅเธเน€เธเธฃเธทเนเธญเธ</p>
                  <p className="text-sm font-mono text-gray-900 bg-gray-100 rounded px-3 py-2 break-all">
                    {selectedResult.engineNo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เน€เธฅเธเธเธธเธเนเธ</p>
                  <p className="text-sm font-mono text-gray-900 bg-gray-100 rounded px-3 py-2 break-all">
                    {selectedResult.keyNo}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <SectionTitle as="h4" className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">4</span>
                เธเนเธญเธกเธนเธฅเนเธญเธเธขเนเธฒเธขเนเธฅเธฐเธฃเธฑเธเน€เธเนเธฒ
              </SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เน€เธฅเธเธ—เธตเนเนเธเนเธเธขเนเธฒเธข</p>
                  <p className="text-sm text-gray-700">{selectedResult.transferNotifyNo || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธงเธฑเธเธ—เธตเนเนเธเนเธเธขเนเธฒเธข</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedResult.transferNotifyDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธชเธ–เธฒเธเธ—เธตเนเธเธฑเธ</p>
                  <p className="text-sm text-gray-700">{selectedResult.countLocation || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธชเธ–เธฒเธเธ—เธตเนเธฃเธฑเธ</p>
                  <p className="text-sm text-gray-700">{selectedResult.receivingLocation || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธฃเธซเธฑเธชเธเธนเนเธฃเธฑเธ</p>
                  <p className="text-sm text-gray-700">{selectedResult.recipientId || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เน€เธฅเธเธ—เธตเนเธฃเธฑเธ</p>
                  <p className="text-sm text-gray-700">{selectedResult.receivingNo || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธงเธฑเธเธ—เธตเนเธฃเธฑเธ</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedResult.receivingDate)}</p>
                </div>
                <div className="md:col-span-2 lg:col-span-2">
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธซเธกเธฒเธขเน€เธซเธ•เธธ</p>
                  <p className="text-sm text-gray-700 break-words">{selectedResult.note || '-'}</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5">
              <SectionTitle as="h4" className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-slate-700 text-white text-xs">5</span>
                เธเนเธญเธกเธนเธฅเธเธฒเธฃเธเธฒเธขเนเธฅเธฐเธเธญเธ
              </SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธงเธฑเธเธ—เธตเนเธเธฒเธข</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedResult.saleDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เน€เธฅเธเธ—เธตเนเธเธญเธ</p>
                  <p className="text-sm text-gray-700">{selectedResult.reservationNo || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธงเธฑเธเธ—เธตเนเธเธญเธ</p>
                  <p className="text-sm text-gray-700">{formatDateDMY(selectedResult.reservationDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-2">เธเธณเธฅเธฑเธเนเธญเธเธขเนเธฒเธข</p>
                  <p className="text-sm text-gray-700">{selectedResult.isTransferring ? 'เนเธเน' : '-'}</p>
                </div>
              </div>
            </section>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default StockOnDatePage;
