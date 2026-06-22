import { PageTitle } from '@/components';
import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import UsersTab from './components/UsersTab';
import RolesTab from './components/RolesTab';
import MatrixTab from './components/MatrixTab';
import MenusTab from './components/MenusTab';
import { useAuth } from '@/features/auth';
import api from '@/regionAPI/http';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { toast } from 'sonner';

const Page = () => {
  const { roleCodes } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState<any[]>([]);
  const [branchNameById, setBranchNameById] = useState<Record<number, string>>({});
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [roles, setRoles] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [matrixSelectedRole, setMatrixSelectedRole] = useState<number | null>(null);
  const [newRole, setNewRole] = useState({
    role_code: '',
    role_name: '',
    description: '',
  });
  const [actions, setActions] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [rolePermissions, setRolePermissions] = useState<any[]>([]);

  const unwrapData = <T,>(response: any, fallback: T): T => {
    return (response?.data?.data ?? fallback) as T;
  };

  const fetchBranchLookup = async (): Promise<Record<number, string>> => {
    const parseLookup = (list: any[]): Record<number, string> => {
      const lookup: Record<number, string> = {};
      list.forEach((item) => {
        const rawId = item?.branch_id ?? item?.id;
        const id = Number(rawId);
        const name = String(item?.branch_name ?? item?.name ?? '').trim();
        if (Number.isFinite(id) && name) {
          lookup[id] = name;
        }
      });
      return lookup;
    };

    try {
      const res = await api.get('/api/stock/branches');
      const lookup = parseLookup(unwrapData<any[]>(res, []));
      setBranchNameById(lookup);
      return lookup;
    } catch {
      try {
        const res = await api.get('/api/parameters/branches');
        const lookup = parseLookup(unwrapData<any[]>(res, []));
        setBranchNameById(lookup);
        return lookup;
      } catch {
        setBranchNameById({});
        return {};
      }
    }
  };

  const fetchUsers = async (branchLookup: Record<number, string> = branchNameById) => {
    try {
      const list = await rbacAPI.listUsers();
      setUsers(
        list.map((user: any) => ({
          ...user,
          roles: Array.isArray(user?.roles)
            ? user.roles.filter((role: unknown) => typeof role === 'string' && role.trim().length > 0)
            : String(user?.role_codes ?? '')
                .split(',')
                .map((role: string) => role.trim())
                .filter(Boolean),
          department: user?.department_key || (user?.dep_id != null ? `DEP ${user.dep_id}` : '-'),
          branch:
            user?.branch
            || user?.branch_name
            || branchLookup[Number(user?.branch_id)]
            || (user?.branch_id != null ? `BR ${user.branch_id}` : '-'),
        }))
      );
    } catch {
      setUsers([]);
    }
  };

  const fetchRoles = async () => {
    try {
      const list = await rbacAPI.listRoles();
      setRoles(list);
    } catch {
      setRoles([]);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/api/og-main-company');
      setCompanies(unwrapData<any[]>(res, []));
    } catch {
      setCompanies([]);
    }
  };

  const fetchMatrix = async () => {
    try {
      const matrix: any = await rbacAPI.listMatrix();
      setRolePermissions(Array.isArray(matrix?.role_permissions) ? matrix.role_permissions : []);
      setActions(Array.isArray(matrix?.actions) ? matrix.actions : []);
      setResources(Array.isArray(matrix?.resources) ? matrix.resources : []);
    } catch {
      setRolePermissions([]);
      setActions([]);
      setResources([]);
    }
  };

  const fetchBootstrap = async () => {
    const lookup = await fetchBranchLookup();
    await Promise.all([fetchUsers(lookup), fetchRoles(), fetchCompanies(), fetchMatrix()]);
  };

  useEffect(() => {
    void fetchBootstrap();
  }, []);

  const matrixData = useMemo(
    () => ({ actions, resources, modules: [], role_permissions: rolePermissions }),
    [actions, resources, rolePermissions]
  );

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    void rbacAPI.createRole({
      role_code: newRole.role_code,
      role_name: newRole.role_name,
      description: newRole.description,
      is_active: true,
    })
      .then(async () => {
        setNewRole({ role_code: '', role_name: '', description: '' });
        await fetchRoles();
        toast.success('เพิ่มบทบาทสำเร็จ');
      })
      .catch(() => toast.error('เพิ่มบทบาทไม่สำเร็จ'));
  };

  const handleDeleteRole = (roleId: number) => {
    void rbacAPI.deleteRole(roleId)
      .then(async () => {
        await fetchRoles();
        toast.success('ลบบทบาทสำเร็จ');
      })
      .catch(() => toast.error('ลบบทบาทไม่สำเร็จ'));
  };

  const handleSaveUserRoles = (userId: number, roleCodes: string[]) => {
    void rbacAPI.updateUserRoles(userId, { role_codes: roleCodes })
      .then(async () => {
        setSelectedUser(null);
        await fetchUsers();
        toast.success('อัปเดตบทบาทผู้ใช้สำเร็จ');
      })
      .catch(() => toast.error('อัปเดตบทบาทผู้ใช้ไม่สำเร็จ'));
  };

  const handleSaveUserCompanies = (userId: number, companyIds: number[]) => {
    void rbacAPI.assignUserCompanies({ user_id: userId, company_ids: companyIds })
      .then(async () => {
        setSelectedUser(null);
        await fetchUsers();
        toast.success('อัปเดตบริษัทสำเร็จ');
      })
      .catch(() => toast.error('อัปเดตบริษัทไม่สำเร็จ'));
  };



  const handleMatrixUpdate = () => {
    void fetchMatrix();
  };

  const canAccessDevopsTabs = useMemo(
    () => roleCodes.some((code) => String(code).trim().toUpperCase() === 'DEVOPS'),
    [roleCodes]
  );

  useEffect(() => {
    if (!canAccessDevopsTabs && ['modules', 'resources', 'actions'].includes(activeTab)) {
      setActiveTab('users');
    }
  }, [canAccessDevopsTabs, activeTab]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-primary-500 bg-white/95 backdrop-blur">
        <div className="flex w-full items-center justify-between px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">Access Control</p>
            <PageTitle className="text-2xl font-semibold tracking-tight">RBAC Management</PageTitle>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <span className="rounded-lg border border-primary-500 bg-primary-500 px-3 py-2 text-sm font-semibold text-white">
              Users {users.length}
            </span>
            <span className="rounded-lg border border-primary-500 bg-primary-500 px-3 py-2 text-sm font-semibold text-white">
              Roles {roles.length}
            </span>
          </div>
        </div>
      </header>

      <div className="grid w-full grid-cols-1 gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[280px,1fr] lg:py-8">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} canAccessDevopsTabs={canAccessDevopsTabs} />

        <div className="min-w-0">
          <main>
            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              {activeTab === 'users' && (
                <UsersTab
                  users={users}
                  roles={roles}
                  companies={companies}
                  rolePermissions={rolePermissions}
                  selectedUser={selectedUser}
                  setSelectedUser={setSelectedUser}
                  handleSaveUserRoles={handleSaveUserRoles}
                  handleSaveUserCompanies={handleSaveUserCompanies}
                  actions={actions}
                  resources={resources}
                />
              )}

              {activeTab === 'roles' && (
                <RolesTab
                  roles={roles}
                  handleCreateRole={handleCreateRole}
                  handleDeleteRole={handleDeleteRole}
                  setMatrixSelectedRole={(roleId) => setMatrixSelectedRole(roleId)}
                  setActiveTab={setActiveTab}
                  newRole={newRole}
                  setNewRole={setNewRole}
                />
              )}

              {activeTab === 'menus' && (
                <MenusTab />
              )}

              {activeTab === 'matrix' && (
                <MatrixTab
                  matrixSelectedRole={matrixSelectedRole}
                  setMatrixSelectedRole={setMatrixSelectedRole}
                  roles={roles}
                  matrixData={matrixData}
                  handleMatrixUpdate={handleMatrixUpdate}
                />
              )}
            </section>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Page;

