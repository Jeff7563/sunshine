import { useEffect, useState, useMemo } from 'react';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { Alert } from '@/utils/sweetalert';
import { toast } from 'sonner';
import * as LucideIcons from 'lucide-react';
import { Search, Save, X, Edit, Trash2, Box } from 'lucide-react';

export default function MenusTab() {
  const [menus, setMenus] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconSearch, setIconSearch] = useState('');
  const [pickerCoords, setPickerCoords] = useState({ top: 0, left: 0 });
  
  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editMenuId, setEditMenuId] = useState<number | null>(null);

  const [newMenu, setNewMenu] = useState({
    menu_code: '',
    menu_name: '',
    parent_id: null as number | null,
    resource_type: 'MENU',
    route_path: '',
    icon: '',
    sort_order: 0,
    description: '',
    is_active: true,
  });

  const iconList = useMemo(() => {
    return Object.keys(LucideIcons).filter(key => {
      return key !== 'createLucideIcon' && key !== 'default' && key !== 'Icon' && key !== 'LucideProps' && /^[A-Z]/.test(key);
    });
  }, []);

  const filteredIcons = useMemo(() => {
    if (!iconSearch) return iconList;
    return iconList.filter(name => name.toLowerCase().includes(iconSearch.toLowerCase()));
  }, [iconList, iconSearch]);

  const getIconComponent = (name: string) => {
    return (LucideIcons as any)[name];
  };

  const fetchMenus = async () => {
    try {
      setLoading(true);
      const list = await rbacAPI.listMenus();
      setMenus(list);
    } catch (error) {
      console.error('Failed to fetch menus', error);
      toast.error('ไม่สามารถดึงข้อมูลเมนูได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  const handleSaveMenu = async () => {
    if (!newMenu.menu_code || !newMenu.menu_name) {
      toast.error('กรุณากรอก Code และ Name');
      return;
    }
    try {
      setLoading(true);
      if (isEditing && editMenuId) {
        await rbacAPI.updateMenu(editMenuId, newMenu);
        toast.success('อัปเดตเมนูสำเร็จ');
      } else {
        await rbacAPI.createMenu(newMenu);
        toast.success('สร้างเมนูสำเร็จ (ระบบจะเพิ่มสิทธิ์ VIEW ให้อัตโนมัติ)');
      }
      
      // Reset form
      handleCancelEdit();
      fetchMenus();
    } catch (error) {
      toast.error(isEditing ? 'อัปเดตเมนูไม่สำเร็จ' : 'สร้างเมนูไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (menu: any) => {
    setIsEditing(true);
    setEditMenuId(menu.menu_id);
    setNewMenu({
      menu_code: menu.menu_code || '',
      menu_name: menu.menu_name || '',
      parent_id: menu.parent_id || null,
      resource_type: menu.resource_type || 'MENU',
      route_path: menu.route_path || '',
      icon: menu.icon || '',
      sort_order: menu.sort_order || 0,
      description: menu.description || '',
      is_active: menu.is_active !== false,
    });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditMenuId(null);
    setNewMenu({ menu_code: '', menu_name: '', parent_id: null, resource_type: 'MENU', route_path: '', icon: '', sort_order: 0, description: '', is_active: true });
  };

  const handleDeleteClick = async (menuId: number, menuName: string) => {
    const isConfirmed = await Alert.confirm('ยืนยันการลบ', `คุณต้องการลบเมนู "${menuName}" ใช่หรือไม่?`);
    if (!isConfirmed) return;

    try {
      setLoading(true);
      await rbacAPI.deleteMenu(menuId);
      toast.success('ลบเมนูสำเร็จ');
      if (editMenuId === menuId) handleCancelEdit();
      fetchMenus();
    } catch (error) {
      console.error('Delete menu error:', error);
      toast.error('ลบเมนูไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center justify-between mb-2 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Menu Management</h2>
        <span className="text-xs text-slate-500 font-medium">Manage sidebar menus and routes</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Create/Edit Menu */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex flex-col h-fit">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4 relative z-10">
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                {isEditing ? 'Edit Menu' : 'Create New Menu'}
              </h3>
              <p className="text-[10px] text-slate-500 mt-1 font-medium uppercase tracking-wider">
                {isEditing ? 'Update menu settings' : 'Add to sidebar'}
              </p>
            </div>
            {isEditing && (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-700">
                Editing
              </span>
            )}
          </div>
          
          <div className="flex flex-col gap-4 relative z-10">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Menu Code <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={newMenu.menu_code}
                onChange={(e) => setNewMenu({ ...newMenu, menu_code: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                placeholder="e.g. DASHBOARD"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Menu Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={newMenu.menu_name}
                onChange={(e) => setNewMenu({ ...newMenu, menu_name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                placeholder="e.g. Dashboard"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Route Path</label>
              <input
                type="text"
                value={newMenu.route_path}
                onChange={(e) => setNewMenu({ ...newMenu, route_path: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none font-mono text-xs"
                placeholder="e.g. /dashboard"
              />
            </div>
            <div className="relative">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Icon</label>
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={newMenu.icon}
                  onChange={(e) => setNewMenu({ ...newMenu, icon: e.target.value })}
                  className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                  placeholder="e.g. LayoutDashboard"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                    setPickerCoords({ top: rect.bottom + 8, left: rect.left - 260 });
                    setShowIconPicker(!showIconPicker);
                  }}
                  className="shrink-0 flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white rounded-xl w-10 h-10 transition-colors shadow-sm"
                  title="Search Icon"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>

              {/* Click outside to close icon picker */}
              {showIconPicker && (
                <div className="fixed inset-0 z-[9998]" onClick={() => { setShowIconPicker(false); setIconSearch(''); }} />
              )}

              {/* Icon Picker Popup — fixed position to escape overflow:hidden */}
              {showIconPicker && (
                <div
                  className="fixed z-[9999] w-[300px] sm:w-[350px] bg-white/95 backdrop-blur-xl border border-slate-200 shadow-[0_10px_40px_rgba(0,0,0,0.15)] rounded-xl flex flex-col h-[350px] overflow-hidden animate-in fade-in slide-in-from-top-2"
                  style={{ top: pickerCoords.top, left: pickerCoords.left }}
                >
                  <div className="p-3 border-b border-slate-100 bg-slate-50/80">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={iconSearch}
                        onChange={(e) => setIconSearch(e.target.value)}
                        placeholder="ค้นหาไอคอน (ภาษาอังกฤษ)..."
                        className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:border-primary-400 focus:outline-none shadow-sm"
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                    {filteredIcons.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-xs text-slate-500 font-medium">ไม่พบไอคอนที่ค้นหา</div>
                    ) : (
                      <div className="grid grid-cols-5 gap-2">
                        {filteredIcons.map((iconName) => {
                          const IconComp = getIconComponent(iconName);
                          if (!IconComp) return null;
                          const isSelected = newMenu.icon === iconName;
                          return (
                            <button
                              key={iconName}
                              type="button"
                              onClick={() => {
                                setNewMenu({ ...newMenu, icon: iconName });
                                setShowIconPicker(false);
                                setIconSearch('');
                              }}
                              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 group ${
                                isSelected
                                  ? 'bg-primary-500 text-white shadow-md transform scale-110 z-10 relative'
                                  : 'hover:bg-primary-50 text-slate-600 hover:text-primary-600 border border-transparent hover:border-primary-100'
                              }`}
                              title={iconName}
                            >
                              <IconComp className={`w-5 h-5 mb-1 transition-transform ${!isSelected && 'group-hover:scale-110'}`} strokeWidth={isSelected ? 2.5 : 2} />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="mt-4 flex gap-2 pt-4 border-t border-slate-100">
              <button
                onClick={handleSaveMenu}
                disabled={loading}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Saving...' : (isEditing ? 'Update Menu' : 'Save Menu')}
              </button>
              {isEditing && (
                <button
                  onClick={handleCancelEdit}
                  disabled={loading}
                  className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2.5 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* List Menus */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex flex-col h-[600px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">All Menus</h3>
              <p className="text-[10px] text-slate-500 mt-1 font-medium uppercase tracking-wider">Manage system menus</p>
            </div>
            <span className="inline-flex items-center rounded-lg bg-slate-50 px-3 py-1 text-[10px] font-bold text-slate-500 border border-slate-100">
              {menus.length} Menus
            </span>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-3">
            {menus.length === 0 && !loading && (
              <div className="flex h-full flex-col items-center justify-center border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                <Box className="w-12 h-12 text-slate-300 mb-3" />
                <p className="text-sm font-bold text-slate-500">No menus found</p>
                <p className="mt-2 text-xs text-slate-400">Create your first menu from the form on the left.</p>
              </div>
            )}
            
            {menus.map((m: any) => {
              const FoundIcon = getIconComponent(m.icon);
              const isActiveEdit = editMenuId === m.menu_id;
              
              return (
                <div 
                  key={m.menu_id} 
                  className={`group relative flex justify-between items-center border rounded-2xl p-4 transition-all duration-300 ${
                    isActiveEdit 
                    ? 'border-primary-500 bg-primary-50 shadow-[0_2px_10px_rgba(249,115,22,0.15)]' 
                    : 'border-slate-100 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                      isActiveEdit 
                      ? 'bg-primary-500 text-white shadow-[0_4px_10px_rgba(249,115,22,0.4)]' 
                      : 'bg-slate-50 border border-slate-100 text-slate-500 group-hover:bg-slate-100'
                    }`}>
                      {FoundIcon ? <FoundIcon strokeWidth={2} className="w-6 h-6" /> : <Box className="w-6 h-6 opacity-50" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className={`text-sm font-bold transition-colors ${isActiveEdit ? 'text-primary-800' : 'text-slate-800 group-hover:text-primary-600'}`}>
                          {m.menu_name}
                        </p>
                        <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 rounded-md font-mono text-[9px] uppercase font-bold tracking-widest shadow-sm">
                          {m.menu_code}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                        {m.route_path || 'No Route'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-3">
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => handleEditClick(m)}
                        className="flex items-center justify-center w-8 h-8 bg-slate-50 border border-slate-200 text-slate-500 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 rounded-full transition-all"
                        title="แก้ไขเมนู"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteClick(m.menu_id, m.menu_name)}
                        className="flex items-center justify-center w-8 h-8 bg-slate-50 border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded-full transition-all"
                        title="ลบเมนู"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 justify-end max-w-[200px]">
                      {m.actions?.map((act: string) => (
                        <span key={act} className="px-1.5 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-[8px] uppercase font-bold tracking-wider">
                          {act}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
