import { FormField as Field } from '@/components';
import { INST_GRID, INST_INPUT, INST_TEXTAREA } from '../SalesInstallmentContract/installmentFormStyles';
import { ApprovalResultTab } from './tabs/ApprovalResultTab';
import { CreditApprovalConditionsTab } from './tabs/CreditApprovalConditionsTab';
import { CreditApprovalGuarantorTab } from './tabs/CreditApprovalGuarantorTab';
import { CreditApprovalListSection } from './tabs/CreditApprovalListSection';
import { ApprovalHistoryTab } from './tabs/ApprovalHistoryTab';
import type { CreditRequestRow, TabKey } from '@/regionAPI/sl/sl_sales_installment/types';
import type { SalesInstallmentCreditRequestFormData } from '@/regionAPI/sl/sl_sales_installment/type';
import type { useCreditApprovalForm } from '@/regionAPI/sl/sl_sales_installment/hooks/useCreditApprovalForm';

type ApprovalForm = ReturnType<typeof useCreditApprovalForm>;
import type { useCreditApprovalForm } from '@/regionAPI/sl/sl_sales_installment/hooks/useCreditApprovalForm';

type ApprovalForm = ReturnType<typeof useCreditApprovalForm>;

interface CreditApprovalDetailsProps {
  activeTab: TabKey;
  formData: SalesInstallmentCreditRequestFormData;
  setFormData: React.Dispatch<React.SetStateAction<SalesInstallmentCreditRequestFormData>>;
  approvalForm: ApprovalForm;
  approvalForm: ApprovalForm;
  listRows: CreditRequestRow[];
  selectedRowId: number | null;
  onSelectRow: (row: CreditRequestRow) => void;
  listLoading?: boolean;
  resultPanelProps?: Record<string, unknown>;
}

export const CreditApprovalDetails = ({
  activeTab,
  formData,
  setFormData,
  approvalForm,
  approvalForm,
  listRows,
  selectedRowId,
  onSelectRow,
  listLoading,
  resultPanelProps,
}: CreditApprovalDetailsProps) => {
  const hasSelection = selectedRowId != null;
  const setField = (key: string, value: unknown) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const formState = { formData, setField };

  switch (activeTab) {
    case 'list':
      return (
        <CreditApprovalListSection
          form={approvalForm}
        <CreditApprovalListSection
          form={approvalForm}
          rows={listRows}
          selectedId={selectedRowId}
          onSelect={onSelectRow}
          loading={listLoading}
        />
      );
    case 'conditions':
      return <CreditApprovalConditionsTab formData={formData} hasSelection={hasSelection} />;
    case 'guarantor':
      return (
        <CreditApprovalGuarantorTab
          guarantors={formData.guarantors || []}
          collaterals={formData.collaterals || []}
          hasSelection={hasSelection}
          selectionKey={selectedRowId}
        />
      );
    case 'history':
      return !hasSelection ? (
        <p className="text-sm text-slate-400 py-4 text-center">เลือกรายการใบคำขอสินเชื่อจากแท็บรายการก่อน</p>
      ) : (
        <ApprovalHistoryTab />
      );
    case 'result':
      return (
        <div className="space-y-4">
          {!hasSelection ? (
            <p className="text-sm text-slate-400 py-4 text-center">เลือกรายการใบคำขอสินเชื่อจากแท็บรายการก่อน</p>
          ) : (
            <>
              <fieldset className="rounded-lg border border-slate-200 p-3 sm:p-4">
                <legend className="px-2 text-xs font-semibold text-slate-600">ผลการพิจารณา</legend>
                <div className={INST_GRID}>
                  <Field label="ผลพิจารณา" required>
                    <select
                      className={INST_INPUT}
                      value={formData.approvalStatus || 'W'}
                      onChange={(e) => setField('approvalStatus', e.target.value)}
                    >
                      <option value="W">W = รอพิจารณา</option>
                      <option value="P">P = อนุมัติสินเชื่อ ผ่าน</option>
                      <option value="C">C = ทำสัญญาแล้ว</option>
                      <option value="R">R = Reject</option>
                      <option value="U">U = ยกเลิกใบคำขอ</option>
                      <option value="L">L = Lock สินเชื่อ</option>
                    </select>
                  </Field>
                  <Field label="เลขที่อนุมัติ">
                    <input
                      type="text"
                      className={INST_INPUT}
                      value={formData.creditApprovalNo || ''}
                      onChange={(e) => setField('creditApprovalNo', e.target.value)}
                    />
                  </Field>
                  <Field label="คะแนนเครดิต">
                    <input
                      type="text"
                      className={INST_INPUT}
                      value={formData.creditScore || ''}
                      onChange={(e) => setField('creditScore', e.target.value)}
                    />
                  </Field>
                  <Field label="คะแนนอนุมัติ">
                    <input
                      type="text"
                      className={INST_INPUT}
                      value={formData.approvalCreditScore || ''}
                      onChange={(e) => setField('approvalCreditScore', e.target.value)}
                    />
                  </Field>
                  <Field label="ผู้ตรวจสินเชื่อ">
                    <input
                      type="text"
                      className={INST_INPUT}
                      value={formData.creditApproverName || ''}
                      onChange={(e) => setField('creditApproverName', e.target.value)}
                    />
                  </Field>
                  <Field label="เหตุผลปฏิเสธ" className="sm:col-span-2 lg:col-span-3">
                    <textarea
                      className={INST_TEXTAREA}
                      value={formData.rejectionReason || ''}
                      onChange={(e) => setField('rejectionReason', e.target.value)}
                    />
                  </Field>
                </div>
              </fieldset>

              <fieldset className="rounded-lg border border-slate-200 p-3 sm:p-4">
                <legend className="px-2 text-xs font-semibold text-slate-600">ข้อมูลเพิ่มเติม</legend>
                <div className={INST_GRID}>
                  <Field label="ระดับความเสี่ยง">
                    <input
                      type="text"
                      className={INST_INPUT}
                      placeholder="ระบุระดับความเสี่ยง"
                      value={formData.riskLevel || ''}
                      onChange={(e) => setField('riskLevel', e.target.value)}
                    />
                  </Field>
                  <Field label="วิธีการพิจารณา">
                    <select
                      className={INST_INPUT}
                      value={formData.approvalMethod || ''}
                      onChange={(e) => setField('approvalMethod', e.target.value)}
                    >
                      <option value="">-- เลือก --</option>
                      <option value="automatic">พิจารณาอัตโนมัติ</option>
                      <option value="manual">พิจารณาด้วยตนเอง</option>
                      <option value="mixed">พิจารณารวมทั้งสอง</option>
                    </select>
                  </Field>
                  <Field label="สถานะการอนุมัติ">
                    <select
                      className={INST_INPUT}
                      value={formData.approvalApprovalStatus || ''}
                      onChange={(e) => setField('approvalApprovalStatus', e.target.value)}
                    >
                      <option value="">-- เลือก --</option>
                      <option value="approved">อนุมัติ</option>
                      <option value="conditional">อนุมัติมีเงื่อนไข</option>
                      <option value="rejected">ไม่อนุมัติ</option>
                      <option value="pending">รอการพิจารณา</option>
                    </select>
                  </Field>
                  <Field label="หมายเหตุ" className="sm:col-span-2 lg:col-span-3">
                    <textarea
                      className={INST_TEXTAREA}
                      value={formData.remarks || ''}
                      onChange={(e) => setField('remarks', e.target.value)}
                    />
                  </Field>
                </div>
              </fieldset>

              <fieldset className="rounded-lg border border-slate-200 p-3 sm:p-4 bg-blue-50">
                <legend className="px-2 text-xs font-semibold text-slate-600">ข้อมูลการอนุมัติ</legend>
                <div className="space-y-3">
                  <div className="text-sm text-slate-600 bg-white rounded p-3 border border-slate-200">
                    <p className="font-semibold mb-1">💬 ข้อมูลการพิจารณา</p>
                    <p className="text-slate-500">อนุมัติให้ไฟแนนซ์ในระบบ และจำหน่ายวิธีการให้สินเชื่อ</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setField('approvalStatus', 'P')}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-500 hover:bg-green-600 text-white font-semibold transition-colors text-sm"
                    >
                      <span>✓</span> อนุมัติ
                    </button>
                    <button
                      type="button"
                      onClick={() => setField('approvalStatus', 'R')}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-semibold transition-colors text-sm"
                    >
                      <span>✕</span> ปฏิเสธ
                    </button>
                  </div>
                </div>
              </fieldset>
              {resultPanelProps?.request ? (
                <ApprovalResultTab formState={formState} {...(resultPanelProps as any)} />
              ) : null}
            </>
          )}
        </div>
      );
    default:
      return null;
  }
};
