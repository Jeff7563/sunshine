import { useState } from 'react';
import { FormCard, FormSection } from '../../../../../components/forms/FormLayout';
import InputField from '../../../../../components/forms/InputField';
import Button from '../../../../../components/forms/Button';
import type { AddCategoryForm } from '../types';

interface AddCategoryFormProps {
  onSubmit: (form: AddCategoryForm) => void;
  isSubmitting?: boolean;
}

const AddCategoryForm: React.FC<AddCategoryFormProps> = ({ onSubmit, isSubmitting = false }) => {
  const [formData, setFormData] = useState<AddCategoryForm>({
    name: '',
    description: '',
    isActive: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'กรุณาระบุชื่อหมวดหมู่เอกสาร';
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
        name: '',
        description: '',
        isActive: true,
      });
      setErrors({});
    }
  };

  const handleFieldChange = (field: keyof AddCategoryForm, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <FormCard
      title="เพิ่มหมวดหมู่เอกสาร"
      subtitle="จัดการข้อมูลหมวดหมู่เอกสารสำหรับระบบ"
    >
      <form onSubmit={handleSubmit}>
        <FormSection title="ข้อมูลหมวดหมู่เอกสาร" cols={1}>
          <InputField
            label="ชื่อหมวดหมู่เอกสาร"
            required
            error={errors.name}
            value={formData.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            placeholder="ระบุชื่อหมวดหมู่เอกสาร"
            disabled={isSubmitting}
          />

          <InputField
            label="รายละเอียด"
            value={formData.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            placeholder="ระบุรายละเอียดหมวดหมู่เอกสาร (ถ้ามี)"
            disabled={isSubmitting}
          />
        </FormSection>

        <div className="flex justify-end pt-6 border-t border-gray-100">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกหมวดหมู่เอกสาร'}
          </Button>
        </div>
      </form>
    </FormCard>
  );
};

export default AddCategoryForm;
