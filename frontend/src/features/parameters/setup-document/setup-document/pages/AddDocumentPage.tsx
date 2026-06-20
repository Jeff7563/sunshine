import { useState, useEffect } from "react";
import { FilterPanel } from "@/components/dashboard/FilterPanel";
import { TbFolder, TbFileText } from "react-icons/tb";
import { LineTabs, TabItem } from "../../../../../components/navigation/LineTabs";
import PageHeader from "../../../../../components/layout/PageHeader";
import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "../../../../../components";
import type { ColumnDefinition } from "../../../../../components";
import { useSetupCrud } from "../../../setup-product/shared/hooks/useSetupCrud";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../../../components/forms/SearchBar";
import type {
  DocumentCategory,
  Document,
  DocumentCategoryFormData,
  DocumentFormData,
} from "../types";

// Document Category Page
const CATEGORY_INITIAL_FORM: DocumentCategoryFormData = {
  category_name: "",
  description: "",
  is_active: true,
};

const DOCUMENT_INITIAL_FORM: DocumentFormData = {
  category_id: "",
  document_name: "",
  document_code: "",
  description: "",
  is_active: true,
};

// Initial data for categories
const INITIAL_CATEGORIES: DocumentCategory[] = [
  {
    category_id: 1,
    category_name: "เอกสารขาย",
    description: "เอกสารที่เกี่ยวข้องกับการขายสินค้า",
    is_active: true,
  },
  {
    category_id: 2,
    category_name: "เอกสารซื้อ",
    description: "เอกสารที่เกี่ยวข้องกับการซื้อสินค้า",
    is_active: true,
  },
  {
    category_id: 3,
    category_name: "เอกสารคลังสินค้า",
    description: "เอกสารที่เกี่ยวข้องกับการจัดการคลังสินค้า",
    is_active: true,
  },
];

// Initial data for documents
const INITIAL_DOCUMENTS: Document[] = [
  {
    document_id: 1,
    category_id: 1,
    document_name: "ใบสั่งขายสินค้า",
    document_code: "SO",
    description: "เอกสารสำหรับออกใบสั่งขายสินค้า",
    is_active: true,
  },
  {
    document_id: 2,
    category_id: 1,
    document_name: "ใบวางบิล",
    document_code: "INV",
    description: "เอกสารสำหรับออกใบวางบิล",
    is_active: true,
  },
  {
    document_id: 3,
    category_id: 2,
    document_name: "ใบสั่งซื้อสินค้า",
    document_code: "PO",
    description: "เอกสารสำหรับออกใบสั่งซื้อสินค้า",
    is_active: true,
  },
  {
    document_id: 4,
    category_id: 3,
    document_name: "รับรถเข้าสต็อก",
    document_code: "SR",
    description: "เอกสารรับรถเข้าสต็อก",
    is_active: true,
  },
  {
    document_id: 5,
    category_id: 3,
    document_name: "โอนย้ายรถ",
    document_code: "TRF",
    description: "เอกสารโอนย้ายรถระหว่างสาขา",
    is_active: true,
  },
  {
    document_id: 6,
    category_id: 3,
    document_name: "ย้ายคลังสินค้า",
    document_code: "TRW",
    description: "เอกสารย้ายคลังสินค้าภายในสาขา",
    is_active: true,
  },
  {
    document_id: 7,
    category_id: 3,
    document_name: "ส่งซ่อมรถ",
    document_code: "JOB",
    description: "เอกสารส่งรถซ่อมหรือปรับปรุงสภาพ",
    is_active: true,
  },
  {
    document_id: 8,
    category_id: 3,
    document_name: "ขอคืนรถ",
    document_code: "RCL",
    description: "เอกสารขอคืนรถให้สำนักงานใหญ่",
    is_active: true,
  },
  {
    document_id: 9,
    category_id: 3,
    document_name: "บันทึกต้นทุน",
    document_code: "CST",
    description: "เอกสารบันทึกต้นทุนหรือค่าใช้จ่ายตัวรถ",
    is_active: true,
  },
];

// Document Category Form Component
const DocumentCategoryForm = () => {
  const [filters, setFilters] = useState<any>({ search: '' });

  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<DocumentCategory, DocumentCategoryFormData>({
    initialData: INITIAL_CATEGORIES,
    initialForm: CATEGORY_INITIAL_FORM,
    idField: "category_id",
    searchFields: ["category_id", "category_name", "description"],
    toFormData: (item) => ({
      category_name: item.category_name,
      description: item.description ?? "",
      is_active: item.is_active ?? item.is_active !== false,
    }),
    toItem: (form, id) => ({
      category_id: id,
      category_name: form.category_name,
      description: form.description,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.category_name) return "กรุณาระบุชื่อหมวดหมู่เอกสาร";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบหมวดหมู่เอกสารนี้?",
    entityLabel: "หมวดหมู่เอกสาร",
    storageKey: "SETUP_DOCUMENT_CATEGORY",
    extraFilter: (items) => {
      if (!filters.status || filters.status === 'all') return items;
      return items.filter(i => (filters.status === 'active' ? i.is_active : !i.is_active));
    }
  });

  // Update searchTerm when filters change
  useEffect(() => {
    setSearchTerm(filters.search || '');
  }, [filters.search]);

  const columns: ColumnDefinition<DocumentCategory>[] = [
    {
      header: "ID",
      key: "category_id",
      width: "10%",
    },
    {
      header: "ชื่อหมวดหมู่เอกสาร",
      key: "category_name",
    },
    {
      header: "รายละเอียด",
      key: "description",
      render: (item: DocumentCategory) => item.description ?? "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item: DocumentCategory) => (
        <span className={item.is_active ? "text-green-600" : "text-red-600"}>
          {item.is_active ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item: DocumentCategory) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.category_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าหมวดหมู่เอกสาร"
        icon={TbFolder}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="ชื่อหมวดหมู่เอกสาร"
            placeholder="ระบุชื่อหมวดหมู่เอกสาร"
            value={formData.category_name}
            onChange={(v) => updateField("category_name", v as string)}
            required
          />

          <FormInput
            label="รายละเอียด"
            placeholder="ระบุรายละเอียด (ถ้ามี)"
            value={formData.description}
            onChange={(v) => updateField("description", v as string)}
          />
        </div>

        <div className="mt-4">
          <IsActive
            value={formData.is_active}
            onChange={(v) => updateField("is_active", v)}
          />
        </div>

        <SetupFormActions
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
         formData={formData}/>
      </FormSection>

      {/* Filter Panel แทน SearchFilter */}
      <FilterPanel
        filters={filters}
        onChange={(changes) => setFilters((p: any) => ({ ...p, ...changes }))}
        onReset={() => setFilters({ search: '' })}
        hideSource
        hideOpenForSale
        hideVehicleCondition
        hideVehicleType
        hideBranch
        hideDate
        hideDocumentType
        searchPlaceholder="ค้นหา ชื่อหมวดหมู่เอกสาร..."
      />

      <DashboardMainTable<any>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าหมวดหมู่เอกสาร"
        icon={TbFolder}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={
          searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"
        }
        headerActions={
          <>
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มหมวดหมู่เอกสารใหม่" />
            )}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: (page) => pagination.setCurrentPage(page),
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

// Document Form Component
const DocumentForm = () => {
  const [categories, setCategories] = useState<DocumentCategory[]>(() => {
    const stored = localStorage.getItem("SETUP_DOCUMENT_CATEGORY");
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as DocumentCategory[];
        const storedIds = new Set(parsed.map((c) => c.category_id));
        const missing = INITIAL_CATEGORIES.filter((c) => !storedIds.has(c.category_id));
        return [...parsed, ...missing];
      } catch (e) {
        console.error("Failed to parse SETUP_DOCUMENT_CATEGORY");
      }
    }
    return INITIAL_CATEGORIES;
  });

  const [filters, setFilters] = useState<any>({ search: '' });

  const categoryOptions = categories.map((cat) => ({
    value: String(cat.category_id),
    label: cat.category_name,
  }));

  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<Document, DocumentFormData>({
    initialData: INITIAL_DOCUMENTS,
    initialForm: DOCUMENT_INITIAL_FORM,
    idField: "document_id",
    searchFields: ["document_id", "document_name", "document_code", "description"],
    toFormData: (item) => ({
      category_id: String(item.category_id),
      document_name: item.document_name,
      document_code: item.document_code ?? "",
      description: item.description ?? "",
      is_active: item.is_active ?? item.is_active !== false,
    }),
    toItem: (form, id) => ({
      document_id: id,
      category_id: Number(form.category_id),
      document_name: form.document_name,
      document_code: form.document_code,
      description: form.description,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.category_id) return "กรุณาเลือกหมวดหมู่เอกสาร";
      if (!form.document_name) return "กรุณาระบุชื่อเอกสาร";
      if (!form.document_code) return "กรุณาระบุรหัสเอกสาร";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบเอกสารนี้?",
    entityLabel: "เอกสาร",
    storageKey: "SETUP_DOCUMENT_ITEM",
    extraFilter: (items) => {
      let filtered = items;
      if (filters.status && filters.status !== 'all') {
        filtered = filtered.filter(i => (filters.status === 'active' ? i.is_active : !i.is_active));
      }
      if (filters.documentType && filters.documentType !== 'all') {
        const catId = categories.find(c => c.category_name === filters.documentType)?.category_id;
        if (catId) {
          filtered = filtered.filter(i => i.category_id === catId);
        }
      }
      return filtered;
    }
  });

  // Update searchTerm when filters change
  useEffect(() => {
    setSearchTerm(filters.search || '');
  }, [filters.search]);

  const getCategoryName = (categoryId: number): string => {
    return categories.find((cat) => cat.category_id === categoryId)
      ?.category_name ?? "-";
  };

  const columns: ColumnDefinition<Document>[] = [
    {
      header: "ID",
      key: "document_id",
      width: "10%",
    },
    {
      header: "หมวดหมู่เอกสาร",
      key: "category_id",
      render: (item: Document) => getCategoryName(item.category_id),
    },
    {
      header: "ชื่อเอกสาร",
      key: "document_name",
    },
    {
      header: "รหัสเอกสาร",
      key: "document_code",
      render: (item: Document) => item.document_code ?? "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item: Document) => (
        <span className={item.is_active ? "text-green-600" : "text-red-600"}>
          {item.is_active ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item: Document) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.document_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าเอกสาร"
        icon={TbFileText}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="หมวดหมู่เอกสาร"
            type="select"
            options={categoryOptions}
            value={formData.category_id}
            onChange={(v) => updateField("category_id", v as string)}
            required
            disabled={editingId !== null}
          />

          <FormInput
            label="ชื่อเอกสาร"
            placeholder="ระบุชื่อเอกสาร"
            value={formData.document_name}
            onChange={(v) => updateField("document_name", v as string)}
            required
          />

          <FormInput
            label="รหัสเอกสาร"
            placeholder="ระบุรหัสเอกสาร (เช่น: SO, INV)"
            value={formData.document_code}
            onChange={(v) => updateField("document_code", (v as string).toUpperCase())}
            required
            maxLength={10}
          />

          <FormInput
            label="รายละเอียด"
            placeholder="ระบุรายละเอียด (ถ้ามี)"
            value={formData.description}
            onChange={(v) => updateField("description", v as string)}
          />
        </div>

        <div className="mt-4">
          <IsActive
            value={formData.is_active}
            onChange={(v) => updateField("is_active", v)}
          />
        </div>

        <SetupFormActions
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
         formData={formData}/>
      </FormSection>

      {/* Filter Panel แทน SearchFilter */}
      <FilterPanel
        filters={filters}
        onChange={(changes) => setFilters((p: any) => ({ ...p, ...changes }))}
        onReset={() => setFilters({ search: '' })}
        hideSource
        hideOpenForSale
        hideVehicleCondition
        hideVehicleType
        hideBranch
        hideDate
        documentTypeLabel="หมวดหมู่เอกสาร"
        customDocumentOptions={categories.map(c => c.category_name)}
        searchPlaceholder="ค้นหา ชื่อเอกสาร, รหัสเอกสาร..."
      />

      <DashboardMainTable<any>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าเอกสาร"
        icon={TbFileText}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={
          searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"
        }
        headerActions={
          <>
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มเอกสารใหม่" />
            )}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: (page) => pagination.setCurrentPage(page),
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

// Main Page with Tabs
const AddDocumentPage = () => {
  const [activeTab, setActiveTab] = useState<"category" | "document">(
    "category"
  );

  const tabs: TabItem[] = [
    {
      id: "category",
      label: "เพิ่มหมวดหมู่เอกสาร",
      icon: TbFolder,
    },
    {
      id: "document",
      label: "เพิ่มเอกสาร",
      icon: TbFileText,
    },
  ];

  return (
    <div className="min-w-full">
      {/* Page Header */}
      <div className="px-8 pt-6 pb-4">
        <PageHeader
          icon={TbFileText}
          title="จัดการเอกสาร"
          subtitle="เพิ่มและจัดการข้อมูลหมวดหมู่เอกสารและเอกสาร"
          
        />
      </div>

      {/* Tab Navigation */}
      <LineTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={(tabId) => setActiveTab(tabId as "category" | "document")}
        className="mt-2"
      />

      {/* Tab Content */}
      <div className="px-8 py-8">
        {activeTab === "category" ? (
          <DocumentCategoryForm />
        ) : (
          <DocumentForm />
        )}
      </div>
    </div>
  );
};

export default AddDocumentPage;
