import React, { useState, useEffect, useMemo } from 'react';
import { accintraAPI } from '@/regionAPI/accintra/api';
import { toast } from 'sonner';
import { Database, AlertTriangle, Loader2, UserPlus, Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import { rbacAPI } from '@/regionAPI/rbac/api';

const AccIntraTab: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Search, Sort, Pagination States
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const fetchIntraUsers = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await accintraAPI.listIntraUsers();
      setUsers(data);
    } catch (error: any) {
      console.error(error);
      const msg = error?.response?.data?.message || error?.message || JSON.stringify(error) || 'Unknown error';
      setErrorMsg(msg);
      toast.error('ไม่สามารถดึงข้อมูลจากระบบ Intra ได้');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIntraUsers();
  }, []);

  // Filter Data
  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;
    const lowerSearch = searchTerm.toLowerCase();
    return users.filter((u) => 
      String(u.username || '').toLowerCase().includes(lowerSearch) ||
      String(u.first_name || '').toLowerCase().includes(lowerSearch) ||
      String(u.last_name || '').toLowerCase().includes(lowerSearch) ||
      String(u.department_name || '').toLowerCase().includes(lowerSearch) ||
      String(u.branch_name || '').toLowerCase().includes(lowerSearch) ||
      String(u.dep_id || '').toLowerCase().includes(lowerSearch) ||
      String(u.branch_id || '').toLowerCase().includes(lowerSearch)
    );
  }, [users, searchTerm]);

  // Sort Data
  const sortedUsers = useMemo(() => {
    const sortableUsers = [...filteredUsers];
    if (sortConfig !== null) {
      sortableUsers.sort((a, b) => {
        let aValue: any = a[sortConfig.key];
        let bValue: any = b[sortConfig.key];
        
        // Handle special columns logic
        if (sortConfig.key === 'name') {
          aValue = `${a.first_name || ''} ${a.last_name || ''}`;
          bValue = `${b.first_name || ''} ${b.last_name || ''}`;
        } else if (sortConfig.key === 'department') {
          aValue = a.department_name || '';
          bValue = b.department_name || '';
        } else if (sortConfig.key === 'branch') {
          aValue = a.branch_name || '';
          bValue = b.branch_name || '';
        }

        // Convert safely to string for uniform comparison
        const strA = String(aValue || '').toLowerCase();
        const strB = String(bValue || '').toLowerCase();

        if (strA < strB) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (strA > strB) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableUsers;
  }, [filteredUsers, sortConfig]);

  // Reset to page 1 when search or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortConfig]);

  // Paginate Data
  const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sortedUsers.slice(indexOfFirstItem, indexOfLastItem);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const SortIcon = ({ columnKey }: { columnKey: string }) => {
    if (!sortConfig || sortConfig.key !== columnKey) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-300 ml-1 inline-block" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ChevronUp className="w-4 h-4 text-primary-500 ml-1 inline-block" /> 
      : <ChevronDown className="w-4 h-4 text-primary-500 ml-1 inline-block" />;
  };

  return (
    <div className="flex-1 flex flex-col gap-4 min-h-[500px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-4 shrink-0">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Database className="w-5 h-5 text-primary-500" />
            Intra Users
          </h2>
          <p className="text-sm text-slate-500 mt-1">Live employee data from the Intranet database.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search intra users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm"
            />
          </div>

          <button
            onClick={fetchIntraUsers}
            disabled={isLoading}
            className="shrink-0 px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            <span className="hidden sm:inline">Refresh Data</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex gap-3 shrink-0">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-sm text-red-800">เกิดข้อผิดพลาดในการดึงข้อมูล</h4>
            <div className="mt-2 bg-white/60 p-3 rounded-lg border border-red-100 overflow-x-auto">
              <pre className="text-xs text-red-700 font-mono whitespace-pre-wrap break-all">
                {errorMsg}
              </pre>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden">

        {/* Mobile cards */}
        <div className="sm:hidden flex-1 overflow-y-auto divide-y divide-slate-100">
          {isLoading ? (
            <div className="py-16 text-center">
              <Loader2 className="w-8 h-8 text-primary-500 animate-spin mx-auto mb-3" />
              <p className="text-slate-500 text-sm">กำลังโหลด...</p>
            </div>
          ) : currentItems.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">ไม่พบข้อมูล</div>
          ) : currentItems.map((user, idx) => (
            <div key={user.username || idx} className="p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm shrink-0">
                {(user.username || '?').substring(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{user.username}</p>
                <p className="text-[10px] text-slate-500 truncate">{user.first_name} {user.last_name}</p>
                <p className="text-[10px] text-slate-400 truncate">{user.department_name || '-'} • {user.branch_name || '-'}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <div className="flex items-center gap-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <span className="text-[10px] text-slate-500">{user.is_active ? 'Active' : '-'}</span>
                </div>
                <button
                  onClick={async () => {
                    try {
                      await rbacAPI.addIntraUser({ username: user.username, first_name: user.first_name, last_name: user.last_name, dep_id: user.dep_id, branch_id: user.branch_id, department_name: user.department_name, branch_name: user.branch_name });
                      toast.success(`เพิ่ม ${user.username} แล้ว`);
                    } catch (error: any) { toast.error(`ไม่สำเร็จ: ${error.message || ''}`); }
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-lg text-[10px] font-semibold transition-colors"
                >
                  <UserPlus className="w-3 h-3" /> เพิ่ม
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden sm:block overflow-auto flex-1">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10 select-none">
              <tr>
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('username')}>
                  <div className="flex items-center">Username <SortIcon columnKey="username" /></div>
                </th>
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('name')}>
                  <div className="flex items-center">Name <SortIcon columnKey="name" /></div>
                </th>
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('department')}>
                  <div className="flex items-center">Department <SortIcon columnKey="department" /></div>
                </th>
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('branch')}>
                  <div className="flex items-center">Branch <SortIcon columnKey="branch" /></div>
                </th>
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 text-center cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('is_active')}>
                  <div className="flex items-center justify-center">Status <SortIcon columnKey="is_active" /></div>
                </th>
                <th className="px-5 py-3 text-xs font-semibold text-slate-500 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading ? (
                <tr><td colSpan={6} className="px-5 py-16 text-center">
                  <Loader2 className="w-8 h-8 text-primary-500 animate-spin mx-auto mb-3" />
                  <p className="text-slate-500 font-medium text-sm">Connecting to Intranet database...</p>
                </td></tr>
              ) : currentItems.length === 0 && !errorMsg ? (
                <tr><td colSpan={6} className="px-5 py-16 text-center text-slate-500 font-medium">ไม่พบข้อมูลที่ค้นหา</td></tr>
              ) : (
                currentItems.map((user, idx) => (
                  <tr key={user.username || idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3"><span className="font-semibold text-slate-800">{user.username}</span></td>
                    <td className="px-5 py-3"><span className="text-slate-700">{user.first_name || '-'} {user.last_name || ''}</span></td>
                    <td className="px-5 py-3">
                      <div className="flex flex-col">
                        <span className="text-slate-700">{user.department_name || '-'}</span>
                        <span className="text-xs text-slate-400 mt-0.5">ID: {user.dep_id || '-'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-col">
                        <span className="text-slate-700">{user.branch_name || '-'}</span>
                        <span className="text-xs text-slate-400 mt-0.5">ID: {user.branch_id || '-'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                        <span className="text-xs text-slate-600">{user.is_active ? 'Active' : 'Inactive'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={async () => {
                          try {
                            await rbacAPI.addIntraUser({ username: user.username, first_name: user.first_name, last_name: user.last_name, dep_id: user.dep_id, branch_id: user.branch_id, department_name: user.department_name, branch_name: user.branch_name });
                            toast.success(`เพิ่มผู้ใช้ ${user.username} เรียบร้อยแล้ว`);
                          } catch (error: any) {
                            toast.error(`ไม่สามารถเพิ่มผู้ใช้ได้: ${error.message || 'Unknown error'}`);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-lg text-xs font-semibold transition-colors"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> เพิ่มสิทธิ์
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        {!isLoading && users.length > 0 && (
          <div className="p-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
            <div>
              Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, sortedUsers.length)} of {sortedUsers.length} entries
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1 rounded hover:bg-slate-200 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
                aria-label="หน้าก่อนหน้า"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-1 font-medium">
                <span className="text-slate-800">{currentPage}</span>
                <span>/</span>
                <span>{totalPages || 1}</span>
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-1 rounded hover:bg-slate-200 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
                aria-label="หน้าถัดไป"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccIntraTab;
