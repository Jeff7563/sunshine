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

// ==========================================
// Mock Data Generator
// ==========================================

const generateHash = () => Math.random().toString(16).substring(2, 10);

const modulesList = ['Finance', 'HR', 'Inventory', 'System', 'Authentication'];
const actionsList = ['Create', 'Update', 'Delete', 'Login', 'Export'];
const statusesList = ['สำเร็จ', 'ล้มเหลว', 'กำลังดำเนินการ', 'ลบข้อมูล'];
const usersList = ['admin_somchai', 'system_auto', 'hr_manager', 'finance_lead'];

const generateSingleLog = (isNew = false) => {
  const now = new Date();
  const date = isNew ? now : new Date(now.getFullYear(), now.getMonth(), now.getDate() - Math.floor(Math.random() * 7), Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
  
  const isError = Math.random() > 0.85;
  const isDelete = Math.random() > 0.85;

  let status = statusesList[0]; 
  if (isError) status = statusesList[1]; 
  else if (isDelete) status = statusesList[3]; 
  else if (Math.random() > 0.9) status = statusesList[2]; 

  const module = modulesList[Math.floor(Math.random() * modulesList.length)];
  const action = isDelete ? 'Delete' : actionsList[Math.floor(Math.random() * actionsList.length)];
  const targetObjId = `OBJ-${Math.floor(Math.random() * 1000)}`;
  
  let files = [];
  if (action === 'Create' || action === 'Update') {
    files = [{
      id: generateHash(), path: `api/v1/${(module || 'system').toLowerCase()}`, name: 'schema.json',
      stats: { added: Math.floor(Math.random() * 10) + 1, removed: Math.floor(Math.random() * 3) },
      diff: [
        { type: 'unchanged', l: 1, r: 1, text: '{' },
        { type: 'added', l: null, r: 2, text: `  "targetId": "${targetObjId}",` },
        { type: 'unchanged', l: 2, r: 3, text: '}' }
      ]
    }];
  } else {
    files = [{
      id: generateHash(), path: 'system/logs', name: 'event.json',
      stats: { added: 0, removed: 0 },
      diff: [
        { type: 'unchanged', l: 1, r: 1, text: `{ "event": "${action}" }` }
      ]
    }];
  }

  return {
    id: generateHash(), 
    timestamp: date.toISOString(),
    user: usersList[Math.floor(Math.random() * usersList.length)],
    ipAddress: `192.168.1.${Math.floor(Math.random() * 100) + 10}`,
    module: module,
    action: action,
    status: status,
    details: {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      endpoint: `/api/v1/${(module || 'system').toLowerCase()}/process`,
      files: files, 
      reason: isError ? 'Invalid credentials or permission denied.' : '-'
    }
  };
};

const generateInitialMockData = () => {
  return Array.from({ length: 65 }).map(() => generateSingleLog(false)).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).reverse();
};

// ==========================================
// Main App Component
// ==========================================

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>(() => generateInitialMockData());
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [filterModule, setFilterModule] = useState('All');
  
  const [exportStep, setExportStep] = useState<'idle' | 'configuring' | 'processing' | 'ready'>('idle');
  const [exportProgress, setExportProgress] = useState(0);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState('11 ก.พ. 2026 - 10 มี.ค. 2026');

  const [tempStartDate, setTempStartDate] = useState<Date | null>(new Date(2026, 1, 11)); 
  const [tempEndDate, setTempEndDate] = useState<Date | null>(new Date(2026, 2, 10)); 
  const [selectionStep, setSelectionStep] = useState('start'); 
  const [exportViewDate, setExportViewDate] = useState(new Date(2026, 1, 1));

  const [isLive, setIsLive] = useState(true);
  const [exportTab, setExportTab] = useState('system');
  const [exportPresentation, setExportPresentation] = useState('lifetime');
  const [exportGranularity, setExportGranularity] = useState('summarized');
  const [exportFilter, setExportFilter] = useState('time');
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

  const isLoading = false;

  useEffect(() => {
    let interval: any;
    if (isLive) {
      interval = setInterval(() => {
        const newLog = generateSingleLog(true);
        setLogs(prev => [newLog, ...prev]);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isLive]);

  const handleGenerateExport = () => {
    setExportStep('processing');
    setExportProgress(0);
    setShowDatePicker(false);
    
    const interval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setExportStep('ready');
          return 100;
        }
        return prev + Math.floor(Math.random() * 20) + 5;
      });
    }, 500);
  };

  const handleDownload = () => {
    // Generate CSV using the same logic as before to preserve functionality
    const headers = ['รหัสเหตุการณ์', 'เวลา', 'ผู้ใช้งาน', 'ไอพีแอดเดรส', 'โมดูล', 'การกระทำ', 'สถานะ'];
    const csvRows = [headers.join(',')];
    
    filteredLogs.forEach(log => {
      const row = [
        log.id,
        new Date(log.timestamp).toLocaleString('th-TH'),
        log.user,
        log.ipAddress,
        log.module,
        log.action,
        log.status
      ].map(v => `"${v}"`);
      csvRows.push(row.join(','));
    });

    const csvContent = "\uFEFF" + csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `audit_logs_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExportStep('idle');
    setExportProgress(0);
  };

  const formatShortDate = (date: Date) => {
    if (!date) return '';
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const handleDateClick = (year: number, month: number, day: number) => {
    const clickedDate = new Date(year, month, day);
    
    if (selectionStep === 'start' || !tempStartDate) {
      setTempStartDate(clickedDate);
      setTempEndDate(null);
      setSelectionStep('end');
    } else {
      if (clickedDate < tempStartDate) {
        setTempStartDate(clickedDate);
        setTempEndDate(null);
      } else {
        setTempEndDate(clickedDate);
        setSelectionStep('start'); 
      }
    }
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

  const applyPreset = (preset: string, isMain: boolean) => {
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

    if (isMain) {
      setMainTempStartDate(start);
      setMainTempEndDate(end);
      setMainViewDate(new Date(start.getFullYear(), start.getMonth(), 1));
      setMainSelectionStep('start');
    } else {
      setTempStartDate(start);
      setTempEndDate(end);
      setExportViewDate(new Date(start.getFullYear(), start.getMonth(), 1));
      setSelectionStep('start');
    }
  };

  const renderMonth = (viewDate: Date, isMain: boolean, isRight: boolean) => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth() + (isRight ? 1 : 0);
    const renderYear = month > 11 ? year + 1 : year;
    const renderMonth = month > 11 ? 0 : month;
    
    const daysInMonth = new Date(renderYear, renderMonth + 1, 0).getDate();
    const startDay = new Date(renderYear, renderMonth, 1).getDay();
    
    const startDate = isMain ? mainTempStartDate : tempStartDate;
    const endDate = isMain ? mainTempEndDate : tempEndDate;
    const clickHandler = isMain ? handleMainDateClick : handleDateClick;
    const monthNames = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
    
    return (
      <div className={`flex-1 ${isRight ? 'hidden sm:block' : ''}`}>
        <div className="flex justify-between items-center mb-4">
          {!isRight ? <ChevronLeft className="w-4 h-4 text-zinc-400 cursor-pointer hover:text-zinc-900" onClick={isMain ? () => setMainViewDate(new Date(mainViewDate.getFullYear(), mainViewDate.getMonth() - 1, 1)) : () => setExportViewDate(new Date(exportViewDate.getFullYear(), exportViewDate.getMonth() - 1, 1))} /> : <div className="w-4"></div>}
          <span className="text-sm font-medium">{monthNames[renderMonth]} {renderYear}</span>
          {isRight ? <ChevronRight className="w-4 h-4 text-zinc-400 cursor-pointer hover:text-zinc-900" onClick={isMain ? () => setMainViewDate(new Date(mainViewDate.getFullYear(), mainViewDate.getMonth() + 1, 1)) : () => setExportViewDate(new Date(exportViewDate.getFullYear(), exportViewDate.getMonth() + 1, 1))} /> : <div className="w-4"></div>}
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
            if (isStart || isEnd) bgClass = "bg-blue-600 text-white font-medium rounded shadow-sm";
            else if (isSelected) bgClass = "bg-blue-50 text-blue-700";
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
              <Typography variant="caption" weight="semibold" color="text-blue-600" className="uppercase tracking-wider">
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
                onClick={() => setExportStep('configuring')}
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors shadow-sm"
              >
                <Download className="w-4 h-4 mr-2" />
                ส่งออก CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="เหตุการณ์ทั้งหมด" value={isLoading ? '-' : stats.All} icon={BarChart3} colorClass={{ bg: 'bg-blue-100', text: 'text-blue-600', trendClass: 'bg-blue-50 text-blue-600 border-blue-200' }} trend={isLive ? 'อัปเดตอัตโนมัติ...' : 'ทั้งหมด'} />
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
                    className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap rounded-t-md ${isActive ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'}`}
                  >
                    {displayNames[tab]}
                    <span className={`inline-flex items-center justify-center px-1.5 py-0.5 text-xs rounded-full ${isActive ? 'bg-blue-100 text-blue-700' : 'bg-zinc-200 text-zinc-600'}`}>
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
                    className="w-full bg-zinc-50 border border-zinc-300 rounded-md pl-9 pr-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-sm"
                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="relative hidden sm:block">
                  <select 
                    className="appearance-none bg-zinc-50 border border-zinc-300 text-zinc-900 text-sm rounded-md pl-9 pr-8 py-2 focus:outline-none focus:border-blue-500 cursor-pointer shadow-sm"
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
                  <span className="hidden sm:inline-flex items-center text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-md border border-blue-200 shadow-sm animate-in fade-in zoom-in-95">
                    กรองตาม: {activeBarLabel}
                    <button onClick={() => setActiveBarLabel(null)} className="ml-1 text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-full p-0.5 transition-colors"><X className="w-3 h-3" /></button>
                  </span>
                )}
                <div 
                  className="w-full sm:w-64 bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-blue-400 shadow-sm transition-colors"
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
                        <label key={preset} className="flex items-center gap-2 p-2 hover:bg-zinc-200 rounded cursor-pointer text-sm" onClick={() => applyPreset(preset, true)}>
                          <input type="radio" name="mainDatePreset" className="accent-blue-600" />
                          <span className="text-zinc-700">{preset}</span>
                        </label>
                      ))}
                      <label className="flex items-center gap-2 p-2 bg-blue-50 rounded cursor-pointer text-sm border border-blue-200">
                        <input type="radio" name="mainDatePreset" defaultChecked className="accent-blue-600" />
                        <span className="text-blue-700 font-medium">กำหนดเอง</span>
                      </label>
                    </div>
                    
                    <div className="flex-1 p-4 bg-white flex flex-col">
                      <div className="flex gap-6 flex-1">
                        {renderMonth(mainViewDate, true, false)}
                        {renderMonth(mainViewDate, true, true)}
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
                            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 font-medium shadow-sm"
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
                  <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-blue-500" />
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
                      className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-zinc-50 transition-colors group cursor-pointer ${log.id.startsWith('new') ? 'animate-in fade-in slide-in-from-top-2 duration-500 bg-blue-50' : ''}`}
                      onClick={() => setSelectedLog(log)}
                    >
                      <div className="flex items-start gap-4">
                        {log.status === 'ล้มเหลว' ? (
                          <div className="mt-1 flex-shrink-0 text-rose-600 bg-rose-100 p-1.5 rounded-md border border-rose-200"><AlertTriangle className="w-4 h-4" /></div>
                        ) : log.status === 'สำเร็จ' ? (
                          <div className="mt-1 flex-shrink-0 text-emerald-600 bg-emerald-100 p-1.5 rounded-md border border-emerald-200"><Check className="w-4 h-4" /></div>
                        ) : (
                          <div className="mt-1 flex-shrink-0 text-blue-600 bg-blue-100 p-1.5 rounded-md border border-blue-200"><Activity className="w-4 h-4" /></div>
                        )}
                        
                        <div className="flex flex-col">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-semibold text-zinc-900 text-sm group-hover:text-blue-600 transition-colors">ทำการ {log.action} ในระบบ {log.module}</span>
                            <StatusBadge status={log.status} />
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                            <span className="font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">{log.id}</span>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <span className="w-4 h-4 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 inline-block"></span>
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

      {exportStep === 'configuring' && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-zinc-900/40 backdrop-blur-sm">
          {/* Keep export modal mostly exactly like export.txt but light theme */}
          <div className="bg-white border border-zinc-200 shadow-2xl rounded-lg w-full max-w-3xl flex flex-col relative z-10 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-zinc-200">
              <Typography variant="h3" weight="semibold">ส่งออกข้อมูลสถิติ (Export Data)</Typography>
              <button onClick={() => setExportStep('idle')} className="text-zinc-400 hover:text-zinc-600 transition-colors"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-5 space-y-6">
              
              <div className="flex border-b border-zinc-200">
                <button 
                  onClick={() => setExportTab('system')} 
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${exportTab === 'system' ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`}
                >
                  ประวัติระบบ (System Logs)
                </button>
                <button 
                  onClick={() => setExportTab('security')} 
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${exportTab === 'security' ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`}
                >
                  การแจ้งเตือนความปลอดภัย
                </button>
              </div>

              <div className="space-y-2">
                <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">โมดูลที่ต้องการ (Target Module)</Typography>
                <div className="w-full bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-blue-400 shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-zinc-100 rounded flex items-center justify-center"><Activity className="w-3 h-3 text-zinc-600" /></div>
                    <span>ทุกโมดูล (Finance, HR, System, Authentication)</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-zinc-400" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 relative">
                  <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">ช่วงเวลา (Date range)</Typography>
                  <div 
                    className="w-full bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-blue-400 shadow-sm"
                    onClick={() => setShowDatePicker(!showDatePicker)}
                  >
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-zinc-500" />
                      <span>{selectedDateRange}</span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-zinc-400" />
                  </div>

                  {showDatePicker && (
                    <div className="absolute top-full left-0 mt-2 bg-white border border-zinc-200 rounded-lg shadow-xl w-[600px] z-50 flex overflow-hidden">
                      <div className="w-40 border-r border-zinc-200 p-2 flex flex-col gap-1 bg-zinc-50">
                        {['วันนี้', 'เมื่อวาน', '7 วันล่าสุด', '30 วันล่าสุด', '90 วันล่าสุด', 'เดือนนี้', 'ไตรมาสนี้'].map((preset) => (
                          <label key={preset} className="flex items-center gap-2 p-2 hover:bg-zinc-200 rounded cursor-pointer text-sm" onClick={() => applyPreset(preset, false)}>
                            <input type="radio" name="datePreset" className="accent-blue-600" />
                            <span className="text-zinc-700">{preset}</span>
                          </label>
                        ))}
                        <label className="flex items-center gap-2 p-2 bg-blue-50 rounded cursor-pointer text-sm border border-blue-200">
                          <input type="radio" name="datePreset" defaultChecked className="accent-blue-600" />
                          <span className="text-blue-700 font-medium">กำหนดเอง</span>
                        </label>
                      </div>
                      
                      <div className="flex-1 p-4 bg-white flex flex-col">
                        <div className="flex gap-6 flex-1">
                          {renderMonth(exportViewDate, false, false)}
                          {renderMonth(exportViewDate, false, true)}
                        </div>
                        <div className="mt-4 pt-4 border-t border-zinc-200 flex justify-between items-center">
                          <span className="text-xs text-zinc-500">
                            {tempStartDate ? formatShortDate(tempStartDate) : 'วันเริ่มต้น'} - {tempEndDate ? formatShortDate(tempEndDate) : 'วันสิ้นสุด'}<br/>อ้างอิงตามเวลาท้องถิ่น
                          </span>
                          <div className="flex gap-2">
                            <button onClick={() => setShowDatePicker(false)} className="px-3 py-1.5 text-sm border border-zinc-300 rounded hover:bg-zinc-50 font-medium">ยกเลิก</button>
                            <button onClick={() => {
                                setSelectedDateRange(`${formatShortDate(tempStartDate!)} - ${formatShortDate(tempEndDate || tempStartDate!)}`);
                                setShowDatePicker(false);
                              }} 
                              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 font-medium shadow-sm"
                            >
                              อัปเดต
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">ประเภทข้อมูล</Typography>
                  <div className="w-full bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-blue-400 shadow-sm">
                    <span>ข้อมูลและเหตุการณ์ทั้งหมด</span>
                    <ChevronDown className="w-4 h-4 text-zinc-400" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-zinc-100">
                <div className="space-y-3">
                  <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">รูปแบบการนำเสนอ</Typography>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportPresentation('lifetime')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportPresentation === 'lifetime' ? 'border-blue-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">รวมทั้งหมด (Lifetime)</span>
                      <span className="text-xs text-zinc-500">ข้อมูลรวมทั้งหมดจนถึงปัจจุบัน</span>
                    </div>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportPresentation('daily')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportPresentation === 'daily' ? 'border-blue-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">รายวัน (Daily)</span>
                      <span className="text-xs text-zinc-500">แยกแผ่นสรุปข้อมูลตามวัน</span>
                    </div>
                  </label>
                </div>
                <div className="space-y-3">
                  <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">ความละเอียด</Typography>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportGranularity('detailed')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportGranularity === 'detailed' ? 'border-blue-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">เจาะลึก (Detailed)</span>
                      <span className="text-xs text-zinc-500">รวม Payload แบบเต็มและประวัติเชิงลึก</span>
                    </div>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportGranularity('summarized')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportGranularity === 'summarized' ? 'border-blue-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">สรุป (Summarized)</span>
                      <span className="text-xs text-zinc-500">เหมาะสำหรับการทำรายงานทั่วไป</span>
                    </div>
                  </label>
                </div>
                <div className="space-y-3">
                  <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">ตัวกรองพิเศษ</Typography>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportFilter('time')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportFilter === 'time' ? 'border-blue-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">ตามเวลาเกิดเหตุ</span>
                      <span className="text-xs text-zinc-500">คัดกรองจากวันที่สร้าง Log</span>
                    </div>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportFilter('security')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportFilter === 'security' ? 'border-blue-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">เฉพาะความเสี่ยง</span>
                      <span className="text-xs text-zinc-500">กรองเอาเฉพาะ Log แจ้งเตือนเท่านั้น</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-4 border-t border-zinc-200 bg-zinc-50 rounded-b-lg">
              <button onClick={() => setExportStep('idle')} className="px-4 py-2 text-sm font-medium bg-white border border-zinc-300 rounded-md hover:bg-zinc-50 transition-colors shadow-sm">
                ยกเลิก
              </button>
              <button onClick={handleGenerateExport} className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm">
                สร้างเอกสาร (Generate)
              </button>
            </div>
          </div>
        </div>
      )}

      {(exportStep === 'processing' || exportStep === 'ready') && (
        <div className="fixed bottom-6 right-6 z-[9999] bg-white border border-zinc-200 shadow-2xl rounded-lg w-80 p-5 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="flex items-start justify-between mb-2">
            <Typography variant="h3" weight="semibold" color="text-zinc-900">
              {exportStep === 'ready' ? 'ข้อมูลพร้อมให้ดาวน์โหลด' : 'กำลังเตรียมข้อมูล...'}
            </Typography>
            <button onClick={() => setExportStep('idle')} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button>
          </div>
          
          <Typography variant="body" color="text-zinc-500" className="block mb-4 text-xs leading-relaxed">
            {exportStep === 'ready' 
              ? 'ระบบประมวลผลข้อมูลการตรวจสอบของคุณเสร็จสิ้นแล้ว สามารถกดดาวน์โหลดไฟล์ CSV ไปยังเครื่องของคุณได้ทันที'
              : 'ระบบกำลังดึงข้อมูลและสร้างไฟล์ CSV ตามเงื่อนไขของคุณ อาจใช้เวลาสักครู่ขึ้นอยู่กับปริมาณข้อมูล กรุณารอจนกว่ากระบวนการจะเสร็จสิ้น'}
          </Typography>

          <div className="bg-zinc-50 p-3 rounded border border-zinc-200 mb-4">
            <div className="flex items-center gap-2 mb-1">
              <FileCode2 className="w-3.5 h-3.5 text-blue-600" />
              <Typography variant="caption" weight="medium" color="text-zinc-700">Audit Logs • {selectedDateRange}</Typography>
            </div>
            <div className="flex items-center justify-between text-zinc-500 text-[11px]">
              <span>สร้างเมื่อ {new Date().toLocaleDateString('th-TH')}</span>
              <span className="font-mono text-blue-600 font-semibold">{exportProgress}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full bg-zinc-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 transition-all duration-300 ease-out relative" style={{ width: `${exportProgress}%` }}>
                {exportStep === 'processing' && <div className="absolute inset-0 bg-white/20 animate-pulse"></div>}
              </div>
            </div>
          </div>

          <button 
            disabled={exportStep === 'processing'} onClick={handleDownload}
            className={`w-full py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2
              ${exportStep === 'ready' ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm' : 'bg-zinc-100 text-zinc-400 cursor-not-allowed border border-zinc-200'}`}
          >
            {exportStep === 'processing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {exportStep === 'ready' ? 'ดาวน์โหลดไฟล์ (Download)' : 'กำลังประมวลผล...'}
          </button>
        </div>
      )}

    </div>
  );
}
