import { PageTitle, SectionTitle } from '@/components';
// Motorcycle List Component
import { useState } from 'react';
import { useMotorcycles, useMotorcycleCategories } from '@/regionAPI/pd/pageHooks/useMotorcycles';
import { formatNumber } from '../../../utils';
import type { MotorcycleFormData } from '@/regionAPI/pd/pd_motorcycles/types';
import { FaMotorcycle } from 'react-icons/fa6';

const MotorcycleList = () => {
  const { motorcycles, loading, error, refetch } = useMotorcycles();
  const { types, colors, models, loading: categoriesLoading } = useMotorcycleCategories();

  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState<Partial<MotorcycleFormData>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [colorFilter, setColorFilter] = useState<string>('all');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // await motorcyclesAPI.create(formData as MotorcycleFormData);
      setShowAddModal(false);
      refetch();
    } catch (error) {
      console.error('Failed to add motorcycle:', error);
    }
  };

  const handleDelete = async (_id: number) => {
    if (window.confirm('Are you sure you want to delete this motorcycle?')) {
      try {
        // await motorcyclesAPI.delete(_id);
        refetch();
      } catch (error) {
        console.error('Failed to delete motorcycle:', error);
      }
    }
  };

  if (loading || categoriesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-red-50 text-red-600 px-6 py-4 rounded-lg">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <PageTitle className="flex items-center gap-2"><FaMotorcycle /> Motorcycles</PageTitle>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
        >
          Add Motorcycle
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ค้นหา (Model / Type / Color)"
          className="px-3 py-2 border rounded-md w-64"
        />
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-3 py-2 border rounded-md">
          <option value="all">ทุกประเภท</option>
          {types.map((t: any) => (
            <option key={t.type_id} value={String(t.type_name)}>{t.type_name}</option>
          ))}
        </select>
        <select value={colorFilter} onChange={(e) => setColorFilter(e.target.value)} className="px-3 py-2 border rounded-md">
          <option value="all">ทุกสี</option>
          {colors.map((c: any) => (
            <option key={c.coler_id} value={String(c.coler_name)}>{c.coler_name}</option>
          ))}
        </select>
        <button onClick={() => { setSearchTerm(''); setTypeFilter('all'); setColorFilter('all'); }} className="ml-auto text-sm text-gray-600">ล้าง</button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Model
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Color
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Year
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                CC
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {motorcycles
              .filter((motorcycle) => {
                const modelName = (motorcycle.Model?.model_name || '').toString().toLowerCase();
                const typeName = (motorcycle.Type?.type_name || '').toString().toLowerCase();
                const colorName = (motorcycle.Coler?.coler_name || '').toString().toLowerCase();

                const matchesSearch = searchTerm.trim() === '' || [modelName, typeName, colorName].some(v => v.includes(searchTerm.toLowerCase()));
                const matchesType = typeFilter === 'all' || typeName === typeFilter.toLowerCase();
                const matchesColor = colorFilter === 'all' || colorName === colorFilter.toLowerCase();

                return matchesSearch && matchesType && matchesColor;
              })
              .map((motorcycle) => (
              <tr key={motorcycle.motorcycle_id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {motorcycle.Model?.model_name || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {motorcycle.Type?.type_name || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {motorcycle.Coler?.coler_name || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatNumber(motorcycle.year)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatNumber(motorcycle.cc)}cc
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => console.log('Edit', motorcycle.motorcycle_id)}
                    className="text-purple-600 hover:text-purple-900 mr-4"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(motorcycle.motorcycle_id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {motorcycles.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No motorcycles found
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <SectionTitle className="text-xl font-bold mb-4">Add New Motorcycle</SectionTitle>
            <form onSubmit={handleAdd}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                  <select
                    value={formData.model_id || ''}
                    onChange={(e) => setFormData({ ...formData, model_id: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="">Select Model</option>
                    {models.map((model) => (
                      <option key={model.model_id} value={model.model_id}>
                        {model.model_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={formData.type_id || ''}
                    onChange={(e) => setFormData({ ...formData, type_id: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="">Select Type</option>
                    {types.map((type) => (
                      <option key={type.type_id} value={type.type_id}>
                        {type.type_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                  <select
                    value={formData.coler_id || ''}
                    onChange={(e) => setFormData({ ...formData, coler_id: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="">Select Color</option>
                    {colors.map((color) => (
                      <option key={color.coler_id} value={color.coler_id}>
                        {color.coler_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <input
                    type="number"
                    value={formData.year || ''}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CC</label>
                  <input
                    type="number"
                    value={formData.cc || ''}
                    onChange={(e) => setFormData({ ...formData, cc: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MotorcycleList;