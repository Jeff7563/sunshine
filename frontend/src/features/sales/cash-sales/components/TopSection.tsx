import { SectionTitle } from '@/components';
import React, { useState } from 'react';
import { FormField as Field, InputField } from '@/components/forms';
import Button from '@/components/forms/Button';
import { TbIdBadge, TbScan } from 'react-icons/tb';
import { OcrScannerModal } from '@/components/forms/id-scanner';

export const TopSection = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;
  const [ocrOpen, setOcrOpen] = useState(false);

  return (
    <fieldset disabled={readOnly} className={`bg-white px-8 pt-6 pb-4 border-b border-gray-100 flex flex-col gap-6 shrink-0 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <SectionTitle as="h3" className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <TbIdBadge className="text-primary-500" size={18} />
            ข้อมูลผู้ซื้อ (ตามบัตรประชาชน)
          </SectionTitle>
          {!readOnly && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={TbScan}
                onClick={() => setOcrOpen(true)}
              >
                สแกนรูปภาพ (OCR)
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={TbIdBadge}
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

        <div className="grid grid-cols-12 gap-4">
          <Field label="เลขบัตรประชาชน" className="col-span-12 md:col-span-4" required>
            <InputField hideLabel type="text" value={formData.idCard || ""} onChange={(e) => setField("idCard", e.target.value)} />
          </Field>
          <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-8" required>
            <InputField hideLabel type="text" value={formData.fullName || ""} onChange={(e) => setField("fullName", e.target.value)} />
          </Field>
        </div>
      </div>
      
      {ocrOpen && (
        <OcrScannerModal
          isOpen={ocrOpen}
          onClose={() => setOcrOpen(false)}
          onConfirm={(data: any) => {
             setField("idCard", data?.idNumber || '');
             setField("fullName", `${data?.firstName || ''} ${data?.lastName || ''}`.trim());
             setOcrOpen(false);
          }}
        />
      )}
    </fieldset>
  );
};
