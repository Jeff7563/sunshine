import { TbBuildingWarehouse, TbRefresh } from 'react-icons/tb';
import {
  StockHistoryTable,
  StockFilterPanel,
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import { usePagination } from '@/components/pagination';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';
import {
  getStockDashboardColumns,
  useStStockDashboard,
  formatVehicleType,
  formatVehicleCondition,
} from '@/regionAPI/st/st_stock_dashboard';
import { StockDashboardMetrics } from '../StockDashboardMetrics';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const STOCK_DASHBOARD_ALL_COLUMN_KEYS = [
  'documentNo', 'documentType', 'date', 'branch', 'chassisNo',
  'licensePlate', 'sourceWarehouse', 'destinationWarehouse', 'status',
];
const STOCK_DASHBOARD_DEFAULT_VISIBLE_KEYS = [...STOCK_DASHBOARD_ALL_COLUMN_KEYS];

const stockDocumentOptions = ['รับเข้าสต็อก', 'โอนย้ายสต็อก', 'แจ้งซ่อม/ต้นทุน', 'เรียกคืนรถ'];
const stockStatusOptions = [
  { value: 'pending', label: 'รอดำเนินการ' },
  { value: 'in_progress', label: 'กำลังดำเนินการ' },
  { value: 'completed', label: 'เสร็จสิ้น' },
  { value: 'cancelled', label: 'ยกเลิกแล้ว' },
];
const vehicleTypeOptions = [
  { value: 'new', label: formatVehicleType('new') },
  { value: 'used', label: formatVehicleType('used') },
];
const vehicleConditionOptions = [
  { value: 'new', label: formatVehicleCondition('new') },
  { value: 'old', label: formatVehicleCondition('old') },
];

export default function StockDashboardContainer() {
  const { cases, filters, updateFilters, resetFilters, dashboardData, refresh, branchOptions } = useStStockDashboard();

  const pageSize = 10;
  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: cases,
    pageSize,
    resetDeps: [cases],
  });

  const rememberPreferences = useRememberPreference('stock.dashboard.remember');

  const columnDefs = getStockDashboardColumns();

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: STOCK_DASHBOARD_ALL_COLUMN_KEYS,
      defaultVisibleKeys: STOCK_DASHBOARD_DEFAULT_VISIBLE_KEYS,
      storageKey: 'stock.dashboard.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  const checkboxSections = [
    {
      key: 'documentTypes',
      label: 'ประเภทเอกสาร',
      options: stockDocumentOptions,
      selected: filters.documentTypes,
      onChange: (documentTypes: string[]) => updateFilters({ documentTypes }),
      alwaysShow: true,
    },
    {
      key: 'statuses',
      label: 'สถานะ',
      options: stockStatusOptions,
      selected: filters.statuses,
      onChange: (statuses: string[]) => updateFilters({ statuses }),
      alwaysShow: true,
    },
    {
      key: 'branches',
      label: 'สาขา',
      options: branchOptions,
      selected: filters.branches,
      onChange: (branches: string[]) => updateFilters({ branches }),
      alwaysShow: true,
    },
    {
      key: 'vehicleTypes',
      label: 'ประเภทรถ',
      options: vehicleTypeOptions,
      selected: filters.vehicleTypes,
      onChange: (vehicleTypes: string[]) => updateFilters({ vehicleTypes }),
      alwaysShow: true,
    },
    {
      key: 'vehicleConditions',
      label: 'สภาพรถ',
      options: vehicleConditionOptions,
      selected: filters.vehicleConditions,
      onChange: (vehicleConditions: string[]) => updateFilters({ vehicleConditions }),
      alwaysShow: true,
    },
  ];

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 pb-2 border-b border-slate-200/60">
          <div className="shrink-0 min-w-0">
            <SectionTitle as="h1" className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <BodyText as="span" className="p-1.5 bg-primary-100 text-primary-600 rounded-lg">
                <TbBuildingWarehouse size={22} />
              </BodyText>
              แดชบอร์ดบริหารสต็อกสินค้า
            </SectionTitle>
            <BodyText as="p" className="text-sm font-medium text-slate-500 mt-1">
              ตรวจสอบสถานะรถรับเข้า โอนย้าย ส่งซ่อม และเรียกคืนได้ในหน้าเดียว
            </BodyText>
          </div>

          <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
            <StockFilterPanel
              variant="inline"
              showDateInToolbar
              dropdownId="stock-dashboard-filter-dropdown"
              searchTerm={filters.searchTerm}
              onSearchChange={(v) => updateFilters({ searchTerm: v })}
              searchPlaceholder="ค้นหาเลขที่เอกสาร, เลขตัวถัง, ทะเบียนรถ..."
              dateFrom={filters.dateFrom}
              dateTo={filters.dateTo}
              onDateFromChange={(v) => updateFilters({ dateFrom: v })}
              onDateToChange={(v) => updateFilters({ dateTo: v })}
              onReset={resetFilters}
              checkboxSections={checkboxSections}
              rememberOptions={{
                enabled: rememberPreferences.enabled,
                onChange: rememberPreferences.setEnabled,
                label: 'จำค่าตัวกรอง/คอลัมน์',
              }}
              extraActions={
                <StockColumnPicker
                  {...columnPickerProps}
                  rememberOptions={{
                    enabled: rememberPreferences.enabled,
                    onChange: rememberPreferences.setEnabled,
                    label: 'จำค่าคอลัมน์ของหน้านี้',
                  }}
                />
              }
            />
            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition shrink-0 h-[38px]"
            >
              <TbRefresh className="h-4 w-4" />
              รีเฟรชข้อมูล
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <StockDashboardMetrics data={dashboardData} />
        </div>
      </div>

      <StockHistoryTable
        title="รายการความเคลื่อนไหวสต็อกล่าสุด"
        subtitle={`กำลังแสดงผล ${pagedItems.length} จาก ${totalItems} รายการ`}
        icon={TbBuildingWarehouse}
        visibleColumns={visibleColumns}
        onColumnOrderChange={handleColumnOrderChange}
        data={pagedItems}
        pagination={{
          currentPage,
          totalItems,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: () => undefined,
        }}
      />
    </div>
  );
}
