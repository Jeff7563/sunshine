import { FaLayerGroup, FaListUl } from 'react-icons/fa6';
import FormSection from '../../shared/components/FormSection';
import FormInput from '../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import { useSetupCrud } from '../../shared/hooks/useSetupCrud';
import SearchFilter from '../../../shared/components/SearchFilter';
import { Pagination } from '../../../../../shared';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import SetupAddButton from '../../shared/components/SetupAddButton';
import SetupFormActions from '../../shared/components/SetupFormActions';
import StatusBadge from '../../shared/components/StatusBadge';
import ActionButtons from '../../shared/components/ActionButtons';
import type { GradeItem, GradeFormData } from '../types';
import { GRADE_MOCK_DATA, GRADE_INITIAL_FORM } from '../mocks/grades.mocks';

const GradesSetup = () => {
  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    filteredItems, pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<GradeItem, GradeFormData>({
    initialData: GRADE_MOCK_DATA,
    initialForm: GRADE_INITIAL_FORM,
    searchFields: ['grade_name', 'grade_description'],
    idField: 'grade_id',
    toFormData: (item) => ({
      grade_name: item.grade_name,
      grade_description: item.grade_description ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      grade_id: id,
      grade_name: form.grade_name,
      grade_description: form.grade_description,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.grade_name ? 'กรุณากรอกชื่อเกรด' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบเกรดสินค้านี้?',
    entityLabel: 'เกรดสินค้า',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="เกรดสินค้า" subtitle="จัดการข้อมูลเกรดสินค้าที่ใช้ในระบบ" icon={FaLayerGroup} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อเกรดสินค้า" placeholder="เช่น เกรด A" required
              value={formData.grade_name}
              onChange={(v) => updateField('grade_name', v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="รายละเอียด / คำอธิบาย"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับเกรดสินค้านี้..."
                value={formData.grade_description} type="textarea" rows={2}
                onChange={(v) => updateField('grade_description', v as string)}
              />
            </div>
          </div>
          <div className="mt-4">
            <IsActive value={formData.is_active} onChange={(v) => updateField('is_active', v)} />
          </div>
          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      {/* Table with direction filter */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Dark title bar */}
        <div className="bg-gray-950 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <FaListUl className="text-orange-400 w-3.5 h-3.5" />
              รายการข้อมูลที่บันทึกแล้ว
            </h3>
          </div>
          <span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
        </div>

        {/* Search bar strip */}
        <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
          <div className="w-72">
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาชื่อเกรด, รายละเอียด..." />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-bold">Grade ID</th>
                <th className="px-6 py-4 font-bold">ชื่อเกรดสินค้า</th>
                <th className="px-6 py-4 font-bold">รายละเอียด</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-medium">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                (pagination.pagedItems as GradeItem[]).map((item) => (
                  <tr key={item.grade_id} className="hover:bg-orange-50/40 transition-all">
                    <td className="px-6 py-4 font-medium text-gray-700">{item.grade_id}</td>
                    <td className="px-6 py-4 text-gray-700 font-semibold">{item.grade_name}</td>
                    <td className="px-6 py-4 text-gray-500 font-medium max-w-xs truncate">{item.grade_description || '-'}</td>
                    <td className="px-6 py-4 text-center"><StatusBadge isActive={item.is_active} /></td>
                    <td className="px-4 py-4 text-center">
                      <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.grade_id)} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startItem={pagination.startItem}
          endItem={pagination.endItem}
          pageNumbers={pagination.pageNumbers}
          onPageChange={pagination.setCurrentPage}
          onPrev={pagination.goPrev}
          onNext={pagination.goNext}
        />
      </section>
    </div>
  );
};

export default GradesSetup;
