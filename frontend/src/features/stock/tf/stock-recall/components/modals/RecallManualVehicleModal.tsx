import { useEffect, useState } from 'react';
import { TbCar } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { BodyText } from '@/components/data-display/Typography';
import { SegmentedControl } from '@/components';
import { STOCK_INPUT_CLASS } from '@/features/stock/components';

export type ManualVehicleCondition = 'รถใหม่' | 'มือสอง';

export interface ManualVehicleFormData {
  chassis_no: string;
  engine_no: string;
  license_plate: string;
  brand_name: string;
  model_name: string;
  color_name: string;
  condition: ManualVehicleCondition;
}

const EMPTY_FORM: ManualVehicleFormData = {
  chassis_no: '',
  engine_no: '',
  license_plate: '',
  brand_name: '',
  model_name: '',
  color_name: '',
  condition: 'รถใหม่',
};

interface RecallManualVehicleModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ManualVehicleFormData) => void;
}

const RecallManualVehicleModal = ({ open, onClose, onSubmit }: RecallManualVehicleModalProps) => {
  const [form, setForm] = useState<ManualVehicleFormData>(EMPTY_FORM);

  useEffect(() => {
    if (open) setForm(EMPTY_FORM);
  }, [open]);

  const set = (key: keyof ManualVehicleFormData, value: string) =>
    setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.chassis_no.trim()) return;
    onSubmit({
      chassis_no: form.chassis_no.trim().toUpperCase(),
      engine_no: form.engine_no.trim().toUpperCase(),
      license_plate: form.license_plate.trim(),
      brand_name: form.brand_name.trim(),
      model_name: form.model_name.trim(),
      color_name: form.color_name.trim(),
      condition: form.condition,
    });
    onClose();
  };

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="เพิ่มรายการนอกระบบ"
      subtitle="กรอกข้อมูลรถที่ไม่มีในสต็อก — เลขถังหรือรายการที่ยังไม่ได้ลงระบบ"
      icon={<TbCar className="w-5 h-5" />}
      widthClass="max-w-[min(640px,94vw)]"
      footer={
        <>
          <span className="text-sm text-zinc-500 hidden sm:inline">
            กรอกเลขตัวถังอย่างน้อย 1 รายการ
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              form="recall-manual-vehicle-form"
              disabled={!form.chassis_no.trim()}
              className="px-4 py-2 text-sm font-semibold text-primary-text bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors disabled:opacity-40"
            >
              เพิ่มรายการ
            </button>
          </div>
        </>
      }
    >
      <form id="recall-manual-vehicle-form" onSubmit={handleSubmit}>
        <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4 p-5">
            <div className="sm:col-span-2">
              <BodyText as="label" className="text-[13px] font-medium text-slate-700 block mb-1.5">
                สภาพรถ
              </BodyText>
              <SegmentedControl
                options={[
                  { value: 'รถใหม่' as const, label: 'รถใหม่' },
                  { value: 'มือสอง' as const, label: 'รถมือสอง' },
                ]}
                value={form.condition}
                onChange={(v) => set('condition', v)}
                wrapperClass="w-full"
              />
            </div>

            <div className="sm:col-span-2">
              <BodyText as="label" className="text-[13px] font-medium text-slate-700 block mb-1.5">
                เลขตัวถัง <span className="text-rose-500">*</span>
              </BodyText>
              <input
                type="text"
                value={form.chassis_no}
                onChange={(e) => set('chassis_no', e.target.value.toUpperCase())}
                className={`${STOCK_INPUT_CLASS} font-mono`}
                placeholder="ระบุเลขตัวถัง"
                autoFocus
                required
              />
            </div>

            <div>
              <BodyText as="label" className="text-[13px] font-medium text-slate-700 block mb-1.5">เลขเครื่อง</BodyText>
              <input
                type="text"
                value={form.engine_no}
                onChange={(e) => set('engine_no', e.target.value.toUpperCase())}
                className={`${STOCK_INPUT_CLASS} font-mono`}
                placeholder="เลขเครื่อง"
              />
            </div>

            <div>
              <BodyText as="label" className="text-[13px] font-medium text-slate-700 block mb-1.5">เลขทะเบียน</BodyText>
              <input
                type="text"
                value={form.license_plate}
                onChange={(e) => set('license_plate', e.target.value)}
                className={STOCK_INPUT_CLASS}
                placeholder="ทะเบียนรถ"
              />
            </div>

            <div>
              <BodyText as="label" className="text-[13px] font-medium text-slate-700 block mb-1.5">ยี่ห้อ</BodyText>
              <input
                type="text"
                value={form.brand_name}
                onChange={(e) => set('brand_name', e.target.value)}
                className={STOCK_INPUT_CLASS}
                placeholder="ยี่ห้อ"
              />
            </div>

            <div>
              <BodyText as="label" className="text-[13px] font-medium text-slate-700 block mb-1.5">รุ่น</BodyText>
              <input
                type="text"
                value={form.model_name}
                onChange={(e) => set('model_name', e.target.value)}
                className={STOCK_INPUT_CLASS}
                placeholder="รุ่นสินค้าย่อย"
              />
            </div>

            <div className="sm:col-span-2">
              <BodyText as="label" className="text-[13px] font-medium text-slate-700 block mb-1.5">สี</BodyText>
              <input
                type="text"
                value={form.color_name}
                onChange={(e) => set('color_name', e.target.value)}
                className={STOCK_INPUT_CLASS}
                placeholder="สี"
              />
            </div>
          </div>
        </div>
      </form>
    </DetailModalShell>
  );
};

export default RecallManualVehicleModal;
