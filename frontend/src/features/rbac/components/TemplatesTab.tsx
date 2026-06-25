import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { Alert } from '@/utils/sweetalert';
import { rbacAPI } from '@/regionAPI/rbac/api';
import type { RbacPermissionTemplate } from '@/regionAPI/rbac/types';

import TemplatePermissionMatrixModal from './TemplatePermissionMatrixModal';
import { Shield } from 'lucide-react';

interface TemplatesTabProps {
  companies: any[];
  departments: any[];
  actions: any[];
  modules: any[];
  resources: any[];
}

export function TemplatesTab({ companies, departments, actions, modules, resources }: TemplatesTabProps) {
  const [templates, setTemplates] = useState<RbacPermissionTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<RbacPermissionTemplate | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    template_name: '',
    company_os_id: '',
    dep_id: '',
  });

  const [selectedTemplateForMatrix, setSelectedTemplateForMatrix] = useState<RbacPermissionTemplate | null>(null);

  const fetchTemplates = async () => {
    try {
      const data = await rbacAPI.listTemplates();
      setTemplates(data);
    } catch (err: any) {
      Alert.error('Failed to load templates', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleOpenModal = (template?: RbacPermissionTemplate) => {
    if (template) {
      setEditingTemplate(template);
      setFormData({
        template_name: template.template_name,
        company_os_id: template.company_os_id.toString(),
        dep_id: template.dep_id ? template.dep_id.toString() : '',
      });
    } else {
      setEditingTemplate(null);
      setFormData({
        template_name: '',
        company_os_id: '',
        dep_id: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTemplate(null);
  };



  const handleSave = async () => {
    if (!formData.template_name || !formData.company_os_id) {
      Alert.error('Validation Error', 'Template Name and Company are required.');
      return;
    }

    const payload = {
      template_name: formData.template_name,
      company_os_id: Number(formData.company_os_id),
      dep_id: formData.dep_id ? Number(formData.dep_id) : null,
    };

    try {
      if (editingTemplate) {
        await rbacAPI.updateTemplate(editingTemplate.template_id, payload);
        Alert.success('Success', 'Template updated successfully');
      } else {
        await rbacAPI.createTemplate(payload);
        Alert.success('Success', 'Template created successfully');
      }
      handleCloseModal();
      fetchTemplates();
    } catch (err: any) {
      Alert.error('Error saving template', err.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this template?')) {
      try {
        await rbacAPI.deleteTemplate(id);
        Alert.success('Template deleted successfully');
        fetchTemplates();
      } catch (err: any) {
        Alert.error('Failed to delete template', err.message);
      }
    }
  };

  if (loading) return <div>Loading templates...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Permission Templates</h2>
          <p className="text-sm text-gray-500">Manage default roles for departments.</p>
        </div>
        <button
          className="flex items-center space-x-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          onClick={() => handleOpenModal()}
        >
          <Plus className="w-4 h-4" />
          <span>New Template</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-600">
              <tr>
                <th className="px-6 py-4 font-medium">Template Name</th>
                <th className="px-6 py-4 font-medium">Company</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {templates.map(template => {
                const comp = companies.find(c => (c.OgMainCompanyId || c.company_os_id || c.id) === template.company_os_id);
                const compName = comp ? (comp.OgCompanyName || comp.company_name || comp.name) : template.company_os_id;
                
                const dep = departments.find(d => (d.OgMainDepartmentId || d.dep_id || d.id) === template.dep_id);
                const depName = dep ? (dep.OgDepartmentName || dep.department_name || dep.name) : template.department_key || 'All Departments';
                
                return (
                  <tr key={template.template_id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{template.template_name}</td>
                    <td className="px-6 py-4 text-gray-600">{compName}</td>
                    <td className="px-6 py-4 text-gray-600">{depName}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <button
                          className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Manage Permissions"
                          onClick={() => setSelectedTemplateForMatrix(template)}
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                          title="Edit"
                          onClick={() => handleOpenModal(template)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                          onClick={() => handleDelete(template.template_id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {templates.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No templates found. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                {editingTemplate ? 'Edit Template' : 'New Template'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Template Name *</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  value={formData.template_name}
                  onChange={(e) => setFormData({ ...formData, template_name: e.target.value })}
                  placeholder="e.g. Default IT Template"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
                <select
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  value={formData.company_os_id}
                  onChange={(e) => setFormData({ ...formData, company_os_id: e.target.value })}
                >
                  <option value="">Select Company...</option>
                  {companies.map((c) => {
                    const cId = c.OgMainCompanyId || c.company_os_id || c.id;
                    const cName = c.OgCompanyName || c.company_name || c.name || `Company ${cId}`;
                    return (
                      <option key={cId} value={cId}>
                        {cName}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  value={formData.dep_id}
                  onChange={(e) => setFormData({ ...formData, dep_id: e.target.value })}
                >
                  <option value="">All Departments / None</option>
                  {departments.map((d) => {
                    const dId = d.OgMainDepartmentId || d.dep_id || d.id;
                    const dName = d.OgDepartmentName || d.department_name || d.name || `Department ${dId}`;
                    return (
                      <option key={dId} value={dId}>
                        {dName}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end space-x-3">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 text-sm font-medium text-white bg-orange-500 rounded-lg hover:bg-orange-600"
              >
                Save Template
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedTemplateForMatrix && (
        <TemplatePermissionMatrixModal
          template={selectedTemplateForMatrix}
          actions={actions}
          modules={modules}
          resources={resources}
          onClose={() => setSelectedTemplateForMatrix(null)}
        />
      )}
    </div>
  );
}
