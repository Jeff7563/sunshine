import { useEffect, useState, useMemo } from 'react';
import { DataGrid } from '@/components';
import { TbDashboard, TbBuildingWarehouse, TbCar, TbSearch } from 'react-icons/tb';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/useSetupWarehouse';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/queries';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/queries';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/queries';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';

const DASHBOARD_ALL_COLUMN_KEYS = ['chassis_no', 'branch_name', 'warehouse_name', 'brand', 'model_name', 'color', 'condition'];
const DASHBOARD_DEFAULT_VISIBLE_KEYS = [...DASHBOARD_ALL_COLUMN_KEYS];

const TransferDashboardTab = () => {
  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const { data: stockBalances, loadData: fetchStock, loading: _loading } = useStVehicleStockBalance();
  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();
  const { data: colors } = usePdProductColor();

  const [selectedBranchId, setSelectedBranchId] = useState<number | 'all'>('all');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStock();
  }, [fetchStock]);

  const activeBranches = branches.filter(b => b.is_active);
  const selectedBranchCode = selectedBranchId !== 'all' ? branches.find(b => String(b.og_branch_id) === String(selectedBranchId))?.og_branch_code : undefined;
  const branchWarehouses = warehouses.filter(w => 
    w.is_active && (selectedBranchId === 'all' || (w as any).branch_id === selectedBranchId || (w as any).og_branch_id === selectedBranchId || (selectedBranchCode && w.branch_code === selectedBranchCode))
  );

  const dashboardData = useMemo(() => {
    const data = stockBalances.map(s => {
      const brand = brands.find(b => b.id === (s as any).brand_id);
      const model = models.find(m => m.id === (s as any).model_id);
      const color = colors.find(c => c.id === (s as any).color_id);
      const warehouse = warehouses.find(w => Number(w.id) === Number(s.warehouse_id));
      const branch = branches.find(b => Number(b.id) === Number((warehouse as any)?.branch_id || (warehouse as any)?.og_branch_id));

      return {
        id: s.st_vehicle_stock_balance_id,
        branch_id: branch?.id || 0,
        og_branch_name: branch?.og_branch_name || 'ไม่ระบุสาขา',
        warehouse_id: warehouse?.id || 0,
        warehouse_name: warehouse?.warehouse_name || 'ไม่ระบุคลัง',
        brand: brand?.name || 'Unknown',
        model_name: model?.name || 'Unknown',
        color: color?.name || '-',
        type_code: (s as any).type_code || '-',
        engine_size: String((s as any).engine_size || '-'),
        chassis_no: s.chassis_number || 'N/A',
        condition: (s as any).condition || 'รถใหม่',
        quantity: s.quantity || 0
      };
    }).filter(s => s.quantity > 0);

    let filtered = data;

    if (selectedBranchId !== 'all') {
      filtered = filtered.filter(s => Number(s.branch_id) === Number(selectedBranchId));
    }
    
    if (selectedWarehouseId !== 'all') {
      filtered = filtered.filter(s => Number(s.warehouse_id) === Number(selectedWarehouseId));
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(s => 
        s.chassis_no.toLowerCase().includes(q) || 
        s.brand.toLowerCase().includes(q) ||
        s.model_name.toLowerCase().includes(q)
      );
    }

    return filtered;
  }, [stockBalances, brands, models, colors, warehouses, branches, selectedBranchId, selectedWarehouseId, searchTerm]);

  const columnDefs = useMemo(
    () => [
      {
        key: 'chassis_no',
        header: 'เลขตัวถัง',
        render: (row: (typeof dashboardData)[number]) => <span className="font-mono font-bold text-slate-800">{row.chassis_no}</span>,
      },
      { key: 'branch_name', header: 'สาขา', render: (row: (typeof dashboardData)[number]) => row.og_branch_name },
      { key: 'warehouse_name', header: 'คลังสินค้า', render: (row: (typeof dashboardData)[number]) => row.warehouse_name },
      { key: 'brand', header: 'ยี่ห้อ', render: (row: (typeof dashboardData)[number]) => row.brand },
      { key: 'model_name', header: 'รุ่นสินค้าย่อย', render: (row: (typeof dashboardData)[number]) => row.model_name },
      { key: 'color', header: 'สี', render: (row: (typeof dashboardData)[number]) => row.color },
      {
        key: 'condition',
        header: 'สภาพ',
        render: (row: (typeof dashboardData)[number]) => (
          <span className={`px-2 py-1 rounded text-xs font-semibold ${row.condition === 'รถใหม่' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-600'}`}>
            {row.condition}
          </span>
        ),
      },
    ],
    [],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: DASHBOARD_ALL_COLUMN_KEYS,
      defaultVisibleKeys: DASHBOARD_DEFAULT_VISIBLE_KEYS,
      storageKey: 'stock.transfer.dashboardTab.columns',
    },
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-transparent">
      <div className="p-6 space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">สาขา</label>
              <select
                value={selectedBranchId}
                onChange={(e) => {
                  setSelectedBranchId(e.target.value === 'all' ? 'all' : Number(e.target.value));
                  setSelectedWarehouseId('all'); // reset warehouse
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 outline-none"
              >
                <option value="all">-- ทุกสาขา --</option>
                {activeBranches.map(b => (
                  <option key={b.id} value={b.id}>{b.og_branch_name}</option>
                ))}
              </select>
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">คลังสินค้า</label>
              <select
                value={selectedWarehouseId}
                onChange={(e) => setSelectedWarehouseId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 outline-none"
              >
                <option value="all">-- ทุกคลังสินค้า --</option>
                {branchWarehouses.map(w => (
                  <option key={w.id} value={w.id}>{w.warehouse_name}</option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-w-[250px] relative">
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">ค้นหารถ</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <TbSearch className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="เลขตัวถัง, ยี่ห้อ, รุ่น..."
                  className="bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2.5 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-50 text-primary-500 rounded-full flex items-center justify-center border border-primary-100">
                <TbCar size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">จำนวนรถทั้งหมด (ในเงื่อนไข)</p>
                <p className="text-2xl font-bold text-slate-800">{dashboardData.length} <span className="text-sm font-medium text-slate-500">คัน</span></p>
              </div>
            </div>
            
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center border border-emerald-100">
                <TbBuildingWarehouse size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">คลังสินค้าที่มีรถ</p>
                <p className="text-2xl font-bold text-slate-800">
                  {new Set(dashboardData.map(d => d.warehouse_id)).size} <span className="text-sm font-medium text-slate-500">คลัง</span>
                </p>
              </div>
            </div>
            
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center border border-blue-100">
                <TbDashboard size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">สาขาที่มีรถ</p>
                <p className="text-2xl font-bold text-slate-800">
                  {new Set(dashboardData.map(d => d.branch_id)).size} <span className="text-sm font-medium text-slate-500">สาขา</span>
                </p>
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-end px-4 py-2 border-b border-slate-100">
              <StockColumnPicker {...columnPickerProps} />
            </div>
            <DataGrid
              columns={visibleColumns}
              enableColumnReorder
              onColumnOrderChange={handleColumnOrderChange}
              data={dashboardData}
              emptyMessage={
                <div className="py-12 flex flex-col items-center justify-center text-slate-400">
                  <TbCar size={48} className="mb-4 text-slate-200" />
                  <p className="text-base font-bold text-slate-500">ไม่พบข้อมูลรถในคลัง</p>
                </div>
              }
            />
          </div>
      </div>
    </div>
  );
};

export default TransferDashboardTab;
