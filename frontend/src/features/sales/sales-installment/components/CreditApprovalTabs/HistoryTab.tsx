interface HistoryTabProps {
  searched: boolean;
}

const thCls = 'py-3 px-5 text-left text-[11px] font-bold uppercase tracking-widest text-gray-400 border-b border-orange-100 bg-gray-50';

export function HistoryTab({ searched }: Readonly<HistoryTabProps>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            <th className={thCls}>สถานะ</th>
            <th className={thCls}>ชื่อ-นามสกุล</th>
            <th className={thCls}>วันที่</th>
            <th className={thCls}>ผู้ขอสินเชื่อ</th>
            <th className={thCls + ' text-right'}>ยอดจัด (บาท)</th>
            <th className={thCls + ' text-right'}>ดอกผล (บาท)</th>
            <th className={thCls + ' text-right'}>ผ่อนงวดละ (บาท)</th>
          </tr>
        </thead>
        <tbody>
          {!searched ? (
            <tr>
              <td colSpan={7} className="py-16 text-center text-sm italic text-gray-300">
                ไม่พบข้อมูล กรุณาค้นหา
              </td>
            </tr>
          ) : (
            <tr>
              <td colSpan={7} className="py-16 text-center text-sm italic text-gray-300">
                ไม่พบข้อมูล
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
