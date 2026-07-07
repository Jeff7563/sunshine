/**
 * Modal: สร้างรุ่นสินค้าใหม่ (inline จากฟอร์มราคา)
 *
 * หน้าที่:
 * - รับชื่อเริ่มต้น + brandId แล้วบันทึกรุ่นใหม่ภายใต้ยี่ห้อที่เลือก
 *
 * เชื่อมกับ:
 * - เปิดจาก: pages/PriceSetup.tsx (เมื่อผู้ใช้พิมพ์ชื่อรุ่นใหม่ใน ProductIdentityFields)
 * - API: usePdProductModel → createModel
 */
import { useState, useEffect } from "react";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model";
import { Alert } from '@/utils/alerts/sweetalert';

interface ModelModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialName: string;
  brandId: number;
  onSuccess: (id: number) => void;
}

export const ModelModal = ({
  isOpen,
  onClose,
  initialName,
  brandId,
  onSuccess,
}: ModelModalProps) => {
  const { createModel } = usePdProductModel();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    remark: "",
    is_active: true,
  });

  useEffect(() => {
    if (isOpen) {
      setForm({
        name: initialName,
        remark: "",
        is_active: true,
      });
    }
  }, [isOpen, initialName]);

  const handleSubmit = async () => {
    if (!form.name || !brandId) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อและเลือกยี่ห้อ");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await createModel({
        model_name: form.name,
        brand_id: brandId,
        remark: form.remark,
        is_active: form.is_active,
      } as any);
      Alert.success("สำเร็จ", `เพิ่มรุ่น "${form.name}" เรียบร้อยแล้ว`);
      onSuccess(res.id);
      onClose();
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <ModalFrame
      title="เพิ่มรุ่นใหม่"
      maxWidth="md"
      onClose={onClose}
    >
      <div className="w-full max-w-md mx-auto space-y-5">
        <FormInput
          label="รุ่น"
          placeholder="กรอกชื่อรุ่น"
          value={form.name}
          onChange={(v) => setForm((p) => ({ ...p, name: v as string }))}
          required
        />
        <FormInput
          label="หมายเหตุ"
          placeholder="ระบุรายละเอียดเพิ่มเติม..."
          value={form.remark}
          onChange={(v) => setForm((p) => ({ ...p, remark: v as string }))}
        />
        <IsActive
          value={form.is_active}
          onChange={(v) => setForm((p) => ({ ...p, is_active: v }))}
        />
        <div className="flex justify-end gap-3 pt-4">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg"
          >
            ยกเลิก
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg"
          >
            บันทึก
          </button>
        </div>
      </div>
    </ModalFrame>
  );
};
