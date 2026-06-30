import { SectionTitle } from '@/components';
import { FormField as Field, InputField, LookupField } from '@/components/forms';

const selectCls =
  'w-full h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white disabled:bg-gray-50 disabled:text-gray-400';

const GRADE_OPTIONS = ['A+', 'A', 'B+', 'B', 'C', 'D'];

export const ProductDetailsTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;
  const isUsed = formData.condition === 'used';

  const handleConditionChange = (value: string) => {
    setField('condition', value);
    if (value !== 'used') {
      setField('grade', '');
    }
  };

  return (
    <fieldset
      disabled={readOnly}
      className={`space-y-6 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}
    >
      <div className="space-y-4 pt-2">
        <SectionTitle
          as="h3"
          className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2"
        >
          รายละเอียดสินค้า
        </SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="เลขตัวถัง" required>
            <InputField
              hideLabel
              value={formData.chassisNo || ''}
              onChange={(e) => setField('chassisNo', e.target.value)}
              placeholder="เลขตัวถัง"
            />
          </Field>
          <Field label="เลขเครื่อง" required>
            <InputField
              hideLabel
              value={formData.engineNo || ''}
              onChange={(e) => setField('engineNo', e.target.value)}
              placeholder="เลขเครื่อง"
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field label="ยี่ห้อ">
            <LookupField
              hideLabel
              value={formData.brand}
              placeholder="เลือกยี่ห้อ"
              onClick={() => setModalOpen?.('brand', true)}
            />
          </Field>
          <Field label="รุ่น">
            <LookupField
              hideLabel
              value={formData.model}
              placeholder="เลือกรุ่น"
              onClick={() => setModalOpen?.('model', true)}
            />
          </Field>
          <Field label="แบบ">
            <LookupField
              hideLabel
              value={formData.variant}
              placeholder="เลือกแบบ"
              onClick={() => setModalOpen?.('variant', true)}
            />
          </Field>
          <Field label="สี">
            <LookupField
              hideLabel
              value={formData.color}
              placeholder="เลือกสี"
              onClick={() => setModalOpen?.('color', true)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="ขนาด CC.">
            <InputField
              hideLabel
              value={formData.cc || ''}
              onChange={(e) => setField('cc', e.target.value)}
              placeholder="เช่น 125, 155"
            />
          </Field>
          <Field label="สภาพรถ (ใหม่/เก่า)" required>
            <select
              className={selectCls}
              value={formData.condition || ''}
              onChange={(e) => handleConditionChange(e.target.value)}
            >
              <option value="">เลือก...</option>
              <option value="new">ใหม่</option>
              <option value="used">เก่า</option>
            </select>
          </Field>
          <Field label="เกรด" required={isUsed}>
            <select
              className={selectCls}
              value={formData.grade || ''}
              onChange={(e) => setField('grade', e.target.value)}
              disabled={!isUsed}
            >
              <option value="">{isUsed ? 'เลือกเกรด...' : 'เลือกสภาพเก่าก่อน'}</option>
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>
    </fieldset>
  );
};
