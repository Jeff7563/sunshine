import { FaSitemap } from 'react-icons/fa6';
import { useEffect } from 'react';
import FormInput from '@/features/parameters/shared/components/FormInput';
import FormSection from '@/features/parameters/shared/components/FormSection';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import ActionButtons from '../../../shared/components/ActionButtons';
import LookupInput from '../../../../../components/LookupInput';
import SearchFilter from '../../../shared/components/SearchFilter';
import { usePdProductSubmodel } from '@/regionAPI/pd';
import type { SubModelItem, SubModelFormData } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const modelLookupData: Array<{ model_id: number; model_name: string }> = [];
const INITIAL_SUB_MODEL_FORM: SubModelFormData = {
  sub_model_name: '',
  model_id: 0,
  remark: '',
  is_active: true,
};

const getModelDisplay = (modelId: number) => {
  if (!modelId) return '';
  const selected = modelLookupData.find((item) => item.model_id === modelId);
  if (!selected) return String(modelId);
  return `${selected.model_id} - ${selected.model_name}`;
};

const SubModelSetup = () => {
  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    setItems,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<SubModelItem, SubModelFormData>({
    initialData: [],
    initialForm: INITIAL_SUB_MODEL_FORM,
    idField: 'sub_model_id',
    searchFields: ['sub_model_id', 'sub_model_name', 'model_id', 'remark'],
    toFormData: (item) => ({
      sub_model_name: item.sub_model_name,
      model_id: item.model_id,
      remark: item.remark ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      sub_model_id: id,
      sub_model_name: form.sub_model_name,
      model_id: form.model_id,
      model_name: modelLookupData.find((m) => m.model_id === form.model_id)?.model_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.sub_model_name || !form.model_id ? 'กรุณากรอกชื่อรุ่นย่อย และเลือกรุ่นหลัก' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้าย่อยนี้?',
    entityLabel: 'รุ่นสินค้าย่อย',
  });

  const { data: submodelRows } = usePdProductSubmodel();

  useEffect(() => {
    setItems(
      submodelRows.map((row) => ({
        sub_model_id: row.id,
        sub_model_name: row.name,
        model_id: 0,
        remark: '',
        is_active: true,
      }))
    );
  }, [submodelRows, setItems]);

  const columns: ColumnDefinition<SubModelItem>[] = [
    { header: 'Sub Model ID', key: 'sub_model_id', width: '14%' },
    { header: 'Sub Model Name', key: 'sub_model_name' },
    {
      header: 'Model',
      key: 'model_id',
      render: (item) => getModelDisplay(item.model_id),
    },
    { header: 'Remark', key: 'remark', render: (item) => item.remark || '-' },
    {
      header: 'สถานะ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <span className={item.is_active ?? item.isActive !== false ? 'text-green-600' : 'text-red-600'}>
          {item.is_active ?? item.isActive !== false ? 'เปิด' : 'ปิด'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '120px',
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.sub_model_id)} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader title="รุ่นสินค้าย่อย" subtitle="จัดการข้อมูลรุ่นสินค้าย่อยที่ใช้ในระบบ" icon={FaSitemap} />

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อรุ่นสินค้าย่อย"
              placeholder="เช่น CB150R Standard"
              value={formData.sub_model_name}
              onChange={(v) => updateField('sub_model_name', v as string)}
              required
            />

            <LookupInput
              label="รุ่นสินค้าหลัก"
              placeholder="เลือกรุ่นสินค้าหลัก..."
              required
              value={formData.model_id ? String(formData.model_id) : ''}
              displayValue={getModelDisplay(formData.model_id)}
              onChange={(value) => {
                const parsed = Number(value);
                updateField('model_id', Number.isNaN(parsed) ? 0 : parsed);
              }}
              onSelect={(item) => updateField('model_id', Number(item.model_id ?? 0))}
              lookupColumns={[
                { key: 'model_id', label: 'Model ID', width: '25%' },
                { key: 'model_name', label: 'Model Name', width: '45%' },
              ]}
              lookupData={modelLookupData as unknown as Record<string, unknown>[]}
              lookupTitle="เลือกรุ่นสินค้าหลัก"
            />

            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรุ่นสินค้าย่อยนี้..."
                value={formData.remark}
                type="textarea"
                rows={2}
                onChange={(v) => updateField('remark', v as string)}
              />
            </div>
          </div>

          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>

          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      <DashboardMainTable<any>

        title="รุ่นสินค้าย่อย"
        subtitle="รุ่นสินค้าย่อย"
        icon={FaSitemap}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา sub_model_id, ชื่อรุ่นย่อย, model_id..."
            />
            {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default SubModelSetup;

