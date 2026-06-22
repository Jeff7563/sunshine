import React, { useState, useEffect } from 'react';
import { accintraAPI } from '@/regionAPI/accintra/api';
import { toast } from 'sonner';
import { Database, AlertTriangle, Loader2 } from 'lucide-react';

const AccIntraTab: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 relative h-[calc(100vh-120px)] flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <Database className="w-6 h-6 text-indigo-500" />
            Intra Users
          </h2>
          <p className="text-sm text-slate-500 font-medium">รายการพนักงานที่ดึงมาจากฐานข้อมูล Intranet แบบ Real-time (ไม่บันทึกลง Postgres)</p>
        </div>
        <button
          onClick={fetchIntraUsers}
          disabled={isLoading}
          className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 text-indigo-600 rounded-xl text-sm font-bold transition-colors flex items-center gap-2"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
          Refresh Data
        </button>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex gap-3 shrink-0">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-sm text-rose-800">เกิดข้อผิดพลาดในการดึงข้อมูล</h4>
            <div className="mt-2 bg-white/60 p-3 rounded-lg border border-rose-100 overflow-x-auto">
              <pre className="text-xs text-rose-700 font-mono whitespace-pre-wrap break-all">
                {errorMsg}
              </pre>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-hidden border border-slate-100 rounded-xl bg-slate-50 flex flex-col">
        <div className="overflow-x-auto overflow-y-auto custom-scrollbar flex-1">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] text-slate-500 uppercase bg-slate-100 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 font-bold tracking-wider">Username</th>
                <th className="px-4 py-3 font-bold tracking-wider">First Name</th>
                <th className="px-4 py-3 font-bold tracking-wider">Last Name</th>
                <th className="px-4 py-3 font-bold tracking-wider text-center">Department ID</th>
                <th className="px-4 py-3 font-bold tracking-wider text-center">Branch ID</th>
                <th className="px-4 py-3 font-bold tracking-wider text-center">Status</th>
                <th className="px-4 py-3 font-bold tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
                    <p className="text-slate-500 font-medium text-sm">กำลังเชื่อมต่อและดึงข้อมูลจากตาราง account...</p>
                  </td>
                </tr>
              ) : users.length === 0 && !errorMsg ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400 font-medium">ไม่พบข้อมูลผู้ใช้งานในตาราง Account</td>
                </tr>
              ) : (
                users.map((user, idx) => (
                  <tr key={user.username || idx} className="border-b border-slate-200 hover:bg-white transition-colors bg-slate-50/50">
                    <td className="px-4 py-2 font-mono text-indigo-600 font-medium">{user.username}</td>
                    <td className="px-4 py-2 font-medium text-slate-700">{user.first_name || '-'}</td>
                    <td className="px-4 py-2 text-slate-600">{user.last_name || '-'}</td>
                    <td className="px-4 py-2 text-slate-600">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700">{user.department_name || '-'}</span>
                        <span className="text-[10px] text-slate-400 font-mono">ID: {user.dep_id || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700">{user.branch_name || '-'}</span>
                        <span className="text-[10px] text-slate-400 font-mono">ID: {user.branch_id || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        user.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button
                        onClick={async () => {
                          try {
                            // Call the new frontend API for adding intra user
                            const { rbacAPI } = await import('@/regionAPI/rbac/api');
                            await rbacAPI.addIntraUser({
                              username: user.username,
                              first_name: user.first_name,
                              last_name: user.last_name,
                              dep_id: user.dep_id,
                              branch_id: user.branch_id,
                              department_name: user.department_name,
                              branch_name: user.branch_name,
                            });
                            toast.success(`เพิ่มผู้ใช้ ${user.username} เข้าสู่ระบบหลักเรียบร้อยแล้ว`);
                          } catch (error: any) {
                            console.error(error);
                            toast.error(`ไม่สามารถเพิ่มผู้ใช้ได้: ${error.message || 'Unknown error'}`);
                          }
                        }}
                        className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-bold transition-colors"
                      >
                        เพิ่มเข้าสู่ระบบ
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!isLoading && users.length > 0 && (
          <div className="p-3 bg-white border-t border-slate-100 text-xs font-bold text-slate-500 text-right">
            Total Users: {users.length} (Limit 1000)
          </div>
        )}
      </div>
    </div>
  );
};

export default AccIntraTab;
