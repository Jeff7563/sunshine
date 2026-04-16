// Stock Management Component
import { useState } from 'react';
import { useBranches, useWarehouses, useStockItems } from '../hooks/useStock';
import stockAPI from '../services/stockApi';
import { formatCurrency, formatNumber } from '../../../utils';
import type { BranchFormData, WarehouseFormData, StockItemFormData } from '../types';
import { FaBox, FaBuilding, FaStore } from 'react-icons/fa6';

type TabType = 'items' | 'warehouses' | 'branches';

const StockManagement = () => {
  const [activeTab, setActiveTab] = useState<TabType>('items');
  const { branches, loading: branchesLoading, refetch: refetchBranches } = useBranches();
  const { warehouses, loading: warehousesLoading, refetch: refetchWarehouses } = useWarehouses();
  const { items, loading: itemsLoading, error, refetch: refetchItems } = useStockItems();

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Form states
  const [branchForm, setBranchForm] = useState<Partial<BranchFormData>>({});
  const [warehouseForm, setWarehouseForm] = useState<Partial<WarehouseFormData>>({});
  const [itemForm, setItemForm] = useState<Partial<StockItemFormData>>({});

  const loading = branchesLoading || warehousesLoading || itemsLoading;

  const tabs: { key: TabType; label: string; icon: any }[] = [
    { key: 'items', label: 'Stock Items', icon: FaBox },
    { key: 'warehouses', label: 'Warehouses', icon: FaBuilding },
    { key: 'branches', label: 'Branches', icon: FaStore },
  ];

  const openAddModal = () => {
    setEditingId(null);
    setBranchForm({});
    setWarehouseForm({});
    setItemForm({});
    setShowModal(true);
  };

  const openEditModal = (id: number) => {
    setEditingId(id);
    if (activeTab === 'branches') {
      const branch = branches.find((b) => b.branch_id === id);
      if (branch) setBranchForm({ branch_code: branch.branch_code, branch_name: branch.branch_name, address: branch.address });
    } else if (activeTab === 'warehouses') {
      const wh = warehouses.find((w) => w.warehouse_id === id);
      if (wh) setWarehouseForm({ branch_id: wh.branch_id, warehouse_code: wh.warehouse_code, warehouse_name: wh.warehouse_name, location: wh.location });
    } else {
      const item = items.find((i) => i.stock_id === id);
      if (item) setItemForm({ warehouse_id: item.warehouse_id, item_code: item.item_code, item_name: item.item_name, quantity: item.quantity, unit: item.unit, cost_price: item.cost_price, sell_price: item.sell_price, description: item.description });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (activeTab === 'branches') {
        if (editingId) {
          await stockAPI.updateBranch(editingId, branchForm);
        } else {
          await stockAPI.createBranch(branchForm as BranchFormData);
        }
        refetchBranches();
      } else if (activeTab === 'warehouses') {
        if (editingId) {
          await stockAPI.updateWarehouse(editingId, warehouseForm);
        } else {
          await stockAPI.createWarehouse(warehouseForm as WarehouseFormData);
        }
        refetchWarehouses();
      } else {
        if (editingId) {
          await stockAPI.updateItem(editingId, itemForm);
        } else {
          await stockAPI.createItem(itemForm as StockItemFormData);
        }
        refetchItems();
      }
      setShowModal(false);
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete?')) return;
    try {
      if (activeTab === 'branches') {
        await stockAPI.deleteBranch(id);
        refetchBranches();
      } else if (activeTab === 'warehouses') {
        await stockAPI.deleteWarehouse(id);
        refetchWarehouses();
      } else {
        await stockAPI.deleteItem(id);
        refetchItems();
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="bg-red-50 text-red-600 px-6 py-4 rounded-lg">{error}</div>
      </div>
    );
  }

  const getAddLabel = () => {
    if (activeTab === 'branches') return 'Add Branch';
    if (activeTab === 'warehouses') return 'Add Warehouse';
    return 'Add Item';
  };

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><FaBox /> Stock Management</h1>
        <button
          onClick={openAddModal}
          className="bg-orange-500 text-white px-5 py-2 rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
        >
          + {getAddLabel()}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <TabIcon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {activeTab === 'items' && (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Warehouse</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Cost Price</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Sell Price</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {items.map((item) => (
                <tr key={item.stock_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-mono text-gray-900">{item.item_code}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{item.item_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.warehouse?.warehouse_name || '-'}</td>
                  <td className="px-6 py-4 text-sm text-right text-gray-900">{formatNumber(item.quantity)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.unit}</td>
                  <td className="px-6 py-4 text-sm text-right text-gray-500">{formatCurrency(item.cost_price)}</td>
                  <td className="px-6 py-4 text-sm text-right text-gray-900 font-medium">{formatCurrency(item.sell_price)}</td>
                  <td className="px-6 py-4 text-sm text-center">
                    <button onClick={() => openEditModal(item.stock_id)} className="text-orange-600 hover:text-orange-800 mr-3">Edit</button>
                    <button onClick={() => handleDelete(item.stock_id)} className="text-red-500 hover:text-red-700">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'warehouses' && (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Warehouse Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Branch</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {warehouses.map((wh) => (
                <tr key={wh.warehouse_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-mono text-gray-900">{wh.warehouse_code}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{wh.warehouse_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{wh.branch?.branch_name || '-'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{wh.location || '-'}</td>
                  <td className="px-6 py-4 text-sm text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${wh.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {wh.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-center">
                    <button onClick={() => openEditModal(wh.warehouse_id)} className="text-orange-600 hover:text-orange-800 mr-3">Edit</button>
                    <button onClick={() => handleDelete(wh.warehouse_id)} className="text-red-500 hover:text-red-700">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'branches' && (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Branch Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Address</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {branches.map((branch) => (
                <tr key={branch.branch_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-mono text-gray-900">{branch.branch_code}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{branch.branch_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{branch.address || '-'}</td>
                  <td className="px-6 py-4 text-sm text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${branch.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {branch.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-center">
                    <button onClick={() => openEditModal(branch.branch_id)} className="text-orange-600 hover:text-orange-800 mr-3">Edit</button>
                    <button onClick={() => handleDelete(branch.branch_id)} className="text-red-500 hover:text-red-700">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Empty state */}
        {((activeTab === 'items' && items.length === 0) ||
          (activeTab === 'warehouses' && warehouses.length === 0) ||
          (activeTab === 'branches' && branches.length === 0)) && (
          <div className="text-center py-12 text-gray-400">
            No data found
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-lg w-full mx-4">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              {editingId ? 'Edit' : 'Add'} {activeTab === 'branches' ? 'Branch' : activeTab === 'warehouses' ? 'Warehouse' : 'Stock Item'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {activeTab === 'branches' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Branch Code</label>
                    <input
                      type="text"
                      value={branchForm.branch_code || ''}
                      onChange={(e) => setBranchForm({ ...branchForm, branch_code: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Branch Name</label>
                    <input
                      type="text"
                      value={branchForm.branch_name || ''}
                      onChange={(e) => setBranchForm({ ...branchForm, branch_name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <textarea
                      value={branchForm.address || ''}
                      onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                      rows={2}
                    />
                  </div>
                </>
              )}

              {activeTab === 'warehouses' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                    <select
                      value={warehouseForm.branch_id || ''}
                      onChange={(e) => setWarehouseForm({ ...warehouseForm, branch_id: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                      required
                    >
                      <option value="">Select Branch</option>
                      {branches.map((b) => (
                        <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Warehouse Code</label>
                    <input
                      type="text"
                      value={warehouseForm.warehouse_code || ''}
                      onChange={(e) => setWarehouseForm({ ...warehouseForm, warehouse_code: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Warehouse Name</label>
                    <input
                      type="text"
                      value={warehouseForm.warehouse_name || ''}
                      onChange={(e) => setWarehouseForm({ ...warehouseForm, warehouse_name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input
                      type="text"
                      value={warehouseForm.location || ''}
                      onChange={(e) => setWarehouseForm({ ...warehouseForm, location: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                    />
                  </div>
                </>
              )}

              {activeTab === 'items' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Warehouse</label>
                    <select
                      value={itemForm.warehouse_id || ''}
                      onChange={(e) => setItemForm({ ...itemForm, warehouse_id: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                      required
                    >
                      <option value="">Select Warehouse</option>
                      {warehouses.map((w) => (
                        <option key={w.warehouse_id} value={w.warehouse_id}>{w.warehouse_name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Item Code</label>
                      <input
                        type="text"
                        value={itemForm.item_code || ''}
                        onChange={(e) => setItemForm({ ...itemForm, item_code: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                      <input
                        type="text"
                        value={itemForm.item_name || ''}
                        onChange={(e) => setItemForm({ ...itemForm, item_name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                      <input
                        type="number"
                        value={itemForm.quantity ?? ''}
                        onChange={(e) => setItemForm({ ...itemForm, quantity: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                      <input
                        type="text"
                        value={itemForm.unit || ''}
                        onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                        required
                      />
                    </div>
                    <div />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cost Price</label>
                      <input
                        type="number"
                        step="0.01"
                        value={itemForm.cost_price ?? ''}
                        onChange={(e) => setItemForm({ ...itemForm, cost_price: parseFloat(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sell Price</label>
                      <input
                        type="number"
                        step="0.01"
                        value={itemForm.sell_price ?? ''}
                        onChange={(e) => setItemForm({ ...itemForm, sell_price: parseFloat(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={itemForm.description || ''}
                      onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none text-sm"
                      rows={2}
                    />
                  </div>
                </>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-orange-500 text-white py-2 rounded-lg font-medium text-sm hover:bg-orange-600 transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 text-gray-600 py-2 rounded-lg font-medium text-sm hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockManagement;
