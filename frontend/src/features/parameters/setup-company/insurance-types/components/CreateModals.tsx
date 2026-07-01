import FormInput from "@/features/parameters/shared/components/FormInput";
import IsActive from "@/features/parameters/shared/components/IsActive";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import type { SelectOption } from "@/components/forms/InlineCreateSelect";
import type { InsInsuranceTypeUpsertPayload } from "@/regionAPI/ins/ins_insurance_types/types";
import type { PdProductBrandUpsertPayload } from "@/regionAPI/pd/pd_product_brand/types";
import type { PdProductSubmodelUpsertPayload } from "@/regionAPI/pd/pd_product_submodel/types";
import ModalFormActions from "./ModalFormActions";

interface CreateModalProps {
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

interface InsuranceTypeCreateModalProps extends CreateModalProps {
  form: InsInsuranceTypeUpsertPayload;
  onChange: (form: InsInsuranceTypeUpsertPayload) => void;
}

export const InsuranceTypeCreateModal = ({
  form,
  onChange,
  isSubmitting,
  onClose,
  onSubmit,
}: InsuranceTypeCreateModalProps) => (
  <ModalFrame
    title="เพิ่มประเภทประกันใหม่"
    maxWidth="md"
    onClose={onClose}
  >
    <div className="w-full max-w-md mx-auto space-y-5">
      <FormInput
        label="รหัสประเภท"
        placeholder="เช่น IN001"
        value={form.insurance_type_code}
        onChange={(v) =>
          onChange({ ...form, insurance_type_code: v as string })
        }
        required
      />
      <FormInput
        label="ชื่อประเภท"
        placeholder="เช่น ประกันภัยชั้น 1"
        value={form.insurance_type_name}
        onChange={(v) =>
          onChange({ ...form, insurance_type_name: v as string })
        }
        required
      />
      <IsActive
        value={form.insurance_is_active ?? true}
        onChange={(v) => onChange({ ...form, insurance_is_active: v })}
      />
      <ModalFormActions
        onCancel={onClose}
        onSubmit={onSubmit}
        disabled={isSubmitting}
      />
    </div>
  </ModalFrame>
);

interface BrandCreateModalProps extends CreateModalProps {
  form: PdProductBrandUpsertPayload;
  onChange: (form: PdProductBrandUpsertPayload) => void;
}

export const BrandCreateModal = ({
  form,
  onChange,
  isSubmitting,
  onClose,
  onSubmit,
}: BrandCreateModalProps) => (
  <ModalFrame title="เพิ่มยี่ห้อใหม่" maxWidth="md" onClose={onClose}>
    <div className="w-full max-w-md mx-auto space-y-5">
      <FormInput
        label="ชื่อยี่ห้อ"
        placeholder="กรอกชื่อ"
        value={form.name}
        onChange={(v) => onChange({ ...form, name: v as string })}
        required
      />
      <FormInput
        label="หมายเหตุ"
        placeholder="ระบุรายละเอียดเพิ่มเติม..."
        value={form.remark ?? ""}
        onChange={(v) => onChange({ ...form, remark: v as string })}
      />
      <IsActive
        value={form.is_active ?? true}
        onChange={(v) => onChange({ ...form, is_active: v })}
      />
      <ModalFormActions
        onCancel={onClose}
        onSubmit={onSubmit}
        disabled={isSubmitting}
      />
    </div>
  </ModalFrame>
);

interface SubmodelCreateModalProps extends CreateModalProps {
  form: PdProductSubmodelUpsertPayload;
  modelOptions: SelectOption[];
  onChange: (form: PdProductSubmodelUpsertPayload) => void;
}

export const SubmodelCreateModal = ({
  form,
  modelOptions,
  onChange,
  isSubmitting,
  onClose,
  onSubmit,
}: SubmodelCreateModalProps) => (
  <ModalFrame title="เพิ่มรุ่นใหม่" maxWidth="md" onClose={onClose}>
    <div className="w-full max-w-md mx-auto space-y-5">
      {modelOptions.length > 1 && (
        <FormInput
          type="select"
          label="รุ่นหลัก"
          options={[{ value: "", label: "-- เลือกรุ่นหลัก --" }, ...modelOptions]}
          value={form.model_id || ""}
          onChange={(v) =>
            onChange({ ...form, model_id: v ? Number(v) : 0 })
          }
          required
        />
      )}
      <FormInput
        label="ชื่อรุ่น"
        placeholder="กรอกชื่อรุ่น"
        value={form.submodel_name}
        onChange={(v) =>
          onChange({ ...form, submodel_name: v as string })
        }
        required
      />
      <FormInput
        label="หมายเหตุ"
        placeholder="ระบุรายละเอียดเพิ่มเติม..."
        value={form.remark ?? ""}
        onChange={(v) => onChange({ ...form, remark: v as string })}
      />
      <IsActive
        value={form.is_active}
        onChange={(v) => onChange({ ...form, is_active: v })}
      />
      <ModalFormActions
        onCancel={onClose}
        onSubmit={onSubmit}
        disabled={isSubmitting}
      />
    </div>
  </ModalFrame>
);
