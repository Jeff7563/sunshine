import { PageTitle } from '@/components';
import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import UsersTab from './components/UsersTab';
import RolesTab from './components/RolesTab';
import ModulesTab from './components/ModulesTab';
import ResourcesTab from './components/ResourcesTab';
import ActionsTab from './components/ActionsTab';
import MatrixTab from './components/MatrixTab';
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
  const [modules, setModules] = useState<any[]>([]);
  const [newModule, setNewModule] = useState({
    module_code: '',
    module_name: '',
    icon: '',
    sort_order: 0,
    description: '',
    is_active: true,
  });
  const [resources, setResources] = useState<any[]>([]);
  const [newResource, setNewResource] = useState({
    module_id: 0,
    resource_code: '',
    resource_name: '',
    parent_resource_id: null as number | null,
    resource_type: 'PAGE',
    route_path: '',
    icon: '',
    sort_order: 0,
    description: '',
  });
  const [actions, setActions] = useState<any[]>([]);
  const [rolePermissions, setRolePermissions] = useState<any[]>([]);
  const [newAction, setNewAction] = useState({
    action_code: '',
    action_name: '',
    description: '',
  });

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
      const res = await api.get('/api/og-setup-company');
      setCompanies(unwrapData<any[]>(res, []));
    } catch {
      setCompanies([]);
    }
  };

  const fetchModules = async () => {
    try {
      const list = await rbacAPI.listModules();
      setModules(list);
    } catch {
      setModules([]);
    }
  };

  const fetchResources = async () => {
    try {
      const list = await rbacAPI.listResources();
      setResources(list);
    } catch {
      setResources([]);
    }
  };

  const fetchActions = async () => {
    try {
      const list = await rbacAPI.listActions();
      setActions(list);
    } catch {
      setActions([]);
    }
  };

  const fetchMatrix = async () => {
    try {
      const matrix: any = await rbacAPI.listMatrix();
      setRolePermissions(Array.isArray(matrix?.role_permissions) ? matrix.role_permissions : []);
    } catch {
      setRolePermissions([]);
    }
  };

  const fetchBootstrap = async () => {
    const lookup = await fetchBranchLookup();
    await Promise.all([fetchUsers(lookup), fetchRoles(), fetchCompanies(), fetchModules(), fetchResources(), fetchActions(), fetchMatrix()]);
  };

  useEffect(() => {
    void fetchBootstrap();
  }, []);

  const matrixData = useMemo(
    () => ({ actions, resources, modules, role_permissions: rolePermissions }),
    [actions, resources, modules, rolePermissions]
  );

  const resourceTree = useMemo(
    () =>
      resources.map((node: any) => ({
        ...node,
        level: Number(node.level ?? 0),
      })),
    [resources]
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

  const handleCreateModule = (e: React.FormEvent) => {
    e.preventDefault();
    void rbacAPI.upsertModule(newModule)
      .then(async () => {
        setNewModule({
          module_code: '',
          module_name: '',
          icon: '',
          sort_order: 0,
          description: '',
          is_active: true,
        });
        await fetchModules();
        toast.success('เพิ่มโมดูลสำเร็จ');
      })
      .catch(() => toast.error('เพิ่มโมดูลไม่สำเร็จ'));
  };

  const handleDeleteModule = (moduleId: number) => {
    void rbacAPI.deleteModule(moduleId)
      .then(async () => {
        await fetchModules();
        toast.success('ลบโมดูลสำเร็จ');
      })
      .catch(() => toast.error('ลบโมดูลไม่สำเร็จ'));
  };

  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    void rbacAPI.createResource({
      ...newResource,
      is_active: true,
    })
      .then(async () => {
        setNewResource({
          module_id: 0,
          resource_code: '',
          resource_name: '',
          parent_resource_id: null,
          resource_type: 'PAGE',
          route_path: '',
          icon: '',
          sort_order: 0,
          description: '',
        });
        await fetchResources();
        toast.success('เพิ่ม resource สำเร็จ');
      })
      .catch(() => toast.error('เพิ่ม resource ไม่สำเร็จ'));
  };

  const handleDeleteResource = (resourceId: number) => {
    void rbacAPI.deleteResource(resourceId)
      .then(async () => {
        await fetchResources();
        toast.success('ลบ resource สำเร็จ');
      })
      .catch(() => toast.error('ลบ resource ไม่สำเร็จ'));
  };

  const handleCreateAction = (e: React.FormEvent) => {
    e.preventDefault();
    void rbacAPI.createAction({
      ...newAction,
      is_active: true,
    })
      .then(async () => {
        setNewAction({ action_code: '', action_name: '', description: '' });
        await fetchActions();
        toast.success('เพิ่ม action สำเร็จ');
      })
      .catch(() => toast.error('เพิ่ม action ไม่สำเร็จ'));
  };

  const handleDeleteAction = (actionId: number) => {
    void rbacAPI.deleteAction(actionId)
      .then(async () => {
        await fetchActions();
        toast.success('ลบ action สำเร็จ');
      })
      .catch(() => toast.error('ลบ action ไม่สำเร็จ'));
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
            <span className="rounded-lg border border-primary-500 bg-primary-500 px-3 py-2 text-sm font-semibold text-white">
              Modules {modules.length}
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
                  modules={modules}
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

              {activeTab === 'modules' && canAccessDevopsTabs && (
                <ModulesTab
                  modules={modules}
                  newModule={newModule}
                  setNewModule={setNewModule}
                  handleCreateModule={handleCreateModule}
                  handleDeleteModule={handleDeleteModule}
                />
              )}

              {activeTab === 'resources' && canAccessDevopsTabs && (
                <ResourcesTab
                  modules={modules}
                  resources={resources}
                  resourceTree={resourceTree}
                  newResource={newResource}
                  setNewResource={setNewResource}
                  handleCreateResource={handleCreateResource}
                  handleDeleteResource={handleDeleteResource}
                />
              )}

              {activeTab === 'actions' && canAccessDevopsTabs && (
                <ActionsTab
                  actions={actions}
                  newAction={newAction}
                  setNewAction={setNewAction}
                  handleCreateAction={handleCreateAction}
                  handleDeleteAction={handleDeleteAction}
                />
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

