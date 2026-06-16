import { useState, useEffect } from "react";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import FormInput from "@/features/parameters/shared/components/FormInput";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";
import { Alert } from "@/utils/sweetalert";

interface ProductTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialName: string;
  onSuccess: (id: number) => void;
}

export const ProductTypeModal = ({
  isOpen,
  onClose,
  initialName,
  onSuccess,
}: ProductTypeModalProps) => {
  const { createProductType } = usePdProductType();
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
      const res = await createProductType({
        category_name: form.name,
        remark: form.remark,
        is_active: form.is_active,
      } as any);
      Alert.success(
        "สำเร็จ",
        `เพิ่มประเภทสินค้า "${form.name}" เรียบร้อยแล้ว`,
      );
      onSuccess(res.category_id);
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
      title="เพิ่มประเภทสินค้าใหม่"
      maxWidth="md"
      onClose={onClose}
    >
      <div className="w-full max-w-md mx-auto space-y-5">
        <FormInput
          label="ชื่อประเภทสินค้า"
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
