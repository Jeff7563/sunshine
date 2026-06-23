import { Clock, Monitor, MoreHorizontal, User, Filter, Shield, Activity } from 'lucide-react';
import { useLoginHistorySummary, useLoginHistory, useLoginHistoryDailySummary, useLoginHistoryHourlySummary } from '@/regionAPI/audit';
import { useState } from 'react';

interface OverviewTabProps {
  users: any[];
  roles: any[];
  activeUsersCount: number;
  rolePermissions: any[];
}

export default function OverviewTab({ users = [], roles = [], activeUsersCount = 0, rolePermissions = [] }: OverviewTabProps) {
  const [chartMode, setChartMode] = useState<'monthly' | 'daily' | 'hourly'>('monthly');
  const [selectedUserId, setSelectedUserId] = useState<number | undefined>(undefined);

  const { data: loginHistory, loading: loadingHistory } = useLoginHistorySummary(selectedUserId);
  const { data: loginHistoryDaily, loading: loadingDaily } = useLoginHistoryDailySummary(selectedUserId);
  const { data: loginHistoryHourly, loading: loadingHourly } = useLoginHistoryHourlySummary(selectedUserId);
  const { data: recentLogins, loading: loadingRecentLogins } = useLoginHistory(10);

  // Use real data for lists
  const recentRoles = roles.slice(0, 5);

  // Prepare chart data
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const chartData = [];
  const now = new Date();
  
  let maxCount = 10; // Default max to scale
  
  if (chartMode === 'monthly') {
    // Create last 12 months buckets
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth() + 1; // 1-12
      const y = d.getFullYear();
      
      const found = loginHistory.find(h => h.month === m && h.year === y);
      const count = found ? found.count : 0;
      if (count > maxCount) maxCount = count;
      
      chartData.push({
        label: monthNames[m - 1],
        count,
        year: y,
        dots: Math.ceil((count / Math.max(maxCount, 1)) * 12) || (count > 0 ? 1 : 0)
      });
    }
  } else if (chartMode === 'daily') {
    // Create last 12 days buckets
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const day = d.getDate();
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      
      const found = loginHistoryDaily.find(h => h.day === day && h.month === m && h.year === y);
      const count = found ? found.count : 0;
      if (count > maxCount) maxCount = count;
      
      chartData.push({
        label: `${day} ${monthNames[m - 1]}`,
        count,
        year: y,
        dots: Math.ceil((count / Math.max(maxCount, 1)) * 12) || (count > 0 ? 1 : 0)
      });
    }
  } else if (chartMode === 'hourly') {
    // Create last 24 hours buckets (skip every other hour label if needed, or show all 24)
    // Actually, showing 12 buckets of 2-hours or just 24 hourly buckets. Let's do 12 hours to fit the UI.
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 60 * 60 * 1000);
      const hour = d.getHours();
      const day = d.getDate();
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      
      const found = loginHistoryHourly.find(h => h.hour === hour && h.day === day && h.month === m && h.year === y);
      const count = found ? found.count : 0;
      if (count > maxCount) maxCount = count;
      
      chartData.push({
        label: `${hour}:00`,
        count,
        year: y,
        dots: Math.ceil((count / Math.max(maxCount, 1)) * 12) || (count > 0 ? 1 : 0)
      });
    }
  }

  const isChartLoading = chartMode === 'monthly' ? loadingHistory : chartMode === 'daily' ? loadingDaily : loadingHourly;

  return (
    <div className="flex-1 flex flex-col gap-6 animate-in fade-in duration-700 pb-10">
      
      {/* Header section (Title & Actions) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            Security Control Studio <span className="text-primary-500">△</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">Manage system permissions, assign roles, set policies and keep track...</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-700 transition-colors flex items-center gap-2">
            New Role <span className="text-slate-400">˅</span>
          </button>
          <button className="bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors">
            + Add Widget
          </button>
          <div className="h-8 w-px bg-slate-200 mx-2"></div>
          <button className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-xs font-bold">
            <User className="w-4 h-4" /> Person
          </button>
          <button className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-xs font-bold ml-2">
            <Filter className="w-4 h-4" /> Filter <span className="text-[10px]">˅</span>
          </button>
        </div>
      </div>

      {/* Top Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Time Estimate Graph (Total Users) */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col relative overflow-hidden">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">Total Users</h3>
            <User className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-auto relative pb-2 pt-6">
            <div className="h-8 w-full bg-slate-100 rounded-full relative overflow-hidden flex">
              <div className="w-full h-full bg-primary-500 rounded-full flex items-center px-4 justify-center relative z-10 shadow-[0_0_15px_rgba(249,115,22,0.4)]">
                <span className="text-white text-[10px] font-bold tracking-wider">{users.length} REGISTERED USERS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Active Sales (Active Sessions) */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <h3 className="text-sm font-bold text-slate-800">Active Now</h3>
            <button className="w-6 h-6 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors">
              <Activity className="w-3 h-3 text-emerald-500" />
            </button>
          </div>
          <div className="flex justify-between items-end mt-4">
            <div>
              <p className="text-2xl font-black text-slate-800">{activeUsersCount}</p>
              <p className="text-[10px] text-slate-400 font-medium">currently active users</p>
            </div>
            <div className="flex items-end gap-1.5 h-12">
              <div className="w-2.5 bg-emerald-100 rounded-t-sm h-[40%]"></div>
              <div className="w-2.5 bg-emerald-300 rounded-t-sm h-[70%]"></div>
              <div className="w-2.5 bg-emerald-500 rounded-t-sm h-[100%] shadow-[0_0_10px_rgba(16,185,129,0.4)]"></div>
            </div>
          </div>
        </div>

        {/* Product Revenue (Permission Checks) */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <h3 className="text-sm font-bold text-slate-800">Roles Configured</h3>
            <button className="w-6 h-6 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors">
              <Shield className="w-3 h-3" />
            </button>
          </div>
          <div className="flex justify-between items-end mt-4">
            <div>
              <p className="text-2xl font-black text-slate-800">{roles.length}</p>
              <p className="text-[10px] text-slate-400 font-medium">total system roles</p>
            </div>
            <div className="relative w-14 h-14">
              <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f1f5f9" strokeWidth="4" />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f97316" strokeWidth="4" strokeDasharray="100, 100" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-800">{rolePermissions.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row (Charts & Lists) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Analytics History (Dot Chart) */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-sm font-bold text-slate-800">
              Authentication History {selectedUserId && <span className="text-primary-500">(Filtered)</span>}
            </h3>
            <div className="flex items-center gap-2">
              {selectedUserId && (
                <button 
                  onClick={() => setSelectedUserId(undefined)}
                  className="flex items-center gap-2 text-xs font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100 hover:bg-red-100 transition-colors mr-2"
                >
                  Clear Filter ✖
                </button>
              )}
              <button 
                onClick={() => setChartMode(chartMode === 'monthly' ? 'daily' : chartMode === 'daily' ? 'hourly' : 'monthly')}
                className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors"
              >
                {chartMode === 'monthly' ? 'This year' : chartMode === 'daily' ? 'Last 12 days' : 'Last 12 hours'} <span className="text-[10px]">🔄</span>
              </button>
              <button className="w-8 h-8 rounded-lg border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors">
                <Clock className="w-3.5 h-3.5" />
              </button>
              <button className="w-8 h-8 rounded-lg border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors">
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          
          <div className="flex-1 flex items-end gap-2 sm:gap-4 relative px-2">
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-[10px] text-slate-400 font-bold -ml-2">
              <span>60K</span>
              <span>50K</span>
              <span>40K</span>
              <span>30K</span>
              <span>20K</span>
              <span>10K</span>
              <span>0K</span>
            </div>
            
            {/* Grid lines */}
            <div className="absolute left-6 right-0 top-0 bottom-6 flex flex-col justify-between z-0 pointer-events-none">
              {[...Array(7)].map((_, i) => (
                <div key={i} className="w-full border-b border-dashed border-slate-100"></div>
              ))}
            </div>

            {/* Dot columns */}
            <div className="ml-8 flex-1 flex justify-between items-end pb-6 z-10 h-[200px]">
              {isChartLoading ? (
                <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 font-bold">Loading Data...</div>
              ) : (
                chartData.map((item, i) => (
                  <div key={i} className="flex flex-col gap-1 items-center relative group cursor-pointer">
                    <div className="absolute -top-12 bg-slate-800 text-white text-[10px] p-2 rounded-lg shadow-xl w-max z-20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span> {item.label} {item.year}: {item.count} Logins
                      </div>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
                    </div>
                    
                    {/* Hover column background */}
                    <div className="absolute -inset-x-2 -inset-y-4 bg-slate-50 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity -z-10"></div>
                    
                    {[...Array(item.dots)].map((_, j) => (
                      <div 
                        key={j} 
                        className={`w-3.5 sm:w-4.5 h-3.5 sm:h-4.5 rounded-full ${
                          j > item.dots - 3 && i % 2 === 0 
                            ? 'bg-primary-100 border border-primary-200' 
                            : 'bg-primary-500 shadow-[0_0_8px_rgba(249,115,22,0.3)]'
                        }`}
                      ></div>
                    ))}
                    {item.dots === 0 && (
                      <div className="w-3.5 h-3.5 rounded-full bg-slate-100"></div>
                    )}
                    <span className="absolute -bottom-6 text-[10px] font-bold text-slate-400 uppercase">
                      {item.label}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Project History (List) */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-slate-800">Recent Login History</h3>
            <div className="flex bg-slate-50 p-1 rounded-xl">
              <button className="px-3 py-1 bg-slate-800 text-white text-[10px] font-bold rounded-lg shadow-sm">All Logs</button>
            </div>
          </div>
          
          <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">
            <span className="flex items-center gap-1 w-1/3"><User className="w-3 h-3 text-primary-400" /> User</span>
            <span className="flex items-center gap-1 w-1/3 justify-center"><Monitor className="w-3 h-3 text-primary-400" /> IP & Status</span>
            <span className="flex items-center gap-1 w-1/3 justify-end"><Clock className="w-3 h-3 text-primary-400" /> Date</span>
          </div>
          
          <div className="flex flex-col gap-0 overflow-y-auto max-h-[300px] pr-2">
            {loadingRecentLogins ? (
              <div className="py-6 text-center text-xs text-slate-500">Loading...</div>
            ) : recentLogins && recentLogins.length > 0 ? recentLogins.map((log: any, idx: number) => (
              <div 
                key={log.id} 
                onClick={() => setSelectedUserId(log.user_id)}
                className={`flex items-center justify-between py-3 px-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer ${
                  selectedUserId === log.user_id ? 'bg-primary-50 border-primary-100' : ''
                } ${idx !== recentLogins.length - 1 ? 'border-b border-slate-50' : ''}`}
              >
                <div className="flex items-center gap-3 w-1/3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{log.username}</p>
                    <p className="text-[10px] text-slate-400 truncate">ID: {log.user_id}</p>
                  </div>
                </div>
                <div className="w-1/3 text-center">
                  <p className="text-[10px] font-medium text-slate-500">{log.ip_address || 'Unknown IP'}</p>
                  <p className={`text-[10px] font-bold ${log.status === 'SUCCESS' ? 'text-emerald-500' : 'text-rose-500'}`}>{log.status}</p>
                </div>
                <div className="w-1/3 text-right">
                  <p className="text-[10px] font-medium text-slate-500">
                    {new Date(log.created_at).toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {new Date(log.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            )) : (
              <div className="py-6 text-center text-xs text-slate-500">No recent logins</div>
            )}
          </div>
        </div>

      </div>

      {/* Bottom Table Row */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col mt-2">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-bold text-slate-800">Recent Roles</h3>
          <button className="w-8 h-8 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3 px-4 font-bold">Role Name</th>
                <th className="py-3 px-4 font-bold"><span className="flex items-center gap-1">↓ Code</span></th>
                <th className="py-3 px-4 font-bold"><span className="flex items-center gap-1">↓ Status</span></th>
                <th className="py-3 px-4 w-10">↓</th>
              </tr>
            </thead>
            <tbody>
              {recentRoles.length > 0 ? recentRoles.map((r: any) => (
                <tr key={r.role_code} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-[10px] font-bold">
                        {r.role_name.charAt(0)}
                      </div>
                      <span className="text-xs font-bold text-slate-700">{r.role_name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] font-bold text-slate-500">
                      {r.role_code}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${r.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                      {r.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-slate-400">...</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-xs text-slate-500">No roles found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
