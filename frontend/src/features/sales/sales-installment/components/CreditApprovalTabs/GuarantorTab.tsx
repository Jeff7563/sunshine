import { Card, CardHeader } from '../../../components/SalesUI';
import { STYLES } from './constants';

const thCls = 'py-3 px-5 text-left text-[11px] font-bold uppercase tracking-widest text-gray-400 border-b border-orange-100 bg-gray-50';

export function GuarantorTab() {
  return (
    <div className="space-y-6 bg-gray-50/40 p-6">
      {/* ข้อมูลผู้ค้ำประกัน */}
      <Card>
        <CardHeader title="ผู้ค้ำประกัน" />
        <div className="p-5">
          <div className="flex gap-4">
            <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                    <th className={thCls} style={{ width: 140 }}>
                      <span className="mr-0.5 text-red-500">*</span>รหัสผู้ค้ำ
                    </th>
                    <th className={thCls}>ชื่อ-นามสกุล</th>
                    <th className={thCls} style={{ width: 150 }}>
                      <span className="mr-0.5 text-red-500">*</span>ความสัมพันธ์
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm italic text-gray-300">
                      ไม่มีข้อมูลผู้ค้ำประกัน
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <button className={STYLES.tableActionBtn}>เพิ่มผู้ค้ำประกัน</button>
            </div>
            <div className="w-48 shrink-0">
              <button className="w-full rounded-xl border-2 border-orange-200 bg-orange-50 p-4 text-left text-sm font-semibold leading-relaxed text-orange-600 hover:bg-orange-100 transition-all">
                สอบถามยอดค้างชำระ<br />และรายละเอียดสัญญา
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* ข้อมูลหลักทรัพย์ */}
      <Card>
        <CardHeader title="หลักทรัพย์" />
        <div className="p-5">
          <div className="flex gap-4">
            <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                    <th className={thCls} style={{ width: 140 }}>
                      <span className="mr-0.5 text-red-500">*</span>รหัสหลักทรัพย์
                    </th>
                    <th className={thCls}>ชื่อ-นามสกุล</th>
                    <th className={thCls} style={{ width: 150 }}>
                      <span className="mr-0.5 text-red-500">*</span>หมายเหตุ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm italic text-gray-300">
                      ไม่มีข้อมูลหลักทรัพย์
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="shrink-0">
              <button className={STYLES.tableActionBtn}>รายละเอียด</button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
