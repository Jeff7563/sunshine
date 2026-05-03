import React from 'react';
import { FaMagnifyingGlass, FaArrowLeft, FaCheck } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbArrowsTransferDown } from 'react-icons/tb';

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
  from_warehouse_id?: number;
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
  onRemoveSingle?: (id: number) => void;
  warehouses?: any[];
  sourceTitle?: string;
  targetTitle?: string;
}

const TransferVehicleSelection = <T extends Vehicle>({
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
  onRemoveSingle,
  warehouses = [],
  sourceTitle = "รถคงเหลือในคลังต้นทาง",
  targetTitle = "รายการที่เลือกเตรียมโอนย้าย"
}: TransferVehicleSelectionProps<T>) => {
  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden group/top shadow-sm">
        <div className="bg-gray-950 px-10 py-6 flex items-center justify-between shrink-0 border-b-2 border-orange-500">
          <div className="flex items-center gap-4 text-white">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
              <TbBuildingWarehouse size={24} />
            </div>
            <div>
              <h4 className="font-bold text-xl tracking-tight uppercase">
                {sourceTitle}
              </h4>
              <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">
                Total: {sourceVehicles.length} Units
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative group/search">
              <input
                type="text"
                placeholder="ค้นหาเลขตัวถัง..."
                value={searchTerm}
                onChange={e => onSearchChange(e.target.value)}
                className="bg-gray-900 border border-gray-800 rounded-full px-6 py-2.5 text-[13px] font-bold text-white placeholder:text-gray-600 outline-none focus:border-orange-500 w-64"
              />
              <FaMagnifyingGlass className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within/search:text-orange-500" />
            </div>
            <span className="text-[10px] font-bold bg-orange-500/10 text-orange-500 px-5 py-2.5 rounded-full border border-orange-500/20 uppercase tracking-[0.2em] leading-none">V4 LIVE POOL</span>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-sm border-collapse min-w-[1300px]">
            <thead className="sticky top-0 z-20 bg-gray-50 border-b-2 border-orange-500">
              <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                <th className="px-6 py-5 w-12">
                  <div className="flex items-center justify-center">
                    <div 
                      onClick={() => {
                        const allIds = sourceVehicles.map(v => v.id);
                        if (selectedSourceIds.size === sourceVehicles.length) {
                          allIds.forEach(id => onToggleSource(id));
                        } else {
                          allIds.filter(id => !selectedSourceIds.has(id)).forEach(id => onToggleSource(id));
                        }
                      }}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${
                        sourceVehicles.length > 0 && selectedSourceIds.size === sourceVehicles.length
                          ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200' 
                          : 'bg-white border-gray-300 hover:border-orange-400'
                      }`}
                    >
                      {sourceVehicles.length > 0 && selectedSourceIds.size === sourceVehicles.length && <FaCheck size={10} />}
                    </div>
                  </div>
                </th>
                <th className="px-5 py-5">คลังต้นทาง</th>
                <th className="px-5 py-5">รุ่น / ยี่ห้อ</th>
                <th className="px-5 py-5">สเปก / สี</th>
                <th className="px-5 py-5 text-center">CC</th>
                <th className="px-6 py-5">เลขตัวถัง (VIN)</th>
                <th className="px-5 py-5 text-center">สภาพรถ</th>
                <th className="px-8 py-5 text-center">สถานะโอน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sourceVehicles.length === 0 ? (
                <tr><td colSpan={8} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60">ไม่พบข้อมูลรถในคลังต้นทาง</td></tr>
              ) : sourceVehicles.map((v) => (
                <tr key={v.id} onClick={() => onToggleSource(v.id)} className={`group cursor-pointer border-b border-gray-50 last:border-0 ${selectedSourceIds.has(v.id) ? 'bg-orange-50/50' : 'hover:bg-orange-50/20'}`}>
                  <td className="px-6 py-5">
                    <div className="flex items-center justify-center">
                      <div 
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          selectedSourceIds.has(v.id) 
                            ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200' 
                            : 'bg-white border-gray-200 group-hover:border-orange-300'
                        }`}
                      >
                        {selectedSourceIds.has(v.id) && <FaCheck size={10} />}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                    {warehouses.find(w => w.id === v.from_warehouse_id)?.warehouse_name ?? `ID: ${v.from_warehouse_id || '-'}`}
                  </td>
                  <td className="px-5 py-5">
                    <div className="font-bold text-gray-950 uppercase tracking-tight leading-none mb-1">{v.brand}</div>
                    <div className="text-[12px] font-bold text-gray-500">{v.model_desc || v.model_name}</div>
                  </td>
                  <td className="px-5 py-5">
                    <div className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.15em] mb-0.5">{v.type_code || '-'}</div>
                    <div className="text-[14px] font-bold text-gray-600">{v.color}</div>
                  </td>
                  <td className="px-5 py-5 text-center font-bold text-gray-400 tabular-nums">{v.engine_size || '-'} CC</td>
                  <td className="px-6 py-5 font-bold text-gray-800 text-[15px] tracking-tight">{v.chassis_no}</td>
                  <td className="px-5 py-5 text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className={`px-3 py-1.5 rounded-lg text-[13px] font-bold uppercase tracking-widest ${v.condition === 'รถใหม่' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-gray-50 text-gray-400 border border-gray-200'}`}>{v.condition}</span>
                      <span className="px-3 py-1.5 rounded-lg text-[13px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest">พร้อมขาย 1 คัน</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-200" />
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest italic leading-none">Live Pool</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex items-center justify-center gap-8 py-6 shrink-0">
        <button onClick={onMoveToTarget} disabled={selectedSourceIds.size === 0} className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-20 shadow-xl shadow-orange-200/50 border-4 border-white">
          <FaArrowLeft className="-rotate-90 group-hover/btn:-translate-y-1" size={24} />
        </button>
        <button onClick={onMoveToSource} disabled={selectedTargetIds.size === 0} className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-gray-950 text-white hover:bg-black disabled:opacity-20 shadow-xl shadow-gray-900/10 border-4 border-white">
          <FaArrowLeft className="rotate-90 group-hover/btn:translate-y-1" size={24} />
        </button>
      </div>
      <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden group/bottom shadow-sm mb-8">
        <div className="bg-orange-500 px-10 py-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 text-white">
            <div className="p-2.5 bg-orange-600/50 border border-white/20 rounded-xl text-white shadow-inner"><TbArrowsTransferDown size={24} /></div>
            <div>
              <h4 className="font-bold text-xl tracking-tight uppercase">{targetTitle}</h4>
              <p className="text-[10px] font-bold text-white mt-0.5 uppercase tracking-[0.2em] leading-none">Queue: {targetVehicles.length} Units</p>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-white/20 text-white px-5 py-2.5 rounded-full border border-white/30 uppercase tracking-[0.2em] leading-none">คิวโอนย้าย</span>
        </div>
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-sm border-collapse min-w-[1300px]">
            <thead className="sticky top-0 z-20 bg-gray-50 border-b-2 border-orange-500">
              <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                <th className="px-6 py-5 w-12">
                  <div className="flex items-center justify-center">
                    <div 
                      onClick={() => {
                        const allIds = targetVehicles.map(v => v.id);
                        if (selectedTargetIds.size === targetVehicles.length) {
                          allIds.forEach(id => onToggleTarget(id));
                        } else {
                          allIds.filter(id => !selectedTargetIds.has(id)).forEach(id => onToggleTarget(id));
                        }
                      }}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${
                        targetVehicles.length > 0 && selectedTargetIds.size === targetVehicles.length
                          ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200' 
                          : 'bg-white border-gray-300 hover:border-orange-400'
                      }`}
                    >
                      {targetVehicles.length > 0 && selectedTargetIds.size === targetVehicles.length && <FaCheck size={10} />}
                    </div>
                  </div>
                </th>
                <th className="px-5 py-5">คลังเป้าหมาย</th>
                <th className="px-5 py-5">รุ่น / ยี่ห้อ</th>
                <th className="px-5 py-5">สเปก / สี</th>
                <th className="px-5 py-5 text-center">CC</th>
                <th className="px-6 py-5">เลขตัวถัง (VIN)</th>
                <th className="px-5 py-5 text-center">สภาพรถ</th>
                <th className="px-10 py-5 text-center w-24">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {targetVehicles.length === 0 ? (
                <tr><td colSpan={8} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60">ยังไม่มีรายการรถที่เลือกเพื่อเตรียมโอนย้าย</td></tr>
              ) : targetVehicles.map((v) => (
                <tr key={v.id} onClick={() => onToggleTarget(v.id)} className={`group cursor-pointer border-b border-orange-50/50 last:border-0 ${selectedTargetIds.has(v.id) ? 'bg-orange-50' : 'hover:bg-orange-50/20'}`}>
                  <td className="px-6 py-5">
                    <div className="flex items-center justify-center">
                      <div 
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          selectedTargetIds.has(v.id) 
                            ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200' 
                            : 'bg-white border-orange-100 group-hover:border-orange-300'
                        }`}
                      >
                        {selectedTargetIds.has(v.id) && <FaCheck size={10} />}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-5 text-[11px] font-bold text-orange-600/70 uppercase tracking-widest">
                    {warehouses.find(w => w.id === v.from_warehouse_id)?.warehouse_name ?? `ID: ${v.from_warehouse_id || '-'}`}
                  </td>
                  <td className="px-5 py-5">
                    <div className="font-bold text-gray-950 uppercase tracking-tight leading-none mb-1">{v.brand}</div>
                    <div className="text-[12px] font-bold text-gray-500">{v.model_desc || v.model_name}</div>
                  </td>
                  <td className="px-5 py-5">
                    <div className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.15em] mb-0.5">{v.type_code || '-'}</div>
                    <div className="text-[14px] font-bold text-gray-600">{v.color}</div>
                  </td>
                  <td className="px-5 py-5 text-center font-bold text-gray-400 tabular-nums">{v.engine_size || '-'} CC</td>
                  <td className="px-6 py-5 font-bold text-gray-800 text-[15px] tracking-tight">{v.chassis_no}</td>
                  <td className="px-5 py-5 text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="px-3 py-1.5 rounded-lg text-[13px] font-bold bg-orange-500 text-white shadow-sm uppercase tracking-widest">{v.condition}</span>
                      <span className="px-3 py-1.5 rounded-lg text-[13px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest">พร้อมขาย 1 คัน</span>
                    </div>
                  </td>
                  <td className="px-10 py-5 text-center">
                    <button onClick={(e) => { e.stopPropagation(); if (onRemoveSingle) onRemoveSingle(v.id); else onMoveToSource(); }} className="p-2.5 text-gray-300 hover:text-orange-500 hover:bg-orange-50 rounded-xl border border-transparent hover:border-orange-100">
                      <FaArrowLeft size={16} className="rotate-90" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-orange-50 px-10 py-6 border-t border-orange-100 flex items-center justify-between shrink-0">
          <span className="text-[11px] font-bold text-orange-400 uppercase tracking-[0.2em] leading-none">Total selected summary</span>
          <span className="text-[20px] font-bold text-orange-600 tracking-tighter uppercase leading-none">{targetVehicles.length} <span className="text-[12px] tracking-widest ml-1">Units</span></span>
        </div>
      </div>
    </div>
  );
};

export default TransferVehicleSelection;
