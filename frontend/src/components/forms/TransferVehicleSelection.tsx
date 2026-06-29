import { useState, useMemo, useRef, useEffect } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { TbSearch, TbCar, TbCircleDashed, TbColumns } from 'react-icons/tb';
import { DataGrid } from '../data-display';
import type { DataGridColumn } from '../data-display/DataGrid';

interface Vehicle {
  id: number;
  chassis_no: string;
  brand: string;
  model_desc?: string;
  model_name?: string;
  color: string;
  type_code?: string;
  engine_size?: string;
  condition: string;
  transfer_status?: string;
  from_warehouse_id?: number;
  to_warehouse_id?: number;
  contract_no?: string;
  [key: string]: any;
}

interface TransferVehicleSelectionProps<T extends Vehicle> {
  sourceVehicles: T[];
  targetVehicles: T[];
  searchTerm: string;
  onSearchChange: (value: string) => void;
  moveItemToTarget?: (id: number) => void;
  moveItemToSource?: (id: number) => void;
  warehouses?: any[];
  fromWarehouseName?: string;
  toWarehouseName?: string;
  fromBranchName?: string;
  toBranchName?: string;
  isReadOnly?: boolean;
}

function TransferVehicleSelection<T extends Vehicle>({
  sourceVehicles,
  targetVehicles,
  searchTerm,
  onSearchChange,
  moveItemToTarget,
  moveItemToSource,
  warehouses = [],
  fromWarehouseName,
  toWarehouseName,
  fromBranchName,
  toBranchName,
  isReadOnly = false
}: TransferVehicleSelectionProps<T>) {

  const [filterMode, setFilterMode] = useState<'all' | 'selected'>('all');
  const [showColPicker, setShowColPicker] = useState(false);
  const [visibleCols, setVisibleCols] = useState<Set<string>>(new Set(['select', 'warehouse', 'brand', 'model', 'type', 'cc', 'chassis', 'condition', 'status']));
  const colPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (colPickerRef.current && !colPickerRef.current.contains(event.target as Node)) {
        setShowColPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allVehicles = targetVehicles.map(v => ({ ...v, _isSelected: true }));

  const displayedVehicles = useMemo(() => {
    return allVehicles;
  }, [allVehicles]);

  const columns: DataGridColumn<T & { _isSelected: boolean }>[] = [
    {
      header: <span className="text-gray-400 font-bold uppercase tracking-widest text-[11px]">เลือก</span>,
      width: '60px',
      align: 'center',
      render: (v) => {
        const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
        const isSold = !!v.contract_no;
        const isLocked = (!v._isSelected && (isPending || isSold));

        if (isLocked) {
          return (
            <div className="flex justify-center">
              <TbCircleDashed size={24} className="text-gray-300" />
            </div>
          );
        }

        return (
          <button
            type="button"
            disabled={isReadOnly}
            onClick={(e) => {
              e.stopPropagation();
              if (moveItemToSource) moveItemToSource(v.id);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center transition-all mx-auto bg-primary-500 text-white hover:bg-red-500 hover:rotate-90 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <FaCheck size={12} />
          </button>
        );
      },
    },
    {
      key: 'from_warehouse_id',
      header: 'คลังปัจจุบัน',
      render: (v) => {
        const wId = (v as any).warehouse_id || v.from_warehouse_id;
        const wName = warehouses?.find((w: any) => w.id === wId)?.warehouse_name;
        return (
          <span className="text-[13px] font-medium text-gray-800 leading-tight">
            {wName || fromWarehouseName || `ID: ${wId || '-'}`}
          </span>
        );
      },
    },
    {
      key: 'brand',
      header: 'ยี่ห้อ',
      render: (v) => (
        <div className="font-semibold text-gray-900 uppercase tracking-tight leading-none text-[13px]">{v.brand}</div>
      ),
    },
    {
      key: 'model_name',
      header: 'รุ่น',
      render: (v) => (
        <div>
          <div className="text-[13px] font-medium text-gray-800 mb-0.5">{v.model_desc || v.model_name}</div>
          <div className="text-[11px] font-normal text-gray-500 uppercase tracking-widest">{v.color}</div>
        </div>
      ),
    },
    {
      key: 'type_code',
      header: 'แบบ',
      render: (v) => (
        <div className="text-[13px] font-medium text-primary-600 uppercase tracking-widest">{v.type_code || '-'}</div>
      ),
    },
    {
      key: 'engine_size',
      header: 'CC',
      align: 'center',
      render: (v) => (
        <span className="font-medium text-gray-500 tabular-nums text-[13px]">{v.engine_size || '-'} CC</span>
      ),
    },
    {
      key: 'chassis_no',
      header: 'เลขตัวถัง',
      render: (v) => (
        <span className="font-medium text-gray-900 text-[13px] tracking-tight">{v.chassis_no}</span>
      ),
    },
    {
      key: 'condition',
      header: 'กลุ่มสินค้า',
      align: 'center',
      render: (v) => (
        <span className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-widest ${
          v.condition === 'รถใหม่'
            ? 'bg-amber-50 text-amber-600 border border-amber-100'
            : 'bg-gray-50 text-gray-500 border border-gray-200'
        }`}>
          {v.condition}
        </span>
      ),
    },
    {
      key: 'transfer_status',
      header: 'สถานะโอนย้าย',
      align: 'center',
      render: (v) => {
        if (v._isSelected) {
          return <span className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-primary-500 text-primary-text shadow-sm uppercase tracking-widest text-nowrap">เตรียมโอนย้าย</span>;
        }

        const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
        const isSold = !!v.contract_no;
        
        if (isSold) {
          return <span className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-red-50 text-red-600 border border-red-100 uppercase tracking-widest text-nowrap">ขายแล้ว</span>;
        }
        if (isPending) {
          return <span className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase tracking-widest text-nowrap">รอโอนย้าย</span>;
        }
        
        return <span className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-primary-50 text-primary-600 border border-primary-100 uppercase tracking-widest text-nowrap">พร้อมขาย</span>;
      },
    },
  ];

  const colKeys = ['select', 'warehouse', 'brand', 'model', 'type', 'cc', 'chassis', 'condition', 'status'];
  const colLabels = ['เลือก', 'ย้ายจากคลัง', 'ยี่ห้อ', 'รุ่น', 'แบบ', 'CC', 'เลขตัวถัง', 'กลุ่มสินค้า', 'สถานะโอนย้าย'];

  const displayedColumns = columns.filter((_, idx) => visibleCols.has(colKeys[idx]));

  return (
    <div className="w-full flex flex-col gap-6 pt-6 px-2 pb-10">
      
      {/* Branch / Warehouse Route Banner */}
      {(fromBranchName || fromWarehouseName || toBranchName || toWarehouseName) && (
        <div className="bg-primary-50/50 border border-primary-100/50 rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4 text-[13px] font-medium shadow-sm mb-2">
          <div className="flex items-center gap-2.5 text-gray-800">
            <span className="bg-white text-primary-600 border border-primary-200 px-3 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-widest shadow-sm">ต้นทาง</span>
            {fromBranchName && <span>สาขา: <span className="text-primary-700 font-semibold">{fromBranchName}</span></span>}
            {(fromBranchName && fromWarehouseName) && <span className="text-gray-300">|</span>}
            {fromWarehouseName && <span>คลังส่งออก: <span className="text-primary-700 font-semibold">{fromWarehouseName}</span></span>}
          </div>
          
          <div className="hidden md:flex flex-1 items-center justify-center">
            <div className="w-full max-w-[100px] h-px bg-gradient-to-r from-transparent via-primary-300 to-transparent"></div>
            <div className="text-primary-400 mx-2 text-[10px] uppercase tracking-widest font-semibold">To</div>
            <div className="w-full max-w-[100px] h-px bg-gradient-to-r from-transparent via-primary-300 to-transparent"></div>
          </div>

          <div className="flex items-center gap-2.5 text-gray-800">
            <span className="bg-white text-primary-600 border border-primary-200 px-3 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-widest shadow-sm">ปลายทาง</span>
            {toBranchName && <span>สาขา: <span className="text-primary-700 font-semibold">{toBranchName}</span></span>}
            {(toBranchName && toWarehouseName) && <span className="text-gray-300">|</span>}
            {toWarehouseName && <span>คลังรับรถ: <span className="text-primary-700 font-semibold">{toWarehouseName}</span></span>}
          </div>
        </div>
      )}

      {/* Top Action Bar & Summary */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between p-4 gap-4">
        
        {/* Left: Summary Stats */}
        <div className="flex items-center gap-6 px-4">
          {/* Search */}
          <div className="relative">
            <TbSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="ค้นหาเลขตัวถัง, รุ่น..." 
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[13px] font-normal focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all w-64"
            />
          </div>
        </div>
      </div>

      {/* Main Single Table */}
      <div className="flex justify-end mb-2">
        <div className="relative" ref={colPickerRef}>
          <button 
            type="button"
            onClick={() => setShowColPicker(!showColPicker)}
            className="px-4 py-2 border border-gray-200 text-gray-700 bg-white rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all focus:ring-2 focus:ring-primary-500/20 font-semibold text-[13px] flex items-center gap-2 shadow-sm"
            title="เลือกคอลัมน์"
          >
            <TbColumns size={16} /> เลือกคอลัมน์
          </button>
          {showColPicker && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 z-50 py-2">
              <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 mb-2">แสดงคอลัมน์</div>
              {colKeys.map((k, idx) => (
                <label key={k} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer text-[13px] text-gray-700">
                  <input 
                    type="checkbox" 
                    checked={visibleCols.has(k)}
                    disabled={k === 'select' || k === 'chassis'} 
                    onChange={(e) => {
                      const next = new Set(visibleCols);
                      if (e.target.checked) next.add(k);
                      else next.delete(k);
                      setVisibleCols(next);
                    }}
                    className="rounded text-primary-500 focus:ring-primary-500 border-gray-300 disabled:opacity-50"
                  />
                  {colLabels[idx]}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden min-h-[400px]">
        <DataGrid<T & { _isSelected: boolean }>
          columns={displayedColumns}
          data={displayedVehicles}
          pagination={true}
          pageSize={15}
          emptyMessage={
            <div className="py-16 flex flex-col items-center justify-center text-gray-400">
              <TbCar size={48} className="mb-4 text-gray-200" />
              <p className="text-base font-bold text-gray-500">ไม่พบรายการรถ</p>
              <p className="text-[13px] font-semibold mt-1">
                {filterMode === 'selected' ? 'ยังไม่มีการเลือกรถเพื่อโอนย้าย' : 'ไม่พบข้อมูลในระบบ หรือลองเปลี่ยนคำค้นหา'}
              </p>
            </div>
          }
          rowClassName={(v) => 'hover:bg-gray-50 cursor-pointer transition-colors border-l-4 border-transparent bg-white'}
          onRowClick={(v) => {
            if (isReadOnly) return;
            if (moveItemToSource) moveItemToSource(v.id);
          }}
        />
      </div>

    </div>
  );
}

export default TransferVehicleSelection;
