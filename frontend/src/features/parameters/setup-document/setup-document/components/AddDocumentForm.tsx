import { useState } from 'react';
import { FormCard, FormSection } from '../../../../../components/forms/FormLayout';
import InputField from '../../../../../components/forms/InputField';
import SelectField from '../../../../../components/forms/SelectField';
import Button from '../../../../../components/forms/Button';
import type { AddDocumentForm, CategoryOption } from '../types';

interface AddDocumentFormProps {
  onSubmit: (form: AddDocumentForm) => void;
  categoryOptions: CategoryOption[];
  isSubmitting?: boolean;
}

const AddDocumentForm: React.FC<AddDocumentFormProps> = ({
  onSubmit,
  categoryOptions,
  isSubmitting = false,
}) => {
  const [formData, setFormData] = useState<AddDocumentForm>({
    categoryId: '',
    documentName: '',
    documentCode: '',
    description: '',
    isActive: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.categoryId) {
      newErrors.categoryId = 'กรุณาเลือกหมวดหมู่เอกสาร';
    }
    if (!formData.documentName.trim()) {
      newErrors.documentName = 'กรุณาระบุชื่อเอกสาร';
    }
    if (!formData.documentCode.trim()) {
      newErrors.documentCode = 'กรุณาระบุรหัสเอกสาร';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
      // Reset form after submission
      setFormData({
        categoryId: '',
        documentName: '',
        documentCode: '',
        description: '',
        isActive: true,
      });
      setErrors({});
    }
  };

  const handleFieldChange = (field: keyof AddDocumentForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <FormCard
      title="เพิ่มเอกสาร"
      subtitle="จัดการข้อมูลเอกสารสำหรับระบบ"
    >
      <form onSubmit={handleSubmit}>
        <FormSection title="ข้อมูลเอกสาร" cols={1}>
          <SelectField
            label="หมวดหมู่เอกสาร"
            required
            options={categoryOptions}
            error={errors.categoryId}
            value={formData.categoryId}
            onChange={(e) => handleFieldChange('categoryId', e.target.value)}
            disabled={isSubmitting || categoryOptions.length === 0}
            placeholder={categoryOptions.length === 0 ? 'ไม่พบหมวดหมู่เอกสาร' : undefined}
          />

          <InputField
            label="ชื่อเอกสาร"
            required
            error={errors.documentName}
            value={formData.documentName}
            onChange={(e) => handleFieldChange('documentName', e.target.value)}
            placeholder="ระบุชื่อเอกสาร"
            disabled={isSubmitting}
          />

          <InputField
            label="รหัสเอกสาร"
            required
            error={errors.documentCode}
            value={formData.documentCode}
            onChange={(e) => handleFieldChange('documentCode', e.target.value)}
            placeholder="ระบุรหัสเอกสาร (เช่น: SO, INV)"
            disabled={isSubmitting}
            maxLength={10}
          />

          <InputField
            label="รายละเอียด"
            value={formData.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            placeholder="ระบุรายละเอียดเอกสาร (ถ้ามี)"
            disabled={isSubmitting}
          />
        </FormSection>

        <div className="flex justify-end pt-6 border-t border-gray-100">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting || categoryOptions.length === 0}
          >
            {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกเอกสาร'}
          </Button>
        </div>
      </form>
    </FormCard>
  );
};

export default AddDocumentForm;
