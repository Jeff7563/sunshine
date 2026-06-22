import { SectionTitle } from '@/components';
import { useEffect, useState, useMemo } from 'react';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { Alert } from '@/utils/sweetalert';
import { toast } from 'sonner';
import * as LucideIcons from 'lucide-react';

export default function MenusTab() {
  const [menus, setMenus] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconSearch, setIconSearch] = useState('');
  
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
    <div className="flex-1 flex flex-col gap-4">
      <SectionTitle className="text-sm font-semibold tracking-[0.12em] uppercase text-zinc-950">
        จัดการหน้าจอเมนู (Menus / Resources)
      </SectionTitle>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Form Create/Edit Menu */}
        <div className="lg:col-span-1 border border-zinc-200 rounded-md bg-white p-4 shadow-sm flex flex-col gap-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-zinc-700 border-b pb-2">
            {isEditing ? 'แก้ไขเมนู' : 'สร้างเมนูใหม่'}
          </h3>
          
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase">Menu Code *</label>
            <input
              type="text"
              value={newMenu.menu_code}
              onChange={(e) => setNewMenu({ ...newMenu, menu_code: e.target.value })}
              className="mt-1 w-full border border-zinc-300 rounded px-2 py-1.5 text-xs focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="e.g. DASHBOARD"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase">Menu Name *</label>
            <input
              type="text"
              value={newMenu.menu_name}
              onChange={(e) => setNewMenu({ ...newMenu, menu_name: e.target.value })}
              className="mt-1 w-full border border-zinc-300 rounded px-2 py-1.5 text-xs focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="e.g. แดชบอร์ด"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase">Route Path</label>
            <input
              type="text"
              value={newMenu.route_path}
              onChange={(e) => setNewMenu({ ...newMenu, route_path: e.target.value })}
              className="mt-1 w-full border border-zinc-300 rounded px-2 py-1.5 text-xs focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="e.g. /dashboard"
            />
          </div>
          <div className="relative">
            <label className="block text-[10px] font-bold text-zinc-500 uppercase">Icon</label>
            <div className="flex gap-2 items-center mt-1">
              <input
                type="text"
                value={newMenu.icon}
                onChange={(e) => setNewMenu({ ...newMenu, icon: e.target.value })}
                className="w-full border border-zinc-300 rounded px-2 py-1.5 text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                placeholder="e.g. LayoutDashboard"
              />
              <button
                type="button"
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="shrink-0 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-xs font-medium transition-colors"
              >
                ค้นหา Icon
              </button>
            </div>
            
            {showIconPicker && (
              <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border border-zinc-200 shadow-2xl rounded-md flex flex-col h-72">
                <div className="p-2 border-b border-zinc-100">
                  <input
                    type="text"
                    value={iconSearch}
                    onChange={(e) => setIconSearch(e.target.value)}
                    placeholder="ค้นหาไอคอน (ภาษาอังกฤษ)..."
                    className="w-full border border-zinc-300 rounded px-2 py-1.5 text-xs focus:ring-2 focus:ring-primary-500 outline-none bg-slate-50"
                    autoFocus
                  />
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                  {filteredIcons.length === 0 ? (
                    <div className="text-center py-4 text-xs text-zinc-500">ไม่พบไอคอนที่ค้นหา</div>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                      {filteredIcons.map((iconName) => {
                        const IconComp = getIconComponent(iconName);
                        if (!IconComp) return null;
                        return (
                          <button
                            key={iconName}
                            type="button"
                            onClick={() => {
                              setNewMenu({ ...newMenu, icon: iconName });
                              setShowIconPicker(false);
                              setIconSearch('');
                            }}
                            className={`flex flex-col items-center justify-center p-2 rounded hover:bg-primary-50 border ${newMenu.icon === iconName ? 'border-primary-500 bg-primary-50 text-primary-600' : 'border-transparent text-zinc-600'}`}
                            title={iconName}
                          >
                            <IconComp className="w-5 h-5 mb-1" />
                            <span className="text-[8px] truncate w-full text-center leading-tight">{iconName}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={handleSaveMenu}
              disabled={loading}
              className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 rounded text-xs transition-colors shadow-sm"
            >
              {loading ? 'กำลังบันทึก...' : (isEditing ? 'อัปเดตเมนู' : 'บันทึกเมนูใหม่')}
            </button>
            {isEditing && (
              <button
                onClick={handleCancelEdit}
                disabled={loading}
                className="px-4 bg-zinc-200 hover:bg-zinc-300 text-zinc-700 font-bold py-2 rounded text-xs transition-colors shadow-sm"
              >
                ยกเลิก
              </button>
            )}
          </div>
        </div>

        {/* List Menus */}
        <div className="lg:col-span-2 border border-zinc-200 rounded-md bg-white p-4 shadow-sm h-[500px] overflow-auto flex flex-col">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-zinc-700 border-b pb-2 mb-3">รายการเมนูทั้งหมด</h3>
          <div className="flex flex-col gap-2 flex-1">
            {menus.length === 0 && !loading && (
              <p className="text-xs text-zinc-500 text-center py-4">ยังไม่มีเมนูในระบบ</p>
            )}
            {menus.map((m: any) => {
              const FoundIcon = getIconComponent(m.icon);
              const isActiveEdit = editMenuId === m.menu_id;
              
              return (
              <div key={m.menu_id} className={`flex justify-between items-center border rounded p-2.5 transition-colors ${isActiveEdit ? 'border-primary-400 bg-primary-50' : 'border-zinc-100 bg-zinc-50 hover:bg-slate-50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded border flex items-center justify-center ${isActiveEdit ? 'bg-primary-100 border-primary-300 text-primary-600' : 'bg-white border-zinc-200 text-zinc-500'}`}>
                    {FoundIcon ? <FoundIcon className="w-4 h-4" /> : <LucideIcons.Box className="w-4 h-4 opacity-50" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-800 flex items-center gap-2">
                      {m.menu_name} 
                      <span className="px-1.5 py-0.5 bg-zinc-200 text-zinc-600 rounded font-mono text-[9px] uppercase font-bold tracking-widest">{m.menu_code}</span>
                    </p>
                    <p className="text-[10px] text-zinc-500 mt-0.5 font-mono">{m.route_path || 'No Route'}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex gap-1">
                    <button 
                      onClick={() => handleEditClick(m)}
                      className="px-2 py-1 bg-amber-100 text-amber-700 hover:bg-amber-200 rounded text-[10px] font-bold uppercase transition-colors"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(m.menu_id, m.menu_name)}
                      className="px-2 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded text-[10px] font-bold uppercase transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1 justify-end max-w-[200px]">
                    {m.actions?.map((act: string) => (
                      <span key={act} className="px-1.5 py-0.5 bg-primary-100 text-primary-700 border border-primary-200 rounded text-[9px] uppercase font-bold">{act}</span>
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

