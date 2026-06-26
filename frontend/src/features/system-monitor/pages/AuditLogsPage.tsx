import { useState, useMemo, useEffect } from 'react';
import { 
  BarChart3, CheckCircle2, AlertTriangle, Play,
  Trash2, Download, Search, ChevronDown, ChevronLeft, ChevronRight,
  FileCode2, ShieldAlert, Check, CalendarDays,
  Activity, X, Filter, Loader2
} from 'lucide-react';

import { Typography } from '../components/audit-logs/AuditLogsTypography';
import { StatusBadge } from '../components/audit-logs/AuditLogsStatusBadge';
import { StatCard } from '../components/audit-logs/AuditLogsStatCard';
import { ActivityTrendChart } from '../components/audit-logs/ActivityTrendChart';
import { PayloadInspectionModal } from '../components/audit-logs/PayloadInspectionModal';
import { LiveAlertsSidebar } from '../components/audit-logs/LiveAlertsSidebar';
import { AuditLogExportModal } from '../components/audit-logs/AuditLogExportModal';
import { useActionLogs } from '@/regionAPI/audit/audit_action_log/hook';

const modulesList = ['Finance', 'HR', 'Inventory', 'System', 'Authentication'];


// ==========================================
// Main App Component
// ==========================================

export default function AuditLogsPage() {
  const { data: actionLogs, isLoading: isLogsLoading } = useActionLogs();

  const logs = useMemo(() => {
    if (!actionLogs) return [];
    return actionLogs.map((item: any) => ({
      id: item.log_id || String(item.id),
      timestamp: item.performed_at || item.created_at,
      user: item.performed_by || 'Unknown',
      ipAddress: '-',
      module: item.module_name || 'System',
      action: item.action_type || 'Unknown',
      status: 'สำเร็จ',
      details: {
        userAgent: '-',
        endpoint: '-',
        reason: item.reason || '-',
        files: item.changes && item.changes.length > 0 ? [{
          id: item.log_id,
          name: item.ref_no || 'Document',
          path: item.doc_no || '-',
          stats: { added: 0, removed: 0 },
          diff: item.changes.map((c: any, i: number) => ({ type: 'unchanged', l: i+1, r: i+1, text: `${c.field_label || c.field_name}: ${c.old_value} -> ${c.new_value}`}))
        }] : []
      }
    }));
  }, [actionLogs]);

  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [filterModule, setFilterModule] = useState('All');
  
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [isLive, setIsLive] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  const [chartTimeframe, setChartTimeframe] = useState('realtime');
  const [activeBarLabel, setActiveBarLabel] = useState<string | null>('วันนี้ (Live)');
  const [showMainDatePicker, setShowMainDatePicker] = useState(false);
  const [mainDateRangeText, setMainDateRangeText] = useState('7 วันล่าสุด');
  const [mainStartDate, setMainStartDate] = useState<Date | null>(new Date(2026, 5, 19));
  const [mainEndDate, setMainEndDate] = useState<Date | null>(new Date(2026, 5, 25));
  const [mainTempStartDate, setMainTempStartDate] = useState<Date | null>(new Date(2026, 5, 19));
  const [mainTempEndDate, setMainTempEndDate] = useState<Date | null>(new Date(2026, 5, 25));
  const [mainSelectionStep, setMainSelectionStep] = useState('start');
  const [mainViewDate, setMainViewDate] = useState(new Date(2026, 5, 1));

  useEffect(() => {
    const today = new Date(2026, 5, 25);
    const start = new Date(today);
    const end = new Date(today);

    if (chartTimeframe === 'hour') {
      setMainDateRangeText('24 ชั่วโมงล่าสุด');
      start.setHours(today.getHours() - 24);
    } else if (chartTimeframe === 'day') {
      setMainDateRangeText('30 วันล่าสุด');
      start.setDate(today.getDate() - 29);
    } else if (chartTimeframe === 'month') {
      setMainDateRangeText('12 เดือนล่าสุด');
      start.setMonth(today.getMonth() - 11);
      start.setDate(1);
    } else {
      setMainDateRangeText('7 วันล่าสุด');
      start.setDate(today.getDate() - 6);
    }
    setMainTempStartDate(start);
    setMainTempEndDate(end);
    setMainStartDate(start);
    setMainEndDate(end);
    setMainViewDate(new Date(start.getFullYear(), start.getMonth(), 1));
    
    if (chartTimeframe === 'realtime') {
      setActiveBarLabel('วันนี้ (Live)');
    } else {
      setActiveBarLabel(null);
    }
  }, [chartTimeframe]);

  const isLoading = isLogsLoading;

  const formatShortDate = (date: Date) => {
    if (!date) return '';
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const handleMainDateClick = (year: number, month: number, day: number) => {
    const clickedDate = new Date(year, month, day);
    
    if (mainSelectionStep === 'start' || !mainTempStartDate) {
      setMainTempStartDate(clickedDate);
      setMainTempEndDate(null);
      setMainSelectionStep('end');
    } else {
      if (clickedDate < mainTempStartDate) {
        setMainTempStartDate(clickedDate);
        setMainTempEndDate(null);
      } else {
        setMainTempEndDate(clickedDate);
        setMainSelectionStep('start'); 
      }
    }
  };

  const applyPreset = (preset: string) => {
    const today = new Date(2026, 5, 25);
    let start = new Date(today);
    let end = new Date(today);

    if (preset === 'วันนี้') {
      // today
    } else if (preset === 'เมื่อวาน') {
      start.setDate(today.getDate() - 1);
      end.setDate(today.getDate() - 1);
    } else if (preset === '7 วันล่าสุด') {
      start.setDate(today.getDate() - 6);
    } else if (preset === '30 วันล่าสุด') {
      start.setDate(today.getDate() - 29);
    } else if (preset === '90 วันล่าสุด') {
      start.setDate(today.getDate() - 89);
    } else if (preset === 'เดือนนี้') {
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    } else if (preset === 'ไตรมาสนี้') {
      const quarter = Math.floor(today.getMonth() / 3);
      start = new Date(today.getFullYear(), quarter * 3, 1);
      end = new Date(today.getFullYear(), (quarter + 1) * 3, 0);
    }

    setMainTempStartDate(start);
    setMainTempEndDate(end);
    setMainViewDate(new Date(start.getFullYear(), start.getMonth(), 1));
    setMainSelectionStep('start');
  };

  const renderMonth = (viewDate: Date, isRight: boolean) => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth() + (isRight ? 1 : 0);
    const renderYear = month > 11 ? year + 1 : year;
    const renderMonth = month > 11 ? 0 : month;
    
    const daysInMonth = new Date(renderYear, renderMonth + 1, 0).getDate();
    const startDay = new Date(renderYear, renderMonth, 1).getDay();
    
    const startDate = mainTempStartDate;
    const endDate = mainTempEndDate;
    const clickHandler = handleMainDateClick;
    const monthNames = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
    
    return (
      <div className={`flex-1 ${isRight ? 'hidden sm:block' : ''}`}>
        <div className="flex justify-between items-center mb-4">
          {!isRight ? <ChevronLeft className="w-4 h-4 text-zinc-400 cursor-pointer hover:text-zinc-900" onClick={() => setMainViewDate(new Date(mainViewDate.getFullYear(), mainViewDate.getMonth() - 1, 1))} /> : <div className="w-4"></div>}
          <span className="text-sm font-medium">{monthNames[renderMonth]} {renderYear}</span>
          {isRight ? <ChevronRight className="w-4 h-4 text-zinc-400 cursor-pointer hover:text-zinc-900" onClick={() => setMainViewDate(new Date(mainViewDate.getFullYear(), mainViewDate.getMonth() + 1, 1))} /> : <div className="w-4"></div>}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2 text-zinc-500">
          <span>อา</span><span>จ</span><span>อ</span><span>พ</span><span>พฤ</span><span>ศ</span><span>ส</span>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {Array.from({length: startDay}, (_, i) => <div key={`empty-${i}`} />)}
          {Array.from({length: daysInMonth}, (_, i) => i + 1).map(day => {
            const currentDate = new Date(renderYear, renderMonth, day);
            let isSelected = false; let isStart = false; let isEnd = false;
            if (startDate && endDate) {
              isSelected = currentDate >= startDate && currentDate <= endDate;
              isStart = currentDate.getTime() === startDate.getTime();
              isEnd = currentDate.getTime() === endDate.getTime();
            } else if (startDate) {
              isSelected = currentDate.getTime() === startDate.getTime();
              isStart = isSelected; isEnd = isSelected;
            }
            let bgClass = "text-zinc-700 hover:bg-zinc-100 cursor-pointer rounded";
            if (isStart || isEnd) bgClass = "bg-primary-600 text-white font-medium rounded shadow-sm";
            else if (isSelected) bgClass = "bg-primary-50 text-primary-700";
            return (
              <div key={`day-${day}`} className={`py-1 ${bgClass}`} onClick={() => clickHandler(renderYear, renderMonth, day)}>
                {day}
              </div>
            )
          })}
        </div>
      </div>
    );
  };

  const stats = useMemo(() => {
    return {
      All: logs.length,
      'สำเร็จ': logs.filter(l => l.status === 'สำเร็จ').length,
      'ล้มเหลว': logs.filter(l => l.status === 'ล้มเหลว').length,
      'กำลังดำเนินการ': logs.filter(l => l.status === 'กำลังดำเนินการ').length,
      'ลบข้อมูล': logs.filter(l => l.status === 'ลบข้อมูล').length,
    };
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchTab = activeTab === 'All' || log.status === activeTab;
      const matchModule = filterModule === 'All' || log.module === filterModule;
      const matchSearch = log.user.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.id.includes(searchTerm) || 
                          log.action.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Filter by Date Range
      let matchDate = true;
      if (mainStartDate && mainEndDate) {
        const logDate = new Date(log.timestamp);
        const logDateMidnight = new Date(logDate.getFullYear(), logDate.getMonth(), logDate.getDate());
        const startMidnight = new Date(mainStartDate.getFullYear(), mainStartDate.getMonth(), mainStartDate.getDate());
        const endMidnight = new Date(mainEndDate.getFullYear(), mainEndDate.getMonth(), mainEndDate.getDate());
        matchDate = logDateMidnight >= startMidnight && logDateMidnight <= endMidnight;
      }

      // Filter by Clicked Bar in Activity Volume chart
      let matchBar = true;
      if (activeBarLabel) {
        const logDate = new Date(log.timestamp);
        if (chartTimeframe === 'hour') {
          const hourStr = logDate.getHours().toString().padStart(2, '0') + ':00';
          matchBar = hourStr === activeBarLabel;
        } else if (chartTimeframe === 'day') {
          const dayStr = `วันที่ ${logDate.getDate()}`;
          matchBar = dayStr === activeBarLabel;
        } else if (chartTimeframe === 'month') {
          const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
          const monthStr = months[logDate.getMonth()];
          matchBar = monthStr === activeBarLabel;
        } else {
          // realtime (7 days)
          const today = new Date(2026, 5, 25);
          const yesterday = new Date(today);
          yesterday.setDate(today.getDate() - 1);
          
          let dayLabel = '';
          const logDateMidnight = new Date(logDate.getFullYear(), logDate.getMonth(), logDate.getDate()).getTime();
          const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
          const yesterdayMidnight = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate()).getTime();
          
          if (logDateMidnight === todayMidnight) {
            dayLabel = 'วันนี้ (Live)';
          } else if (logDateMidnight === yesterdayMidnight) {
            dayLabel = 'เมื่อวาน';
          } else {
            const diffDays = Math.round((todayMidnight - logDateMidnight) / (1000 * 60 * 60 * 24));
            if (diffDays >= 2 && diffDays <= 6) {
              dayLabel = `${diffDays} วันก่อน`;
            }
          }
          matchBar = dayLabel === activeBarLabel;
        }
      }

      return matchTab && matchModule && matchSearch && matchDate && matchBar;
    });
  }, [logs, activeTab, filterModule, searchTerm, mainStartDate, mainEndDate, activeBarLabel, chartTimeframe]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, filterModule, searchTerm, mainStartDate, mainEndDate, activeBarLabel]);

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const timeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date(); 
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `เมื่อสักครู่`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} นาทีที่แล้ว`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} ชั่วโมงที่แล้ว`;
    return `${Math.floor(diffInSeconds / 86400)} วันที่แล้ว`;
  };

  return (
    <div className="w-full h-full min-h-full bg-white text-zinc-900 font-sans flex flex-col overflow-hidden">
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #d4d4d8; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #a1a1aa; }
      `}</style>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-white p-6 rounded-lg border border-zinc-200 shadow-sm">
            <div className="space-y-1">
              <Typography variant="caption" weight="semibold" color="text-primary-600" className="uppercase tracking-wider">
                ความปลอดภัยและการตรวจสอบระบบ
              </Typography>
              <Typography variant="h1" weight="semibold">แดชบอร์ดตรวจสอบประวัติ (Audit Logs)</Typography>
              <Typography variant="body" color="text-zinc-500" className="block max-w-xl mt-1">
                ภาพรวมความปลอดภัยและการใช้งานระบบ ดูบันทึกเหตุการณ์ต่างๆ ในรูปแบบ Real-time พร้อมข้อมูลทางเทคนิคเชิงลึก
              </Typography>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsLive(!isLive)}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-md transition-all border ${
                  isLive 
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm' 
                    : 'bg-white border-zinc-300 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                {isLive ? <><Activity className="w-4 h-4 mr-2 animate-pulse text-emerald-600" /> อัปเดตสด: เปิด</> : <><Play className="w-4 h-4 mr-2" /> อัปเดตสด: ปิด</>}
              </button>
              
              <button 
                onClick={() => setIsExportModalOpen(true)}
                className="inline-flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-md transition-colors shadow-sm"
              >
                <Download className="w-4 h-4 mr-2" />
                ส่งออก CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="เหตุการณ์ทั้งหมด" value={isLoading ? '-' : stats.All} icon={BarChart3} colorClass={{ bg: 'bg-primary-100', text: 'text-primary-600', trendClass: 'bg-primary-50 text-primary-600 border-primary-200' }} trend={isLive ? 'อัปเดตอัตโนมัติ...' : 'ทั้งหมด'} />
            <StatCard title="การแจ้งเตือน (ล้มเหลว)" value={isLoading ? '-' : stats['ล้มเหลว']} icon={ShieldAlert} colorClass={{ bg: 'bg-rose-100', text: 'text-rose-600', trendClass: 'bg-rose-50 text-rose-600 border-rose-200' }} trend="ต้องตรวจสอบ" />
            <StatCard title="การลบข้อมูล" value={isLoading ? '-' : stats['ลบข้อมูล']} icon={Trash2} colorClass={{ bg: 'bg-zinc-100', text: 'text-zinc-700' }} />
            <StatCard title="สำเร็จ" value={isLoading ? '-' : stats['สำเร็จ']} icon={CheckCircle2} colorClass={{ bg: 'bg-emerald-100', text: 'text-emerald-600' }} />
          </div>

          <div className="flex flex-col xl:flex-row gap-6">
            <div className="flex-1 bg-white border border-zinc-200 rounded-lg shadow-sm overflow-hidden flex flex-col min-w-0">
            
            <ActivityTrendChart 
              timeframe={chartTimeframe} 
              setTimeframe={setChartTimeframe} 
              activeBarLabel={activeBarLabel}
              onBarClick={(label) => setActiveBarLabel(prev => prev === label ? null : label)}
            />

            <div className="flex border-b border-zinc-200 bg-zinc-50 overflow-x-auto custom-scrollbar px-2 pt-2">
              {['All', 'สำเร็จ', 'กำลังดำเนินการ', 'ล้มเหลว', 'ลบข้อมูล'].map(tab => {
                const isActive = activeTab === tab;
                const displayNames: any = { 'All': 'ภาพรวม', 'สำเร็จ': 'สำเร็จ', 'กำลังดำเนินการ': 'ดำเนินการ', 'ล้มเหลว': 'ล้มเหลว', 'ลบข้อมูล': 'ลบข้อมูล' };
                return (
                  <button 
                    key={tab} onClick={() => setActiveTab(tab)}
                    className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap rounded-t-md ${isActive ? 'border-primary-600 text-primary-600 bg-white' : 'border-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'}`}
                  >
                    {displayNames[tab]}
                    <span className={`inline-flex items-center justify-center px-1.5 py-0.5 text-xs rounded-full ${isActive ? 'bg-primary-100 text-primary-700' : 'bg-zinc-200 text-zinc-600'}`}>
                      {stats[tab as keyof typeof stats]}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row gap-3 items-center justify-between bg-white">
              <div className="flex w-full sm:w-auto items-center gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input 
                    type="text" placeholder="ค้นหา รหัสอ้างอิง, ผู้ใช้, หรือ โมดูล..." 
                    className="w-full bg-zinc-50 border border-zinc-300 rounded-md pl-9 pr-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all shadow-sm"
                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="relative hidden sm:block">
                  <select 
                    className="appearance-none bg-zinc-50 border border-zinc-300 text-zinc-900 text-sm rounded-md pl-9 pr-8 py-2 focus:outline-none focus:border-primary-500 cursor-pointer shadow-sm"
                    value={filterModule}
                    onChange={(e) => setFilterModule(e.target.value)}
                  >
                    <option value="All">ทุกโมดูล (All Modules)</option>
                    {modulesList.map(mod => <option key={mod} value={mod}>{mod}</option>)}
                  </select>
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
                </div>
              </div>

              <div className="flex w-full sm:w-auto items-center gap-2 relative">
                {activeBarLabel && (
                  <span className="hidden sm:inline-flex items-center text-[11px] font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-md border border-primary-200 shadow-sm animate-in fade-in zoom-in-95">
                    กรองตาม: {activeBarLabel}
                    <button onClick={() => setActiveBarLabel(null)} className="ml-1 text-primary-400 hover:text-primary-600 hover:bg-primary-100 rounded-full p-0.5 transition-colors"><X className="w-3 h-3" /></button>
                  </span>
                )}
                <div 
                  className="w-full sm:w-64 bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-primary-400 shadow-sm transition-colors"
                  onClick={() => setShowMainDatePicker(!showMainDatePicker)}
                >
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-zinc-500" />
                    <span className="text-zinc-900 truncate">{mainDateRangeText}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                </div>
                
                {showMainDatePicker && (
                  <div className="absolute top-full right-0 mt-2 bg-white border border-zinc-200 rounded-lg shadow-xl w-[320px] sm:w-[600px] z-50 flex overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="w-40 border-r border-zinc-200 p-2 hidden sm:flex flex-col gap-1 bg-zinc-50">
                      {['วันนี้', 'เมื่อวาน', '7 วันล่าสุด', '30 วันล่าสุด', '90 วันล่าสุด', 'เดือนนี้', 'ไตรมาสนี้'].map((preset) => (
                        <label key={preset} className="flex items-center gap-2 p-2 hover:bg-zinc-200 rounded cursor-pointer text-sm" onClick={() => applyPreset(preset)}>
                          <input type="radio" name="mainDatePreset" className="accent-blue-600" />
                          <span className="text-zinc-700">{preset}</span>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 p-2 bg-primary-50 rounded cursor-pointer text-sm border border-primary-200">
                        <input type="radio" name="mainDatePreset" defaultChecked className="accent-blue-600" />
                        <span className="text-primary-700 font-medium">กำหนดเอง</span>
                      </label>
                    </div>
                    
                    <div className="flex-1 p-4 bg-white flex flex-col">
                      <div className="flex gap-6 flex-1">
                        {renderMonth(mainViewDate, false)}
                        {renderMonth(mainViewDate, true)}
                      </div>
                      <div className="mt-4 pt-4 border-t border-zinc-200 flex justify-between items-center">
                        <span className="text-xs text-zinc-500 hidden sm:block">
                          {mainTempStartDate ? formatShortDate(mainTempStartDate) : 'วันเริ่มต้น'} - {mainTempEndDate ? formatShortDate(mainTempEndDate) : 'วันสิ้นสุด'}<br/>อ้างอิงตามเวลาท้องถิ่น
                        </span>
                        <div className="flex gap-2 w-full sm:w-auto justify-end">
                          <button onClick={() => setShowMainDatePicker(false)} className="px-3 py-1.5 text-sm border border-zinc-300 rounded hover:bg-zinc-50 font-medium">ยกเลิก</button>
                          <button onClick={() => {
                              setMainDateRangeText(`${formatShortDate(mainTempStartDate!)} - ${formatShortDate(mainTempEndDate || mainTempStartDate!)}`);
                              setMainStartDate(mainTempStartDate);
                              setMainEndDate(mainTempEndDate || mainTempStartDate);
                              setShowMainDatePicker(false);
                            }} 
                            className="px-3 py-1.5 text-sm bg-primary-600 text-white rounded hover:bg-primary-700 font-medium shadow-sm"
                          >
                            อัปเดต
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1">
              {isLoading ? (
                <div className="p-12 text-center text-zinc-500">
                  <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-primary-500" />
                  <Typography variant="body" weight="medium">กำลังโหลดข้อมูล...</Typography>
                </div>
              ) : paginatedLogs.length === 0 ? (
                <div className="p-12 text-center text-zinc-500">
                  <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <Typography variant="body" weight="medium">ไม่พบข้อมูลที่ตรงกับเงื่อนไขการค้นหา</Typography>
                </div>
              ) : (
                <div className="divide-y divide-zinc-100">
                  {paginatedLogs.map((log) => (
                    <div 
                      key={log.id} 
                      className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-zinc-50 transition-colors group cursor-pointer ${log.id.startsWith('new') ? 'animate-in fade-in slide-in-from-top-2 duration-500 bg-primary-50' : ''}`}
                      onClick={() => setSelectedLog(log)}
                    >
                      <div className="flex items-start gap-4">
                        {log.status === 'ล้มเหลว' ? (
                          <div className="mt-1 flex-shrink-0 text-rose-600 bg-rose-100 p-1.5 rounded-md border border-rose-200"><AlertTriangle className="w-4 h-4" /></div>
                        ) : log.status === 'สำเร็จ' ? (
                          <div className="mt-1 flex-shrink-0 text-emerald-600 bg-emerald-100 p-1.5 rounded-md border border-emerald-200"><Check className="w-4 h-4" /></div>
                        ) : (
                          <div className="mt-1 flex-shrink-0 text-primary-600 bg-primary-100 p-1.5 rounded-md border border-primary-200"><Activity className="w-4 h-4" /></div>
                        )}
                        
                        <div className="flex flex-col">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-semibold text-zinc-900 text-sm group-hover:text-primary-600 transition-colors">ทำการ {log.action} ในระบบ {log.module}</span>
                            <StatusBadge status={log.status} />
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                            <span className="font-mono text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded border border-primary-200">{log.id}</span>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <span className="w-4 h-4 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-500 inline-block"></span>
                              <strong className="text-zinc-700 font-medium">{log.user}</strong>
                            </span>
                            <span>·</span>
                            <span>IP: {log.ipAddress}</span>
                            <span>·</span>
                            <span className={timeAgo(log.timestamp) === 'เมื่อสักครู่' ? 'text-emerald-600 font-medium' : ''}>{timeAgo(log.timestamp)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 sm:mt-0 flex items-center gap-2 sm:opacity-0 group-hover:opacity-100 transition-opacity pl-11 sm:pl-0">
                        <button 
                          className="px-3 py-1.5 bg-white hover:bg-zinc-100 text-zinc-700 text-xs font-medium rounded-md border border-zinc-300 transition-colors inline-flex items-center shadow-sm"
                          onClick={(e) => { e.stopPropagation(); setSelectedLog(log); }}
                        >
                          <FileCode2 className="w-3.5 h-3.5 mr-1.5" />
                          ดูรายละเอียด
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="bg-zinc-50 px-4 py-3 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between rounded-b-lg gap-4">
              <Typography variant="caption" color="text-zinc-500">
                แสดงผล {filteredLogs.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} ถึง {Math.min(currentPage * itemsPerPage, filteredLogs.length)} จากทั้งหมด <strong className="text-zinc-900">{filteredLogs.length}</strong> รายการ
              </Typography>
              <div className="flex items-center gap-4">
                <Typography variant="caption" color="text-zinc-500">หน้า {currentPage} จาก {totalPages || 1}</Typography>
                <div className="flex gap-1">
                  <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 rounded-md border border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-100 disabled:opacity-50 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                  <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0} className="p-1.5 rounded-md border border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-100 disabled:opacity-50 transition-colors"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            </div>

            </div>

            {/* Right Sidebar: Live Alerts */}
            <div className="w-full xl:w-80 flex-shrink-0">
              <LiveAlertsSidebar logs={logs} isLive={isLive} onLogClick={setSelectedLog} />
            </div>
          </div>
        </div>
      </div>

      {selectedLog && (
        <PayloadInspectionModal log={selectedLog} onClose={() => setSelectedLog(null)} />
      )}

      <AuditLogExportModal isOpen={isExportModalOpen} onClose={() => setIsExportModalOpen(false)} filteredLogs={filteredLogs} />
    </div>
  );
}
