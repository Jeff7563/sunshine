import { useState, forwardRef, useImperativeHandle, useMemo, useEffect } from 'react';
import { FormField } from '@/components/forms';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import LookupModal, { LookupColumn } from '@/components/forms/LookupModal';
import Button from '@/components/forms/Button';
import SelectField from '@/components/forms/SelectField';
import { TbDeviceFloppy, TbBan, TbCamera, TbVideo } from 'react-icons/tb';
import { PriceEvaluationRecord } from '@/regionAPI/sl/pageHooks/sales-valuation/hooks/useValuationRecordForm';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';
import { loadValuationRequests } from '@/regionAPI/sl/pageHooks/sales-valuation/utils/valuationStorage';
import { ValuationCol, ValuationFormShell, ValuationGrid, ValuationSection } from './ValuationFormLayout';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (payload: any) => void;
  onReject?: (payload: any) => void;
  inline?: boolean;
  readOnly?: boolean;
  formData: PriceEvaluationRecord;
  setFormData: React.Dispatch<React.SetStateAction<PriceEvaluationRecord>>;
}

export interface ValuationRecordFormRef {
  submit: () => void;
  reject: () => void;
}

const conditionOptions = [
  { value: 'excellent', label: 'ดีเยี่ยม (A)' },
  { value: 'good', label: 'ดี (B)' },
  { value: 'fair', label: 'พอใช้ (C)' },
  { value: 'poor', label: 'ต้องปรับปรุง (D)' },
];

const ValuationRecordForm = forwardRef<ValuationRecordFormRef, Props>(
  ({ open, onClose, onSave, onReject, inline, readOnly, formData, setFormData }, ref) => {
    const { items: branchItems } = useSetupBranch();
    const { data: systemUsers, fetchUsers } = useSystemUsers();

    const branches = useMemo(
      () => branchItems.map((b) => ({ id: String(b.id), name: b.branch_name })),
      [branchItems],
    );

    const evaluators = useMemo(
      () =>
        (systemUsers || []).map((u) => ({
          id: u.username,
          name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username || '-',
        })),
      [systemUsers],
    );

    useEffect(() => {
      fetchUsers();
    }, [fetchUsers]);

    const [lookupOpen, setLookupOpen] = useState(false);
    const [lookupColumns, setLookupColumns] = useState<LookupColumn[]>([]);
    const [lookupData, setLookupData] = useState<any[]>([]);
    const [lookupTarget, setLookupTarget] = useState<'evaluator' | 'request' | null>(null);

    useImperativeHandle(ref, () => ({
      submit: handleSave,
      reject: handleReject,
    }));

    const openLookup = (target: 'evaluator' | 'request') => {
      if (readOnly) return;
      setLookupTarget(target);
      if (target === 'evaluator') {
        setLookupColumns([{ key: 'name', label: 'ผู้ประเมิน', width: '280px' }]);
        setLookupData(evaluators);
      } else {
        setLookupColumns([
          { key: 'requestNo', label: 'เลขที่ใบคำขอ', width: '160px' },
          { key: 'customer', label: 'ลูกค้า', width: '200px' },
          { key: 'vehicleModel', label: 'รุ่นรถ', width: '220px' },
          { key: 'chassisNo', label: 'เลขตัวถัง', width: '180px' },
        ]);
        setLookupData(
          loadValuationRequests().filter(
            (r) => r.status === 'รอการประเมิน' || r.status === 'กำลังดำเนินการ' || !r.evaluatedPrice,
          ),
        );
      }
      setLookupOpen(true);
    };

    const handleSelect = (row: any) => {
      if (!lookupTarget) return;
      if (lookupTarget === 'evaluator') {
        setFormData((prev) => ({ ...prev, evaluator: row.name || '' }));
      } else {
        setFormData((prev) => ({
          ...prev,
          requestNo: row.requestNo || '',
          branch: row.branch || prev.branch,
          customer: row.customer || prev.customer,
          brand: row.brand || '',
          model: row.model || '',
          vehicleModel: row.vehicleModel || `${row.brand || ''} ${row.model || ''}`.trim(),
          chassisNo: row.chassisNo || '',
          engineNo: row.engineNo || '',
          bodyCondition: row.bodyCondition || row.extCondition || 'good',
          extCondition: row.extCondition || 'good',
          intCondition: row.intCondition || 'good',
          engineCondition: row.engineCondition || 'good',
          photos: row.photos,
          video: row.video,
        }));
      }
      setLookupOpen(false);
    };

    const handleSave = () => onSave(formData);

    const handleReject = () => {
      const payload = { ...formData, status: 'ไม่ผ่านการประเมิน', evaluatedPrice: '0' };
      setFormData(payload);
      if (onReject) onReject(payload);
      else onSave(payload);
    };

    if (!open && !inline) return null;

    const lookupModal = (
      <LookupModal
        open={lookupOpen}
        title={lookupTarget === 'request' ? 'เลือกใบคำขอประเมิน' : 'เลือกผู้ประเมิน'}
        columns={lookupColumns}
        data={lookupData}
        onSelect={handleSelect}
        onClose={() => setLookupOpen(false)}
        selectOnRowClick
      />
    );

    const formBody = (
      <>
        <ValuationSection title="ข้อมูลเอกสาร" showDivider={false}>
          <ValuationGrid>
            <ValuationCol span={4}>
              <FormField label="วันที่บันทึกประเมิน" required>
                <InputField hideLabel type="date" value={formData.evaluationDate} onChange={() => {}} disabled />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="อ้างอิงใบคำขอประเมิน" required>
                <LookupField
                  hideLabel
                  value={formData.requestNo}
                  onClick={() => openLookup('request')}
                  placeholder="เลือกใบคำขอ"
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="สาขา">
                <InputField hideLabel value={formData.branch} onChange={() => {}} disabled />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="ผู้ประเมินราคา" required>
                <LookupField
                  hideLabel
                  value={formData.evaluator}
                  onClick={() => openLookup('evaluator')}
                  placeholder="เลือกผู้ประเมิน"
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={8}>
              <FormField label="ชื่อลูกค้า">
                <InputField hideLabel value={formData.customer} onChange={() => {}} disabled />
              </FormField>
            </ValuationCol>
          </ValuationGrid>
        </ValuationSection>

        <ValuationSection title="ข้อมูลทางเทคนิคของรถ (ดึงจากใบคำขอ)">
          <ValuationGrid>
            <ValuationCol span={4}>
              <FormField label="ยี่ห้อ">
                <InputField hideLabel value={formData.brand || formData.vehicleModel?.split(' ')[0] || ''} disabled onChange={() => {}} />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="รุ่น">
                <InputField hideLabel value={formData.model || formData.vehicleModel?.split(' ').slice(1).join(' ') || ''} disabled onChange={() => {}} />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="เลขตัวถัง (Chassis)">
                <InputField hideLabel value={formData.chassisNo} disabled onChange={() => {}} />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="เลขเครื่องยนต์">
                <InputField hideLabel value={formData.engineNo} disabled onChange={() => {}} />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="เลขทะเบียนรถ">
                <InputField hideLabel value={formData.licensePlate} disabled onChange={() => {}} />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="เลขไมล์ (km)">
                <InputField hideLabel value={formData.mileage} disabled onChange={() => {}} />
              </FormField>
            </ValuationCol>
          </ValuationGrid>
        </ValuationSection>

        <ValuationSection title="ผลการประเมินสภาพ (ดึงจากใบคำขอ)">
          <ValuationGrid>
            <ValuationCol span={4}>
              <FormField label="สภาพภายนอก">
                <SelectField hideLabel value={formData.extCondition} options={conditionOptions} disabled onChange={() => {}} />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="สภาพภายใน">
                <SelectField hideLabel value={formData.intCondition} options={conditionOptions} disabled onChange={() => {}} />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="สภาพเครื่องยนต์">
                <SelectField hideLabel value={formData.engineCondition} options={conditionOptions} disabled onChange={() => {}} />
              </FormField>
            </ValuationCol>
          </ValuationGrid>
        </ValuationSection>

        {(formData.photos?.length || formData.video) && (
          <ValuationSection title="ไฟล์แนบจากใบคำขอ">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 min-h-[120px]">
                {formData.photos?.length ? (
                  <div className="flex flex-wrap gap-2">
                    {formData.photos.map((photo, i) => (
                      <div key={i} className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                        <img src={photo} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400 py-4">
                    <TbCamera className="w-7 h-7 mb-1" />
                    <span className="text-sm">ไม่มีรูปภาพ</span>
                  </div>
                )}
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center min-h-[120px]">
                {formData.video ? (
                  <video src={formData.video} controls className="max-w-full max-h-[180px] rounded-lg" />
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <TbVideo className="w-7 h-7 mb-1" />
                    <span className="text-sm">ไม่มีวิดีโอ</span>
                  </div>
                )}
              </div>
            </div>
          </ValuationSection>
        )}

        <ValuationSection title="สรุปราคาประเมิน">
          <ValuationGrid>
            <ValuationCol span={4}>
              <FormField label="สถานะการประเมิน">
                <SelectField
                  hideLabel
                  value={formData.status}
                  onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
                  options={[
                    { value: 'ประเมินแล้ว', label: 'ระบุราคา (Submit)' },
                    { value: 'ไม่ผ่านการประเมิน', label: 'ไม่รับ/ไม่อนุมัติ (Reject)' },
                  ]}
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="ราคาประเมินที่เสนอ (บาท)" required={formData.status === 'ประเมินแล้ว'}>
                <InputField
                  hideLabel
                  type="number"
                  value={formData.evaluatedPrice}
                  onChange={(e) => setFormData((prev) => ({ ...prev, evaluatedPrice: e.target.value }))}
                  placeholder="0.00"
                  disabled={readOnly || formData.status === 'ไม่ผ่านการประเมิน'}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={12}>
              <FormField label="หมายเหตุการประเมิน">
                <textarea
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-primary-500 outline-none text-sm bg-white resize-none min-h-[80px] disabled:bg-gray-50"
                  value={formData.remark}
                  onChange={(e) => setFormData((prev) => ({ ...prev, remark: e.target.value }))}
                  placeholder="สรุปสภาพรถและเหตุผลการให้ราคา..."
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
          </ValuationGrid>
        </ValuationSection>

        {!readOnly && !inline && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="danger-solid" onClick={handleReject} icon={TbBan} size="md">
              ไม่ให้เลือก (Reject)
            </Button>
            <Button variant="primary" onClick={handleSave} icon={TbDeviceFloppy} size="md">
              กดส่งผลประเมิน
            </Button>
          </div>
        )}
      </>
    );

    if (inline) {
      return (
        <ValuationFormShell>
          {formBody}
          {lookupModal}
        </ValuationFormShell>
      );
    }

    return (
      <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative z-10 w-full max-w-5xl max-h-[90vh] overflow-y-auto">
          <ValuationFormShell>{formBody}</ValuationFormShell>
        </div>
        {lookupModal}
      </div>
    );
  },
);

export default ValuationRecordForm;
