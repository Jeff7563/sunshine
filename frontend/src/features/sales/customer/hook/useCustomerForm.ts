import { useState, useRef } from 'react';
import Swal from 'sweetalert2';
import { emptyForm } from '../mocks/customer.mock';
import type { CustomerFormData } from '../type';

export function useCustomerForm(
  filteredItems: any[],
  addItem: (data: any) => void,
  updateItem: (id: number, data: any) => void
) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'address' | 'crm'>('profile');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>({ ...emptyForm });

  // Lookup modals
  const [modals, setModals] = useState({
    prefix: false,
    gender: false,
    customerType: false,
    customerGroup: false,
    customerGrade: false,
    occupation: false,
    subdistrict: false,
    district: false,
    province: false,
    maritalStatus: false,
    residence: false,
    spousePrefix: false,
    interestedCarBrand: false,
    interestedCarModel: false,
    interestedCarVariant: false,
    interestedCarColor: false,
    interestedCarInteriorColor: false,
    interestedCarRoofColor: false,
  });

  const setModal = (key: keyof typeof modals, val: boolean) => {
    setModals((p) => ({ ...p, [key]: val }));
  };

  const imageInputRef = useRef<HTMLInputElement>(null);

  const set = (patch: Partial<CustomerFormData>) => setFormData((p) => ({ ...p, ...patch }));

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setEditingId(null);
  };

  const openNew = () => {
    resetForm();
    setActiveTab('profile');
    setIsFormOpen(true);
  };

  const openEdit = (id: number) => {
    const item = filteredItems.find((i) => i.id === id);
    if (!item) return;
    setEditingId(id);

    // Create a form data object with all fields from item
    const newFormData: CustomerFormData = { ...emptyForm };
    Object.keys(emptyForm).forEach((key) => {
      const k = key as keyof CustomerFormData;
      if (item[k] !== undefined) {
        (newFormData as any)[k] = item[k];
      }
    });

    setFormData(newFormData);
    setSelectedCustomerId(id);
    setActiveTab('profile');
    setIsFormOpen(true);
  };

  const handleSubmit = () => {
    const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') =>
      Swal.fire({
        title, text, icon,
        didOpen: () => {
          const container = Swal.getContainer();
          if (container) container.style.zIndex = '12000';
        },
      });

    if (!formData.customer_code || !formData.first_name || !formData.last_name) {
      fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกรหัส ชื่อ และนามสกุลลูกค้า', 'warning');
      return;
    }
    if (formData.id_card?.length !== 13) {
      fireOnTop('ข้อมูลไม่ถูกต้อง', 'กรุณากรอกเลขบัตรประชาชน 13 หลักให้ถูกต้อง', 'warning');
      return;
    }

    if (editingId) {
      updateItem(editingId, formData);
      fireOnTop('สำเร็จ', 'แก้ไขข้อมูลลูกค้าเรียบร้อย', 'success');
    } else {
      addItem(formData);
      fireOnTop('สำเร็จ', 'บันทึกข้อมูลลูกค้าเรียบร้อย', 'success');
    }
    setIsFormOpen(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      set({ profile_image: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  return {
    isFormOpen, setIsFormOpen,
    activeTab, setActiveTab,
    editingId, setEditingId,
    selectedCustomerId, setSelectedCustomerId,
    formData, setFormData, set,
    modals, setModal,
    imageInputRef,
    resetForm, openNew, openEdit, handleSubmit, handleImageUpload
  };
}
