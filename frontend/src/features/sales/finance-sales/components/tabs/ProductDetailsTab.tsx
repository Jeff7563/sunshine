import { SectionTitle } from '@/components';
import { FormField as Field, InputField, LookupField } from '@/components/forms';

export const ProductDetailsTab = ({
  formState,
  setModalOpen,
  readOnly,
  brandOptions,
  modelOptions,
  variantOptions,
  colorOptions,
  sizeOptions,
  tradeInOptions,
}: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-6 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>

      <div className="space-y-4 pt-5 border-t border-slate-100 first:border-0 first:pt-0">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-2">
          รายละเอียดสินค้า
        </SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="เลขตัวถัง" required>
            <LookupField
              hideLabel
              value={formData.chassisNo || ''}
              onChange={(val: string | number) => setField('chassisNo', String(val))}
              placeholder="พิมพ์ค้นหาเลขตัวถัง..."
              options={tradeInOptions || []}
              onClick={() => {}}
            />
          </Field>
          <Field label="เลขเครื่อง" required>
            <InputField hideLabel value={formData.engineNo || ''} onChange={(e) => setField('engineNo', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
          <Field label="ยี่ห้อ">
            <LookupField
              label=""
              value={formData.brand}
              onChange={(val: string | number) => setField('brand', String(val))}
              placeholder="พิมพ์ค้นหายี่ห้อ..."
              options={brandOptions || []}
              onClick={() => setModalOpen?.('brand', true)}
            />
          </Field>
          <Field label="รุ่น">
            <LookupField
              label=""
              value={formData.model}
              onChange={(val: string | number) => setField('model', String(val))}
              placeholder="พิมพ์ค้นหารุ่น..."
              options={modelOptions || []}
              onClick={() => setModalOpen?.('model', true)}
            />
          </Field>
          <Field label="แบบ">
            <LookupField
              label=""
              value={formData.variant}
              onChange={(val: string | number) => setField('variant', String(val))}
              placeholder="พิมพ์ค้นหาแบบ..."
              options={variantOptions || []}
              onClick={() => setModalOpen?.('variant', true)}
            />
          </Field>
          <Field label="สี">
            <LookupField
              label=""
              value={formData.color}
              onChange={(val: string | number) => setField('color', String(val))}
              placeholder="พิมพ์ค้นหาสี..."
              options={colorOptions || []}
              onClick={() => setModalOpen?.('color', true)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
          <Field label="ขนาด CC.">
            <LookupField
              hideLabel
              value={formData.cc || ''}
              onChange={(val: string | number) => setField('cc', String(val))}
              placeholder="พิมพ์ค้นหาขนาด..."
              options={sizeOptions || []}
              onClick={() => setModalOpen?.('size', true)}
            />
          </Field>
          <Field label="สภาพรถ">
            <select className="w-full h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white" 
              value={formData.condition || ''} 
              onChange={(e) => setField('condition', e.target.value)}
            >
              <option value="">เลือก...</option>
              <option value="new">ใหม่</option>
              <option value="used">เก่า (มือสอง)</option>
            </select>
          </Field>
          <Field label="เกรด">
            <InputField hideLabel value={formData.grade || ''} onChange={(e) => setField('grade', e.target.value)} />
          </Field>
        </div>
      </div>

    </fieldset>
  );
};
