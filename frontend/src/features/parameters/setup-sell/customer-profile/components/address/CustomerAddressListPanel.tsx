import { TbEraser, TbPlus } from "react-icons/tb";
import type { CustomerAddress } from '@/regionAPI/ctm/ctm_customers/uiTypes';

type CustomerAddressListPanelProps = {
  addresses: CustomerAddress[];
  selectedId: number | null;
  hasDraftContent: boolean;
  onSelect: (id: number) => void;
  onAdd: () => void;
  onDelete: () => void;
};

const CustomerAddressListPanel = ({
  addresses,
  selectedId,
  hasDraftContent,
  onSelect,
  onAdd,
  onDelete,
}: CustomerAddressListPanelProps) => {
  return (
    <div className="space-y-4 xl:sticky xl:top-5 xl:self-start">
      <div className="rounded-2xl border border-primary-100 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-600">
              รายการที่อยู่
            </p>
            <p className="mt-1 text-xs text-gray-400">
              ทั้งหมด {addresses.length} รายการ
            </p>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={onAdd}
              title="เพิ่มที่อยู่"
              className="rounded-lg bg-primary-50 p-1.5 text-primary-500 transition-colors hover:bg-primary-100"
            >
              <TbPlus size={16} />
            </button>
            <button
              type="button"
              onClick={onDelete}
              title="ลบที่อยู่"
              disabled={selectedId === null && !hasDraftContent}
              className="rounded-lg bg-red-50 p-1.5 text-red-400 transition-colors hover:bg-red-100 disabled:opacity-40"
            >
              <TbEraser size={16} />
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-gray-100">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-primary-50 text-[11px] font-bold uppercase tracking-wide text-primary-700">
                <th className="w-12 px-3 py-2 text-center">ลำดับ</th>
                <th className="px-3 py-2 text-left">บ้านเลขที่</th>
              </tr>
            </thead>
            <tbody>
              {addresses.map((addr, i) => (
                <tr
                  key={addr.id}
                  onClick={() => onSelect(addr.id)}
                  className={`cursor-pointer border-t border-gray-100 transition-colors ${
                    addr.id === selectedId
                      ? "bg-primary-50 font-semibold text-primary-700"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <td className="px-3 py-3 text-center text-xs text-gray-500">
                    {i + 1}
                  </td>
                  <td className="max-w-[180px] truncate px-3 py-3">
                    {addr.houseNo || (
                      <span className="italic text-gray-300">ยังไม่ระบุ</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CustomerAddressListPanel;
