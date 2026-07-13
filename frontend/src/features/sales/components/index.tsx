/* eslint-disable react-refresh/only-export-components */
// Barrel exports for sales shared components

export { default as SalesStickyFormHeader } from './SalesStickyFormHeader';
export type { SalesNotifySaveConfig, ToolCatalogItem, ToolDefinition } from './SalesStickyFormHeader';
export { SALES_TOOLS_CATALOG } from './salesToolsCatalog';
export { CostTable } from './costtable';
export { DataTable } from './datatable';
export { FilterView } from './filterview';
export { FormHeader } from './formheader';
export { IncomeTable } from './incometable';
export { LookupField } from './lookupfield';
export { NumField } from './numfield';
export * from './SharedAccessoriesForm';
export { NetSummary } from './netsummary';
export { KPISummary } from './KPISummary';
export {
  CollapsibleSection,
  Card,
  CardHeader,
  Field,
  UnitInput,
  Divider,
  SectionLabel,
  StatusBadge,
  labelCls,
  inputCls,
  readOnlyCls,
  searchBtn,
  primaryBtn,
  dangerBtn,
  ghostBtn,
  secondaryBtn,
  tableActionBtn,
} from './SalesUI';

export { CheckboxOptionGroup } from './CheckboxOptionGroup';
export { LookupInput, SidebarToggle } from './ReportUI';
// ไฟล์: index.tsx (Sales components page)
// คำอธิบาย: หน้าจอรวมสำหรับการจัดการสิทธิ์/ผู้ใช้/โมดูล (RBAC)
// - โหลดข้อมูล bootstrap และแสดงแท็บต่างๆ (users, roles, modules, resources, actions, matrix)

import { useEffect, useMemo, useState } from 'react';
import Sidebar from './Sidebar.tsx';
import UsersTab from './UsersTab.tsx';
import RolesTab from './RolesTab.tsx';
import ModulesTab from './ModulesTab.tsx';
import ResourcesTab from './ResourcesTab.tsx';
import ActionsTab from './ActionsTab.tsx';
import MatrixTab from './MatrixTab.tsx';
import { rbacAPI } from '@/regionAPI/rbac/api';
const Page = () => {
  const [activeTab, setActiveTab] = useState('users');

  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const [roles, setRoles] = useState<any[]>([]);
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

  const fetchUsers = async () => {
    const list = await rbacAPI.listUsers();
    setUsers(
      list.map((user) => ({
        ...user,
        roles: String(user?.role_codes ?? '')
          .split(',')
          .map((role) => role.trim())
          .filter(Boolean),
        department: user?.department_key || (user?.dep_id != null ? `DEP ${user.dep_id}` : '-'),
      }))
    );
  };

  const fetchRoles = async () => {
    setRoles(await rbacAPI.listRoles());
  };

  const fetchModules = async () => {
    setModules(await rbacAPI.listModules());
  };

  const fetchResources = async () => {
    setResources(await rbacAPI.listResources());
  };

  const fetchActions = async () => {
    setActions(await rbacAPI.listActions());
  };

  const fetchMatrix = async () => {
    const matrix = await rbacAPI.listMatrix() as { role_permissions?: unknown[] };
    setRolePermissions(Array.isArray(matrix?.role_permissions) ? matrix.role_permissions : []);
  };

  const fetchBootstrap = async () => {
    await Promise.all([
      fetchUsers(),
      fetchRoles(),
      fetchModules(),
      fetchResources(),
      fetchActions(),
      fetchMatrix(),
    ]);
  };

  useEffect(() => {
    void fetchBootstrap();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const matrixData = useMemo(
    () => ({ actions, resources, role_permissions: rolePermissions }),
    [actions, resources, rolePermissions]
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
    void rbacAPI
      .createRole({
        role_code: newRole.role_code,
        role_name: newRole.role_name,
        description: newRole.description,
        is_active: true,
      })
      .then(async () => {
        setNewRole({ role_code: '', role_name: '', description: '' });
        await fetchRoles();
      })
      .catch((err: unknown) => console.error('Failed to create role:', err));
  };
  const handleDeleteRole = (roleId: number) => {
    void rbacAPI
      .deleteRole(roleId)
      .then(fetchRoles)
      .catch((err: unknown) => console.error('Failed to delete role:', err));
  };

  const handleSaveUserRoles = (userId: number, roleCodes: string[]) => {
    void rbacAPI
      .updateUserRoles(userId, { role_codes: roleCodes })
      .then(async () => {
        setSelectedUser(null);
        await fetchUsers();
      })
      .catch((err: unknown) => console.error('Failed to update user roles:', err));
  };

  const handleCreateModule = (e: React.FormEvent) => {
    e.preventDefault();
    void rbacAPI
      .createModule(newModule)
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
      })
      .catch((err: unknown) => console.error('Failed to create module:', err));
  };
  const handleDeleteModule = (moduleId: number) => {
    void rbacAPI
      .deleteModule(moduleId)
      .then(fetchModules)
      .catch((err: unknown) => console.error('Failed to delete module:', err));
  };

  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    void rbacAPI
      .createResource({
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
      })
      .catch((err: unknown) => console.error('Failed to create resource:', err));
  };
  const handleDeleteResource = (resourceId: number) => {
    void rbacAPI
      .deleteResource(resourceId)
      .then(fetchResources)
      .catch((err: unknown) => console.error('Failed to delete resource:', err));
  };

  const handleCreateAction = (e: React.FormEvent) => {
    e.preventDefault();
    void rbacAPI
      .createAction({
        ...newAction,
        is_active: true,
      })
      .then(async () => {
        setNewAction({ action_code: '', action_name: '', description: '' });
        await fetchActions();
      })
      .catch((err: unknown) => console.error('Failed to create action:', err));
  };
  const handleDeleteAction = (actionId: number) => {
    void rbacAPI
      .deleteAction(actionId)
      .then(fetchActions)
      .catch((err: unknown) => console.error('Failed to delete action:', err));
  };

  const handleMatrixUpdate = () => {
    void fetchMatrix();
  };

  return (
    <div className="min-h-screen bg-zinc-50" >
      <div className="w-full px-4 md:px-6 xl:px-8 py-6 flex flex-col md:flex-row gap-6" >
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <section className="flex-1 rounded-2xl border border-zinc-200 bg-white p-5 md:p-6 shadow-sm" >
          {activeTab === 'users' && (
            <UsersTab
              users={users}
              roles={roles}
              selectedUser={selectedUser}
              setSelectedUser={setSelectedUser}
              handleSaveUserRoles={handleSaveUserRoles}
              actions={actions}
              resources={resources}
              api={rbacAPI}
            />
          )}

          {
            activeTab === 'roles' && (
              <RolesTab
                roles={roles}
                handleCreateRole={handleCreateRole}
                handleDeleteRole={handleDeleteRole}
                setMatrixSelectedRole={(roleId: number | null) => setMatrixSelectedRole(roleId)}
                setActiveTab={setActiveTab}
                newRole={newRole}
                setNewRole={setNewRole}
              />
            )
          }
          {
            activeTab === 'modules' && (
              <ModulesTab
                modules={modules}
                newModule={newModule}
                setNewModule={setNewModule}
                handleCreateModule={handleCreateModule}
                handleDeleteModule={handleDeleteModule}
              />
            )
          }

          {
            activeTab === 'resources' && (
              <ResourcesTab
                modules={modules}
                resources={resources}
                resourceTree={resourceTree}
                newResource={newResource}
                setNewResource={setNewResource}
                handleCreateResource={handleCreateResource}
                handleDeleteResource={handleDeleteResource}
              />
            )
          }

          {
            activeTab === 'actions' && (
              <ActionsTab
                actions={actions}
                newAction={newAction}
                setNewAction={setNewAction}
                handleCreateAction={handleCreateAction}
                handleDeleteAction={handleDeleteAction}
              />
            )
          }

          {
            activeTab === 'matrix' && (
              <MatrixTab
                matrixSelectedRole={matrixSelectedRole}
                setMatrixSelectedRole={setMatrixSelectedRole}
                roles={roles}
                matrixData={matrixData}
                handleMatrixUpdate={handleMatrixUpdate}
              />
            )
          }

        </section>
      </div>
    </div>
  );
};

export default Page;

