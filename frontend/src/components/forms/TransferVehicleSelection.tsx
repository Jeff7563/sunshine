import React, { useState, useMemo } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { TbSearch, TbFileDescription, TbCar, TbCheck, TbCircleDashed, TbBuilding, TbBuildingWarehouse, TbArrowRight } from 'react-icons/tb';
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

  const allVehicles = useMemo(() => {
    return [
      ...targetVehicles.map(v => ({ ...v, _isSelected: true })),
      ...sourceVehicles.map(v => ({ ...v, _isSelected: false }))
    ];
  }, [sourceVehicles, targetVehicles]);

  const displayedVehicles = useMemo(() => {
    let result = allVehicles;
    if (filterMode === 'selected') result = result.filter(v => v._isSelected);
    
    // Sort selected first
    return result.sort((a, b) => {
      if (a._isSelected && !b._isSelected) return -1;
      if (!a._isSelected && b._isSelected) return 1;
      return 0;
    });
  }, [allVehicles, filterMode]);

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
              if (v._isSelected) {
                if (moveItemToSource) moveItemToSource(v.id);
              } else {
                if (moveItemToTarget) moveItemToTarget(v.id);
              }
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all border-2 mx-auto ${
              v._isSelected 
                ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/40 hover:bg-primary-600 hover:border-primary-600' 
                : 'bg-white border-gray-300 text-transparent hover:border-primary-400'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <FaCheck size={12} className={v._isSelected ? 'opacity-100' : 'opacity-0'} />
          </button>
        );
      },
    },
    {
      header: 'จากคลัง',
      render: (v) => (
        <span className="text-[13px] font-medium text-gray-800 leading-tight">
          {(fromWarehouseName || warehouses.find((w: any) => w.id === v.from_warehouse_id)?.warehouse_name) ?? `ID: ${v.from_warehouse_id || '-'}`}
        </span>
      ),
    },
    {
      header: 'ยี่ห้อ',
      render: (v) => (
        <div className="font-semibold text-gray-900 uppercase tracking-tight leading-none text-[13px]">{v.brand}</div>
      ),
    },
    {
      header: 'รุ่น / สีรถ',
      render: (v) => (
        <div>
          <div className="text-[13px] font-medium text-gray-800 mb-0.5">{v.model_desc || v.model_name}</div>
          <div className="text-[11px] font-normal text-gray-500 uppercase tracking-widest">{v.color}</div>
        </div>
      ),
    },
    {
      header: 'แบบ (TH)',
      render: (v) => (
        <div className="text-[13px] font-medium text-primary-600 uppercase tracking-widest">{v.type_code || '-'}</div>
      ),
    },
    {
      header: 'ขนาดเครื่อง',
      align: 'center',
      render: (v) => (
        <span className="font-medium text-gray-500 tabular-nums text-[13px]">{v.engine_size || '-'} CC</span>
      ),
    },
    {
      header: 'เลขตัวถัง (VIN)',
      render: (v) => (
        <span className="font-medium text-gray-900 text-[13px] tracking-tight">{v.chassis_no}</span>
      ),
    },
    {
      header: 'ประเภทสินค้า',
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
      header: 'สถานะ',
      align: 'center',
      render: (v) => {
        if (v._isSelected) {
          return <span className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-primary-500 text-white shadow-sm uppercase tracking-widest text-nowrap">เตรียมโอนย้าย</span>;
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
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row items-center justify-between p-4 gap-4">
        
        {/* Left: Summary Stats */}
        <div className="flex items-center gap-6 px-4">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-gray-500 uppercase tracking-widest mb-1">รถทั้งหมดในคลังต้นทาง</span>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-gray-800 leading-none">{allVehicles.length}</span>
              <span className="text-[13px] font-medium text-gray-500 leading-none pb-0.5">คัน</span>
            </div>
          </div>
          
          <div className="w-px h-10 bg-gray-200"></div>

          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-primary-500 uppercase tracking-widest mb-1">จำนวนที่เลือกเพื่อโอนย้าย</span>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-primary-600 leading-none">{targetVehicles.length}</span>
              <span className="text-[13px] font-medium text-primary-500/70 leading-none pb-0.5">คัน</span>
            </div>
          </div>
        </div>

        {/* Right: Search & Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Tabs */}
          <div className="flex items-center bg-gray-100/80 p-1 rounded-xl">
            <button 
              onClick={() => setFilterMode('all')}
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-all ${filterMode === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              แสดงทั้งหมด
            </button>
            <button 
              onClick={() => setFilterMode('selected')}
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-all flex items-center gap-2 ${filterMode === 'selected' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-primary-600'}`}
            >
              เฉพาะที่เลือก {targetVehicles.length > 0 && <span className="bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full text-[10px] font-semibold">{targetVehicles.length}</span>}
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <TbSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="ค้นหาเลขตัวถัง, รุ่น..." 
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[13px] font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all w-64"
            />
          </div>
        </div>
      </div>

      {/* Main Single Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <DataGrid<T & { _isSelected: boolean }>
          columns={columns}
          data={displayedVehicles}
          emptyMessage={
            <div className="py-16 flex flex-col items-center justify-center text-gray-400">
              <TbCar size={48} className="mb-4 text-gray-200" />
              <p className="text-base font-bold text-gray-500">ไม่พบรายการรถ</p>
              <p className="text-[13px] font-semibold mt-1">
                {filterMode === 'selected' ? 'ยังไม่มีการเลือกรถเพื่อโอนย้าย' : 'ไม่พบข้อมูลในระบบ หรือลองเปลี่ยนคำค้นหา'}
              </p>
            </div>
          }
          rowClassName={(v) => {
            const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
            const isSold = !!v.contract_no;
            if (!v._isSelected && (isPending || isSold)) return 'opacity-50 bg-gray-50/50';
            if (v._isSelected) return 'bg-primary-50/80 hover:bg-primary-100/50 transition-colors cursor-pointer border-l-4 border-primary-500';
            return 'hover:bg-gray-50 cursor-pointer transition-colors border-l-4 border-transparent';
          }}
          onRowClick={(v) => {
            if (isReadOnly) return;
            const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
            const isSold = !!v.contract_no;
            const isLocked = (!v._isSelected && (isPending || isSold));
            if (isLocked) return;
            
            if (v._isSelected) {
              if (moveItemToSource) moveItemToSource(v.id);
            } else {
              if (moveItemToTarget) moveItemToTarget(v.id);
            }
          }}
        />
      </div>

    </div>
  );
}

export default TransferVehicleSelection;
