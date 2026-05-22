
import React, { useState } from 'react';
import { FaArrowLeft, FaCheck } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbArrowsTransferDown } from 'react-icons/tb';
import { DashboardMainTable, StatusBadge } from './';
import type { ColumnDefinition } from './DashboardMainTable';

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
  selectedSourceIds: Set<number>;
  selectedTargetIds: Set<number>;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onToggleSource: (id: number) => void;
  onToggleTarget: (id: number) => void;
  onMoveToTarget: () => void;
  onMoveToSource: () => void;
  warehouses?: any[];
  sourceTitle?: string;
  targetTitle?: string;
  fromWarehouseName?: string;
  toWarehouseName?: string;
  isReadOnly?: boolean;
}

function TransferVehicleSelection<T extends Vehicle>({
  sourceVehicles,
  targetVehicles,
  selectedSourceIds,
  selectedTargetIds,
  searchTerm,
  onSearchChange,
  onToggleSource,
  onToggleTarget,
  onMoveToTarget,
  onMoveToSource,
  warehouses = [],
  sourceTitle = "รถคงเหลือในคลังต้นทาง",
  targetTitle = "รายการที่เลือกเตรียมโอนย้าย",
  fromWarehouseName,
  toWarehouseName,
  isReadOnly = false
}: TransferVehicleSelectionProps<T>) {

  // ─── Select All helpers ───────────────────────────────────────────────────────
  const selectableSourceIds = sourceVehicles
    .filter(v => v.transfer_status !== 'Pending' && v.transfer_status !== 'รอโอนย้าย')
    .map(v => v.id);
  const allSourceSelected =
    selectableSourceIds.length > 0 && selectedSourceIds.size === selectableSourceIds.length;

  const handleSelectAllSource = () => {
    if (allSourceSelected) {
      selectableSourceIds.forEach(id => onToggleSource(id));
    } else {
      selectableSourceIds.filter(id => !selectedSourceIds.has(id)).forEach(id => onToggleSource(id));
    }
  };

  const allTargetSelected =
    targetVehicles.length > 0 && selectedTargetIds.size === targetVehicles.length;

  const handleSelectAllTarget = () => {
    if (allTargetSelected) {
      targetVehicles.forEach(v => onToggleTarget(v.id));
    } else {
      targetVehicles.filter(v => !selectedTargetIds.has(v.id)).forEach(v => onToggleTarget(v.id));
    }
  };

  // ─── Shared checkbox renderer helper ─────────────────────────────────────────
  const CheckboxCell = ({ checked, disabled }: { checked: boolean; disabled?: boolean }) => (
    <div className="flex items-center justify-center">
      <div
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
          disabled
            ? 'bg-gray-100 border-gray-200 cursor-not-allowed'
            : checked
            ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200'
            : 'bg-white border-gray-200 group-hover:border-orange-300'
        }`}
      >
        {checked && <FaCheck size={10} />}
      </div>
    </div>
  );

  // ─── Source Table Columns ─────────────────────────────────────────────────────
  const sourceColumns: ColumnDefinition<T>[] = [
    {
      header: (
        <div className="flex items-center justify-center">
          <div
            onClick={e => { e.stopPropagation(); handleSelectAllSource(); }}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${
              allSourceSelected
                ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200'
                : 'bg-white border-gray-300 hover:border-orange-400'
            }`}
          >
            {allSourceSelected && <FaCheck size={10} />}
          </div>
        </div>
      ),
      width: '56px',
      align: 'center',
      render: (v) => {
        const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
        const isSold = !!v.contract_no;
        const isLocked = isPending || isSold;
        return <CheckboxCell checked={selectedSourceIds.has(v.id)} disabled={isLocked} />;
      },
    },
    {
      header: 'จากคลัง',
      render: (v) => (
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest leading-tight">
          {(fromWarehouseName || warehouses.find((w: any) => w.id === v.from_warehouse_id)?.warehouse_name) ?? `ID: ${v.from_warehouse_id || '-'}`}
        </span>
      ),
    },
    {
      header: 'ยี่ห้อ',
      render: (v) => (
        <div className="font-semibold text-gray-950 uppercase tracking-tight leading-none text-sm">{v.brand}</div>
      ),
    },
    {
      header: 'รุ่น / สีรถ',
      render: (v) => (
        <div>
          <div className="text-sm font-bold text-gray-700 mb-0.5">{v.model_desc || v.model_name}</div>
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</div>
        </div>
      ),
    },
    {
      header: 'แบบ (TH)',
      render: (v) => (
        <div className="text-sm font-semibold text-orange-500 uppercase tracking-widest">{v.type_code || '-'}</div>
      ),
    },
    {
      header: 'ขนาดเครื่อง',
      align: 'center',
      render: (v) => (
        <span className="font-semibold text-gray-400 tabular-nums text-sm">{v.engine_size || '-'} CC</span>
      ),
    },
    {
      header: 'เลขตัวถัง (VIN)',
      render: (v) => (
        <span className="font-semibold text-gray-800 text-sm tracking-tight">{v.chassis_no}</span>
      ),
    },
    {
      header: 'ประเภทสินค้า',
      align: 'center',
      render: (v) => (
        <span className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-widest ${
          v.condition === 'รถใหม่'
            ? 'bg-orange-50 text-orange-600 border border-orange-100'
            : 'bg-gray-50 text-gray-400 border border-gray-200'
        }`}>
          {v.condition}
        </span>
      ),
    },
    {
      header: 'สถานะ',
      align: 'center',
      render: (v) => {
        const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
        const isSold = !!v.contract_no;
        return isSold ? (
          <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-red-50 text-red-600 border border-red-100 uppercase tracking-widest text-nowrap">ขายแล้ว</span>
        ) : isPending ? (
          <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-200 uppercase tracking-widest text-nowrap">รอโอนย้าย</span>
        ) : (
          <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest text-nowrap">พร้อมขาย</span>
        );
      },
    },
  ];

  // ─── Target Table Columns ─────────────────────────────────────────────────────
  const targetColumns: ColumnDefinition<T>[] = [
    {
      header: (
        <div className="flex items-center justify-center">
          <div
            onClick={e => { e.stopPropagation(); handleSelectAllTarget(); }}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${
              allTargetSelected
                ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200'
                : 'bg-white border-gray-300 hover:border-orange-400'
            }`}
          >
            {allTargetSelected && <FaCheck size={10} />}
          </div>
        </div>
      ),
      width: '56px',
      align: 'center',
      render: (v) => <CheckboxCell checked={selectedTargetIds.has(v.id)} />,
    },
    {
      header: 'ไปยังคลัง',
      render: (v) => (
        <span className="text-xs font-semibold text-orange-600/70 uppercase tracking-widest leading-tight">
          {(toWarehouseName || warehouses.find((w: any) => w.id === v.to_warehouse_id)?.warehouse_name) ?? `ID: ${v.to_warehouse_id || '-'}`}
        </span>
      ),
    },
    {
      header: 'ยี่ห้อ',
      render: (v) => (
        <div className="font-semibold text-gray-950 uppercase tracking-tight leading-none text-sm">{v.brand}</div>
      ),
    },
    {
      header: 'รุ่น / สีรถ',
      render: (v) => (
        <div>
          <div className="text-sm font-bold text-gray-700 mb-0.5">{v.model_desc || v.model_name}</div>
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</div>
        </div>
      ),
    },
    {
      header: 'แบบ (TH)',
      render: (v) => (
        <div className="text-sm font-semibold text-orange-500 uppercase tracking-widest">{v.type_code || '-'}</div>
      ),
    },
    {
      header: 'ขนาดเครื่อง',
      align: 'center',
      render: (v) => (
        <span className="font-semibold text-gray-400 tabular-nums text-sm">{v.engine_size || '-'} CC</span>
      ),
    },
    {
      header: 'เลขตัวถัง (VIN)',
      render: (v) => (
        <span className="font-semibold text-gray-800 text-sm tracking-tight">{v.chassis_no}</span>
      ),
    },
    {
      header: 'ประเภทสินค้า',
      align: 'center',
      render: (v) => (
        <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-orange-500 text-white shadow-sm uppercase tracking-widest">{v.condition}</span>
      ),
    },
    {
      header: 'สถานะ',
      align: 'center',
      render: () => (
        <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-orange-50 text-orange-600 border border-orange-100 uppercase tracking-widest text-nowrap">เตรียมโอนย้าย</span>
      ),
    },
  ];

  return (
    <div className="h-full flex flex-col gap-4 pt-8 px-2 pb-8">

      {/* ── Top Table: Source ── */}
      <div className="flex-1 min-h-0 overflow-hidden rounded-[2.5rem] border border-gray-100 shadow-sm">
        <DashboardMainTable<T>
          title={sourceTitle}
          subtitle={`Total: ${sourceVehicles.length} Units`}
          icon={TbBuildingWarehouse}
          searchConfig={{
            value: searchTerm,
            onChange: onSearchChange,
            placeholder: 'ค้นหาเลขตัวถัง...',
          }}
          columns={sourceColumns}
          data={sourceVehicles}
          emptyMessage="ไม่พบข้อมูลรถในคลังต้นทาง"
          onRowClick={(v) => {
            if (isReadOnly) return;
            const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
            const isSold = !!v.contract_no;
            if (!isPending && !isSold) onToggleSource(v.id);
          }}
          rowClassName={(v) => {
            const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
            const isSold = !!v.contract_no;
            if (isPending || isSold) return 'opacity-60 cursor-not-allowed';
            if (selectedSourceIds.has(v.id)) return 'bg-orange-50/50';
            return 'cursor-pointer';
          }}
        />
      </div>

      {/* ── Transfer Arrows ── */}
      <div className="flex items-center justify-center gap-8 py-2 shrink-0">
        <button
          onClick={onMoveToTarget}
          disabled={selectedSourceIds.size === 0 || isReadOnly}
          className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-20 shadow-xl shadow-orange-200/50 border-4 border-white transition-all"
        >
          <FaArrowLeft className="-rotate-90 group-hover/btn:-translate-y-1 transition-transform" size={24} />
        </button>
        <button
          onClick={onMoveToSource}
          disabled={selectedTargetIds.size === 0 || isReadOnly}
          className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-gray-950 text-white hover:bg-black disabled:opacity-20 shadow-xl shadow-gray-900/10 border-4 border-white transition-all"
        >
          <FaArrowLeft className="rotate-90 group-hover/btn:translate-y-1 transition-transform" size={24} />
        </button>
      </div>

      {/* ── Bottom Table: Target ── */}
      <div className="flex-1 min-h-0 overflow-hidden rounded-[2.5rem] border border-gray-100 shadow-sm mb-8">
        <DashboardMainTable<T>
          title={targetTitle}
          subtitle={`Queue: ${targetVehicles.length} Units`}
          icon={TbArrowsTransferDown}
          headerActions={
            <span className="text-xs font-semibold bg-white/20 text-white px-4 py-2 rounded-full border border-white/30 uppercase tracking-widest leading-none">
              คิวโอนย้าย
            </span>
          }
          columns={targetColumns}
          data={targetVehicles}
          emptyMessage="ยังไม่มีรายการรถที่เลือกเพื่อเตรียมโอนย้าย"
          onRowClick={(v) => {
            if (!isReadOnly) onToggleTarget(v.id);
          }}
          rowClassName={(v) =>
            selectedTargetIds.has(v.id) ? 'bg-orange-50 cursor-pointer' : 'hover:bg-orange-50/20 cursor-pointer'
          }
          footer={
            <div className="bg-orange-50 px-10 py-4 border-t border-orange-100 flex items-center justify-between">
              <span className="text-sm font-semibold text-orange-400 uppercase tracking-widest leading-none">Total selected summary</span>
              <span className="text-xl font-semibold text-orange-600 tracking-tighter uppercase leading-none">
                {targetVehicles.length} <span className="text-sm tracking-widest ml-1">Units</span>
              </span>
            </div>
          }
        />
      </div>
    </div>
  );
}

export default TransferVehicleSelection;
