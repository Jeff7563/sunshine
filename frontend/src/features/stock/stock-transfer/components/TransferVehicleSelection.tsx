import {
  FaChevronLeft,
  FaChevronRight,
  FaFloppyDisk,
  FaPrint,
  FaXmark,
} from 'react-icons/fa6';
import { TransferVehicleItem } from '../types';

interface TransferVehicleSelectionProps {
  availableVehicles: TransferVehicleItem[];
  selectedVehicles: TransferVehicleItem[];
  selectedSourceIds: Set<number>;
  selectedTargetIds: Set<number>;
  onToggleSource: (id: number) => void;
  onToggleTarget: (id: number) => void;
  onSelectAllSource: (selected: boolean) => void;
  onSelectAllTarget: (selected: boolean) => void;
  onMoveToTarget: () => void;
  onMoveToSource: () => void;
  onBack: () => void;
  onCancel: () => void;
  onPrint: () => void;
  onSubmit: () => void;
  isEditing: boolean;
}

const TransferVehicleSelection = ({
  availableVehicles,
  selectedVehicles,
  selectedSourceIds,
  selectedTargetIds,
  onToggleSource,
  onToggleTarget,
  onSelectAllSource,
  onSelectAllTarget,
  onMoveToTarget,
  onMoveToSource,
  onBack,
  onCancel,
  onPrint,
  onSubmit,
  isEditing,
}: TransferVehicleSelectionProps) => {
  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-start">
        {/* LEFT: Available Vehicles */}
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="bg-accent-50 px-4 py-3 border-b border-accent-100">
            <h4 className="text-sm font-semibold text-accent-700">
              ???????????????????? ({availableVehicles.length} ???)
            </h4>
          </div>
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider sticky top-0">
                <tr>
                  <th className="px-3 py-2 w-8">
                    <input
                      type="checkbox"
                      onChange={(e) => onSelectAllSource(e.target.checked)}
                      className="rounded"
                    />
                  </th>
                  <th className="px-3 py-2 font-semibold">?????????</th>
                  <th className="px-3 py-2 font-semibold">??????</th>
                  <th className="px-3 py-2 font-semibold">????</th>
                  <th className="px-3 py-2 font-semibold">???</th>
                  <th className="px-3 py-2 font-semibold">??</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {availableVehicles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-gray-400">
                      ???????????????????
                    </td>
                  </tr>
                ) : (
                  availableVehicles.map((v) => (
                    <tr
                      key={v.id}
                      className={`hover:bg-accent-50/30 cursor-pointer transition-all ${
                        selectedSourceIds.has(v.id) ? 'bg-accent-50' : ''
                      }`}
                      onClick={() => onToggleSource(v.id)}
                    >
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          checked={selectedSourceIds.has(v.id)}
                          onChange={() => onToggleSource(v.id)}
                          className="rounded"
                        />
                      </td>
                      <td className="px-3 py-2 font-mono font-medium text-gray-900">{v.chassis_no}</td>
                      <td className="px-3 py-2 text-gray-600">{v.brand}</td>
                      <td className="px-3 py-2 text-gray-600">{v.model}</td>
                      <td className="px-3 py-2 text-gray-600">{v.type}</td>
                      <td className="px-3 py-2 text-gray-600">{v.color}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* CENTER: Transfer Buttons */}
        <div className="flex lg:flex-col items-center justify-center gap-2 py-4">
          <button
            onClick={onMoveToTarget}
            disabled={selectedSourceIds.size === 0}
            className="w-10 h-10 rounded-xl bg-gradient-to-r from-accent-400 to-accent-500 text-white flex items-center justify-center shadow-sm hover:opacity-90 disabled:opacity-30 transition-all"
          >
            <FaChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={onMoveToSource}
            disabled={selectedTargetIds.size === 0}
            className="w-10 h-10 rounded-xl bg-gray-200 text-gray-600 flex items-center justify-center hover:bg-gray-300 disabled:opacity-30 transition-all"
          >
            <FaChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* RIGHT: Selected Vehicles */}
        <div className="border border-green-200 rounded-xl overflow-hidden">
          <div className="bg-green-50 px-4 py-3 border-b border-green-100">
            <h4 className="text-sm font-semibold text-green-700">
              ????????????????? ({selectedVehicles.length} ???)
            </h4>
          </div>
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider sticky top-0">
                <tr>
                  <th className="px-3 py-2 w-8">
                    <input
                      type="checkbox"
                      onChange={(e) => onSelectAllTarget(e.target.checked)}
                      className="rounded"
                    />
                  </th>
                  <th className="px-3 py-2 font-semibold">?????????</th>
                  <th className="px-3 py-2 font-semibold">??????</th>
                  <th className="px-3 py-2 font-semibold">????</th>
                  <th className="px-3 py-2 font-semibold">???</th>
                  <th className="px-3 py-2 font-semibold">??</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {selectedVehicles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-gray-400">
                      ?????????????? — ???????????????????????
                    </td>
                  </tr>
                ) : (
                  selectedVehicles.map((v) => (
                    <tr
                      key={v.id}
                      className={`hover:bg-green-50/50 cursor-pointer transition-all ${
                        selectedTargetIds.has(v.id) ? 'bg-green-50' : ''
                      }`}
                      onClick={() => onToggleTarget(v.id)}
                    >
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          checked={selectedTargetIds.has(v.id)}
                          onChange={() => onToggleTarget(v.id)}
                          className="rounded"
                        />
                      </td>
                      <td className="px-3 py-2 font-mono font-medium text-gray-900">{v.chassis_no}</td>
                      <td className="px-3 py-2 text-gray-600">{v.brand}</td>
                      <td className="px-3 py-2 text-gray-600">{v.model}</td>
                      <td className="px-3 py-2 text-gray-600">{v.type}</td>
                      <td className="px-3 py-2 text-gray-600">{v.color}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t pt-6">
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all"
        >
          ? ??????????????????????
        </button>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2"
          >
            <FaXmark className="w-3 h-3" />
            ??????
          </button>
          <button
            onClick={onPrint}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-2"
          >
            <FaPrint className="w-3 h-3" />
            ??????????????
          </button>
          <button
            onClick={onSubmit}
            className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-semibold shadow-md hover:opacity-90 transition-all flex items-center gap-2"
          >
            <FaFloppyDisk className="w-3 h-3" />
            {isEditing ? '????????????' : '????????????'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransferVehicleSelection;
