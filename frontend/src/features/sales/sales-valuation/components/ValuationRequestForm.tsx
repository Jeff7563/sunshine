import { useState, forwardRef, useImperativeHandle, useMemo, useEffect, useRef } from 'react';
import { FormField } from '@/components/forms';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import LookupModal, { LookupColumn } from '@/components/forms/LookupModal';
import Button from '@/components/forms/Button';
import SelectField from '@/components/forms/SelectField';
import { TbDeviceFloppy, TbX, TbCamera, TbVideo } from 'react-icons/tb';
import { PriceEvaluationRequest } from '@/regionAPI/sl/sl_sales_valuation/hooks/useValuationRequestForm';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';
import { useCtmCustomers } from '@/regionAPI/ctm/ctm_customers/queries';
import { usePdProductBrand, usePdProductModel } from '@/regionAPI/pd';
import { Alert } from '@/utils/alerts/sweetalert';
import { ValuationCol, ValuationFormShell, ValuationGrid, ValuationSection } from './ValuationFormLayout';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (payload: any) => void;
  inline?: boolean;
  readOnly?: boolean;
  formData: PriceEvaluationRequest;
  setFormData: React.Dispatch<React.SetStateAction<PriceEvaluationRequest>>;
}

export interface ValuationRequestFormRef {
  submit: () => void;
}

const conditionOptions = [
  { value: 'excellent', label: 'ดีเยี่ยม (A)' },
  { value: 'good', label: 'ดี (B)' },
  { value: 'fair', label: 'พอใช้ (C)' },
  { value: 'poor', label: 'ต้องปรับปรุง (D)' },
];

const MAX_VIDEO_SECONDS = 20;

const ValuationRequestForm = forwardRef<ValuationRequestFormRef, Props>(
  ({ open, onClose, onSave, inline, readOnly, formData, setFormData }, ref) => {
    const { items: branchItems } = useSetupBranch();
    const { data: systemUsers, fetchUsers } = useSystemUsers();
    const { data: customerRecords, refetch: fetchCustomers } = useCtmCustomers();
    const { data: brandRecords, refetch: fetchBrands } = usePdProductBrand();
    const { data: modelRecords, refetch: fetchModels } = usePdProductModel();

    const branches = useMemo(
      () => branchItems.map((b) => ({ id: String(b.id), name: b.og_branch_name })),
      [branchItems],
    );

    const users = useMemo(
      () =>
        (systemUsers || []).map((u) => ({
          id: u.username,
          name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username || '-',
        })),
      [systemUsers],
    );

    const customers = useMemo(
      () =>
        (customerRecords || []).map((c) => ({
          id: String(c.id),
          code: c.customerCode || String(c.id),
          name: c.fullName || c.firstName || c.customerCode || '-',
        })),
      [customerRecords],
    );

    const brands = useMemo(
      () => (brandRecords || []).map((b: any) => ({ id: String(b.id), name: b.name ?? b.brand_name })),
      [brandRecords],
    );

    const models = useMemo(
      () => (modelRecords || []).map((m: any) => ({ id: String(m.id), name: m.name ?? m.model_name })),
      [modelRecords],
    );

    useEffect(() => {
      fetchUsers();
      fetchCustomers();
      fetchBrands();
      fetchModels();
    }, [fetchUsers, fetchCustomers, fetchBrands, fetchModels]);

    const [lookupOpen, setLookupOpen] = useState(false);
    const [lookupColumns, setLookupColumns] = useState<LookupColumn[]>([]);
    const [lookupData, setLookupData] = useState<any[]>([]);
    const [lookupTarget, setLookupTarget] = useState<'branch' | 'requester' | 'customer' | 'brand' | 'model' | null>(null);

    const photoInputRef = useRef<HTMLInputElement>(null);
    const videoInputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({ submit: handleSave }));

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        const newPhotos = Array.from(e.target.files).map((file) => URL.createObjectURL(file));
        setFormData((prev) => ({ ...prev, photos: [...(prev.photos || []), ...newPhotos] }));
      }
      if (photoInputRef.current) photoInputRef.current.value = '';
    };

    const removePhoto = (index: number) => {
      setFormData((prev) => {
        const newPhotos = [...(prev.photos || [])];
        newPhotos.splice(index, 1);
        return { ...prev, photos: newPhotos };
      });
    };

    const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const videoEl = document.createElement('video');
      videoEl.preload = 'metadata';
      videoEl.onloadedmetadata = () => {
        window.URL.revokeObjectURL(videoEl.src);
        if (videoEl.duration > MAX_VIDEO_SECONDS + 0.5) {
          Alert.warning('วิดีโอยาวเกินไป', `กรุณาแนบคลิปไม่เกิน ${MAX_VIDEO_SECONDS} วินาที`);
          if (videoInputRef.current) videoInputRef.current.value = '';
          return;
        }
        setFormData((prev) => ({ ...prev, video: URL.createObjectURL(file) }));
      };
      videoEl.src = URL.createObjectURL(file);
      if (videoInputRef.current) videoInputRef.current.value = '';
    };

    const openLookup = (target: 'branch' | 'requester' | 'customer' | 'brand' | 'model') => {
      if (readOnly) return;
      setLookupTarget(target);
      if (target === 'branch') {
        setLookupColumns([{ key: 'name', label: 'สาขา', width: '280px' }]);
        setLookupData(branches);
      } else if (target === 'requester') {
        setLookupColumns([{ key: 'name', label: 'พนักงาน', width: '280px' }]);
        setLookupData(users);
      } else if (target === 'brand') {
        setLookupColumns([{ key: 'name', label: 'ยี่ห้อ', width: '280px' }]);
        setLookupData(brands);
      } else if (target === 'model') {
        setLookupColumns([{ key: 'name', label: 'รุ่น', width: '280px' }]);
        setLookupData(models);
      } else {
        setLookupColumns([
          { key: 'code', label: 'รหัสลูกค้า', width: '140px' },
          { key: 'name', label: 'ชื่อลูกค้า', width: '320px' },
        ]);
        setLookupData(customers);
      }
      setLookupOpen(true);
    };

    const handleSelect = (row: any) => {
      if (!lookupTarget) return;
      if (lookupTarget === 'branch') setFormData((prev) => ({ ...prev, branch: row.name || '' }));
      if (lookupTarget === 'requester') setFormData((prev) => ({ ...prev, requester: row.name || '' }));
      if (lookupTarget === 'customer') setFormData((prev) => ({ ...prev, customer: row.name || '' }));
      if (lookupTarget === 'brand') setFormData((prev) => ({ ...prev, brand: row.name || '' }));
      if (lookupTarget === 'model') setFormData((prev) => ({ ...prev, model: row.name || '' }));
      setLookupOpen(false);
    };

    const handleSave = () => {
      onSave({
        ...formData,
        vehicleModel: `${formData.brand} ${formData.model}`.trim(),
      });
    };

    if (!open && !inline) return null;

    const lookupModal = (
      <LookupModal
        open={lookupOpen}
        title={
          lookupTarget === 'customer'
            ? 'เลือกลูกค้า'
            : lookupTarget === 'branch'
              ? 'เลือกสาขา'
              : lookupTarget === 'brand'
                ? 'เลือกยี่ห้อ'
                : lookupTarget === 'model'
                  ? 'เลือกรุ่น'
                  : 'เลือกพนักงาน'
        }
        columns={lookupColumns}
        data={lookupData}
        onSelect={handleSelect}
        onClose={() => setLookupOpen(false)}
        selectOnRowClick
      />
    );

    const formBody = (
      <>
        <ValuationSection title="ข้อมูลทั่วไป" showDivider={false}>
          <ValuationGrid>
            <ValuationCol span={4}>
              <FormField label="เลขที่ใบขอประเมินรถ">
                <InputField
                  hideLabel
                  value={formData.requestNo || '-'}
                  onChange={() => {}}
                  disabled
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="วันที่ขอประเมินรถ" required>
                <InputField hideLabel type="date" value={formData.requestDate} onChange={() => {}} disabled />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="สาขา" required>
                <LookupField
                  hideLabel
                  value={formData.branch}
                  onChange={(val: string | number) => setFormData((prev) => ({ ...prev, branch: String(val) }))}
                  onClick={() => openLookup('branch')}
                  placeholder="พิมพ์ค้นหาสาขา..."
                  options={branches.map((b) => ({ value: b.name ?? '', label: b.name ?? '' }))}
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="พนักงานผู้ขอประเมินราคารถ" required>
                <LookupField
                  hideLabel
                  value={formData.requester}
                  onChange={(val: string | number) => setFormData((prev) => ({ ...prev, requester: String(val) }))}
                  onClick={() => openLookup('requester')}
                  placeholder="พิมพ์ค้นหาพนักงาน..."
                  options={users.map((u) => ({ value: u.name, label: u.name }))}
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={8}>
              <FormField label="รหัสลูกค้า" required>
                <LookupField
                  hideLabel
                  value={formData.customer}
                  onChange={(val: string | number) => setFormData((prev) => ({ ...prev, customer: String(val) }))}
                  onClick={() => openLookup('customer')}
                  placeholder="พิมพ์ค้นหาลูกค้า..."
                  options={customers.map((c) => ({ value: c.name, label: `${c.code} - ${c.name}` }))}
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
          </ValuationGrid>
        </ValuationSection>

        <ValuationSection title="รายละเอียดรถ">
          <ValuationGrid>
            <ValuationCol span={3}>
              <FormField label="ยี่ห้อ" required>
                <LookupField
                  hideLabel
                  value={formData.brand}
                  onChange={(val: string | number) => setFormData((prev) => ({ ...prev, brand: String(val) }))}
                  onClick={() => openLookup('brand')}
                  placeholder="พิมพ์ค้นหายี่ห้อ..."
                  options={brands.map((b) => ({ value: b.name, label: b.name }))}
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={3}>
              <FormField label="รุ่น" required>
                <LookupField
                  hideLabel
                  value={formData.model}
                  onChange={(val: string | number) => setFormData((prev) => ({ ...prev, model: String(val) }))}
                  onClick={() => openLookup('model')}
                  placeholder="พิมพ์ค้นหารุ่น..."
                  options={models.map((m) => ({ value: m.name, label: m.name }))}
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={3}>
              <FormField label="เลขตัวถัง" required>
                <InputField
                  hideLabel
                  value={formData.chassisNo}
                  onChange={(e) => setFormData((prev) => ({ ...prev, chassisNo: e.target.value }))}
                  placeholder="ระบุเลขตัวถัง"
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={3}>
              <FormField label="เลขเครื่อง">
                <InputField
                  hideLabel
                  value={formData.engineNo}
                  onChange={(e) => setFormData((prev) => ({ ...prev, engineNo: e.target.value }))}
                  placeholder="ระบุเลขเครื่องยนต์"
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
          </ValuationGrid>
        </ValuationSection>

        <ValuationSection title="สภาพรถเบื้องต้น">
          <ValuationGrid>
            <ValuationCol span={4}>
              <FormField label="สภาพตัวรถ (ภายนอก)">
                <SelectField
                  hideLabel
                  value={formData.extCondition}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      extCondition: e.target.value,
                      bodyCondition: e.target.value,
                    }))
                  }
                  options={conditionOptions}
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="สภาพตัวรถ (ภายใน)">
                <SelectField
                  hideLabel
                  value={formData.intCondition}
                  onChange={(e) => setFormData((prev) => ({ ...prev, intCondition: e.target.value }))}
                  options={conditionOptions}
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
            <ValuationCol span={4}>
              <FormField label="สภาพเครื่องยนต์ (ภายใน)">
                <SelectField
                  hideLabel
                  value={formData.engineCondition}
                  onChange={(e) => setFormData((prev) => ({ ...prev, engineCondition: e.target.value }))}
                  options={conditionOptions}
                  disabled={readOnly}
                />
              </FormField>
            </ValuationCol>
          </ValuationGrid>
        </ValuationSection>

        <ValuationSection title="ไฟล์แนบ (รูปภาพ / วิดีโอ)">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center text-center min-h-[160px] transition ${readOnly ? 'opacity-80' : 'cursor-pointer hover:bg-gray-50 hover:border-gray-300'}`}
              onClick={() => !readOnly && photoInputRef.current?.click()}
            >
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="hidden"
                ref={photoInputRef}
                onChange={handlePhotoUpload}
                disabled={readOnly}
              />
              {formData.photos?.length > 0 ? (
                <div className="flex flex-wrap gap-2 w-full justify-center" onClick={(e) => e.stopPropagation()}>
                  {formData.photos.map((photo, i) => (
                    <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                      <img src={photo} alt={`Car ${i + 1}`} className="w-full h-full object-cover" />
                      {!readOnly && (
                        <button
                          type="button"
                          onClick={() => removePhoto(i)}
                          className="absolute top-0.5 right-0.5 bg-white/90 p-0.5 rounded-full text-red-500"
                        >
                          <TbX className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-50"
                    >
                      <TbCamera className="w-5 h-5" />
                      <span className="text-[10px] mt-0.5">เพิ่ม</span>
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <TbCamera className="w-7 h-7 text-gray-400 mb-2" />
                  <span className="text-sm font-medium text-gray-700">แนบรูปรถ</span>
                  <span className="text-xs text-gray-500 mt-1">JPG, PNG — ใช้กล้องมือถือได้</span>
                </>
              )}
            </div>

            <div
              className={`border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center text-center min-h-[160px] transition ${readOnly ? 'opacity-80' : 'cursor-pointer hover:bg-gray-50 hover:border-gray-300'}`}
              onClick={() => !readOnly && !formData.video && videoInputRef.current?.click()}
            >
              <input
                type="file"
                accept="video/mp4,video/quicktime"
                capture="environment"
                className="hidden"
                ref={videoInputRef}
                onChange={handleVideoUpload}
                disabled={readOnly}
              />
              {formData.video ? (
                <div className="w-full flex justify-center" onClick={(e) => e.stopPropagation()}>
                  <div className="relative w-full max-w-[240px] aspect-video rounded-lg overflow-hidden bg-black border border-gray-200">
                    <video src={formData.video} controls className="w-full h-full object-contain" />
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, video: null }))}
                        className="absolute top-1 right-1 bg-white/90 p-0.5 rounded-full text-red-500"
                      >
                        <TbX className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <TbVideo className="w-7 h-7 text-gray-400 mb-2" />
                  <span className="text-sm font-medium text-gray-700">แนบคลิปวิดีโอ (สูงสุด 20 วิ)</span>
                  <span className="text-xs text-gray-500 mt-1">MP4, MOV</span>
                </>
              )}
            </div>
          </div>
        </ValuationSection>

        <ValuationSection title="เพิ่มเติม">
          <FormField label="หมายเหตุเพิ่มเติม">
            <textarea
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-primary-500 outline-none text-sm bg-white resize-none min-h-[80px] disabled:bg-gray-50"
              value={formData.remark}
              onChange={(e) => setFormData((prev) => ({ ...prev, remark: e.target.value }))}
              placeholder="รายละเอียดที่ต้องการเน้นเป็นพิเศษ..."
              disabled={readOnly}
            />
          </FormField>
        </ValuationSection>

        {!readOnly && !inline && (
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-gray-100">
            <Button variant="outline" onClick={onClose} icon={TbX} size="md">
              ยกเลิก
            </Button>
            <Button variant="primary" onClick={handleSave} icon={TbDeviceFloppy} size="md">
              บันทึกคำขอ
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
          <ValuationFormShell>
            {formBody}
          </ValuationFormShell>
        </div>
        {lookupModal}
      </div>
    );
  },
);

export default ValuationRequestForm;
