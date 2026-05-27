import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FaPencil,
  FaTrash,
  
} from 'react-icons/fa6';
import { FaTimes } from 'react-icons/fa';
import {
  TbUser,
  TbUsers,
  TbHome,
  TbFileText,
  TbTools,
  TbAddressBook,
  TbUserPlus,
  TbId,
  TbPhone,
  TbCalendar,
  TbShoppingCart,
} from 'react-icons/tb';
import { MdOutlinePersonAdd } from 'react-icons/md';
import Swal from 'sweetalert2';
import { useCustomer } from '../hook/Usecustomer';
import { InquiryButton, SearchBar, Pagination, LookupModal, LookupField } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { usePagination } from '../../../stock/hooks/usePagination';
import type { CustomerFormData } from '../type';
import { FormField as Field } from '@/components';
import { StatusBadge } from '@/components/data-display';
import { CollapsibleSection, inputCls,  } from '../../components/SalesUI';
// ─── Options ───────────────────────────────────────────────────────────────────

const PREFIX_OPTIONS = [
  { code: 'นาย', name: 'นาย' },
  { code: 'นาง', name: 'นาง' },
  { code: 'นางสาว', name: 'นางสาว' },
];

const GENDER_OPTIONS = [
  { code: 'ชาย', name: 'ชาย' },
  { code: 'หญิง', name: 'หญิง' },
  { code: 'ไม่ระบุ', name: 'ไม่ระบุ' },
];

const CUSTOMER_TYPE_OPTIONS = [
  { code: 'บุคคลธรรมดา', name: 'บุคคลธรรมดา' },
  { code: 'นิติบุคคล', name: 'นิติบุคคล' },
];

const CUSTOMER_GROUP_OPTIONS = [
  { code: 'ลูกค้าทั่วไป', name: 'ลูกค้าทั่วไป' },
  { code: 'ลูกค้า VIP', name: 'ลูกค้า VIP' },
  { code: 'ลูกค้าองค์กร', name: 'ลูกค้าองค์กร' },
];

// ─── Empty Form ────────────────────────────────────────────────────────────────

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
  // address
  address_no: '',
  moo: '',
  village: '',
  soi: '',
  road: '',
  sub_district: '',
  district: '',
  province: '',
  postal_code: '',
  // crm
  customer_type: '',
  customer_group: '',
  credit_limit: 0,
  salesperson_code: '',
  referral_code: '',
  line_id: '',
  facebook: '',
  remark: '',
  // other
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
  // new fields
  address_seq: 0,
  subdistrict_code: '',
  subdistrict: '',
  district_code: '',
  province_code: '',
  address_remark: '',
  marital_status: '',
  education_level: '',
// @ts-expect-error   number_of_children: '',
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

// ─── Modal Wrapper ─────────────────────────────────────────────────────────────

interface ModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}

const Modal = ({ title, open, onClose, children, maxWidth = 'max-w-2xl' }: ModalProps) => {
  useEffect(() => {
    if (!open) return undefined;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} /> {/* NOSONAR */}
      <section
        onWheel={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidth} rounded-2xl bg-white border border-gray-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <header className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-gray-50">
          <h3 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <TbUsers className="text-accent-500 w-5 h-5" /> {title}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 shadow-sm transition-all flex items-center justify-center text-gray-500 bg-gray-100"
          >
            <FaTimes />
          </button>
        </header>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </section>
    </div>,
    document.body
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────

const CustomerPage = () => {
  const { 
    filteredItems, 
    searchTerm, 
    setSearchTerm, 
    addItem, 
    updateItem, 
    deleteItem 
  } = useCustomer();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'address' | 'crm'>('profile');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>({ ...emptyForm });

  // Lookup modals
  const [prefixModalOpen, setPrefixModalOpen] = useState(false);
  const [genderModalOpen, setGenderModalOpen] = useState(false);
  const [customerTypeModalOpen, setCustomerTypeModalOpen] = useState(false);
  const [customerGroupModalOpen, setCustomerGroupModalOpen] = useState(false);
  const [customerGradeModalOpen, setCustomerGradeModalOpen] = useState(false);
  const [occupationModalOpen, setOccupationModalOpen] = useState(false);
  const [subdistrictModalOpen, setSubdistrictModalOpen] = useState(false);
  const [districtModalOpen, setDistrictModalOpen] = useState(false);
  const [provinceModalOpen, setProvinceModalOpen] = useState(false);
  const [maritalStatusModalOpen, setMaritalStatusModalOpen] = useState(false);
  const [residenceModalOpen, setResidenceModalOpen] = useState(false);
  const [spousePrefixModalOpen, setSpousePrefixModalOpen] = useState(false);
  const [interestedCarBrandModalOpen, setInterestedCarBrandModalOpen] = useState(false);
  const [interestedCarModelModalOpen, setInterestedCarModelModalOpen] = useState(false);
  const [interestedCarVariantModalOpen, setInterestedCarVariantModalOpen] = useState(false);
  const [interestedCarColorModalOpen, setInterestedCarColorModalOpen] = useState(false);
  const [interestedCarInteriorColorModalOpen, setInterestedCarInteriorColorModalOpen] = useState(false);
  const [interestedCarRoofColorModalOpen, setInterestedCarRoofColorModalOpen] = useState(false);

  // Image upload ref
  const imageInputRef = useRef<HTMLInputElement>(null);

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } =
    usePagination(filteredItems);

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

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({
      title: 'ยืนยันการระงับลูกค้า',
      text: 'ต้องการระงับการใช้งานลูกค้ารายนี้?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ระงับ',
      cancelButtonText: 'ยกเลิก',
    });
    if (r.isConfirmed) {
      deleteItem(id);
      Swal.fire('ระงับแล้ว', '', 'success');
    }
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

  const inquiryRows = filteredItems.map((item) => ({
    ...item,
    registered_date_display: formatDate(item.registered_date),
    full_name: `${item.prefix}${item.first_name} ${item.last_name}`,
  }));

  // ──────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* 🚀 Dashboard Header */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
              <TbUsers size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800">การจัดการข้อมูลลูกค้า</h2>
              <p className="mt-1 text-sm font-medium text-gray-500">
                ศูนย์กลางการบันทึกและจัดการประวัติลูกค้า ที่อยู่ และข้อมูล CRM
              </p>
            </div>
          </div>

          <h3 className="text-sm font-bold text-gray-700 mb-4 px-1">รายการบันทึกด่วน</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              onClick={openNew}
              className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                  <MdOutlinePersonAdd size={18} />
                </div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">
                  เพิ่มลูกค้าใหม่
                </p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">
                บันทึกประวัติลูกค้าใหม่ ที่อยู่ และข้อมูลสำหรับ CRM
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* 📋 Data Table Section */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-black text-gray-800">รายชื่อลูกค้า (Customer Records)</h3>
            <p className="text-xs font-medium text-gray-500 mt-0.5">ค้นหาและจัดการข้อมูลลูกค้าที่บันทึกในระบบ</p>
          </div>
          <div className="flex items-center gap-3">
            <InquiryButton
              title="สอบถามลูกค้า"
              columns={[
                { key: 'customer_code', label: 'รหัสลูกค้า' },
                { key: 'full_name', label: 'ชื่อ-นามสกุล' },
                { key: 'phone', label: 'โทรศัพท์' },
                { key: 'id_card', label: 'เลขบัตร' },
                { key: 'registered_date_display', label: 'วันที่ลงทะเบียน' },
              ]}
              data={inquiryRows}
              selectedRowId={selectedCustomerId}
              selectOnRowClick
              onSelect={(row) => openEdit(row.id as number)}
            />
            <div className="w-[1px] h-8 bg-gray-200 mx-1" />
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อ, เลขบัตร, โทรศัพท์..."
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['รหัสลูกค้า', 'ชื่อ-นามสกุล', 'เลขบัตรประชาชน', 'โทรศัพท์', 'กลุ่มลูกค้า', 'วันที่ลงทะเบียน', 'สถานะ', ''].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedItems.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedCustomerId(item.id)}
                  className={`hover:bg-gray-50/60 transition-colors cursor-pointer ${selectedCustomerId === item.id ? 'bg-accent-50/60 border-l-2 border-l-accent-400' : ''}`}
                >
                  <td className="px-5 py-3.5 text-sm font-mono font-bold text-gray-700">{item.customer_code}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      {item.profile_image ? (
                        <img src={item.profile_image} alt="profile" className="w-8 h-8 rounded-full object-cover border border-gray-200" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center border border-accent-200">
                          <TbUser className="w-4 h-4 text-accent-500" />
                        </div>
                      )}
                      <span className="text-sm text-gray-700">{item.prefix}{item.first_name} {item.last_name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-sm font-mono text-gray-500">{item.id_card}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{item.phone}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-600 text-xs font-bold">
                      {item.customer_group || '—'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(item.registered_date)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); openEdit(item.id); }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="แก้ไข"
                      >
                        <FaPencil className="w-3.5 h-3.5" />
                      </button>
                      {item.status === 'active' && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          title="ระงับ"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginatedItems.length === 0 && (
            <div className="py-16 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-100 mb-3">
                <TbUsers className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-sm text-gray-400">ยังไม่มีข้อมูลลูกค้า</p>
            </div>
          )}
        </div>

        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            pageSize={pageSize}
            totalItems={totalItems}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      </section>

      {/* 📊 Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <p className="text-sm font-bold text-gray-500 relative z-10">ลูกค้าทั้งหมด</p>
          <p className="text-3xl font-black text-blue-600 mt-2 relative z-10">
            {filteredItems.length} <span className="text-base font-bold text-blue-400">ราย</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">ลูกค้าใช้งานอยู่</p>
          <p className="text-3xl font-black text-green-600 mt-2">
            {filteredItems.filter((i) => i.status === 'active').length}{' '}
            <span className="text-base font-bold text-green-400">ราย</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-accent-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">ลูกค้า VIP</p>
          <p className="text-3xl font-black text-accent-600 mt-2">
            {filteredItems.filter((i) => i.customer_group === 'ลูกค้า VIP').length}{' '}
            <span className="text-base font-bold text-accent-400">ราย</span>
          </p>
        </div>
      </section>

      {/* 🪄 Popup Modal Form */}
      <Modal
        title="บันทึกข้อมูลลูกค้า"
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        maxWidth="max-w-[72rem]"
      >
        <div className="flex flex-col h-full min-h-0 bg-gray-50/30">

          {/* Modal Navigation Tabs */}
          <div className="flex border-b border-gray-200 bg-white px-2 pt-2">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'profile' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <TbUser className="w-5 h-5 opacity-80" /> ประวัติลูกค้า
            </button>
            <button
              onClick={() => setActiveTab('address')}
              className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'address' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <TbHome className="w-5 h-5 opacity-80" /> ที่อยู่ลูกค้า
            </button>
            <button
              onClick={() => setActiveTab('crm')}
              className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'crm' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <TbAddressBook className="w-5 h-5 opacity-80" /> ข้อมูลทั่วไป (CRM)
              {formData.remark && (
                <span className="bg-yellow-400 font-black text-white text-[10px] rounded px-1.5 py-0.5 shadow-sm">
                  มีหมายเหตุ
                </span>
              )}
            </button>

            <div className="flex-1" />
            <div className="pr-4 py-3 flex items-center">
              <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-[11px] font-black text-amber-600 uppercase shadow-sm">
                {editingId ? `Edit / ${formData.customer_code}` : 'New Record'}
              </span>
            </div>
          </div>

          {/* Modal Content */}
          <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">

            {/* ── Tab 1: ประวัติลูกค้า ── */}
            {activeTab === 'profile' && (
              <CollapsibleSection
                title="ประวัติลูกค้า"
                subtitle="ข้อมูลส่วนตัว รูปภาพ และข้อมูลติดต่อ"
                icon={<TbUser className="w-4 h-4" />}
                defaultOpen
              >
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Profile Image Upload */}
                  <div className="flex flex-col items-center gap-3 shrink-0">
                    <div // NOSONAR
                      onClick={() => imageInputRef.current?.click()}
                      className="w-28 h-28 rounded-2xl border-2 border-dashed border-gray-300 hover:border-accent-400 bg-gray-50 hover:bg-accent-50/30 transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden group"
                    >
                      {formData.profile_image ? (
                        <img
                          src={formData.profile_image}
                          alt="profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          <TbUserPlus className="w-8 h-8 text-gray-300 group-hover:text-accent-400 transition-colors" />
                          <p className="text-[10px] text-gray-400 mt-1 group-hover:text-accent-500">อัปโหลดรูป</p>
                        </>
                      )}
                    </div>
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                    {formData.profile_image && (
                      <button
                        type="button"
                        onClick={() => set({ profile_image: '' })}
                        className="text-xs text-red-400 hover:text-red-600 font-medium"
                      >
                        ลบรูป
                      </button>
                    )}
                    <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                      รูปภาพโปรไฟล์<br />JPG, PNG (สูงสุด 2MB)
                    </p>
                  </div>

                  {/* Form Fields */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                    <Field htmlFor="cust_field_1" label="รหัสลูกค้า *">
                      <input id="cust_field_1"
                        type="text"
                        value={formData.customer_code}
                        onChange={(e) => set({ customer_code: e.target.value })}
                        className={inputCls}
                        placeholder="CUST-001"
                      />
                    </Field>
                    <Field htmlFor="cust_field_2" label="กลุ่มลูกค้า *">
                      <input id="cust_field_2"
                        type="text"
                        value={formData.customer_group}
                        onChange={(e) => set({ customer_group: e.target.value })}
                        className={inputCls}
                        placeholder="CUST-001"
                      />
                    </Field>
                     <Field htmlFor="cust_field_3" label="เลขอนุมัติเครดิต">
                      <input id="cust_field_3"
                        type="text"
                        value={formData.credit_limit ? formData.credit_limit.toString() : ''}
                        onChange={(e) => set({ credit_limit: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="0"
                      
                      />
                    </Field>
                     <Field htmlFor="cust_field_4" label="เกรดลูกค้า">
                      <LookupField id="cust_field_4"
                        label=""
                        value={formData.customer_grade}
                        placeholder="เลือกเกรดลูกค้า"
                        onClick={() => setCustomerGradeModalOpen(true)}
                      />
                    </Field>
                    <Field htmlFor="cust_field_5" label="คำนำหน้า *">
                      <LookupField id="cust_field_5"
                        label=""
                        value={formData.prefix}
                        placeholder="เลือกคำนำหน้า"
                        onClick={() => setPrefixModalOpen(true)}
                      />
                    </Field>
                    <Field htmlFor="cust_field_6" label="ชื่อจริง *">
                      <input id="cust_field_6"
                        type="text"
                        value={formData.first_name}
                        onChange={(e) => set({ first_name: e.target.value })}
                        className={inputCls}
                        placeholder="ชื่อจริง"
                      />
                    </Field>
                    <Field htmlFor="cust_field_7" label="นามสกุล *">
                      <input id="cust_field_7"
                        type="text"
                        value={formData.last_name}
                        onChange={(e) => set({ last_name: e.target.value })}
                        className={inputCls}
                        placeholder="นามสกุล"
                      />
                    </Field>
                      <Field htmlFor="cust_field_8" label="ประเภทบุคคล">
                        <select id="cust_field_8"
                          value={formData.customer_type}
                          onChange={(e) => set({ customer_type: e.target.value })}
                          className={inputCls}
                        >
                          <option value="">เลือกประเภท</option>
                          <option value="บุคคลธรรมดา">บุคคลธรรมดา</option>
                          <option value="นิติบุคคล">นิติบุคคล</option>
                        </select>
                     
                    </Field>
                    <Field htmlFor="cust_field_9" label="รหัสบัญชีลูกหนี้">
                      <input id="cust_field_9"
                        type="text"
                        value={formData.debtor_code}
                        onChange={(e) => set({ debtor_code: e.target.value })}
                        className={inputCls}
                        placeholder="รหัสบัญชีลูกหนี้"
                        
                      />
                    </Field>
                    <Field htmlFor="cust_field_10" label="เลขบัตรประชาชน *">
                      <div className="relative">
                        <TbId className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input id="cust_field_10"
                          type="text"
                          value={formData.id_card}
                          onChange={(e) => set({ id_card: e.target.value.replace(/\D/g, '').slice(0, 13) })}
                          className={`${inputCls} pl-9`}
                          placeholder="X-XXXX-XXXXX-XX-X"
                          maxLength={13}
                        />
                      </div>
                    </Field>
                      <Field htmlFor="cust_field_11" label="ชื่อเล่น">
                        <input id="cust_field_11"
                          type="text"
                          value={formData.nickname}
                          onChange={(e) => set({ nickname: e.target.value })}
                          className={inputCls}
                          placeholder="ชื่อเล่น"
                        />
                      </Field>
                       <Field htmlFor="cust_field_12" label="วันเกิด">
                        <input id="cust_field_12"
                          type="date"
                          value={formData.birth_date}
                          onChange={(e) => set({ birth_date: e.target.value })}
                          className={inputCls}
                          placeholder="วันเกิด"
                        />
                      </Field>
                      <Field htmlFor="cust_field_13" label="บัตรประจำตัว">
                        <select id="cust_field_13"
                          value={formData.id_card_type}
                          onChange={(e) => set({ id_card_type: e.target.value })}
                          className={inputCls}
                        >
                          <option value="">เลือกประเภทบัตร</option>
                          <option value="บัตรประชาชน">บัตรประชาชน</option>
                          <option value="บัตรข้าราชการหรือรัฐวิสาหกิจ">บัตรข้าราชการ/รัฐวิสาหกิจ</option>
                          <option value="ทะเบียนการค้า">ทะเบียนการค้า</option>
                          <option value="ใบต่างด้าว">ใบต่างด้าว</option>
                          <option value="ใบรับคำขอมีบัตร">ใบรับคำขอมีบัตร</option>
                          <option value="ไม่ระบุ">ไม่ระบุ</option>
                          <option value="อื่น ๆ">อื่น ๆ</option>
                        </select>
                      </Field>

                       <Field htmlFor="cust_field_14" label="เลขที่บัตร">
                        <input id="cust_field_14"
                          type="text"
                          value={formData.id_card_number}
                          onChange={(e) => set({ id_card_number: e.target.value })}
                          className={inputCls}
                          placeholder="เลขที่บัตร"
                        />
                      </Field>
                         <Field htmlFor="cust_field_15" label="ออกโดย">
                        <input id="cust_field_15"
                          type="text"
                          value={formData.id_card_issued_by}
                          onChange={(e) => set({ id_card_issued_by: e.target.value })}
                          className={inputCls}
                          placeholder="ออกโดย"
                        />              
                      </Field>
                      <Field htmlFor="cust_field_16" label="วันที่ออกบัตร">
                        <input id="cust_field_16"
                          type="date"
                          value={formData.id_card_issued_date}
                          onChange={(e) => set({ id_card_issued_date: e.target.value })}
                          className={inputCls}
                          placeholder="วันที่ออกบัตร"
                        />              
                      </Field>
                       <Field htmlFor="cust_field_17" label="บัตรหมดอายุ">
                        <input id="cust_field_17"
                          type="date"
                          value={formData.id_card_expiry_date}
                          onChange={(e) => set({ id_card_expiry_date: e.target.value })}
                          className={inputCls}
                          placeholder="บัตรหมดอายุ"
                        />          
                      </Field>
                       <Field htmlFor="cust_field_18" label="สัญชาติ">
                       <select id="cust_field_18"
                          value={formData.nationality}
                          onChange={(e) => set({ nationality: e.target.value })}
                          className={inputCls}
                        >
                          <option value="">เลือกสัญชาติ</option>
                          <option value="ไทย">ไทย</option>
                          <option value="จีน">จีน</option>
                          <option value="ลาว">ลาว</option>
                          <option value="เขมร">เขมร</option>
                          <option value="มาเลเซีย">มาเลเซีย</option>
                          <option value="พม่า">พม่า</option>
                         
                        </select>
                      </Field>

                       <Field htmlFor="cust_field_19" label="รหัสอาชีพ">
                        <LookupField id="cust_field_19"
                          label=""
                          value={formData.occupation_code}
                          placeholder="เลือกอาชีพ"
                          onClick={() => setOccupationModalOpen(true)}
                        />
                    </Field>
                    <Field htmlFor="cust_field_20" label="ชื่ออาชีพ">
                      <input id="cust_field_20"
                        type="text"
                        value={formData.occupation_name}
                        onChange={(e) => set({ occupation_name: e.target.value })}
                        className={inputCls}
                        placeholder="ชื่ออาชีพ"
                      />
                    </Field>
                     <Field htmlFor="cust_field_21" label="อายุ">
                     <input id="cust_field_21"
                        type="number"
                        value={formData.age || ''}
                        onChange={(e) => set({ age: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="อายุ (ปี)"
                        min={0}
                        max={150}
                      />
                    </Field>
                     <Field htmlFor="cust_field_22" label="ที่ทำงาน">
                     <input id="cust_field_22"
                        type="text"
                        value={formData.workplace}
                        onChange={(e) => set({ workplace: e.target.value })}
                        className={inputCls}
                        placeholder="ที่ทำงาน"
                 
                      />
                    </Field>
                    <Field htmlFor="cust_field_23" label="วงเงินสินเชื่อ">
                     <input id="cust_field_23"
                        type="number"
                        value={formData.credit_limit ? formData.credit_limit.toString() : ''}
                        onChange={(e) => set({ credit_limit: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="0"
                      />
                    </Field>
                     <Field htmlFor="cust_field_24" label="เลขที่สมาชิก">
                     <input id="cust_field_24"
                        type="text" 
                        value={formData.membership_number}
                        onChange={(e) => set({ membership_number: e.target.value })}
                        className={inputCls}
                        placeholder="เลขที่สมาชิก"
                 
                      />
                    </Field>
                    <Field htmlFor="cust_field_25" label="เลขที่สมาชิก">
                     <input id="cust_field_25"
                        type="text" 
                        value={formData.membership_number}
                        onChange={(e) => set({ membership_number: e.target.value })}
                        className={inputCls}
                        placeholder="เลขที่สมาชิก"
                 
                      />
                    </Field>
                       <Field htmlFor="cust_field_26" label="รายได้ต่อเดือน">
                      <input id="cust_field_26"
                        type="number"
                        value={formData.monthly_income ? formData.monthly_income.toString() : ''}
                        onChange={(e) => set({ monthly_income: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="รายได้ต่อเดือน"
                      />
                    </Field>
                     <Field htmlFor="cust_field_27" label="รายได้พิเศษต่อปี">
                      <input id="cust_field_27"
                        type="number"
                        value={formData.special_income ? formData.special_income.toString() : ''}
                        onChange={(e) => set({ special_income: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="รายได้พิเศษต่อปี"
                      />
                    </Field>
                    
                    <Field htmlFor="cust_field_28" label="โทรศัพท์">
                      <div className="relative">
                        <TbPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input id="cust_field_28"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => set({ phone: e.target.value })}
                          className={`${inputCls} pl-9`}
                          placeholder="081-234-5678"
                        />
                      </div>
                    </Field>

                    <Field htmlFor="cust_field_29" label="สถานะลูกค้า">
                      <select id="cust_field_29"
                        value={formData.status}
                        onChange={(e) => set({ status: e.target.value })}
                        className={inputCls}
                      >
                        <option value="customerNew">N : ลูกค้าใหม่</option>
                        <option value="customerOld">O : ลูกค้าเก่า</option>
                        
                      </select>
                    </Field>

                    
                    <Field htmlFor="cust_field_30" label="จำนวนวันเครดิต">
                      <input id="cust_field_30"
                        type="number"
                        value={formData.credit_term ? formData.credit_term.toString() : ''}
                        onChange={(e) => set({ credit_term: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="จำนวนวันเครดิต"
                      /><span className="text-[10px] text-gray-400 mt-1">วัน</span>
                    </Field>

                    <Field htmlFor="cust_field_31" label="ที่สาขา">
                      <input id="cust_field_31"
                        type="text"
                        value={formData.branch_id}
                        onChange={(e) => set({ branch_name: e.target.value })}
                        className={inputCls}
                        placeholder="ที่สาขา"
                      /> 
                    </Field>

                      <Field htmlFor="cust_field_32" label="Fax">
                      <input id="cust_field_32"
                        type="text"
                        value={formData.fax}
                        onChange={(e) => set({ fax: e.target.value })}
                        className={inputCls}
                        placeholder="Fax"
                      /> 
                    </Field>
                    
                    <Field htmlFor="cust_field_33" label="ผู้ติดต่อ">
                      <input id="cust_field_33"
                        type="text"
                        value={formData.contact_person}
                        onChange={(e) => set({ contact_person: e.target.value })}
                        className={inputCls}
                        placeholder="ผู้ติดต่อ"
                      /> 
                    </Field>

                        <Field htmlFor="cust_field_34" label="คะแนนสูงสุด">
                      <input id="cust_field_34"
                        type="number"
                        value={formData.max_points ? formData.max_points.toString() : ''}
                        onChange={(e) => set({ max_points: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="คะแนนสูงสุด"
                      /> 
                    </Field>

                       <Field htmlFor="cust_field_35" label="คะแนนที่สามารถอนุมัติ">
                      <input id="cust_field_35"
                        type="number"
                        value={formData.approved_points ? formData.approved_points.toString() : ''}
                        onChange={(e) => set({ approved_points: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="คะแนนที่สามารถอนุมัติ"
                      /> 
                    </Field>

                     <Field htmlFor="cust_field_36" label="คะแนนที่ได้">
                      <input id="cust_field_36"
                        type="number"
                        value={formData.points_earned ? formData.points_earned.toString() : ''}
                        onChange={(e) => set({ points_earned: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="คะแนนที่ได้"
                      /> 
                    </Field>

 
                    <Field htmlFor="cust_field_37" label="หมายเหตุ">
                      <textarea
                        value={formData.remark}
                        onChange={(e) => set({ remark: e.target.value })}
                        className={`${inputCls} resize-none h-20`}
                        placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับลูกค้า เช่น พฤติกรรมการซื้อ หรือข้อมูลสำคัญอื่น ๆ"
                      />
                    </Field>
                  </div>
                </div>
              </CollapsibleSection>
            )}

            {/* ── Tab 2: ที่อยู่ลูกค้า ── */}
            {activeTab === 'address' && (
              <CollapsibleSection
                title="ที่อยู่ลูกค้า"
                subtitle="บ้านเลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์"
                icon={<TbHome className="w-4 h-4" />}
                defaultOpen
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                 
                
                  <Field label="ลำดับที่อยู่">
                    <input id="cust_field_37"
                      type="number"
                      value={formData.address_seq || ''}
                      onChange={(e) => set({ address_seq: Number(e.target.value) })}
                      className={inputCls}
                      placeholder="1"
                      min={1}
                    />
                  </Field>
                  <Field htmlFor="cust_field_38" label="บ้านเลขที่">
                    <input id="cust_field_38"
                      type="text"
                      value={formData.address_no}
                      onChange={(e) => set({ address_no: e.target.value })}
                      className={inputCls}
                      placeholder="123/45"
                    />
                  </Field>
                   <Field htmlFor="cust_field_39" label="ซอย">
                    <input id="cust_field_39"
                      type="text"
                      value={formData.soi}
                      onChange={(e) => set({ soi: e.target.value })}
                      className={inputCls}
                      placeholder="ซอย"
                    />
                  </Field>
                   <Field htmlFor="cust_field_40" label="ถนน">
                    <input id="cust_field_40"
                      type="text"
                      value={formData.road}
                      onChange={(e) => set({ road: e.target.value })}
                      className={inputCls}
                      placeholder="ถนน"
                    />
                  </Field>
                  
                  <Field htmlFor="cust_field_41" label="หมู่บ้าน">
                    <input id="cust_field_41"
                      type="text"
                      value={formData.village}
                      onChange={(e) => set({ village: e.target.value })}
                      className={inputCls}
                      placeholder="ชื่อหมู่บ้าน/อาคาร"
                    />
                  </Field>
          
                  <Field htmlFor="cust_field_42" label="รหัสตำบล">
                    <LookupField id="cust_field_42"
                      label=""
                      value={formData.subdistrict_code}
                      placeholder="เลือกตำบล"
                      onClick={() => setSubdistrictModalOpen(true)}
                    />
                  </Field>
                   <Field htmlFor="cust_field_43" label="ชื่อตำบล">
                    <input id="cust_field_43"
                      type="text"
                      value={formData.subdistrict}
                      onChange={(e) => set({ subdistrict: e.target.value })}
                      className={inputCls}
                      placeholder="ชื่อตำบล"
                    />
                  </Field>
                     <Field htmlFor="cust_field_44" label="รหัสอำเภอ">
                    <LookupField id="cust_field_44"
                      label=""
                      value={formData.district_code}
                      placeholder="เลือกอำเภอ"
                      onClick={() => setDistrictModalOpen(true)}
                    />
                  </Field>
                  <Field htmlFor="cust_field_45" label="ชื่ออำเภอ">
                    <input id="cust_field_45"
                      type="text"
                      value={formData.district}
                      onChange={(e) => set({ district: e.target.value })}
                      className={inputCls}
                      placeholder="ชื่ออำเภอ"
                    />
                  </Field>
                      <Field htmlFor="cust_field_46" label="รหัสจังหวัด">
                    <LookupField id="cust_field_46"
                      label=""
                      value={formData.province_code}
                      placeholder="เลือกจังหวัด"
                      onClick={() => setProvinceModalOpen(true)}
                    />
                  </Field>
                  <Field htmlFor="cust_field_47" label="ชื่อจังหวัด">
                    <input id="cust_field_47"
                      type="text"
                      value={formData.province}
                      onChange={(e) => set({ province: e.target.value })}
                      className={inputCls}
                      placeholder="ชื่อจังหวัด"
                    />
                  </Field>
                  
                  <Field htmlFor="cust_field_48" label="รหัสไปรษณีย์">
                    <input id="cust_field_48"
                      type="text"
                      value={formData.postal_code}
                      onChange={(e) => set({ postal_code: e.target.value.replace(/\D/g, '').slice(0, 5) })}
                      className={inputCls}
                      placeholder="10110"
                      maxLength={5}
                    />
                  </Field>
                  <Field htmlFor="cust_field_49" label="โทรศัพท์">
                    <input id="cust_field_49"
                      type="text"
                      value={formData.phone}
                      onChange={(e) => set({ phone: e.target.value })}
                      className={inputCls}
                      placeholder="081-234-5678"
                      maxLength={10}
                    />
                  </Field>
                   <Field htmlFor="cust_field_50" label="Fax">
                    <input id="cust_field_50"
                      type="text"
                      value={formData.fax}
                      onChange={(e) => set({ fax: e.target.value })}
                      className={inputCls}
                      placeholder="Fax"
                    />
                  </Field>
                       <Field htmlFor="cust_field_51" label="หมายเหตุ">
                    <textarea
                      value={formData.address_remark}
                      onChange={(e) => set({ address_remark: e.target.value })}
                      className={`${inputCls} resize-none h-20`}
                      placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับที่อยู่ เช่น จุดสังเกต หรือข้อมูลสำคัญอื่น ๆ"
                    />
                    
                  </Field>
                  
                </div>
                
              </CollapsibleSection>
            )}

            {/* ── Tab 3: ข้อมูลทั่วไป (CRM) ── */}
            {activeTab === 'crm' && (
              <>
                <CollapsibleSection
                  title="ข้อมูลส่วนตัว"
                  subtitle="เพศ สถานะภาพสมรส และข้อมูลทั่วไปอื่นๆ"
                  icon={<TbAddressBook className="w-4 h-4" />}
                  defaultOpen
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                    <Field label="เพศ">
                      <select id="cust_field_51"
                        value={formData.gender}
                        onChange={(e) => set({ gender: e.target.value })}
                        className={inputCls}
                      >
                        <option value="">เลือกเพศ</option>
                        <option value="male">ชาย</option>
                        <option value="female">หญิง</option>
                      </select>
                    </Field>

                    <Field htmlFor="cust_field_52" label="สถานะภาพสมรส">
                      <LookupField id="cust_field_52"
                        label=""
                        value={formData.marital_status}
                        placeholder="เลือกสถานะภาพสมรส"
                        onClick={() => setMaritalStatusModalOpen(true)}
                      />
                    </Field>

                      <Field htmlFor="cust_field_53" label="ระดับการศึกษา">
                      <select id="cust_field_53"
                        value={formData.education_level}
                        onChange={(e) => set({ education_level: e.target.value })}
                        className={inputCls}
                      >
                        <option value="">เลือกระดับการศึกษา</option>
                        <option value="ประถมศึกษา">ประถมศึกษา</option>
                        <option value="มัธยมศึกษา">มัธยมศึกษา</option>
                         <option value="ปวช.">ปวช.</option>
                         <option value="ปวส.">ปวส.</option>
                        <option value="ปริญญาตรี">ปริญญาตรี</option>
                        <option value="ปริญญาโท">ปริญญาโท</option>
                        <option value="ปริญญาเอก">ปริญญาเอก</option>
                      </select>
                    </Field>

                    <Field htmlFor="cust_field_54" label="จำนวนบุตร">
                      <input id="cust_field_54"
                        type="number"
                        value={formData.number_of_children || ''}
// @ts-expect-error                         onChange={(e) => set({ number_of_children: e.target.value })}
                        className={inputCls}
                        placeholder="0"
                        min={0}
                      />
                    </Field>

                    <Field htmlFor="cust_field_55" label="อีเมล์1">
                      <input id="cust_field_55"
                        type="email"
                        value={formData.email1 || ''}
                        onChange={(e) => set({ email1: e.target.value })}
                        className={inputCls}
                        placeholder="example@email.com"
                      />
                    </Field>

                      <Field htmlFor="cust_field_56" label="อีเมล์2">
                      <input id="cust_field_56"
                        type="email"
                        value={formData.email2 || ''}
                        onChange={(e) => set({ email2: e.target.value })}
                        className={inputCls}
                        placeholder="example@email.com"
                      />
                    </Field>

                    <Field htmlFor="cust_field_57" label="เลขที่ใบขับขี่">
                      <input id="cust_field_57"
                        type="text"
                        value={formData.driving_license_number}
                        onChange={(e) => set({ driving_license_number: e.target.value })}
                        className={inputCls}
                        placeholder="เลขที่ใบขับขี่"
                      />
                    </Field>

                         <Field htmlFor="cust_field_58" label="รายได้/ครอบครัว">
                      <input id="cust_field_58"
                        type="number"
                        value={formData.family_income ? formData.family_income.toString() : ''}
                        onChange={(e) => set({ family_income: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="รายได้ต่อครอบครัว" 
                      /><span className="text-[10px] text-gray-400 mt-1">บาท</span>
                    </Field>

                        <Field htmlFor="cust_field_59" label="รหัสที่อยู่อาศัย">
                      <LookupField id="cust_field_59"
                        label=""
                        value={formData.residence_code}
                        placeholder="เลือกที่อยู่อาศัย"
                        onClick={() => setResidenceModalOpen(true)}
                      />
                    </Field>

                        <Field htmlFor="cust_field_60" label="ชื่อที่อยู่อาศัย">
                      <input id="cust_field_60"
                        type="text"
                        value={formData.residence_name}
                        onChange={(e) => set({ residence_name: e.target.value })}
                        className={inputCls}
                        placeholder="ชื่อที่อยู่อาศัย"
                      />
                    </Field>

                         <Field htmlFor="cust_field_61" label="ชื่อสถานที่ทำงาน">
                      <input id="cust_field_61"
                        type="text"
                        value={formData.workplace}
                        onChange={(e) => set({ workplace: e.target.value })}
                        className={inputCls}
                        placeholder="ชื่อสถานที่ทำงาน"
                      />
                    </Field>
                         <Field htmlFor="cust_field_62" label="ตำแหน่งงาน">
                      <input id="cust_field_62"
                        type="text"
                        value={formData.job_position}
                        onChange={(e) => set({ job_position: e.target.value })}
                        className={inputCls}
                        placeholder="ตำแหน่งงาน"
                      />
                    </Field>
                  </div>
                </CollapsibleSection>

                <CollapsibleSection
                  title="วันเดือนปีเกิดครอบครัว"
                  subtitle="วันเกิดของสมาชิกในครอบครัว เช่น คู่สมรส และบุตร"
                  icon={<TbCalendar className="w-4 h-4" />}
                  defaultOpen={false}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">     
                    <Field htmlFor="cust_field_63" label="วันเกิดคู่สมรส">
                      <input id="cust_field_63"
                        type="date"
                        value={formData.spouse_birth_date}
                        onChange={(e) => set({ spouse_birth_date: e.target.value })}
                        className={inputCls}
                        placeholder="วันเกิดคู่สมรส"
                      />
                    </Field>
                    <Field htmlFor="cust_field_64" label="วันเกิดบุตรคนที่ 1">
                      <input id="cust_field_64"
                        type="date"
                        value={formData.child1_birth_date}
                        onChange={(e) => set({ child1_birth_date: e.target.value })}
                        className={inputCls}
                        placeholder="วันเกิดบุตรคนที่ 1"
                      />
                    </Field>
                       <Field htmlFor="cust_field_65" label="วันเกิดบุตรคนที่ 2">
                      <input id="cust_field_65"
                        type="date"
                        value={formData.child2_birth_date}
                        onChange={(e) => set({ child2_birth_date: e.target.value })}
                        className={inputCls}
                        placeholder="วันเกิดบุตรคนที่ 2"
                      />
                    </Field>
                          <Field htmlFor="cust_field_66" label="วันเกิดบุตรคนที่ 3">
                      <input id="cust_field_66"
                        type="date"
                        value={formData.child3_birth_date}
                        onChange={(e) => set({ child3_birth_date: e.target.value })}
                        className={inputCls}
                        placeholder="วันเกิดบุตรคนที่ 3"
                      />  
                      </Field>
                    <Field htmlFor="cust_field_67" label="วันเกิดบุตรคนที่ 4">
                      <input id="cust_field_67"
                        type="date"
                        value={formData.child4_birth_date}
                        onChange={(e) => set({ child4_birth_date: e.target.value })}
                        className={inputCls}
                        placeholder="วันเกิดบุตรคนที่ 4"
                      />  
                      </Field>
                  </div>
                </CollapsibleSection>

                 <CollapsibleSection
                  title="รายลเอียดคู่สมรส"
                  subtitle="ข้อมูลเกี่ยวกับคู่สมรส"
                  icon={<TbCalendar className="w-4 h-4" />}
                  defaultOpen={false}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">    
                     <Field htmlFor="cust_field_68" label="คำนำหน้า">
                      <LookupField id="cust_field_68"
                        label=""
                        value={formData.spouse_prefix}
                        placeholder="เลือกคำนำหน้าคู่สมรส"
                        onClick={() => setSpousePrefixModalOpen(true)}
                      />
                    </Field> 
                    <Field htmlFor="cust_field_69" label="ชื่อคู่สมรส">
                      <input id="cust_field_69"
                        type="text"
                        value={formData.spouse_name}
                        onChange={(e) => set({ spouse_name: e.target.value })}
                        className={inputCls}
                        placeholder="ชื่อคู่สมรส"
                      />
                    </Field>
                       <Field htmlFor="cust_field_70" label="นามสกุลคู่สมรส">
                      <input id="cust_field_70"
                        type="text"
                        value={formData.spouse_last_name}
                        onChange={(e) => set({ spouse_last_name: e.target.value })}
                        className={inputCls}
                        placeholder="นามสกุลคู่สมรส"
                      />
                    </Field>
                      <Field htmlFor="cust_field_71" label="เลขที่บัตรประชาชน">
                      <input id="cust_field_71"
                        type="text"
                        value={formData.spouse_id_card}
                        onChange={(e) => set({ spouse_id_card: e.target.value.replace(/\D/g, '').slice(0, 13) })}
                        className={inputCls}
                        placeholder="X-XXXX-XXXXX-XX-X"
                        maxLength={13}
                      />
                    </Field>
                  </div>
                </CollapsibleSection>

                 <CollapsibleSection
                  title="ข้อมูลที่คาดว่าจะซื้อ"
                  subtitle="ข้อมูลเกี่ยวกับสินค้าที่ลูกค้าคาดว่าจะซื้อ เช่น ประเภทสินค้า หรือช่วงราคาที่สนใจ"
                  icon={<TbShoppingCart className="w-4 h-4" />}
                  defaultOpen={false}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">    
                     <Field htmlFor="cust_field_72" label="ยี่ห้อรถ">
                      <LookupField id="cust_field_72"
                        label=""
                        value={formData.interested_car_brand}
                        placeholder="เลือกยี่ห้อรถที่สนใจ"
                        onClick={() => setInterestedCarBrandModalOpen(true)}
                      />
                    </Field> 
                    <Field htmlFor="cust_field_73" label="รุ่นรถ">
                      <LookupField id="cust_field_73"
                        label=""
                        value={formData.interested_car_model}
                        placeholder="เลือกรุ่นรถที่สนใจ"
                        onClick={() => setInterestedCarModelModalOpen(true)}
                      />
                    </Field>
                       <Field htmlFor="cust_field_74" label="แบบรถ">
                      <LookupField id="cust_field_74"
                        label=""
                        value={formData.interested_car_variant}
                        placeholder="เลือกแบบรถที่สนใจ"
                        onClick={() => setInterestedCarVariantModalOpen(true)}
                      />
                    </Field>
                              <Field htmlFor="cust_field_75" label="สีภายนอก">
                      <LookupField id="cust_field_75"
                        label=""
                        value={formData.interested_car_color}
                        placeholder="เลือกสีภายนอกที่สนใจ"
                        onClick={() => setInterestedCarColorModalOpen(true)}
                      />
                    </Field>
                             <Field htmlFor="cust_field_76" label="สีภายใน">
                      <LookupField id="cust_field_76"
                        label=""
                        value={formData.interested_car_interior_color}
                        placeholder="เลือกสีภายในที่สนใจ"
                        onClick={() => setInterestedCarInteriorColorModalOpen(true)}
                      />
                    </Field>
                      <Field htmlFor="cust_field_77" label="สีหลังคา">
                      <LookupField id="cust_field_77"
                        label=""
                        value={formData.interested_car_roof_color}
                        placeholder="เลือกสีหลังคาที่สนใจ"
                        onClick={() => setInterestedCarRoofColorModalOpen(true)}
                      />
                    </Field>
                     <Field htmlFor="cust_field_78" label="วันที่จอง">
                      <input id="cust_field_78"
                        type="date"
                        value={formData.interested_car_booking_date}
                        onChange={(e) => set({ interested_car_booking_date: e.target.value })}
                        className={inputCls}
                        placeholder="วันที่คาดว่าจะจอง"
                      />
                    </Field>
                      <Field htmlFor="cust_field_79" label="วันที่ซื้อ">
                      <input id="cust_field_79"
                        type="date"
                        value={formData.interested_car_purchase_date}
                        onChange={(e) => set({ interested_car_purchase_date: e.target.value })}
                        className={inputCls}
                        placeholder="วันที่คาดว่าจะซื้อ"
                      />
                    </Field>
                      <Field label="Accessories">
                      <textarea
                        value={formData.interested_car_accessories}
                        onChange={(e) => set({ interested_car_accessories: e.target.value })}
                        className={`${inputCls} resize-none h-20`}
                         
                      />
                    </Field>
                     <Field label="Remark">
                      <textarea
                        value={formData.interested_car_remark}
                        onChange={(e) => set({ interested_car_remark: e.target.value })}
                        className={`${inputCls} resize-none h-20`}
                      />
                    </Field>
                  </div>
                </CollapsibleSection>
              </>
            )}

          </div>

          

          {/* Bottom Action Bar */}
          <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex flex-wrap gap-2 justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors"
              >
                <TbTools className="text-gray-600 w-5 h-5" />
              </button>
              <button
                type="button"
                className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors"
              >
                <TbFileText className="text-gray-600 w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { resetForm(); setActiveTab('profile'); }}
                className="px-6 py-2 border border-blue-200 rounded-lg bg-blue-50 hover:bg-blue-100 text-sm font-bold text-blue-700 flex items-center gap-2 transition-colors"
              >
                <span className="text-blue-500 font-bold text-base leading-none">+</span> เริ่มรายการใหม่
              </button>
              <InquiryButton
                title="สอบถามลูกค้า"
                columns={[
                  { key: 'customer_code', label: 'รหัสลูกค้า' },
                  { key: 'full_name', label: 'ชื่อ-นามสกุล' },
                  { key: 'phone', label: 'โทรศัพท์' },
                ]}
                data={inquiryRows}
                selectedRowId={selectedCustomerId}
                selectOnRowClick
                onSelect={(row) => openEdit(row.id as number)}
                customTrigger={(onClick) => (
                  <button // NOSONAR
                    type="button"
                    onClick={onClick}
                    className="px-6 py-2 border border-indigo-200 rounded-lg hover:bg-indigo-50 bg-white text-sm font-bold text-indigo-700 flex items-center gap-2 transition-colors"
                  >
                    <span className="text-indigo-500 font-bold text-base leading-none">?</span> สอบถาม
                  </button>
                )}
              />
              <button
                type="button"
                onClick={handleSubmit}
                className="px-8 py-2 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 text-sm font-bold flex items-center gap-2 shadow-md shadow-emerald-200 transition-all hover:-translate-y-0.5"
              >
                บันทึกข้อมูล
              </button>
              <div className="w-[1px] h-6 bg-gray-300 mx-2" />
              <button
                type="button"
                onClick={() => { resetForm(); setIsFormOpen(false); }}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 text-sm font-bold text-gray-700 transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 bg-white text-sm font-bold text-gray-700 transition-all"
              >
                ออก
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Lookup Modals */}
      <LookupModal
        open={prefixModalOpen}
        title="เลือกคำนำหน้า"
        columns={[{ key: 'code', label: 'คำนำหน้า' }, { key: 'name', label: 'รายละเอียด' }]}
        data={PREFIX_OPTIONS}
        onClose={() => setPrefixModalOpen(false)}
        onSelect={(row) => {
          set({ prefix: String(row.code ?? '') });
          setPrefixModalOpen(false);
        }}
      />
      <LookupModal
        open={genderModalOpen}
        title="เลือกเพศ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={GENDER_OPTIONS}
        onClose={() => setGenderModalOpen(false)}
        onSelect={(row) => {
          set({ gender: String(row.code ?? '') });
          setGenderModalOpen(false);
        }}
      />
      <LookupModal
        open={customerTypeModalOpen}
        title="เลือกประเภทลูกค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={CUSTOMER_TYPE_OPTIONS}
        onClose={() => setCustomerTypeModalOpen(false)}
        onSelect={(row) => {
          set({ customer_type: String(row.code ?? '') });
          setCustomerTypeModalOpen(false);
        }}
      />
      <LookupModal
        open={customerGroupModalOpen}
        title="เลือกกลุ่มลูกค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={CUSTOMER_GROUP_OPTIONS}
        onClose={() => setCustomerGroupModalOpen(false)}
        onSelect={(row) => {
          set({ customer_group: String(row.code ?? '') });
          setCustomerGroupModalOpen(false);
        }}
      />
      <LookupModal
        open={customerGradeModalOpen}
        title="เลือกเกรดลูกค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[{ code: 'A', name: 'ดีมาก' }, { code: 'B', name: 'ดี' }, { code: 'C', name: 'ปกติ' }]}
        onClose={() => setCustomerGradeModalOpen(false)}
        onSelect={(row) => {
          set({ customer_grade: String(row.code ?? '') });
          setCustomerGradeModalOpen(false);
        }}
      />
      <LookupModal
        open={occupationModalOpen}
        title="เลือกอาชีพ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[{ code: '001', name: 'พนักงานบริษัท' }, { code: '002', name: 'ธุรกิจส่วนตัว' }]}
        onClose={() => setOccupationModalOpen(false)}
        onSelect={(row) => {
          set({ occupation_code: String(row.code ?? ''), occupation_name: String(row.name ?? '') });
          setOccupationModalOpen(false);
        }}
      />
      <LookupModal
        open={subdistrictModalOpen}
        title="เลือกตำบล/แขวง"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setSubdistrictModalOpen(false)}
        onSelect={(row) => {
          set({ subdistrict_code: String(row.code ?? ''), sub_district: String(row.name ?? '') });
          setSubdistrictModalOpen(false);
        }}
      />
      <LookupModal
        open={districtModalOpen}
        title="เลือกอำเภอ/เขต"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setDistrictModalOpen(false)}
        onSelect={(row) => {
          set({ district_code: String(row.code ?? ''), district: String(row.name ?? '') });
          setDistrictModalOpen(false);
        }}
      />
      <LookupModal
        open={provinceModalOpen}
        title="เลือกจังหวัด"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setProvinceModalOpen(false)}
        onSelect={(row) => {
          set({ province_code: String(row.code ?? ''), province: String(row.name ?? '') });
          setProvinceModalOpen(false);
        }}
      />
      <LookupModal
        open={maritalStatusModalOpen}
        title="เลือกสถานภาพสมรส"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[{ code: 'โสด', name: 'โสด' }, { code: 'สมรส', name: 'สมรส' }]}
        onClose={() => setMaritalStatusModalOpen(false)}
        onSelect={(row) => {
          set({ marital_status: String(row.code ?? '') });
          setMaritalStatusModalOpen(false);
        }}
      />
      <LookupModal
        open={residenceModalOpen}
        title="เลือกที่อยู่อาศัย"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[{ code: '01', name: 'บ้านตนเอง' }, { code: '02', name: 'บ้านเช่า' }]}
        onClose={() => setResidenceModalOpen(false)}
        onSelect={(row) => {
          set({ residence_code: String(row.code ?? ''), residence_name: String(row.name ?? '') });
          setResidenceModalOpen(false);
        }}
      />
      <LookupModal
        open={spousePrefixModalOpen}
        title="เลือกคำนำหน้าคู่สมรส"
        columns={[{ key: 'code', label: 'คำนำหน้า' }]}
        data={PREFIX_OPTIONS}
        onClose={() => setSpousePrefixModalOpen(false)}
        onSelect={(row) => {
          set({ spouse_prefix: String(row.code ?? '') });
          setSpousePrefixModalOpen(false);
        }}
      />
      <LookupModal
        open={interestedCarBrandModalOpen}
        title="เลือกยี่ห้อรถที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setInterestedCarBrandModalOpen(false)}
        onSelect={(row) => {
          set({ interested_car_brand: String(row.name ?? '') });
          setInterestedCarBrandModalOpen(false);
        }}
      />
      <LookupModal
        open={interestedCarModelModalOpen}
        title="เลือกเลือกรุ่นรถที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setInterestedCarModelModalOpen(false)}
        onSelect={(row) => {
          set({ interested_car_model: String(row.name ?? '') });
          setInterestedCarModelModalOpen(false);
        }}
      />
      <LookupModal
        open={interestedCarVariantModalOpen}
        title="เลือกเลือกแบบรถที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setInterestedCarVariantModalOpen(false)}
        onSelect={(row) => {
          set({ interested_car_variant: String(row.name ?? '') });
          setInterestedCarVariantModalOpen(false);
        }}
      />
      <LookupModal
        open={interestedCarColorModalOpen}
        title="เลือกสีรถที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setInterestedCarColorModalOpen(false)}
        onSelect={(row) => {
          set({ interested_car_color: String(row.name ?? '') });
          setInterestedCarColorModalOpen(false);
        }}
      />
      <LookupModal
        open={interestedCarInteriorColorModalOpen}
        title="เลือกสีภายในที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setInterestedCarInteriorColorModalOpen(false)}
        onSelect={(row) => {
          set({ interested_car_interior_color: String(row.name ?? '') });
          setInterestedCarInteriorColorModalOpen(false);
        }}
      />
      <LookupModal
        open={interestedCarRoofColorModalOpen}
        title="เลือกสีหลังคาที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setInterestedCarRoofColorModalOpen(false)}
        onSelect={(row) => {
          set({ interested_car_roof_color: String(row.name ?? '') });
          setInterestedCarRoofColorModalOpen(false);
        }}
      />
    </div>
  );
};

export default CustomerPage;