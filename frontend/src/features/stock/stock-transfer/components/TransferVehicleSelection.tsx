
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
  transfer_status?: string;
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
  return (
    <div className="h-full flex flex-col gap-4">
      <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden group/top shadow-sm">
        <div className="bg-gray-950 px-10 py-6 flex items-center justify-between shrink-0 border-b-2 border-orange-500">
          <div className="flex items-center gap-4 text-white">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
              <TbBuildingWarehouse size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-xl tracking-tight uppercase">
                {sourceTitle}
              </h4>
              <p className="text-sm font-semibold text-orange-500 mt-0.5 uppercase tracking-widest leading-none">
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
                className="bg-gray-900 border border-gray-800 rounded-full px-6 py-2.5 text-sm font-semibold text-white placeholder:text-gray-600 outline-none focus:border-orange-500 w-64"
              />
              <FaMagnifyingGlass className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within/search:text-orange-500" />
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-sm border-collapse min-w-[1300px]">
            <thead className="sticky top-0 z-20 bg-gray-50 border-b-2 border-orange-500">
              <tr className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-100">
                <th className="px-6 py-5 w-12">
                  <div className="flex items-center justify-center">
                    <div
                      onClick={() => {
                        const allIds = sourceVehicles.filter(v => v.transfer_status !== 'Pending' && v.transfer_status !== 'รอโอนย้าย').map(v => v.id);
                        if (selectedSourceIds.size === allIds.length) {
                          allIds.forEach(id => onToggleSource(id));
                        } else {
                          allIds.filter(id => !selectedSourceIds.has(id)).forEach(id => onToggleSource(id));
                        }
                      }}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${sourceVehicles.filter(v => v.transfer_status !== 'Pending' && v.transfer_status !== 'รอโอนย้าย').length > 0 && selectedSourceIds.size === sourceVehicles.filter(v => v.transfer_status !== 'Pending' && v.transfer_status !== 'รอโอนย้าย').length
                        ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200'
                        : 'bg-white border-gray-300 hover:border-orange-400'
                        }`}
                    >
                      {sourceVehicles.filter(v => v.transfer_status !== 'Pending' && v.transfer_status !== 'รอโอนย้าย').length > 0 && selectedSourceIds.size === sourceVehicles.filter(v => v.transfer_status !== 'Pending' && v.transfer_status !== 'รอโอนย้าย').length && <FaCheck size={10} />}
                    </div>
                  </div>
                </th>
                <th className="px-5 py-5">จากคลัง</th>
                <th className="px-5 py-5">ยี่ห้อ</th>
                <th className="px-5 py-5">รุ่นรถ</th>
                <th className="px-5 py-5">สีรถ</th>
                <th className="px-5 py-5">แบบ (TH)</th>
                <th className="px-5 py-5 text-center">ขนาดเครื่อง</th>
                <th className="px-6 py-5">เลขตัวถัง (VIN)</th>
                <th className="px-5 py-5 text-center">ประเภทสินค้า</th>
                <th className="px-8 py-5 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sourceVehicles.length === 0 ? (
                <tr><td colSpan={8} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60">ไม่พบข้อมูลรถในคลังต้นทาง</td></tr>
              ) : sourceVehicles.map((v) => {
                const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
                const isSold = !!v.contract_no; // Requirement #25: เช็ครถที่ขายแล้ว
                const isLocked = isPending || isSold;

                return (
                  <tr key={v.id} onClick={() => !isLocked && onToggleSource(v.id)} className={`group border-b border-gray-50 last:border-0 ${isLocked ? 'bg-gray-50/50 cursor-not-allowed opacity-75' : 'cursor-pointer hover:bg-orange-50/20'} ${selectedSourceIds.has(v.id) ? 'bg-orange-50/50' : ''}`}>
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-center">
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isLocked ? 'bg-gray-100 border-gray-200 cursor-not-allowed' : selectedSourceIds.has(v.id)
                            ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200'
                            : 'bg-white border-gray-200 group-hover:border-orange-300'
                            }`}
                        >
                          {selectedSourceIds.has(v.id) && <FaCheck size={10} />}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-5 text-sm font-semibold text-gray-950 uppercase tracking-widest leading-tight">
                      {(fromWarehouseName || warehouses.find(w => w.id === v.from_warehouse_id)?.warehouse_name) ?? `ID: ${v.from_warehouse_id || '-'}`}
                    </td>
                    <td className="px-5 py-5">
                      <div className="font-semibold text-gray-950 uppercase tracking-tight leading-none text-sm">{v.brand}</div>
                    </td>
                    <td className="px-5 py-5">
                      <div className="text-sm font-bold text-gray-950 mb-0.5">{v.model_desc || v.model_name}</div>
                    </td>
                    <td className="px-5 py-5">
                      <div className="text-sm font-semibold text-gray-950 uppercase tracking-widest">{v.color}</div>
                    </td>
                    <td className="px-5 py-5">
                      <div className="text-sm font-semibold text-orange-950 uppercase tracking-widest">{v.type_code || '-'}</div>
                    </td>
                    <td className="px-5 py-5 text-center font-semibold text-gray-950 tabular-nums text-sm">{v.engine_size || '-'} CC</td>
                    <td className="px-6 py-5 font-semibold text-gray-800 text-sm tracking-tight">{v.chassis_no}</td>
                    <td className="px-5 py-5 text-center">
                      <span className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-widest ${(v.condition || 'รถใหม่') === 'รถใหม่' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-gray-50 text-gray-400 border border-gray-200'}`}>{v.condition || 'รถใหม่'}</span>
                    </td>
                    <td className="px-8 py-5 text-center">
                      {isSold ? (
                        <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-red-50 text-red-600 border border-red-100 uppercase tracking-widest text-nowrap">ขายแล้ว</span>
                      ) : isPending ? (
                        <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-200 uppercase tracking-widest text-nowrap">รอโอนย้าย</span>
                      ) : (
                        <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest text-nowrap">พร้อมขาย</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex items-center justify-center gap-8 py-6 shrink-0">
        <button onClick={onMoveToTarget} disabled={selectedSourceIds.size === 0 || isReadOnly} className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-20 shadow-xl shadow-orange-200/50 border-4 border-white">
          <FaArrowLeft className="-rotate-90 group-hover/btn:-translate-y-1" size={24} />
        </button>
        <button onClick={onMoveToSource} disabled={selectedTargetIds.size === 0 || isReadOnly} className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-gray-950 text-white hover:bg-black disabled:opacity-20 shadow-xl shadow-gray-900/10 border-4 border-white">
          <FaArrowLeft className="rotate-90 group-hover/btn:translate-y-1" size={24} />
        </button>
      </div>
      <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden group/bottom shadow-sm mb-8">
        <div className="bg-orange-500 px-10 py-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 text-white">
            <div className="p-2.5 bg-orange-600/50 border border-white/20 rounded-xl text-white shadow-inner"><TbArrowsTransferDown size={24} /></div>
            <div>
              <h4 className="font-semibold text-xl tracking-tight uppercase">{targetTitle}</h4>
              <p className="text-sm font-semibold text-white mt-0.5 uppercase tracking-widest leading-none">Queue: {targetVehicles.length} Units</p>
            </div>
          </div>
          <span className="text-sm font-semibold bg-white/20 text-white px-5 py-2.5 rounded-full border border-white/30 uppercase tracking-widest leading-none">คิวโอนย้าย</span>
        </div>
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-sm border-collapse min-w-[1300px]">
            <thead className="sticky top-0 z-20 bg-gray-50 border-b-2 border-orange-500">
              <tr className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-100">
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
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${targetVehicles.length > 0 && selectedTargetIds.size === targetVehicles.length
                        ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200'
                        : 'bg-white border-gray-300 hover:border-orange-400'
                        }`}
                    >
                      {targetVehicles.length > 0 && selectedTargetIds.size === targetVehicles.length && <FaCheck size={10} />}
                    </div>
                  </div>
                </th>
                <th className="px-5 py-5">ไปยังคลัง</th>
                <th className="px-5 py-5">ยี่ห้อ</th>
                <th className="px-5 py-5">รุ่น</th>
                <th className="px-5 py-5">สีรถ</th>
                <th className="px-5 py-5">แบบ (TH)</th>
                <th className="px-5 py-5 text-center">ขนาดเครื่อง</th>
                <th className="px-6 py-5">เลขตัวถัง (VIN)</th>
                <th className="px-5 py-5 text-center">ประเภทสินค้า</th>
                <th className="px-8 py-5 text-center w-28">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {targetVehicles.length === 0 ? (
                <tr><td colSpan={9} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60">ยังไม่มีรายการรถที่เลือกเพื่อเตรียมโอนย้าย</td></tr>
              ) : targetVehicles.map((v) => (
                <tr key={v.id} onClick={() => onToggleTarget(v.id)} className={`group cursor-pointer border-b border-orange-50/50 last:border-0 ${selectedTargetIds.has(v.id) ? 'bg-orange-50' : 'hover:bg-orange-50/20'}`}>
                  <td className="px-6 py-5">
                    <div className="flex items-center justify-center">
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selectedTargetIds.has(v.id)
                          ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200'
                          : 'bg-white border-orange-100 group-hover:border-orange-300'
                          }`}
                      >
                        {selectedTargetIds.has(v.id) && <FaCheck size={10} />}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-5 text-sm font-semibold text-orange-600/70 uppercase tracking-widest leading-tight">
                    {(toWarehouseName || warehouses.find(w => w.id === v.to_warehouse_id)?.warehouse_name) ?? `ID: ${v.to_warehouse_id || '-'}`}
                  </td>
                  <td className="px-5 py-5">
                    <div className="font-semibold text-gray-950 uppercase tracking-tight leading-none text-sm">{v.brand}</div>
                  </td>
                  <td className="px-5 py-5">
                    <div className="text-sm font-bold text-gray-950 mb-0.5">{v.model_desc || v.model_name}</div>
                  </td>
                  <td className="px-5 py-5">
                    <div className="text-sm font-semibold text-gray-950 uppercase tracking-widest">{v.color}</div>
                  </td>
                  <td className="px-5 py-5">
                    <div className="text-sm font-semibold text-orange-950 uppercase tracking-widest">{v.type_code || '-'}</div>
                  </td>
                  <td className="px-5 py-5 text-center font-semibold text-gray-950 tabular-nums text-sm">{v.engine_size || '-'} CC</td>
                  <td className="px-6 py-5 font-semibold text-gray-800 text-sm tracking-tight">{v.chassis_no}</td>
                  <td className="px-5 py-5 text-center">
                    <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-orange-500 text-white shadow-sm uppercase tracking-widest">{v.condition || 'รถใหม่'}</span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-orange-50 text-orange-600 border border-orange-100 uppercase tracking-widest text-nowrap">เตรียมโอนย้าย</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-orange-50 px-10 py-6 border-t border-orange-100 flex items-center justify-between shrink-0">
          <span className="text-sm font-semibold text-orange-400 uppercase tracking-widest leading-none">Total selected summary</span>
          <span className="text-xl font-semibold text-orange-600 tracking-tighter uppercase leading-none">{targetVehicles.length} <span className="text-sm tracking-widest ml-1">Units</span></span>
        </div>
      </div>
    </div>
  );
}

export default TransferVehicleSelection;
