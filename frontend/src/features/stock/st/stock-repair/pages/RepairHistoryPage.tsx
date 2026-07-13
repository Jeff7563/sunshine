import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbTools, TbFileCheck, TbCurrencyBaht, TbBan, TbSearch, TbHistory, TbRefresh } from 'react-icons/tb';
import { StatusBadge } from '@/components';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import {
  StockFilterPanel,
  StockColumnPicker,
  StockHistoryTable,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import { Alert } from '@/utils/alerts/sweetalert';
import { useStStockRepair } from '@/regionAPI/st/st_stock_repair/queries';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useStockBranchScope } from '@/regionAPI/shared/useStockBranchScope';
import { useLocalStorageState, useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';
import { usePdProductGrade } from '@/regionAPI/pd/pd_product_grade/queries';
import { formatDate } from '../../../utils/formatDate';
import type { StockRepairItem } from '@/regionAPI/st/st_stock_repair/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import {
  buildRepairFilterOptions,
  computeRepairHistoryTotals,
  computeRepairItemTotals,
  defaultRepairHistoryFilters,
  filterRepairHistoryItems,
  REPAIR_STATUS_OPTIONS,
  type RepairHistoryFilters,
} from '@/regionAPI/st/st_stock_repair/utils/repairHistoryUtils';
import RepairViewModal from '../components/modals/RepairViewModal';
import RepairCancelModal from '../components/modals/RepairCancelModal';

const getBadgeStatus = (status: string) => {
  if (status === 'completed' || status === 'recorded') return 'completed';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

const statusBadge = (status: string) => <StatusBadge status={getBadgeStatus(status)} />;

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 });

const ALL_COLUMN_KEYS = [
  'job_no',
  'record_date',
  'chassis_no',
  'brand',
  'model_name',
  'model_desc',
  'vehicle_grade',
  'before_vat',
  'total',
  'status',
  'tools',
];

const DEFAULT_VISIBLE_KEYS = [
  'job_no',
  'record_date',
  'chassis_no',
  'brand',
  'model_name',
  'model_desc',
  'vehicle_grade',
  'before_vat',
  'total',
  'status',
  'tools',
];

const RepairHistoryPage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const { allItems, requestCancel, deleteItem, fetchItems } = useStStockRepair();
  const { filterByBranch } = useStockBranchScope();
  const { data: masterGrades = [] } = usePdProductGrade();

  const account = auth?.account;
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';

  const rememberPreferences = useRememberPreference('stock.repair.history.remember');

  const [filters, setFilters, resetFilters] = useLocalStorageState<RepairHistoryFilters>(
    'stock.repair.history.filters',
    defaultRepairHistoryFilters(),
    { enabled: rememberPreferences.enabled },
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [itemToVoid, setItemToVoid] = useState<StockRepairItem | null>(null);
  const [viewItem, setViewItem] = useState<StockRepairItem | null>(null);

  const sourceItems = allItems;

  const scopedItems = useMemo(() => filterByBranch(sourceItems), [sourceItems, filterByBranch]);

  const filterOptions = useMemo(
    () => buildRepairFilterOptions(scopedItems, masterGrades),
    [scopedItems, masterGrades],
  );

  const finalFilteredItems = useMemo(
    () => filterRepairHistoryItems(scopedItems, filters),
    [scopedItems, filters],
  );

  const totals = useMemo(
    () => computeRepairHistoryTotals(finalFilteredItems),
    [finalFilteredItems],
  );

  const paginatedItems = finalFilteredItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const handleFilterChange = useCallback((changes: Partial<RepairHistoryFilters>) => {
    setFilters((prev) => ({ ...prev, ...changes }));
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    resetFilters();
    setCurrentPage(1);
  }, [resetFilters]);

  const handleRefresh = useCallback(() => {
    fetchItems(undefined, 1, 1000);
  }, [fetchItems]);

  const checkboxSections = useMemo(
    () => [
      {
        key: 'statuses',
        label: 'สถานะ',
        options: REPAIR_STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
        selected: filters.statuses,
        onChange: (statuses: string[]) => handleFilterChange({ statuses }),
        alwaysShow: true,
      },
      {
        key: 'grades',
        label: 'เกรดขาออก',
        options: filterOptions.gradeOptions,
        selected: filters.grades,
        onChange: (grades: string[]) => handleFilterChange({ grades }),
        alwaysShow: true,
      },
      {
        key: 'brands',
        label: 'ยี่ห้อ',
        options: filterOptions.brandOptions,
        selected: filters.brands,
        onChange: (brands: string[]) => handleFilterChange({ brands }),
        alwaysShow: true,
      },
      {
        key: 'models',
        label: 'รุ่นสินค้าย่อย',
        options: filterOptions.modelOptions,
        selected: filters.models,
        onChange: (models: string[]) => handleFilterChange({ models }),
        alwaysShow: true,
      },
      {
        key: 'subModels',
        label: 'รุ่นสินค้าย่อย',
        options: filterOptions.subModelOptions,
        selected: filters.subModels,
        onChange: (subModels: string[]) => handleFilterChange({ subModels }),
        alwaysShow: true,
      },
    ],
    [filters, filterOptions, handleFilterChange],
  );

  const handleEdit = useCallback((row: StockRepairItem) => {
    navigate('/stock/repair', { state: { editItem: row } });
  }, [navigate]);

  const handleView = useCallback((item: StockRepairItem) => {
    const fullItem = scopedItems.find((i) => i.id === item.id) || item;
    setViewItem(fullItem);
  }, [scopedItems]);

  const handleCancelClick = useCallback((e: React.MouseEvent, item: StockRepairItem) => {
    e.stopPropagation();

    if (item.current_status === 'cancelled') {
      Alert.confirm('ลบรายการถาวร?', 'คุณต้องการลบรายการที่ยกเลิกแล้วออกจากระบบ?').then((r) => {
        if (r.isConfirmed) deleteItem(item.id);
      });
      return;
    }

    setItemToVoid(item);
    setVoidModalOpen(true);
  }, [deleteItem]);

  const columnDefs = useMemo(
    () => [
      {
        key: 'job_no',
        header: 'เลขที่บันทึกต้นทุนค่าซ่อม',
        render: (item: StockRepairItem) => (
          <BodyText
            as="span"
            className={`text-sm font-medium tracking-tight whitespace-nowrap ${item.current_status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}
          >
            {item.job_no}
          </BodyText>
        ),
      },
      {
        key: 'record_date',
        header: 'วันที่บันทึก',
        render: (item: StockRepairItem) => (
          <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">
            {formatDate(item.record_date)}
          </BodyText>
        ),
      },
      {
        key: 'chassis_no',
        header: 'หมายเลขตัวถัง',
        render: (item: StockRepairItem) => (
          <BodyText as="span" className="text-sm font-medium text-gray-600 tracking-tight whitespace-nowrap">
            {item.chassis_no}
          </BodyText>
        ),
      },
      {
        key: 'brand',
        header: 'ยี่ห้อ',
        render: (item: StockRepairItem) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">{item.brand || '-'}</BodyText>
        ),
      },
      {
        key: 'model_name',
        header: 'รุ่นสินค้าย่อย',
        render: (item: StockRepairItem) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">{item.model_name || '-'}</BodyText>
        ),
      },
      {
        key: 'model_desc',
        header: 'รุ่นสินค้าย่อย',
        render: (item: StockRepairItem) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">{item.model_desc || '-'}</BodyText>
        ),
      },
      {
        key: 'vehicle_grade',
        header: 'เกรด',
        render: (item: StockRepairItem) => (
          <BodyText as="span" className="text-sm font-semibold text-gray-800 whitespace-nowrap">
            {item.vehicle_grade || '-'}
          </BodyText>
        ),
      },
      {
        key: 'before_vat',
        header: 'ราคา (ก่อนภาษี)',
        render: (item: StockRepairItem) => (
          <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap tabular-nums">
            {fmt(computeRepairItemTotals(item).beforeVat)}
          </BodyText>
        ),
      },
      {
        key: 'total',
        header: 'ยอดรวมสุทธิ',
        render: (item: StockRepairItem) => (
          <BodyText as="span" className="text-sm font-semibold text-primary-600 whitespace-nowrap bg-primary-50 px-2.5 py-1 rounded-lg tabular-nums">
            {fmt(computeRepairItemTotals(item).total)}
          </BodyText>
        ),
      },
      {
        key: 'status',
        header: 'สถานะ',
        render: (item: StockRepairItem) => statusBadge(item.current_status),
      },
      {
        key: 'tools',
        header: 'เครื่องมือ',
        render: (item: StockRepairItem) => (
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleView(item);
              }}
              className="w-9 h-9 rounded-lg flex items-center justify-center border bg-slate-800 border-slate-800 text-white hover:bg-slate-700 transition-all"
              title="ดูรายละเอียด"
            >
              <TbSearch className="w-4 h-4" />
            </button>
            {item.current_status !== 'cancelled' && (
              <button
                type="button"
                onClick={(e) => handleCancelClick(e, item)}
                className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200 bg-white text-slate-400 hover:border-rose-300 hover:text-rose-500 transition-all"
                title="ยกเลิกรายการ"
              >
                <TbBan className="w-4 h-4" />
              </button>
            )}
          </div>
        ),
      },
    ],
    [handleView, handleCancelClick],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: ALL_COLUMN_KEYS,
      defaultVisibleKeys: DEFAULT_VISIBLE_KEYS,
      storageKey: 'stock.repair.history.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  return (
    <div className="space-y-4 p-6 md:p-8 relative min-h-0 bg-white">
      <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="shrink-0 min-w-0">
          <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">
            ประวัติต้นทุนค่าซ่อมรถ
          </SectionTitle>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            {finalFilteredItems.length.toLocaleString('th-TH')} รายการ ? ยอดสุทธิ {fmt(totals.total)} บาท
          </BodyText>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
          <StockFilterPanel
            variant="inline"
            showDateInToolbar
            dropdownId="repair-history-filter-dropdown"
            searchTerm={filters.searchTerm}
            onSearchChange={(v) => handleFilterChange({ searchTerm: v })}
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            onDateFromChange={(v) => handleFilterChange({ dateFrom: v })}
            onDateToChange={(v) => handleFilterChange({ dateTo: v })}
            onReset={handleResetFilters}
            searchPlaceholder="ค้นหาเลขที่บันทึก, เลขตัวถัง, ยี่ห้อ..."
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
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition shrink-0 h-[38px]"
          >
            <TbRefresh className="h-4 w-4" />
            รีเฟรช
          </button>
        </div>
      </header>

      <section aria-labelledby="stock-repair-summary-heading" className="space-y-4">
        <SectionTitle as="h2" id="stock-repair-summary-heading" className="sr-only">
          Stock repair summary
        </SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div
            onClick={() => handleFilterChange({ statuses: [] })}
            className={`cursor-pointer transition-all ${filters.statuses.length === 0 ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
          >
            <MetricCard
              icon={<TbHistory size={20} />}
              title="งานซ่อมทั้งหมด"
              value={`${finalFilteredItems.length} รายการ`}
              trend="ตามตัวกรองที่เลือก"
              trendUp
            />
          </div>
          <MetricCard
            icon={<TbCurrencyBaht size={20} />}
            title="ยอดก่อน VAT"
            value={`${fmt(totals.beforeVat)} บาท`}
            trend="ต้นทุนอะไหล่/งานซ่อมก่อนภาษี"
            trendUp={false}
          />
          <MetricCard
            icon={<TbFileCheck size={20} />}
            title="ยอดรวม VAT"
            value={`${fmt(totals.vat)} บาท`}
            trend="ภาษีมูลค่าเพิ่มรวม"
            trendUp={false}
          />
          <MetricCard
            icon={<TbTools size={20} />}
            title="ยอดรวมสุทธิ"
            value={`${fmt(totals.total)} บาท`}
            trend="รวม VAT แล้ว"
            trendUp
          />
        </div>
      </section>

      <StockHistoryTable
        title="ประวัติงานซ่อมและเบิกอะไหล่"
        subtitle={`${finalFilteredItems.length} รายการ`}
        icon={TbTools}
        data={paginatedItems}
        visibleColumns={visibleColumns}
        onColumnOrderChange={handleColumnOrderChange}
        onRowClick={handleView}
        rowClassName={(item: StockRepairItem) =>
          item.current_status === 'cancelled' ? 'bg-red-50/20 opacity-70 grayscale-[0.2]' : ''
        }
        pagination={{
          currentPage,
          totalItems: finalFilteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (s) => {
            setPageSize(s);
            setCurrentPage(1);
          },
        }}
      />

      <RepairViewModal
        open={!!viewItem}
        item={viewItem}
        onClose={() => setViewItem(null)}
        onEdit={handleEdit}
      />

      <RepairCancelModal
        open={voidModalOpen}
        onClose={() => setVoidModalOpen(false)}
        onConfirm={(reason) => {
          if (itemToVoid) {
            requestCancel(itemToVoid.id, reason);
            setVoidModalOpen(false);
            setItemToVoid(null);
            Alert.success('ยกเลิกรายการสำเร็จ');
          }
        }}
        item={itemToVoid}
        requestedBy={userName}
        voidDate={new Date().toISOString()}
      />
    </div>
  );
};

export default RepairHistoryPage;

