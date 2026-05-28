import { FaMagnifyingGlass } from 'react-icons/fa6';
import { Card, CardHeader, Field, Divider } from '../../../components/SalesUI';
import { STYLES } from './constants';
import type { SalesInstallmentCreditRequestFormData } from '../../type';

interface ResultTabProps {
  formData: SalesInstallmentCreditRequestFormData;
}

export function ResultTab({ formData }: Readonly<ResultTabProps>) {
  return (
    <div className="space-y-6 bg-gray-50/40 p-6">
      <Card>
        <CardHeader title="รายละเอียดการพิจารณา" />
        <div className="p-6">
          <div className="flex gap-6 items-start">
            {/* LEFT */}
            <div className="flex-1 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="ไม่มีข้อมูลผู้ค้ำประกัน">
                  <input className={STYLES.inputCls} placeholder="100,000" />
                </Field>
                <Field label="สถานะภาพรถ">
                  <input className={STYLES.readonlyCls} placeholder="ไม่มีข้อมูลหลักทรัพย์?" readOnly />
                </Field>
                <Field label="ไม่มีข้อมูลหลักทรัพย์?">
                  <div className="flex">
                    <input
                      className={STYLES.inputCls + ' rounded-r-none border-r-0 shadow-none'}
                      placeholder="S001"
                    />
                    <button className="h-10 shrink-0 rounded-r-xl border border-l-0 border-orange-500 bg-orange-500 px-3 text-white hover:bg-orange-600 transition-colors">
                      <FaMagnifyingGlass size={14} />
                    </button>
                  </div>
                </Field>
                <Field label="ชื่อพนักงานพิจารณา">
                  <input className={STYLES.readonlyCls} placeholder="ชื่อพนักงาน" readOnly />
                </Field>
              </div>
              <Field label="หมายเหตุ">
                <textarea
                  className={STYLES.inputCls + ' py-2.5 resize-none'}
                  style={{ height: 120 }}
                  placeholder="ระบุเหตุผล..."
                />
              </Field>
            </div>

            {/* MIDDLE */}
            <div className="w-72 shrink-0">
              <Card>
                <CardHeader title="สถานะการอนุมัติ" />
                <div className="space-y-3 p-5">
                  <Field label="พนักงานสินเชื่อ">
                    <input className={STYLES.inputCls} placeholder="รหัสพนักงาน" />
                  </Field>
                  <Field label="เลขที่ใบคำขอ">
                    <input className={STYLES.readonlyCls} value={formData.creditRequestNo || ''} readOnly />
                  </Field>
                  <Divider />
                  {[
                    { label: 'ยอดผ่อนต่องวด',             accent: false },
                    { label: 'ไม่มีข้อมูลหลักทรัพย์',   accent: false },
                    { label: 'สัดส่วนภาระหนี้ (%)',     accent: true  },
                  ].map(({ label, accent }) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-500">{label}</span>
                      <input
                        readOnly
                        className={`w-20 rounded-xl border text-right text-sm font-bold px-3 py-1.5 outline-none ${
                          accent
                            ? 'border-orange-300 bg-orange-50 text-orange-600'
                            : 'border-gray-100 bg-gray-50 text-gray-500'
                        }`}
                        value=""
                      />
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* RIGHT */}
            <div className="flex w-52 shrink-0 flex-col gap-3">
              <button className={STYLES.primaryBtn + ' w-full justify-center py-3'}>
                P อนุมัติ
              </button>
              <button className={STYLES.dangerBtn + ' w-full justify-center py-3'}>
                R ไม่อนุมัติ
              </button>
              <button className="w-full rounded-xl border-2 border-orange-200 bg-orange-50 py-3 text-sm font-semibold leading-snug text-orange-600 hover:bg-orange-100 transition-all">
                สอบถามยอดค้างชำระ<br />และรายละเอียดสัญญา
              </button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
