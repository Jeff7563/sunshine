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
      <div className="p-6 border-b border-gray-50 bg-gray-50/50">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <TbPackageImport className="w-5 h-5 text-accent-500" /> เลือกเลขที่โอนที่ต้องการรับเข้า
        </h3>
      </div>
      <div className="p-8 space-y-6">
        {/* Transfer Selection via Lookup */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-600">เลขที่โอนย้าย <span className="text-red-500">*</span></label>
          <div className="flex items-center gap-2 max-w-lg">
            <input type="text" readOnly
              value={selectedTransfer ? `${selectedTransfer.transfer_code} — จาก ${selectedTransfer.from_branch_name} → ${selectedTransfer.to_branch_name}` : ''}
              placeholder="-- คลิกเพื่อเลือกเลขที่โอนย้าย --"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all bg-white cursor-pointer text-sm font-semibold text-gray-900"
              onClick={onOpenLookup} />
            <button onClick={onOpenLookup}
              className="bg-accent-500 text-white p-3 rounded-xl hover:bg-accent-600 transition-all flex-shrink-0 shadow-sm active:scale-95">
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 bg-gray-50/50 rounded-2xl border border-gray-100">
              <div><p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1 leading-none">เลขที่โอน</p><p className="font-semibold text-accent-700">{selectedTransfer.transfer_code}</p></div>
              <div><p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1 leading-none">วันที่โอน</p><p className="font-semibold text-gray-700">{selectedTransfer.transfer_date}</p></div>
              <div><p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1 leading-none">จากสาขา/คลัง</p><p className="font-semibold text-gray-700">{selectedTransfer.from_branch_name}</p><p className="text-[11px] font-medium text-gray-400 leading-none mt-0.5">{selectedTransfer.from_warehouse_name}</p></div>
              <div><p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1 leading-none">ไปยังสาขา/คลัง</p><p className="font-semibold text-gray-700">{selectedTransfer.to_branch_name}</p><p className="text-[11px] font-medium text-gray-400 leading-none mt-0.5">{selectedTransfer.to_warehouse_name}</p></div>
            </div>

            {/* Vehicles Table */}
            <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-emerald-50 px-6 py-3 border-b border-emerald-100">
                <h4 className="text-[13px] font-semibold text-emerald-700 uppercase tracking-wide">รายการรถในเอกสารสำหรับรับเข้า ({selectedTransfer.vehicles.length} คัน)</h4>
              </div>
              <div className="max-h-64 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-400 text-[11px] uppercase tracking-widest sticky top-0 z-10">
                    <tr>
                      <th className="px-5 py-3 font-semibold">ลำดับ</th>
                      <th className="px-5 py-3 font-semibold">ยี่ห้อ</th>
                      <th className="px-5 py-3 font-semibold">รุ่น</th>
                      <th className="px-5 py-3 font-semibold">แบบ</th>
                      <th className="px-5 py-3 font-semibold">สี</th>
                      <th className="px-5 py-3 font-semibold text-center">CC</th>
                      <th className="px-5 py-3 font-semibold">เลขตัวถัง</th>
                      <th className="px-5 py-3 font-semibold">เลขเครื่อง</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selectedTransfer.vehicles.map((v: any, idx: number) => (
                      <tr key={v.id} className="hover:bg-emerald-50/20 transition-colors">
                        <td className="px-5 py-3 text-gray-300 font-semibold">{idx + 1}</td>
                        <td className="px-5 py-3 text-gray-900 font-semibold uppercase">{v.brand}</td>
                        <td className="px-5 py-3 text-gray-600 font-medium">{v.model}</td>
                        <td className="px-5 py-3 text-gray-400 font-semibold uppercase text-[10px]">{v.type}</td>
                        <td className="px-5 py-3 text-gray-600 font-medium">{v.color}</td>
                        <td className="px-5 py-3 text-center text-gray-400 font-semibold">{v.cc}</td>
                        <td className="px-5 py-3 font-mono font-semibold text-gray-900">{v.chassis_no}</td>
                        <td className="px-5 py-3 font-mono text-gray-500">{v.engine_no}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-8 pb-2">
          <button onClick={onCancel}
            className="px-8 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-all flex items-center gap-2 active:scale-95">
            <FaXmark className="w-3 h-3" /> ยกเลิก
          </button>
          <button onClick={onImport} disabled={!selectedTransfer}
            className="bg-emerald-600 text-white px-10 py-2.5 rounded-xl text-sm font-semibold shadow-md hover:bg-emerald-700 transition-all disabled:opacity-30 disabled:grayscale flex items-center gap-2 active:scale-95 border border-emerald-500">
            <FaFloppyDisk className="w-4 h-4" /> บันทึกรับเข้าสต๊อก
          </button>
        </div>
      </div>
    </section>
  );
};

export default ImportSelectionForm;
