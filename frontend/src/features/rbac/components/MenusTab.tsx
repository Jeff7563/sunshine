import { SectionTitle } from '@/components';
import { useEffect, useState } from 'react';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { toast } from 'sonner';

export default function MenusTab() {
  const [menus, setMenus] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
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

  const handleCreateMenu = async () => {
    if (!newMenu.menu_code || !newMenu.menu_name) {
      toast.error('กรุณากรอก Code และ Name');
      return;
    }
    try {
      setLoading(true);
      await rbacAPI.createMenu(newMenu);
      toast.success('สร้างเมนูสำเร็จ (ระบบจะเพิ่มสิทธิ์ VIEW ให้อัตโนมัติ)');
      setNewMenu({ ...newMenu, menu_code: '', menu_name: '', route_path: '', icon: '' });
      fetchMenus();
    } catch (error) {
      toast.error('สร้างเมนูไม่สำเร็จ');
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
        {/* Form Create Menu */}
        <div className="lg:col-span-1 border border-zinc-200 rounded-md bg-white p-4 shadow-sm flex flex-col gap-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-zinc-700 border-b pb-2">สร้างเมนูใหม่</h3>
          
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase">Menu Code *</label>
            <input
              type="text"
              value={newMenu.menu_code}
              onChange={(e) => setNewMenu({ ...newMenu, menu_code: e.target.value })}
              className="mt-1 w-full border border-zinc-300 rounded px-2 py-1 text-xs"
              placeholder="e.g. DASHBOARD"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase">Menu Name *</label>
            <input
              type="text"
              value={newMenu.menu_name}
              onChange={(e) => setNewMenu({ ...newMenu, menu_name: e.target.value })}
              className="mt-1 w-full border border-zinc-300 rounded px-2 py-1 text-xs"
              placeholder="e.g. แดชบอร์ด"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase">Route Path</label>
            <input
              type="text"
              value={newMenu.route_path}
              onChange={(e) => setNewMenu({ ...newMenu, route_path: e.target.value })}
              className="mt-1 w-full border border-zinc-300 rounded px-2 py-1 text-xs"
              placeholder="e.g. /dashboard"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-zinc-500 uppercase">Icon</label>
            <input
              type="text"
              value={newMenu.icon}
              onChange={(e) => setNewMenu({ ...newMenu, icon: e.target.value })}
              className="mt-1 w-full border border-zinc-300 rounded px-2 py-1 text-xs"
              placeholder="e.g. LayoutDashboard"
            />
          </div>

          <button
            onClick={handleCreateMenu}
            disabled={loading}
            className="mt-2 w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 rounded text-xs transition-colors"
          >
            {loading ? 'กำลังบันทึก...' : 'บันทึกเมนู'}
          </button>
        </div>

        {/* List Menus */}
        <div className="lg:col-span-2 border border-zinc-200 rounded-md bg-white p-4 shadow-sm h-[500px] overflow-auto">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-zinc-700 border-b pb-2 mb-3">รายการเมนูทั้งหมด</h3>
          <div className="flex flex-col gap-2">
            {menus.length === 0 && !loading && (
              <p className="text-xs text-zinc-500 text-center py-4">ยังไม่มีเมนูในระบบ</p>
            )}
            {menus.map((m: any) => (
              <div key={m.menu_id} className="flex justify-between items-center border border-zinc-100 bg-zinc-50 rounded p-2">
                <div>
                  <p className="text-xs font-bold text-zinc-800">{m.menu_name} <span className="text-[10px] font-normal text-zinc-500">({m.menu_code})</span></p>
                  <p className="text-[10px] text-zinc-500">{m.route_path || 'No Route'}</p>
                </div>
                <div className="flex gap-1">
                  {m.actions?.map((act: string) => (
                    <span key={act} className="px-1.5 py-0.5 bg-zinc-200 text-zinc-700 rounded text-[9px] uppercase font-bold">{act}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Ensure TS Server recognizes this file
