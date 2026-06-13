import { FaMagnifyingGlass, FaFloppyDisk, FaXmark } from 'react-icons/fa6';
import { TbPackageImport } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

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
    <section className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden group/form">
      <div className="bg-gray-950 px-10 py-6 border-b-2 border-primary-500 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-primary-500 shadow-inner"><TbPackageImport size={24} /></div>
          <div>
            <SectionTitle as="h3" className="text-white font-bold text-[16px] tracking-tight uppercase">เลือกเลขที่โอนที่ต้องการรับเข้า</SectionTitle>
            <BodyText as="p" className="text-[10px] font-medium text-gray-500 mt-0.5 uppercase tracking-[0.2em]">Select Transfer Document to Import</BodyText>
          </div>
        </div>
        {!hasPending && <BodyText as="span" className="text-[10px] text-primary-500 font-medium uppercase tracking-[0.2em] bg-primary-500/10 px-4 py-2 rounded-full border border-primary-500/20">No Pending Items</BodyText>}
      </div>
      <div className="p-10 space-y-10">
        {/* Transfer Selection via Lookup */}
        <div className="space-y-3">
          <BodyText as="label" className="text-[13px] font-medium text-gray-700 leading-tight uppercase tracking-wide">เลขที่โอนย้าย (Transfer Reference) <BodyText as="span" className="text-primary-500">*</BodyText></BodyText>
          <div className="flex items-center gap-3 max-w-2xl relative group/input">
            <div className="relative flex-1">
              <input type="text" readOnly
                value={selectedTransfer ? `${selectedTransfer.transfer_code} — จาก ${selectedTransfer.from_branch_name} → ${selectedTransfer.to_branch_name}` : ''}
                placeholder="-- คลิกเพื่อเลือกเลขที่โอนย้าย --"
                className="w-full pl-12 pr-6 py-4 rounded-[1.25rem] border-2 border-gray-100 focus:border-primary-500 outline-none transition-all bg-gray-50/50 cursor-pointer text-sm font-normal text-gray-950 placeholder:text-gray-300"
                onClick={onOpenLookup} />
              <FaMagnifyingGlass className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/input:text-primary-500 transition-colors" />
            </div>
            <button onClick={onOpenLookup}
              className="bg-gray-950 text-primary-500 p-4 rounded-[1.25rem] hover:bg-primary-500 hover:text-white transition-all flex-shrink-0 shadow-lg  border border-gray-800">
              <FaMagnifyingGlass size={18} />
            </button>
          </div>
          {!hasPending && (
            <BodyText as="p" className="text-[11px] font-medium text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-gray-300" /> ไม่มีรายการโอนย้ายที่รอรับเข้าในระบบขณะนี้
            </BodyText>
          )}
        </div>

        {/* Selected transfer detail */}
        {selectedTransfer && (
          <div className="space-y-6    ">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-8 bg-gray-50/50 rounded-[2rem] border border-gray-100 shadow-inner">
              <div className="group/meta"><BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none group-hover/meta:text-primary-500 transition-colors">เลขที่โอน</BodyText><BodyText as="p" className="font-medium text-gray-950  tracking-tight text-[16px]">{selectedTransfer.transfer_code}</BodyText></div>
              <div className="group/meta"><BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none group-hover/meta:text-primary-500 transition-colors">วันที่โอน</BodyText><BodyText as="p" className="font-medium text-gray-800 tabular-nums">{selectedTransfer.transfer_date}</BodyText></div>
              <div className="group/meta"><BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none group-hover/meta:text-primary-500 transition-colors">จากสาขา/คลัง</BodyText><BodyText as="p" className="font-medium text-gray-800">{selectedTransfer.from_branch_name}</BodyText><BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mt-1">{selectedTransfer.from_warehouse_name}</BodyText></div>
              <div className="group/meta"><BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none group-hover/meta:text-primary-500 transition-colors">ไปยังสาขา/คลัง</BodyText><BodyText as="p" className="font-medium text-gray-800">{selectedTransfer.to_branch_name}</BodyText><BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mt-1">{selectedTransfer.to_warehouse_name}</BodyText></div>
            </div>

            {/* Vehicles Table */}
            <div className="border border-gray-100 rounded-[2rem] overflow-hidden shadow-sm bg-white group/table">
              <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center justify-between">
                <SectionTitle as="h4" className="text-[12px] font-bold text-gray-950 uppercase tracking-[0.15em]">รายการรถในเอกสารสำหรับรับเข้า ({selectedTransfer.vehicles.length} คัน)</SectionTitle>
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse" />
                   <BodyText as="span" className="text-[10px] font-medium text-primary-500 uppercase tracking-widest">Awaiting Import</BodyText>
                </div>
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/80 text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold border-b border-gray-100 sticky top-0 z-10 backdrop-blur-md">
                    <tr>
                      <th className="px-8 py-4 w-16 text-center">#</th>
                      <th className="px-6 py-4">ยี่ห้อ / รุ่น</th>
                      <th className="px-6 py-4">สเปก / สี</th>
                      <th className="px-6 py-4 text-center w-24">CC</th>
                      <th className="px-6 py-4">เลขตัวถัง (VIN)</th>
                      <th className="px-8 py-4">เลขเครื่องยนต์</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selectedTransfer.vehicles.map((v: any, idx: number) => (
                      <tr key={v.id} className="hover:bg-primary-50/30 transition-all group/row border-b border-gray-50 last:border-0">
                        <td className="px-8 py-4 text-center text-gray-300 font-bold">{idx + 1}</td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-800 uppercase tracking-tight">{v.brand}</div>
                          <div className="text-[12px] font-bold text-gray-500">{v.model}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-[11px] font-bold text-primary-600 uppercase tracking-widest mb-0.5">{v.type}</div>
                          <div className="text-[13px] font-bold text-gray-600">{v.color}</div>
                        </td>
                        <td className="px-6 py-4 text-center text-[13px] font-bold text-gray-400 tabular-nums">{v.cc}</td>
                        <td className="px-6 py-4  text-[14px] font-bold text-gray-950 tracking-tight">{v.chassis_no}</td>
                        <td className="px-8 py-4  text-[12px] font-bold text-gray-400 opacity-60 group-hover/row:opacity-100 transition-opacity">{v.engine_no}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 border-t border-gray-100 pt-10">
          <button onClick={onCancel}
            className="px-10 py-3.5 rounded-[1.25rem] text-[14px] font-bold text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-3  border border-transparent hover:border-gray-200">
            <FaXmark className="w-3.5 h-3.5" /> ยกเลิกรายการ
          </button>
          <button onClick={onImport} disabled={!selectedTransfer}
            className="bg-primary-500 text-white px-12 py-3.5 rounded-[1.25rem] text-[14px] font-bold shadow-xl shadow-primary-200/50 hover:bg-primary-600 transition-all disabled:opacity-20 disabled:grayscale flex items-center gap-3  border border-primary-400">
            <FaFloppyDisk className="w-4.5 h-4.5" /> บันทึกรับเข้าสต๊อก V4
          </button>
        </div>
      </div>
    </section>
  );
};

export default ImportSelectionForm;
