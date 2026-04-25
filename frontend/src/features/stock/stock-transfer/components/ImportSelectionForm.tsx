import { FaMagnifyingGlass, FaFloppyDisk, FaXmark } from 'react-icons/fa6';
import { TbPackageImport } from 'react-icons/tb';

interface ImportSelectionFormProps {
  selectedTransfer: any;
  onOpenLookup: () => void;
  onCancel: () => void;
  onImport: () => void;
  hasPending: boolean;
}

const ImportSelectionForm = ({
  selectedTransfer,
  onOpenLookup,
  onCancel,
  onImport,
  hasPending
}: ImportSelectionFormProps) => {
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-50 bg-accent-50/50">
        <h3 className="font-bold text-gray-700 flex items-center gap-2">
          <TbPackageImport className="w-4 h-4 text-accent-500" />เลือกเลขที่โอนที่ต้องการรับเข้า
        </h3>
      </div>
      <div className="p-8 space-y-6">
        {/* Transfer Selection via Lookup */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-600">เลขที่โอนย้าย <span className="text-red-500">*</span></label>
          <div className="flex items-center gap-2 max-w-md">
            <input type="text" readOnly
              value={selectedTransfer ? `${selectedTransfer.transfer_code} — จาก ${selectedTransfer.from_branch_name} → ${selectedTransfer.to_branch_name}` : ''}
              placeholder="-- เลือกเลขที่โอนย้าย --"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all bg-white cursor-pointer"
              onClick={onOpenLookup} />
            <button onClick={onOpenLookup}
              className="bg-accent-500 text-white p-2.5 rounded-xl hover:bg-accent-600 transition-all flex-shrink-0">
              <FaMagnifyingGlass className="w-4 h-4" />
            </button>
          </div>
          {!hasPending && (
            <p className="text-xs text-gray-400">ไม่มีรายการโอนย้ายที่รอรับเข้า</p>
          )}
        </div>

        {/* Selected transfer detail */}
        {selectedTransfer && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-xl">
              <div><p className="text-xs text-gray-400">เลขที่โอน</p><p className="font-bold text-gray-900">{selectedTransfer.transfer_code}</p></div>
              <div><p className="text-xs text-gray-400">วันที่โอน</p><p className="font-medium text-gray-700">{selectedTransfer.transfer_date}</p></div>
              <div><p className="text-xs text-gray-400">จากสาขา/คลัง</p><p className="font-medium text-gray-700">{selectedTransfer.from_branch_name}</p><p className="text-xs text-gray-400">{selectedTransfer.from_warehouse_name}</p></div>
              <div><p className="text-xs text-gray-400">ไปยังสาขา/คลัง</p><p className="font-medium text-gray-700">{selectedTransfer.to_branch_name}</p><p className="text-xs text-gray-400">{selectedTransfer.to_warehouse_name}</p></div>
            </div>

            {/* Vehicles Table */}
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-green-50 px-4 py-3 border-b border-green-100">
                <h4 className="text-sm font-bold text-green-700">รายการรถที่จะรับเข้าสต๊อก ({selectedTransfer.vehicles.length} คัน)</h4>
              </div>
              <div className="max-h-64 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider sticky top-0 shadow-sm">
                    <tr>
                      <th className="px-4 py-3 font-bold">ลำดับ</th>
                      <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                      <th className="px-4 py-3 font-bold">รุ่น</th>
                      <th className="px-4 py-3 font-bold">แบบ</th>
                      <th className="px-4 py-3 font-bold">สี</th>
                      <th className="px-4 py-3 font-bold">CC</th>
                      <th className="px-4 py-3 font-bold">เลขตัวถัง</th>
                      <th className="px-4 py-3 font-bold">เลขเครื่อง</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedTransfer.vehicles.map((v: any, idx: number) => (
                      <tr key={v.id} className="hover:bg-green-50/30 transition-colors">
                        <td className="px-4 py-3 text-gray-500">{idx + 1}</td>
                        <td className="px-4 py-3 text-gray-900 font-medium">{v.brand}</td>
                        <td className="px-4 py-3 text-gray-600">{v.model}</td>
                        <td className="px-4 py-3 text-gray-600">{v.type}</td>
                        <td className="px-4 py-3 text-gray-600">{v.color}</td>
                        <td className="px-4 py-3 text-gray-600">{v.cc}</td>
                        <td className="px-4 py-3 font-mono text-gray-900">{v.chassis_no}</td>
                        <td className="px-4 py-3 font-mono text-gray-600">{v.engine_no}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t pt-6">
          <button onClick={onCancel}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
            <FaXmark className="w-3 h-3" />ยกเลิก
          </button>
          <button onClick={onImport} disabled={!selectedTransfer}
            className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 flex items-center gap-2">
            <FaFloppyDisk className="w-3 h-3" />บันทึกรับเข้าสต๊อก
          </button>
        </div>
      </div>
    </section>
  );
};

export default ImportSelectionForm;
