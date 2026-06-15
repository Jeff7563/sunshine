
import LookupField from '@/components/forms/LookupField';
import Button from '@/components/forms/Button';
import { Card, CardHeader, Field } from '../../../components/SalesUI';
import { STYLES } from './constants';
import type { SalesInstallmentCreditRequestFormData } from '../../type';

interface ResultTabProps {
  formData: SalesInstallmentCreditRequestFormData;
  setField: <K extends keyof SalesInstallmentCreditRequestFormData>(key: K, value: SalesInstallmentCreditRequestFormData[K]) => void;
}

export function ResultTab({ formData, setField }: Readonly<ResultTabProps>) {
  return (
    <div className="space-y-6 bg-gray-50/40 p-6">
      {/* ปุ่มดำเนินการ (ย้ายมาด้านบน) */}
      <div className="flex flex-wrap items-center justify-end gap-4">
        <Button variant="success">
          อนุมัติ
        </Button>
        <Button className="bg-red-600 hover:bg-red-700 text-white shadow-sm focus:ring-red-600">
          ปฏิเสธ
        </Button>
        <Button variant="primary">
          สอบถามยอดค้างชำระ และรายละเอียดสัญญา
        </Button>
      </div>

      <Card>
        <CardHeader title="ผลการพิจารณา" />
        <div className="p-6">
          <div className="flex gap-6 items-start flex-col lg:flex-row">
            {/* LEFT: ข้อมูลการพิจารณา */}
            <div className="flex-1 space-y-4">
              <Field label="เหตุผลการปฏิเสธสินเชื่อ">
                <div className="flex gap-2">
                  <div className="w-48 shrink-0">
                    <LookupField
                      value={formData.rejectionReason}
                      placeholder="รหัสเหตุผล"
                      onClick={() => {}}
                    />
                  </div>
                  <input
                    className={STYLES.readonlyCls + ' flex-1'}
                    readOnly
                    placeholder="รายละเอียดเหตุผล..."
                  />
                </div>
              </Field>

              <Field label="รหัสผู้พิจารณาสินเชื่อ">
                <div className="flex gap-2">
                  <div className="w-48 shrink-0">
                    <LookupField
                      value={formData.creditApproverId}
                      placeholder="รหัสผู้อนุมัติ"
                      onClick={() => {}}
                    />
                  </div>
                  <input
                    className={STYLES.readonlyCls + ' flex-1'}
                    value={formData.creditApproverName}
                    readOnly
                  />
                </div>
              </Field>

              <Field label="หมายเหตุ">
                <textarea
                  className={STYLES.inputCls + ' py-2.5 resize-none'}
                  style={{ height: 120 }}
                  value={formData.remarks}
                  onChange={(e) => setField('remarks', e.target.value)}
                />
              </Field>
            </div>

            {/* MIDDLE: ข้อมูลอ้างอิงและคะแนนเครดิต */}
            <div className="w-80 shrink-0 space-y-4">
              <div className="rounded-xl border border-yellow-200 bg-yellow-50/50 p-4 space-y-3">
                <Field label="เลขที่อนุมัติสินเชื่อ">
                  <input className={STYLES.inputCls + ' bg-yellow-50'} value={formData.creditApprovalNo} onChange={(e) => setField('creditApprovalNo', e.target.value)} />
                </Field>
                <Field label="เลขที่ใบคำขอสินเชื่อ">
                  <input className={STYLES.inputCls + ' bg-yellow-50'} value={formData.creditRequestNo} onChange={(e) => setField('creditRequestNo', e.target.value)} />
                </Field>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-100 p-4 space-y-3">
                {[
                  { label: 'คะแนนสูงสุด', value: formData.maxCreditScore },
                  { label: 'คะแนนที่สามารถอนุมัติ', value: formData.approvalCreditScore },
                  { label: 'คะแนนสินเชื่อที่ได้', value: formData.creditScore },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-600">{label}</span>
                    <input
                      readOnly
                      className="w-24 rounded border border-gray-300 bg-gray-200 text-right text-sm font-normal px-3 py-1.5 outline-none text-gray-700 shadow-inner"
                      value={value}
                    />
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </Card>
    </div>
  );
}

