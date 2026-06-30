import { SectionTitle } from '@/components';
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import { TbPlus, TbTrash } from 'react-icons/tb';

export const ContactTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Primary Contacts */}
      <div className="space-y-4">
        <SectionTitle as="h3" className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2 mb-4">ช่องทางติดต่ออื่นๆ</SectionTitle>
        <div className="grid grid-cols-12 gap-4">
          <Field label="Line ID" className="col-span-12 md:col-span-6">
            <InputField hideLabel value={formData.lineId || ''} onChange={(e) => setField('lineId', e.target.value)} />
          </Field>
          <Field label="Email" className="col-span-12 md:col-span-6">
            <InputField type="email" hideLabel value={formData.email || ''} onChange={(e) => setField('email', e.target.value)} />
          </Field>
        </div>
      </div>

      {/* References & Village Headman in one card */}
      <div className="space-y-6 pt-6 border-t border-slate-100">
        <div className="flex justify-between items-center mb-4">
          <SectionTitle as="h3" className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">บุคคลที่สามารถติดต่อได้ (บุคคลอ้างอิง / ผู้นำชุมชน)</SectionTitle>
          {!readOnly && (
            <button
              type="button"
              onClick={() => {
                const contacts = formData.contacts || [];
                setField('contacts', [...contacts, { type: '', name: '', nickname: '', tel: '', address: '' }]);
              }}
              className="flex items-center gap-1 text-sm text-primary-600 font-semibold hover:text-primary-700 bg-primary-50 px-3 py-1 rounded-lg"
            >
              <TbPlus size={16} />
              เพิ่มผู้ติดต่อ
            </button>
          )}
        </div>
        
        {(!formData.contacts || formData.contacts.length === 0) ? (
          <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
            ไม่มีข้อมูลผู้ติดต่อ กดปุ่ม "เพิ่มผู้ติดต่อ" เพื่อระบุข้อมูล
          </div>
        ) : (
          <div className="space-y-4">
            {formData.contacts.map((contact: any, index: number) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg bg-gray-50/50 relative">
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      const newContacts = formData.contacts.filter((_: any, i: number) => i !== index);
                      setField('contacts', newContacts);
                    }}
                    className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <TbTrash size={18} />
                  </button>
                )}
                <div className="grid grid-cols-12 gap-4">
                  <Field label="ประเภทผู้ติดต่อ" className="col-span-12 md:col-span-4" required>
                    <select
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]"
                      value={contact.type || ''}
                      onChange={(e) => {
                        const newContacts = [...formData.contacts];
                        newContacts[index] = { ...newContacts[index], type: e.target.value };
                        setField('contacts', newContacts);
                      }}
                      disabled={readOnly}
                    >
                      <option value="">เลือกประเภท...</option>
                      <option value="reference">บุคคลอ้างอิง</option>
                      <option value="headman">ผู้ใหญ่บ้าน</option>
                      <option value="kamnan">กำนัน</option>
                      <option value="leader">ผู้นำชุมชน</option>
                      <option value="other">อื่นๆ</option>
                    </select>
                  </Field>
                  <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-4" required>
                    <InputField
                      hideLabel
                      value={contact.name || ''}
                      onChange={(e) => {
                        const newContacts = [...formData.contacts];
                        newContacts[index] = { ...newContacts[index], name: e.target.value };
                        setField('contacts', newContacts);
                      }}
                    />
                  </Field>
                  <Field label="เบอร์โทรศัพท์" className="col-span-12 md:col-span-4" required>
                    <InputField
                      hideLabel
                      value={contact.tel || ''}
                      onChange={(e) => {
                        const newContacts = [...formData.contacts];
                        newContacts[index] = { ...newContacts[index], tel: e.target.value.replace(/\D/g, '').slice(0, 10) };
                        setField('contacts', newContacts);
                      }}
                      maxLength={10}
                      placeholder="08XXXXXXXX"
                    />
                  </Field>

                  {contact.type === 'reference' && (
                    <>
                      <Field label="ชื่อเล่น" className="col-span-12 md:col-span-4">
                        <InputField
                          hideLabel
                          value={contact.nickname || ''}
                          onChange={(e) => {
                            const newContacts = [...formData.contacts];
                            newContacts[index] = { ...newContacts[index], nickname: e.target.value };
                            setField('contacts', newContacts);
                          }}
                        />
                      </Field>
                      <Field label="ชื่อผู้ใหญ่บ้าน" className="col-span-12 md:col-span-8">
                        <InputField
                          hideLabel
                          value={contact.headmanName || ''}
                          onChange={(e) => {
                            const newContacts = [...formData.contacts];
                            newContacts[index] = { ...newContacts[index], headmanName: e.target.value };
                            setField('contacts', newContacts);
                          }}
                          placeholder="ระบุชื่อผู้ใหญ่บ้าน"
                        />
                      </Field>
                    </>
                  )}

                  <Field label="ที่อยู่" className="col-span-12">
                    <InputField
                      hideLabel
                      value={contact.address || ''}
                      onChange={(e) => {
                        const newContacts = [...formData.contacts];
                        newContacts[index] = { ...newContacts[index], address: e.target.value };
                        setField('contacts', newContacts);
                      }}
                      placeholder="ที่อยู่ผู้ติดต่อ"
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </fieldset>
  );
};
