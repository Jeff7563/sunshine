import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import OverviewTab from './components/OverviewTab';
import UsersTab from './components/UsersTab';
import RolesTab from './components/RolesTab';
import MatrixTab from './components/MatrixTab';
import MenusTab from './components/MenusTab';
import ActionsTab from './components/ActionsTab';
import AccIntraTab from './components/AccIntraTab';
import { CompaniesTab } from './components/CompaniesTab';
import { TemplatesTab } from './components/TemplatesTab';
import { useAuth } from '@/features/auth';
import api from '@/regionAPI/http';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { toast } from 'sonner';
import { Alert } from '@/utils/sweetalert';
import { Activity, LogOut, Search } from 'lucide-react';

const getErrorMessage = (error: any, fallback: string) => {
  if (error?.response?.status === 403) return 'เนเธกเนเธกเธตเธชเธดเธ—เธเธดเนเน€เธเนเธฒเธ–เธถเธ (403 Forbidden)';
  if (error?.response?.status === 404) return `เนเธกเนเธเธ API (404 Not Found): ${error?.config?.url || error?.request?.responseURL || 'เนเธกเนเธฃเธฐเธเธธ URL'}`;
  
  const data = error?.response?.data;
  let detail = error?.message || fallback;
  
  if (typeof data === 'string') {
    detail = data;
  } else if (data && typeof data === 'object') {
    detail = data.message || data.error || JSON.stringify(data);
  }
  
  return `${fallback} \nเธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”: ${detail}`;
};

const Page = () => {
  const { roleCodes, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState<any[]>([]);
  const [branchNameById, setBranchNameById] = useState<Record<number, string>>({});
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [roles, setRoles] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [matrixSelectedRole, setMatrixSelectedRole] = useState<number | null>(null);
  const [newRole, setNewRole] = useState({
    role_code: '',
    role_name: '',
    description: '',
  });
  const [actions, setActions] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [rolePermissions, setRolePermissions] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);

  const unwrapData = <T,>(response: any, fallback: T): T => {
    if (Array.isArray(response?.data)) return response.data as T;
    return (response?.data?.data ?? response?.data ?? fallback) as T;
  };

  const fetchBranchLookup = async (): Promise<Record<number, string>> => {
    const parseLookup = (list: any[]): Record<number, string> => {
      const lookup: Record<number, string> = {};
      list.forEach((item) => {
        const rawId = item?.branch_id ?? item?.id ?? item?.OgBranchId ?? item?.og_branch_id;
        const id = Number(rawId);
        const name = String(item?.branch_name ?? item?.name ?? item?.OgBranchName ?? item?.og_branch_name ?? '').trim();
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
    } catch (error: any) {
      try {
        const res = await api.get('/api/og-branch');
        const lookup = parseLookup(unwrapData<any[]>(res, []));
        setBranchNameById(lookup);
        return lookup;
      } catch (fallbackError: any) {
        console.error("fetchBranchLookup error:", fallbackError);
        Alert.error('เธ”เธถเธเธเนเธญเธกเธนเธฅเธชเธฒเธเธฒเนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(fallbackError, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธ”เธถเธเธเนเธญเธกเธนเธฅเธชเธฒเธเธฒเนเธ”เน'));
        setBranchNameById({});
        return {};
      }
    }
  };

  const fetchUsers = async (branchLookup: Record<number, string> = branchNameById) => {
    try {
      const list = await rbacAPI.listUsers();
      
      const mappedUsers = list.map((user: any) => ({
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
      }));
      
      setUsers(mappedUsers);
    } catch (error: any) {
      console.error("fetchUsers error:", error);
      Alert.error('เธ”เธถเธเธเนเธญเธกเธนเธฅเธเธนเนเนเธเนเนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธ”เธถเธเธเนเธญเธกเธนเธฅเธเธนเนเนเธเนเธเธฒเธเนเธ”เน'));
      setUsers([]);
    }
  };

  const fetchRoles = async () => {
    try {
      const list = await rbacAPI.listRoles();
      setRoles(list);
    } catch (error: any) {
      console.error("fetchRoles error:", error);
      Alert.error('เธ”เธถเธเธเนเธญเธกเธนเธฅเธเธ—เธเธฒเธ—เนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธ”เธถเธเธเนเธญเธกเธนเธฅเธเธฅเธธเนเธกเธชเธดเธ—เธเธดเนเนเธ”เน'));
      setRoles([]);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/api/og_main_company');
      setCompanies(unwrapData<any[]>(res, []));
    } catch (error: any) {
      console.error("fetchCompanies error:", error);
      Alert.error('เธ”เธถเธเธเนเธญเธกเธนเธฅเธเธฃเธดเธฉเธฑเธ—เนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธ”เธถเธเธเนเธญเธกเธนเธฅเธเธฃเธดเธฉเธฑเธ—เนเธ”เน'));
      setCompanies([]);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/api/accintra/departments');
      setDepartments(unwrapData<any[]>(res, []));
    } catch (error: any) {
      console.error("fetchDepartments error:", error);
      setDepartments([]);
    }
  };

  const fetchMatrix = async () => {
    try {
      const matrix: any = await rbacAPI.listMatrix();
      setRolePermissions(Array.isArray(matrix?.role_permissions) ? matrix.role_permissions : []);
      setActions(Array.isArray(matrix?.actions) ? matrix.actions : []);
      setResources(Array.isArray(matrix?.resources) ? matrix.resources : []);
    } catch (error: any) {
      console.error("fetchMatrix error:", error);
      Alert.error('เธ”เธถเธเธเนเธญเธกเธนเธฅ Matrix เนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธ”เธถเธเธ•เธฒเธฃเธฒเธเธชเธดเธ—เธเธดเนเนเธ”เน'));
      setRolePermissions([]);
      setActions([]);
      setResources([]);
    }
  };

  const fetchModules = async () => {
    try {
      const list = await rbacAPI.listModules();
      setModules(list);
    } catch (error: any) {
      console.error("fetchModules error:", error);
      setModules([]);
    }
  };

  const fetchBootstrap = async () => {
    const lookup = await fetchBranchLookup();
    await Promise.all([fetchUsers(lookup), fetchRoles(), fetchCompanies(), fetchDepartments(), fetchMatrix(), fetchModules()]);
  };

  useEffect(() => {
    void fetchBootstrap();
  }, []);

  const matrixData = useMemo(
    () => ({ actions, resources, modules, role_permissions: rolePermissions }),
    [actions, resources, modules, rolePermissions]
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
        toast.success('เน€เธเธดเนเธกเธเธ—เธเธฒเธ—เธชเธณเน€เธฃเนเธ');
      })
      .catch((error: any) => {
        console.error("handleCreateRole error:", error);
        Alert.error('เน€เธเธดเนเธกเธเธ—เธเธฒเธ—เนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธเธเธ—เธเธฒเธ—เนเธซเธกเนเนเธ”เน'));
      });
  };

  const handleDeleteRole = (roleId: number) => {
    void rbacAPI.deleteRole(roleId)
      .then(async () => {
        await fetchRoles();
        toast.success('เธฅเธเธเธ—เธเธฒเธ—เธชเธณเน€เธฃเนเธ');
      })
      .catch((error: any) => {
        console.error("handleDeleteRole error:", error);
        Alert.error('เธฅเธเธเธ—เธเธฒเธ—เนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธฅเธเธเธ—เธเธฒเธ—เนเธ”เน'));
      });
  };

  const handleSaveUserRoles = (userId: number, roleCodes: string[]) => {
    void rbacAPI.updateUserRoles(userId, { role_codes: roleCodes })
      .then(async () => {
        setSelectedUser(null);
        await fetchUsers();
        toast.success('เธญเธฑเธเน€เธ”เธ•เธเธ—เธเธฒเธ—เธเธนเนเนเธเนเธชเธณเน€เธฃเนเธ');
      })
      .catch((error: any) => {
        console.error("handleSaveUserRoles error:", error);
        Alert.error('เธญเธฑเธเน€เธ”เธ•เธเธ—เธเธฒเธ—เธเธนเนเนเธเนเนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธเธชเธดเธ—เธเธดเนเธเธนเนเนเธเนเธเธฒเธเนเธ”เน'));
      });
  };

  const handleSaveUserCompanies = (userId: number, companyIds: number[]) => {
    void rbacAPI.assignUserCompanies({ user_id: userId, company_os_ids: companyIds })
      .then(async () => {
        setSelectedUser(null);
        await fetchUsers();
        toast.success('เธญเธฑเธเน€เธ”เธ•เธเธฃเธดเธฉเธฑเธ—เธชเธณเน€เธฃเนเธ');
      })
      .catch((error: any) => {
        console.error("handleSaveUserCompanies error:", error);
        Alert.error('เธญเธฑเธเน€เธ”เธ•เธเธฃเธดเธฉเธฑเธ—เนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธเธเธฃเธดเธฉเธฑเธ—เธเธญเธเธเธนเนเนเธเนเธเธฒเธเนเธ”เน'));
      });
  };

  const handleSaveUserBranches = (userId: number, branchIds: number[]) => {
    void rbacAPI.assignUserBranches({ user_id: userId, branch_ids: branchIds })
      .then(async () => {
        setSelectedUser(null);
        await fetchUsers();
        toast.success('เธญเธฑเธเน€เธ”เธ•เธชเธฒเธเธฒเธชเธณเน€เธฃเนเธ');
      })
      .catch((error: any) => {
        console.error("handleSaveUserBranches error:", error);
        Alert.error('เธญเธฑเธเน€เธ”เธ•เธชเธฒเธเธฒเนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธเธชเธฒเธเธฒเธเธญเธเธเธนเนเนเธเนเธเธฒเธเนเธ”เน'));
      });
  };

  const handleToggleUserStatus = (userId: number, isActive: boolean) => {
    void rbacAPI.toggleUserStatus(userId, isActive)
      .then(async () => {
        await fetchUsers();
        toast.success(`เธญเธฑเธเน€เธ”เธ•เธชเธ–เธฒเธเธฐเธเธนเนเนเธเนเธเธฒเธเธชเธณเน€เธฃเนเธ`);
      })
      .catch((error: any) => {
        console.error("handleToggleUserStatus error:", error);
        Alert.error('เน€เธเธฅเธตเนเธขเธเธชเธ–เธฒเธเธฐเนเธกเนเธชเธณเน€เธฃเนเธ', getErrorMessage(error, 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เน€เธเธดเธ”/เธเธดเธ”เธชเธ–เธฒเธเธฐเธเธนเนเนเธเนเธเธฒเธเนเธ”เน'));
      });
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
    if (activeTab === 'matrix') {
      void fetchMatrix();
    }
  }, [canAccessDevopsTabs, activeTab]);

  const activeUsersCount = useMemo(() => users.filter(u => u.is_active !== false).length, [users]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative flex flex-col p-2 sm:p-4 pb-16">
      {/* Premium Background Mesh / Gradients */}
      <div className="fixed top-0 left-0 w-full h-[500px] bg-gradient-to-br from-primary-100/40 via-purple-100/20 to-transparent -z-10" />
      <div className="fixed top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-primary-200/30 blur-[100px] -z-10" />
      <div className="fixed bottom-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-blue-200/30 blur-[100px] -z-10" />

      {/* Main Unified Dashboard Container */}
      <div className="w-full flex-1 bg-white/70 backdrop-blur-2xl border border-white/60 rounded-xl sm:rounded-2xl flex flex-col overflow-hidden">
        
        {/* Unified Minimal Header */}
        <header className="border-b border-slate-100 bg-white px-6 py-4 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col">
            <h1 className="text-lg font-extrabold tracking-tight text-slate-800">Dashboard</h1>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider mt-0.5">RBAC Project โ€ข {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</p>
          </div>
          
          {/* Central Search */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Search..." className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs focus:ring-2 focus:ring-primary-100 outline-none transition-all" />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                <span className="text-[10px] font-bold text-slate-400 border border-slate-200 px-1 rounded bg-white">โ</span>
                <span className="text-[10px] font-bold text-slate-400 border border-slate-200 px-1 rounded bg-white">F</span>
              </div>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin1" alt="avatar" /></div>
              <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin2" alt="avatar" /></div>
              <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin3" alt="avatar" /></div>
              <button className="w-8 h-8 rounded-full border border-dashed border-slate-300 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 z-10 text-xs">+</button>
            </div>
            <div className="h-6 w-px bg-slate-200 mx-1"></div>
            <button className="w-8 h-8 rounded-full border border-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            </button>
            <button className="w-8 h-8 rounded-full border border-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors relative">
              <div className="absolute top-0 right-0 w-2 h-2 bg-primary-500 rounded-full border-2 border-white"></div>
              <Activity className="w-4 h-4" />
            </button>
            
            <button 
              onClick={() => logout()}
              className="ml-2 flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
            >
              Log out <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Unified Layout Body */}
        <div className="flex-1 flex flex-col lg:flex-row relative">
          
          {/* Internal Sidebar (No Background/Borders, part of unified flow) */}
          <aside className="w-full lg:w-[280px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200/60 bg-white/20 p-4 sm:p-6 lg:p-8">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} canAccessDevopsTabs={canAccessDevopsTabs} />
          </aside>
          
          {/* Main Content Viewport */}
          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-white/40">
            <div className="transition-all duration-300 h-full">
              {activeTab === 'overview' && (
                <OverviewTab 
                  users={users}
                  roles={roles}
                  activeUsersCount={activeUsersCount}
                  rolePermissions={rolePermissions}
                />
              )}

              {activeTab === 'users' && (
                <UsersTab
                users={users}
                roles={roles}
                companies={companies}
                branchesList={Object.entries(branchNameById).map(([id, name]) => ({ branch_id: Number(id), branch_name: name }))}
                selectedUser={selectedUser}
                setSelectedUser={setSelectedUser}
                handleSaveUserRoles={handleSaveUserRoles}
                handleSaveUserCompanies={handleSaveUserCompanies}
                handleSaveUserBranches={handleSaveUserBranches}
                handleToggleUserStatus={handleToggleUserStatus}
                matrixData={{ role_permissions: rolePermissions, actions, resources }}
              />
              )}

              {activeTab === 'intra-sync' && (
                <AccIntraTab />
              )}

              {activeTab === 'companies' && (
                <CompaniesTab />
              )}
              {activeTab === 'templates' && (
                <TemplatesTab 
                  companies={companies}
                  departments={departments}
                  actions={actions}
                  modules={[]}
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

              {activeTab === 'actions' && (
                <ActionsTab />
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
            </div>
          </main>

        </div>
      </div>
    </div>
  );
};

export default Page;
