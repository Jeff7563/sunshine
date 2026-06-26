import { AlertTriangle, ShieldCheck, Activity, Trash2, Clock } from 'lucide-react';
import { useMemo } from 'react';

export function LiveAlertsSidebar({ logs, isLive, onLogClick }: { logs: any[], isLive: boolean, onLogClick?: (log: any) => void }) {
  // calculate health score
  const recentLogs = logs.slice(0, 100); // last 100 logs
  const errorCount = recentLogs.filter(l => l.status === 'ล้มเหลว').length;
  
  let healthStatus = 'Healthy';
  let healthColor = 'text-emerald-600';
  let healthBg = 'bg-emerald-100';
  let HealthIcon = ShieldCheck;
  let healthMessage = 'ระบบทำงานปกติ';
  
  if (errorCount > 15) {
    healthStatus = 'Critical';
    healthColor = 'text-rose-600';
    healthBg = 'bg-rose-100';
    HealthIcon = AlertTriangle;
    healthMessage = 'พบข้อผิดพลาดสูงผิดปกติ';
  } else if (errorCount > 5) {
    healthStatus = 'Warning';
    healthColor = 'text-amber-600';
    healthBg = 'bg-amber-100';
    HealthIcon = AlertTriangle;
    healthMessage = 'ระบบทำงานล่าช้าหรือพบข้อผิดพลาดบ้าง';
  }

  // extract recent alerts
  const recentAlerts = useMemo(() => {
    return logs
      .filter(l => l.status === 'ล้มเหลว' || l.status === 'ลบข้อมูล' || l.action === 'Delete')
      .slice(0, 15);
  }, [logs]);

  const timeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date(); 
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `เมื่อสักครู่`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} นาทีที่แล้ว`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} ชม.ที่แล้ว`;
    return `${Math.floor(diffInSeconds / 86400)} วันที่แล้ว`;
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* System Health Card */}
      <div className="bg-white rounded-lg border border-zinc-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-zinc-900">สถานะระบบปัจจุบัน</h3>
          <div className="flex items-center gap-2">
            {isLive && (
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            )}
            <span className="text-xs text-zinc-500 font-medium">Live</span>
          </div>
        </div>
        
        <div className={`flex items-center gap-4 p-4 rounded-lg ${healthBg} border border-transparent`}>
          <div className={`p-2 rounded-full bg-white ${healthColor} shadow-sm`}>
            <HealthIcon className="w-6 h-6" />
          </div>
          <div>
            <div className={`text-lg font-bold ${healthColor}`}>{healthStatus}</div>
            <div className={`text-sm ${healthColor} opacity-80`}>{healthMessage}</div>
          </div>
        </div>
        
        <div className="mt-4 flex justify-between items-center text-sm border-t border-zinc-100 pt-4">
          <span className="text-zinc-500">Error Rate (ล่าสุด 100)</span>
          <span className="font-semibold text-zinc-800">{errorCount}%</span>
        </div>
      </div>

      {/* Live Activity / Alerts Feed */}
      <div className="bg-white rounded-lg border border-zinc-200 shadow-sm flex flex-col overflow-hidden h-[500px]">
        <div className="p-4 border-b border-zinc-200 bg-zinc-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-rose-500" />
            <h3 className="font-semibold text-zinc-900">เหตุการณ์สำคัญล่าสุด</h3>
          </div>
          <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2 py-0.5 rounded-full">
            {recentAlerts.length}
          </span>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
          {recentAlerts.length === 0 ? (
            <div className="text-center text-zinc-500 py-10 text-sm">
              ไม่มีเหตุการณ์ที่ต้องกังวล
            </div>
          ) : (
            <div className="space-y-2">
              {recentAlerts.map(log => {
                const isDelete = log.status === 'ลบข้อมูล' || log.action === 'Delete';
                return (
                  <div key={log.id} className="p-3 rounded-md bg-white border border-zinc-100 hover:bg-zinc-50 hover:border-zinc-300 transition-colors cursor-pointer group" onClick={() => onLogClick?.(log)}>
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 flex-shrink-0 p-1.5 rounded-md ${
                        isDelete 
                          ? 'bg-zinc-100 text-zinc-600 border border-zinc-200' 
                          : 'bg-rose-100 text-rose-600 border border-rose-200'
                      }`}>
                        {isDelete ? <Trash2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-medium text-zinc-900 truncate pr-2 group-hover:text-primary-600 transition-colors">
                            {log.action} {log.module}
                          </p>
                          <span className="flex-shrink-0 text-[10px] text-zinc-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {timeAgo(log.timestamp)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 truncate mt-0.5">
                          ผู้ใช้: <span className="text-zinc-700 font-medium">{log.user}</span>
                        </p>
                        {!isDelete && log.details?.reason && log.details.reason !== '-' && (
                          <p className="text-xs text-rose-600 mt-1.5 bg-rose-50 p-1.5 rounded line-clamp-2 leading-snug">
                            {log.details.reason}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
