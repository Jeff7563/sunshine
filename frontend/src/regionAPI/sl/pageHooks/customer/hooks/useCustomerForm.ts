import { useState, useRef } from 'react';
import Swal from 'sweetalert2';
import type { CustomerFormData } from '@/regionAPI/sl/pageHooks/customer/type';

const emptyForm: CustomerFormData = {
    customer_code: '',
    registered_date: new Date().toISOString().split('T')[0] ?? '',
    branch_id: 0,
    branch_name: '',
    prefix: '',
    first_name: '',
    last_name: '',
    nickname: '',
    id_card: '',
    birth_date: '',
    age: 0,
    phone: '',
    email: '',
    gender: '',
    occupation: '',
    profile_image: '',
    id_card_type: '',
    address_no: '',
    moo: '',
    village: '',
    soi: '',
    road: '',
    sub_district: '',
    district: '',
    province: '',
    postal_code: '',
    customer_type: '',
    customer_group: '',
    credit_limit: 0,
    salesperson_code: '',
    referral_code: '',
    line_id: '',
    facebook: '',
    remark: '',
    debtor_code: '',
    id_card_number: '',
    id_card_issued_by: '',
    id_card_issued_date: '',
    id_card_expiry_date: '',
    nationality: '',
    occupation_code: '',
    occupation_name: '',
    workplace: '',
    membership_number: '',
    monthly_income: 0,
    special_income: 0,
    status: 'active',
    credit_term: 0,
    fax: '',
    contact_person: '',
    max_points: 0,
    approved_points: 0,
    points_earned: 0,
    address_seq: 0,
    subdistrict_code: '',
    subdistrict: '',
    district_code: '',
    province_code: '',
    address_remark: '',
    marital_status: '',
    education_level: '',
    number_of_children: 0,
    email1: '',
    email2: '',
    driving_license_number: '',
    family_income: 0,
    residence_code: '',
    residence_name: '',
    job_position: '',
    spouse_birth_date: '',
    child1_birth_date: '',
    child2_birth_date: '',
    child3_birth_date: '',
    child4_birth_date: '',
    customer_grade: '',
    spouse_prefix: '',
    spouse_name: '',
    spouse_last_name: '',
    spouse_id_card: '',
    interested_car_brand: '',
    interested_car_model: '',
    interested_car_variant: '',
    interested_car_color: '',
    interested_car_interior_color: '',
    interested_car_roof_color: '',
    interested_car_booking_date: '',
    interested_car_purchase_date: '',
    interested_car_accessories: '',
    interested_car_remark: '',
};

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
