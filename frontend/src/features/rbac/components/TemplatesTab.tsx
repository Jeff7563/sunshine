import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Alert } from '@/utils/sweetalert';
import { rbacAPI } from '@/regionAPI/rbac/api';
import type { RbacPermissionTemplate } from '@/regionAPI/rbac/types';

interface TemplatesTabProps {
  companies: { id: number; name: string }[];
  departments: { dep_id: number; name: string }[];
}

export function TemplatesTab({ companies, departments }: TemplatesTabProps) {
  const [templates, setTemplates] = useState<RbacPermissionTemplate[]>([]);
  const [loading, setLoading] = useState(true);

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
          onClick={() => Alert.info('New Template', 'Modal coming soon!')}
        >
          <Plus className="w-4 h-4" />
          <span>New Template</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-600">
              <tr>
                <th className="px-6 py-4 font-medium">Template Name</th>
                <th className="px-6 py-4 font-medium">Company</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Roles</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {templates.map(template => {
                const comp = companies.find(c => c.id === template.company_id);
                const dep = departments.find(d => d.dep_id === template.dep_id);
                return (
                  <tr key={template.template_id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{template.template_name}</td>
                    <td className="px-6 py-4 text-gray-600">{comp ? comp.name : template.company_id}</td>
                    <td className="px-6 py-4 text-gray-600">{dep ? dep.name : template.department_key || 'All'}</td>
                    <td className="px-6 py-4 text-gray-600">{template.role_names || 'None'}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <button
                          className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                          title="Edit"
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
    </div>
  );
}
