/**
 * Modal: สร้างยี่ห้อสินค้าใหม่ (inline จากฟอร์มราคา)
 *
 * หน้าที่:
 * - รับชื่อเริ่มต้นจาก InlineCreateSelect แล้วบันทึกยี่ห้อใหม่
 *
 * เชื่อมกับ:
 * - เปิดจาก: pages/PriceSetup.tsx (เมื่อผู้ใช้พิมพ์ชื่อยี่ห้อใหม่ใน ProductIdentityFields)
 * - API: usePdProductBrand → createBrand
 */
import { useState, useEffect } from "react";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand";
import { Alert } from '@/utils/alerts/sweetalert';

interface BrandModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialName: string;
  onSuccess: (id: number) => void;
}

export const BrandModal = ({
  isOpen,
  onClose,
  initialName,
  onSuccess,
}: BrandModalProps) => {
  const { createBrand } = usePdProductBrand();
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
    if (!form.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await createBrand(form as any);
      Alert.success("สำเร็จ", `เพิ่มยี่ห้อ "${form.name}" เรียบร้อยแล้ว`);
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
      title="เพิ่มยี่ห้อใหม่"
      maxWidth="md"
      onClose={onClose}
    >
      <div className="w-full max-w-md mx-auto space-y-5">
        <FormInput
          label="ชื่อยี่ห้อ"
          placeholder="กรอกชื่อ"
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
