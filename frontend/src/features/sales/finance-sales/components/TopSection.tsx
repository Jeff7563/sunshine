import { SectionTitle } from '@/components';

import { FormField as Field, InputField } from '@/components/forms';
import Button from '@/components/forms/Button';
import { TbIdBadge, TbScan } from 'react-icons/tb';


export const TopSection = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`bg-white px-8 pt-6 pb-4 border-b border-gray-100 flex flex-col gap-6 shrink-0 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      <div className="relative space-y-5">
        <div className="absolute -top-10 -right-10 text-indigo-500/5 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12">
          <TbIdBadge size={180} />
        </div>
        <div className="relative space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-indigo-100/50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-100/80 text-indigo-600 rounded-xl shadow-inner">
                <TbIdBadge size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-indigo-900 tracking-tight">ข้อมูลผู้ซื้อ (ตามบัตรประชาชน)</h3>
                <p className="text-xs text-indigo-600/70 mt-0.5">เสียบบัตรประชาชนเพื่ออ่านข้อมูล</p>
              </div>
            </div>
            {!readOnly && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  icon={TbScan}
                  className="bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50 active:scale-95 transition-all shadow-sm"
                  onClick={() => alert('กรุณาใช้ฟังก์ชันอัปโหลดภาพ (OCR) ในแท็บเอกสารแนบ')}
                >
                  สแกนรูปภาพ (OCR)
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={TbIdBadge}
                  className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all shadow-sm"
                  onClick={async () => {
                    const { Alert } = await import('@/utils/sweetalert');
                    const thaiIdCardApi = (await import('@/features/sales/customer/services/thaiIdCardApi')).default;
                    
                    Alert.loading("กำลังอ่านบัตรประชาชน", "กรุณาเสียบบัตรค้างไว้จนกว่าระบบจะอ่านเสร็จ");
                    try {
                      const card = await thaiIdCardApi.readCard();
                      setField("idCard", card.idCard || '');
                      setField("fullName", [card.prefix, card.firstName, card.lastName].filter(Boolean).join(" ").trim());
                      Alert.close();
                      await Alert.success("อ่านบัตรประชาชนสำเร็จ", "ระบบดึงข้อมูลจากบัตรมาใส่ในฟอร์มแล้ว");
                    } catch (err: any) {
                      Alert.close();
                      await Alert.error("อ่านบัตรประชาชนไม่สำเร็จ", err?.message || "เกิดข้อผิดพลาด");
                    }
                  }}
                >
                  อ่านจากเครื่องเสียบบัตร
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-12 gap-5">
            <Field label="เลขบัตรประชาชน / เลขนิติบุคคล" className="col-span-12 md:col-span-4" required>
              <InputField hideLabel type="text" value={formData.idCard || ""} onChange={(e) => setField("idCard", e.target.value)} />
            </Field>
            <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-4" required>
              <InputField hideLabel type="text" value={formData.fullName || ""} onChange={(e) => setField("fullName", e.target.value)} />
            </Field>
            <Field label="บริษัท" className="col-span-12 md:col-span-4">
              <InputField hideLabel type="text" value={formData.company || ""} onChange={(e) => setField("company", e.target.value)} placeholder="ระบุบริษัท (ถ้ามี)" />
            </Field>
          </div>
        </div>
      </div>
      
      {/* OcrScannerModal was moved to AttachmentsTab via SmartImageUploader */}
    </fieldset>
  );
};
