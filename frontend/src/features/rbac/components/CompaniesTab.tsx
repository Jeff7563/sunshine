import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Edit2, Trash2, Building2, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { ogAPI, OgMainCompany, OgMainCompanyUpsertRequest } from '@/regionAPI/og/api';

export function CompaniesTab() {
  const [companies, setCompanies] = useState<OgMainCompany[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCompanyId, setEditingCompanyId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState<OgMainCompanyUpsertRequest>({
    company_name: '',
    phone_number: '',
    email: '',
    tax_id: '',
    address_line: '',
    license_key: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  const fetchCompanies = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await ogAPI.listCompanies();
      setCompanies(data || []);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to load companies');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const openAddModal = () => {
    setEditingCompanyId(null);
    setFormData({
      company_name: '',
      phone_number: '',
      email: '',
      tax_id: '',
      address_line: '',
      license_key: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (company: OgMainCompany) => {
    setEditingCompanyId(company.company_os_id);
    setFormData({
      company_name: company.company_name || '',
      phone_number: company.phone_number || '',
      email: company.email || '',
      tax_id: company.tax_id || '',
      address_line: company.address_line || '',
      license_key: company.license_key || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (companyId: number, companyName: string) => {
    if (!window.confirm(`Are you sure you want to delete company: ${companyName}?`)) return;
    
    try {
      await ogAPI.deleteCompany(companyId);
      toast.success('Company deleted successfully');
      fetchCompanies();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete company');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.company_name || !formData.phone_number || !formData.email) {
      toast.error('Please fill in all required fields (Name, Phone, Email)');
      return;
    }
    
    setIsSaving(true);
    try {
      if (editingCompanyId) {
        await ogAPI.updateCompany(editingCompanyId, formData);
        toast.success('Company updated successfully');
      } else {
        await ogAPI.createCompany(formData);
        toast.success('Company created successfully');
      }
      setIsModalOpen(false);
      fetchCompanies();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save company');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50">
      <div className="p-4 sm:p-6 border-b border-slate-200 bg-white flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-500 shrink-0" />
            Company Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 hidden sm:block">Manage system-wide companies and their details</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-3 sm:px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-bold transition-all hover:shadow flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Add Company</span><span className="sm:hidden">เพิ่ม</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto p-3 sm:p-6">

        {/* Mobile cards */}
        <div className="sm:hidden flex flex-col gap-2">
          {isLoading ? (
            <div className="py-12 text-center"><Loader2 className="w-6 h-6 text-indigo-500 animate-spin mx-auto" /></div>
          ) : errorMsg ? (
            <p className="text-center py-8 text-sm text-rose-500">{errorMsg}</p>
          ) : companies.length === 0 ? (
            <p className="text-center py-12 text-sm text-slate-400">No companies found</p>
          ) : companies.map((c) => (
            <div key={c.company_os_id} className="bg-white rounded-xl border border-slate-200 p-3 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{c.company_name}</p>
                <p className="text-[10px] text-slate-400 font-mono">#{c.company_os_id} • {c.tax_id || 'ไม่มี Tax ID'}</p>
                {c.email && <p className="text-[10px] text-slate-500 truncate mt-0.5">{c.email}</p>}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => openEditModal(c)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(c.company_os_id, c.company_name)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden sm:block bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase text-[10px]">
              <tr>
                <th className="px-6 py-4 font-black tracking-wider">ID</th>
                <th className="px-6 py-4 font-black tracking-wider">Company Name</th>
                <th className="px-6 py-4 font-black tracking-wider">Tax ID</th>
                <th className="px-6 py-4 font-black tracking-wider">Contact</th>
                <th className="px-6 py-4 font-black tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center">
                  <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">Loading companies...</p>
                </td></tr>
              ) : errorMsg ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-rose-500 font-medium">{errorMsg}</td></tr>
              ) : companies.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium">No companies found</td></tr>
              ) : (
                companies.map((c) => (
                  <tr key={c.company_os_id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-400">#{c.company_os_id}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{c.company_name}</td>
                    <td className="px-6 py-4 font-mono text-slate-500">{c.tax_id || '-'}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-xs">
                        {c.email && <span className="text-slate-600">{c.email}</span>}
                        {c.phone_number && <span className="text-slate-500">{c.phone_number}</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEditModal(c)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit Company">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(c.company_os_id, c.company_name)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete Company">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-black text-slate-800">
                {editingCompanyId ? 'Edit Company' : 'Add New Company'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                aria-label="ปิด"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-3 sm:space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.company_name}
                    onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium"
                    placeholder="Enter company name"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone_number}
                    onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
                    placeholder="02-XXX-XXXX"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
                    placeholder="contact@company.com"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Tax ID</label>
                  <input
                    type="text"
                    value={formData.tax_id}
                    onChange={(e) => setFormData({...formData, tax_id: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-mono"
                    placeholder="13-digit Tax ID"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Address</label>
                  <textarea
                    value={formData.address_line}
                    onChange={(e) => setFormData({...formData, address_line: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm min-h-[80px]"
                    placeholder="Full address details..."
                  />
                </div>
                
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">License Key</label>
                  <input
                    type="text"
                    value={formData.license_key}
                    onChange={(e) => setFormData({...formData, license_key: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-mono"
                    placeholder="Optional license key"
                  />
                </div>
              </div>
            </form>
            
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-200/50 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSaving}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-bold rounded-xl transition-all flex items-center gap-2"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {editingCompanyId ? 'Save Changes' : 'Create Company'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
