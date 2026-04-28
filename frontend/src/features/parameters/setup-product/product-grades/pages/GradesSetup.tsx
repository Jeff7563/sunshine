import { useState, useCallback } from 'react';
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
import type { GradeItem, GradeFormData } from '../type';

const initialData: GradeItem[] = [
  { id: 1, gradeCode: 'GRD-001', gradeName: 'เกรด A', vehicleDirection: 'inbound',  description: 'พาหนะมีคุณภาพดีเยี่ยม',   isActive: true },
  { id: 2, gradeCode: 'GRD-002', gradeName: 'เกรด B', vehicleDirection: 'outbound', description: 'พาหนะมีคุณภาพดี',          isActive: true },
  { id: 3, gradeCode: 'GRD-003', gradeName: 'เกรด C', vehicleDirection: 'inbound',  description: 'พาหนะมีคุณภาพปานกลาง',    isActive: true },
  { id: 4, gradeCode: 'GRD-004', gradeName: 'เกรด D', vehicleDirection: 'outbound', description: 'พาหนะมีคุณภาพน้อย',       isActive: true },
  { id: 5, gradeCode: 'GRD-005', gradeName: 'เกรด E', vehicleDirection: 'inbound',  description: 'พาหนะมีคุณภาพต่ำมาก',    isActive: false },
];

const INITIAL_FORM: GradeFormData = {
  gradeCode: '', gradeName: '', vehicleDirection: 'inbound', description: '', isActive: true,
};

const GradesSetup = () => {
  const [vehicleDirectionFilter, setVehicleDirectionFilter] = useState<'all' | 'inbound' | 'outbound'>('all');

  const extraFilter = useCallback((items: GradeItem[]) => {
    if (vehicleDirectionFilter === 'all') return items;
    return items.filter((i) => i.vehicleDirection === vehicleDirectionFilter);
  }, [vehicleDirectionFilter]);

  const {
    editingId, showForm, setShowForm,
    searchTerm, setSearchTerm,
    formData, updateField,
    filteredItems, pagination,
    handleSubmit, handleEdit, handleDelete, resetForm,
  } = useSetupCrud<GradeItem, GradeFormData>({
    initialData,
    initialForm: INITIAL_FORM,
    searchFields: ['gradeCode', 'gradeName', 'description'],
    extraFilter,
    toFormData: (item) => ({
      gradeCode: item.gradeCode,
      gradeName: item.gradeName,
      vehicleDirection: item.vehicleDirection || 'inbound',
      description: item.description ?? '',
      isActive: item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      gradeCode: form.gradeCode,
      gradeName: form.gradeName,
      vehicleDirection: form.vehicleDirection,
      description: form.description,
      isActive: form.isActive,
    }),
    validate: (form) => (!form.gradeCode || !form.gradeName ? 'กรุณากรอกรหัสเกรดและชื่อเกรด' : null),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบเกรดพาหนะนี้?',
    entityLabel: 'เกรดสินค้า',
  });

  return (
    <div className="space-y-6">
      <SetupPageHeader title="เกรดสินค้า" subtitle="จัดการข้อมูลเกรดสินค้าที่ใช้ในระบบ" icon={FaLayerGroup} />

      {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}

      {(showForm || editingId !== null) && (
        <FormSection id="form-section" title={editingId !== null ? 'แก้ไขข้อมูล' : 'กรอกข้อมูลรายละเอียด'}>
          <div className="md:col-span-2 space-y-1.5 mb-4">
            <label className="block text-sm font-medium text-gray-700">ประเภทรถ</label>
            <div className="flex items-center gap-8">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio" name="vehicleDirection" value="inbound"
                  checked={formData.vehicleDirection === 'inbound'}
                  onChange={() => updateField('vehicleDirection', 'inbound')}
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">รถขาเข้า</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio" name="vehicleDirection" value="outbound"
                  checked={formData.vehicleDirection === 'outbound'}
                  onChange={() => updateField('vehicleDirection', 'outbound')}
                  className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                />
                <span className="text-sm text-gray-700">รถขาออก</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="รหัสเกรดพาหนะ" placeholder="เช่น GRD-001" required
              value={formData.gradeCode}
              onChange={(v) => updateField('gradeCode', v as string)}
            />
            <FormInput
              label="ชื่อเกรดพาหนะ" placeholder="เช่น เกรด A" required
              value={formData.gradeName}
              onChange={(v) => updateField('gradeName', v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="รายละเอียด / คำอธิบาย"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับเกรดพาหนะนี้..."
                value={formData.description} type="textarea" rows={2}
                onChange={(v) => updateField('description', v as string)}
              />
            </div>
          </div>
          <div className="mt-4">
            <IsActive value={formData.isActive} onChange={(v) => updateField('isActive', v)} />
          </div>
          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

      {/* Table with direction filter */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between gap-4">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-orangeUKH w-4 h-4" />
            รายการข้อมูลที่บันทึกแล้ว
          </h3>
          <div className="flex items-center gap-3">
            <select
              value={vehicleDirectionFilter}
              onChange={(e) => setVehicleDirectionFilter(e.target.value as 'all' | 'inbound' | 'outbound')}
              className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orangeUKH/30"
            >
              <option value="all">ทั้งหมด</option>
              <option value="inbound">รถขาเข้า</option>
              <option value="outbound">รถขาออก</option>
            </select>
            <div className="w-80">
              <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารหัส, ชื่อเกรด, รายละเอียด..." />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">รหัสเกรด</th>
                <th className="px-6 py-4 font-bold">ชื่อเกรดพาหนะ</th>
                <th className="px-6 py-4 font-bold">ประเภทรถ</th>
                <th className="px-6 py-4 font-bold">รายละเอียด</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-4 py-3 text-center font-semibold">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm || vehicleDirectionFilter !== 'all' ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                (pagination.pagedItems as GradeItem[]).map((item) => (
                  <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.gradeCode}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.gradeName}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.vehicleDirection === 'inbound' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                        {item.vehicleDirection === 'inbound' ? 'รถขาเข้า' : 'รถขาออก'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{item.description || '-'}</td>
                    <td className="px-6 py-4 text-center"><StatusBadge isActive={item.isActive} /></td>
                    <td className="px-4 py-4 text-center">
                      <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.id)} />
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
