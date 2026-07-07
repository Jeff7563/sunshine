import { FormSection, FormField } from '@/components';
import { DatePicker, LookupField } from '@/components/forms';
import { StockReadonlyLookup, STOCK_INPUT_CLASS, STOCK_TEXTAREA_CLASS, STOCK_INPUT_READONLY_CLASS } from '@/features/stock/components';
import type { StockCostFormData } from '@/regionAPI/st/st_stock_cost/types';
import { BodyText } from '@/components/data-display/Typography';

interface CostInformationFormProps {
  formData: StockCostFormData;
  setFormData: React.Dispatch<React.SetStateAction<StockCostFormData>>;
  branches: Record<string, any>[];
  uiEmployees: Record<string, any>[];
  creditorOptions: Record<string, any>[];
  openReceiveModal: () => void;
  setBranchModalOpen: () => void;
  setEmployeeModalOpen: () => void;
  setCreditorModalOpen: () => void;
  dueDate: string;
  isReadOnly?: boolean;
}

const formatDisplayDate = (dateStr: string) => {
  if (!dateStr || dateStr === '-') return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return dateStr;
};

const CostInformationForm = ({
  formData,
  setFormData,
  branches,
  uiEmployees,
  creditorOptions,
  openReceiveModal,
  setBranchModalOpen,
  setEmployeeModalOpen,
  setCreditorModalOpen,
  dueDate,
  isReadOnly,
}: CostInformationFormProps) => {
  const getEmployeeDisplay = (id?: string) => {
    if (!id) return '';
    const emp = uiEmployees?.find((e) => e.employee_code === id);
    if (!emp) return id;
    const name = emp.display_name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim();
    return name ? `[${id}] ${name}` : id;
  };

  const currentBranch = branches.find((b) => b.id === formData.branch_id);
  const branchValue = currentBranch
    ? `[${currentBranch.branch_code}] ${currentBranch.branch_name}`
    : '';

  return (
    <div className={`flex flex-col gap-3 ${isReadOnly ? 'pointer-events-none' : ''}`}>
      <FormSection title="ข้อมูลเอกสารหลัก" showDivider={false} cols={4}>
        <FormField label="เลขที่ใบสินค้ารับรถ" required>
          <StockReadonlyLookup
            value={formData.receive_ref_no || ''}
            placeholder="คลิกเพื่ออ้างอิงใบรับสินค้า..."
            onClick={openReceiveModal}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="เลขที่ต้นทุนรถ">
          <input
            type="text"
            readOnly
            value={formData.cost_code || ''}
            placeholder="สร้างอัตโนมัติ"
            className={STOCK_INPUT_READONLY_CLASS}
          />
        </FormField>

        <FormField label="วันที่บันทึกรับต้นทุนรถ" required>
          <DatePicker
            value={formData.record_date || ''}
            onChange={(val: string) => setFormData((p) => ({ ...p, record_date: val }))}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="สาขา">
          <StockReadonlyLookup
            value={branchValue}
            placeholder="เลือกสาขา..."
            onClick={setBranchModalOpen}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="เลขที่ใบส่งสินค้า">
          <input
            type="text"
            value={formData.delivery_no || ''}
            onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))}
            placeholder="ระบุเลขที่ใบส่งสินค้า..."
            disabled={isReadOnly}
            className={STOCK_INPUT_CLASS}
          />
        </FormField>

        <FormField label="วันที่ส่งสินค้า">
          <DatePicker
            value={formData.delivery_date || ''}
            onChange={(val: string) => setFormData((p) => ({ ...p, delivery_date: val }))}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="พนักงานรับสินค้า">
          <StockReadonlyLookup
            value={getEmployeeDisplay(formData.receiver_id)}
            placeholder="เลือกพนักงานรับสินค้า..."
            onClick={setEmployeeModalOpen}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="เจ้าหนี้">
          <LookupField
            hideLabel
            options={creditorOptions.map((c) => ({
              value: c.supplier_id,
              label: `[${c.supplier_id}] ${c.creditor_name}`,
            }))}
            value={formData.supplier_id || ''}
            onChange={(val: string | number) => {
              const match = creditorOptions.find(
                (c) => String(c.supplier_id) === String(val),
              );
              setFormData((p) => ({
                ...p,
                supplier_id: String(val),
                creditor_name: match?.creditor_name || '',
              }));
            }}
            onClick={setCreditorModalOpen}
            placeholder="ค้นหาเจ้าหนี้..."
            noCreate
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="ประเภทการชำระ">
          <div className="flex items-center gap-6 h-[38px] px-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.payment_type === 1}
                disabled={isReadOnly}
                onChange={() => setFormData((p) => ({ ...p, payment_type: 1 }))}
                className="w-4 h-4 rounded text-primary-500 border-zinc-300 focus:ring-primary-500/20"
              />
              <BodyText className="text-sm font-medium text-gray-700">เงินสด</BodyText>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.payment_type === 2}
                disabled={isReadOnly}
                onChange={() => setFormData((p) => ({ ...p, payment_type: 2 }))}
                className="w-4 h-4 rounded text-primary-500 border-zinc-300 focus:ring-primary-500/20"
              />
              <BodyText className="text-sm font-medium text-gray-700">เครดิต</BodyText>
            </label>
          </div>
        </FormField>

        {formData.payment_type === 2 && (
          <>
            <FormField label="จำนวนวันเครดิต">
              <input
                type="text"
                inputMode="numeric"
                value={formData.credit_days || 0}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    credit_days: Number(e.target.value.replace(/\D/g, '')),
                  }))
                }
                disabled={isReadOnly}
                className={STOCK_INPUT_CLASS}
              />
            </FormField>

            <FormField label="วันที่ครบกำหนดชำระ">
              <div className={`${STOCK_INPUT_READONLY_CLASS} flex items-center`}>
                {dueDate ? formatDisplayDate(dueDate) : '-'}
              </div>
            </FormField>
          </>
        )}

        <FormField label="หมายเหตุเพิ่มเติม" colSpan={4}>
          <textarea
            value={formData.note || ''}
            onChange={(e) => setFormData((p) => ({ ...p, note: e.target.value }))}
            rows={2}
            placeholder="ระบุข้อความ..."
            disabled={isReadOnly}
            className={STOCK_TEXTAREA_CLASS}
          />
        </FormField>
      </FormSection>

      <FormSection title="ข้อมูลภาษีซื้อ" showDivider={false} cols={4} className="pt-1 border-t border-gray-100">
        <FormField label="เลขใบกำกับภาษี">
          <input
            type="text"
            value={formData.tax_invoice_no || ''}
            onChange={(e) => setFormData((p) => ({ ...p, tax_invoice_no: e.target.value }))}
            disabled={isReadOnly}
            placeholder="ระบุเลขใบกำกับ..."
            className={`${STOCK_INPUT_CLASS} uppercase`}
          />
        </FormField>

        <FormField label="อัตราภาษี">
          <div className="flex items-center h-[38px] px-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.vat_rate === 7}
                disabled={isReadOnly}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, vat_rate: e.target.checked ? 7 : 0 }))
                }
                className="w-4 h-4 rounded text-primary-500 border-zinc-300 focus:ring-primary-500/20"
              />
              <BodyText className="text-sm font-medium text-gray-700">
                {formData.vat_rate === 7 ? 'คิดภาษีมูลค่าเพิ่ม 7%' : 'ไม่มีภาษี (0%)'}
              </BodyText>
            </label>
          </div>
        </FormField>

        <FormField label="ผู้ออกใบกำกับภาษี">
          <input
            type="text"
            value={formData.invoice_issuer_name || ''}
            onChange={(e) =>
              setFormData((p) => ({ ...p, invoice_issuer_name: e.target.value }))
            }
            placeholder="ชื่อบริษัทผู้ออกใบกำกับ..."
            disabled={isReadOnly}
            className={STOCK_INPUT_CLASS}
          />
        </FormField>

        <FormField label="วันที่ใบกำกับภาษี">
          <DatePicker
            value={formData.tax_invoice_date || ''}
            onChange={(val: string) => setFormData((p) => ({ ...p, tax_invoice_date: val }))}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="วันที่รับใบกำกับภาษี">
          <DatePicker
            value={formData.tax_received_date || ''}
            onChange={(val: string) => setFormData((p) => ({ ...p, tax_received_date: val }))}
            disabled={isReadOnly}
          />
        </FormField>
      </FormSection>
    </div>
  );
};

export default CostInformationForm;
