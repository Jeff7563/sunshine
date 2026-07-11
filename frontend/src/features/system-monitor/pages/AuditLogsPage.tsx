import { useState, useMemo, useEffect } from 'react';
import {
  BarChart3, Play, Activity, Download, Search, ChevronDown, ChevronLeft, ChevronRight,
  FileCode2, X, Filter, Loader2, PlusCircle, RefreshCw, Trash2, AlertTriangle,
  ShieldCheck, Clock, PenLine, CalendarDays,
  ListTree, FolderOpen, FileText, MoreVertical, Copy, PanelLeft,
  ChevronsUpDown, FoldVertical, Settings2, CheckSquare, Square,
  List, GitCommit,
} from 'lucide-react';
import { useActionLogs } from '@/regionAPI/audit/audit_action_log/hook';
import type { AuditFieldChange } from '@/regionAPI/audit/audit_action_log/types';

// ─── Shared helpers ──────────────────────────────────────────────────────────
const MONTH_SHORT = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const MONTH_FULL  = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const fmtDate = (d: Date) => `${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
const timeAgo = (s: string) => {
  const diff = Math.floor((Date.now() - new Date(s).getTime()) / 1000);
  if (diff < 60) return 'เมื่อสักครู่';
  if (diff < 3600) return `${Math.floor(diff / 60)} นาทีที่แล้ว`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} ชั่วโมงที่แล้ว`;
  return `${Math.floor(diff / 86400)} วันที่แล้ว`;
};

// ─── DateRangePanel (shared) ───────────────────────────────────────────────────
// dropdown เลือกช่วงวันที่ ใช้ร่วมกันทั้งตัวกรองหน้าหลักและ modal ส่งออก
// จัดการ draft state (tStart/tEnd/viewDate) ในตัวเอง แล้วคืนค่าผ่าน onApply
const RANGE_PRESETS = ['วันนี้','เมื่อวาน','7 วันล่าสุด','30 วันล่าสุด','90 วันล่าสุด','เดือนนี้','ไตรมาสนี้'];

const presetRange = (p: string): [Date, Date] => {
  const t = new Date(); t.setHours(0,0,0,0);
  let s = new Date(t), e = new Date(t);
  if(p==='เมื่อวาน'){s.setDate(t.getDate()-1);e.setDate(t.getDate()-1);}
  else if(p==='7 วันล่าสุด') s.setDate(t.getDate()-6);
  else if(p==='30 วันล่าสุด') s.setDate(t.getDate()-29);
  else if(p==='90 วันล่าสุด') s.setDate(t.getDate()-89);
  else if(p==='เดือนนี้'){s=new Date(t.getFullYear(),t.getMonth(),1);e=new Date(t.getFullYear(),t.getMonth()+1,0);}
  else if(p==='ไตรมาสนี้'){const q=Math.floor(t.getMonth()/3);s=new Date(t.getFullYear(),q*3,1);e=new Date(t.getFullYear(),(q+1)*3,0);}
  return [s, e];
};

interface DateRangePanelProps {
  initialStart: Date | null;
  initialEnd: Date | null;
  radioName: string;
  panelClassName: string;      // ตำแหน่ง + ความกว้าง เช่น 'right-0 w-[320px] sm:w-[600px]'
  sidebarClassName?: string;   // 'flex' | 'hidden sm:flex'
  onApply: (start: Date, end: Date) => void;
  onCancel: () => void;
}

const DateRangePanel = ({ initialStart, initialEnd, radioName, panelClassName, sidebarClassName='flex', onApply, onCancel }: DateRangePanelProps) => {
  const [tStart, setTStart] = useState<Date|null>(initialStart);
  const [tEnd, setTEnd] = useState<Date|null>(initialEnd);
  const [step, setStep] = useState('start');
  const [viewDate, setViewDate] = useState(()=>{ const d=initialStart ?? new Date(); return new Date(d.getFullYear(),d.getMonth(),1); });

  const clickDay = (yr:number,mo:number,d:number) => {
    const c=new Date(yr,mo,d);
    if(step==='start'||!tStart){setTStart(c);setTEnd(null);setStep('end');}
    else{if(c<tStart){setTStart(c);setTEnd(null);}else{setTEnd(c);setStep('start');}}
  };
  const applyPreset = (p:string) => { const [s,e]=presetRange(p); setTStart(s);setTEnd(e);setViewDate(new Date(s.getFullYear(),s.getMonth(),1));setStep('start'); };
  const renderMonth = (vd:Date,isR:boolean) => {
    const rawM=vd.getMonth()+(isR?1:0),yr=rawM>11?vd.getFullYear()+1:vd.getFullYear(),mo=rawM>11?0:rawM;
    const dim=new Date(yr,mo+1,0).getDate(),sd=new Date(yr,mo,1).getDay();
    return (
      <div className={`flex-1 ${isR?'hidden sm:block':''}`}>
        <div className="flex justify-between items-center mb-4">
          {!isR?<ChevronLeft className="w-4 h-4 text-zinc-400 cursor-pointer" onClick={()=>setViewDate(new Date(vd.getFullYear(),vd.getMonth()-1,1))}/>:<div className="w-4"/>}
          <span className="text-sm font-medium">{MONTH_FULL[mo]} {yr}</span>
          {isR?<ChevronRight className="w-4 h-4 text-zinc-400 cursor-pointer" onClick={()=>setViewDate(new Date(vd.getFullYear(),vd.getMonth()+1,1))}/>:<div className="w-4"/>}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2 text-zinc-500"><span>อา</span><span>จ</span><span>อ</span><span>พ</span><span>พฤ</span><span>ศ</span><span>ส</span></div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {Array.from({length:sd},(_,i)=><div key={`e${i}`}/>)}
          {Array.from({length:dim},(_,i)=>i+1).map(day=>{
            const cur=new Date(yr,mo,day);
            let isSel=false,isS=false,isE=false;
            if(tStart&&tEnd){isSel=cur>=tStart&&cur<=tEnd;isS=cur.getTime()===tStart.getTime();isE=cur.getTime()===tEnd.getTime();}
            else if(tStart){isSel=isS=isE=cur.getTime()===tStart.getTime();}
            const cls=(isS||isE)?'bg-primary-600 text-white font-medium rounded shadow-sm':isSel?'bg-primary-50 text-primary-700':'text-zinc-700 hover:bg-zinc-100 cursor-pointer rounded';
            return <div key={day} className={`py-1 ${cls}`} onClick={()=>clickDay(yr,mo,day)}>{day}</div>;
          })}
        </div>
      </div>
    );
  };

  return (
    <div className={`absolute top-full mt-2 bg-white border border-zinc-200 rounded-lg shadow-xl z-50 flex overflow-hidden ${panelClassName}`}>
      <div className={`w-40 border-r border-zinc-200 p-2 ${sidebarClassName} flex-col gap-1 bg-zinc-50`}>
        {RANGE_PRESETS.map(p=><label key={p} className="flex items-center gap-2 p-2 hover:bg-zinc-200 rounded cursor-pointer text-sm" onClick={()=>applyPreset(p)}><input type="radio" name={radioName} className="accent-blue-600"/><span className="text-zinc-700">{p}</span></label>)}
        <label className="flex items-center gap-2 p-2 bg-primary-50 rounded cursor-pointer text-sm border border-primary-200"><input type="radio" name={radioName} defaultChecked className="accent-blue-600"/><span className="text-primary-700 font-medium">กำหนดเอง</span></label>
      </div>
      <div className="flex-1 p-4 bg-white flex flex-col">
        <div className="flex gap-6 flex-1">{renderMonth(viewDate,false)}{renderMonth(viewDate,true)}</div>
        <div className="mt-4 pt-4 border-t border-zinc-200 flex justify-between items-center">
          <span className="text-xs text-zinc-500 hidden sm:block">{tStart?fmtDate(tStart):'วันเริ่มต้น'} - {tEnd?fmtDate(tEnd):'วันสิ้นสุด'}</span>
          <div className="flex gap-2 w-full sm:w-auto justify-end">
            <button onClick={onCancel} className="px-3 py-1.5 text-sm border border-zinc-300 rounded hover:bg-zinc-50 font-medium">ยกเลิก</button>
            <button onClick={()=>{ if(tStart) onApply(tStart, tEnd||tStart); }} className="px-3 py-1.5 text-sm bg-primary-600 text-white rounded hover:bg-primary-700 font-medium shadow-sm">อัปเดต</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Typography ───────────────────────────────────────────────────────────────
const Typo = ({ v = 'body', w = 'regular', color = 'text-zinc-900', className = '', children }: any) => {
  const vs: any = { h1:'text-2xl sm:text-3xl', h2:'text-lg sm:text-xl', h3:'text-base font-semibold', body:'text-sm', caption:'text-xs', mono:'font-mono text-xs' };
  const ws: any = { regular:'font-normal', medium:'font-medium', semibold:'font-semibold', bold:'font-bold' };
  return <span className={`font-sans antialiased tracking-tight ${vs[v]} ${ws[w]} ${color} ${className}`}>{children}</span>;
};

// ─── StatusBadge ──────────────────────────────────────────────────────────────
const BADGE_CFG: Record<string, { bg: string; text: string; border: string; icon: any }> = {
  CREATE: { bg:'bg-emerald-100', text:'text-emerald-700', border:'border-emerald-200', icon:<PlusCircle className="w-3 h-3 mr-1"/> },
  UPDATE: { bg:'bg-blue-100',    text:'text-blue-700',    border:'border-blue-200',    icon:<RefreshCw  className="w-3 h-3 mr-1"/> },
  DELETE: { bg:'bg-rose-100',    text:'text-rose-700',    border:'border-rose-200',    icon:<Trash2     className="w-3 h-3 mr-1"/> },
};
const StatusBadge = ({ status }: { status: string }) => {
  const c = BADGE_CFG[status?.toUpperCase()] ?? { bg:'bg-zinc-100', text:'text-zinc-700', border:'border-zinc-300', icon:<Activity className="w-3 h-3 mr-1"/> };
  return <div className={`inline-flex items-center px-2 py-0.5 rounded-full border ${c.bg} ${c.text} ${c.border}`}>{c.icon}<Typo v="caption" w="medium" color={c.text}>{status}</Typo></div>;
};

// ─── StatCard ─────────────────────────────────────────────────────────────────
const StatCard = ({ title, value, icon: Icon, trend, colorClass, gradientClass }: any) => (
  <div className={`p-6 rounded-2xl border border-zinc-200/80 bg-gradient-to-br ${gradientClass ?? 'from-white to-zinc-50/50'} flex flex-col justify-between hover:border-zinc-300/80 hover:-translate-y-1 hover:shadow-md transition-all duration-300 shadow-sm relative overflow-hidden group`}>
    <div className={`absolute -right-6 -bottom-6 w-20 h-20 rounded-full opacity-5 group-hover:opacity-10 transition-opacity blur-xl ${colorClass.text}`} />
    
    <div className="flex justify-between items-start mb-5">
      <div className={`p-2.5 rounded-xl ${colorClass.bg} shadow-inner transition-transform group-hover:scale-105 duration-300`}><Icon className={`w-5 h-5 ${colorClass.text}`} /></div>
      {trend && <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${colorClass.trendClass ?? 'bg-zinc-50 text-zinc-400 border-zinc-200'}`}>{trend}</span>}
    </div>
    <div>
      <Typo v="h1" w="bold" className="block mb-1.5 text-zinc-800 tracking-tight">{value}</Typo>
      <Typo v="body" w="medium" color="text-zinc-500">{title}</Typo>
    </div>
  </div>
);

// ─── ActivityTrendChart ───────────────────────────────────────────────────────
const ActivityTrendChart = ({ timeframe, setTimeframe, activeBarLabel, onBarClick, logs = [] }: any) => {
  const [startIndex, setStartIndex] = useState(0);
  const chartData = useMemo(() => {
    const now = new Date();
    if (timeframe === 'hour') {
      const counts = Array(24).fill(0);
      const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      logs.forEach((l: any) => { const d = new Date(l.timestamp); if (new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()===todayMs) counts[d.getHours()]++; });
      const max = Math.max(...counts, 1);
      return { bars: counts.map((c: number) => Math.round((c/max)*100)), labels: Array.from({length:24},(_,i)=>`${i.toString().padStart(2,'0')}:00`), peak:`${Math.max(...counts)} เหตุการณ์วันนี้`, counts };
    } else if (timeframe === 'day') {
      const counts = Array(31).fill(0);
      const todayMs = new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
      logs.forEach((l: any) => { const d=new Date(l.timestamp); const diff=Math.round((todayMs-new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime())/86400000); if(diff>=0&&diff<31) counts[30-diff]++; });
      const max=Math.max(...counts,1);
      const labels=Array.from({length:31},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()-(30-i));return `วันที่ ${d.getDate()}`;});
      return {bars:counts.map((c:number)=>Math.round((c/max)*100)),labels,peak:`${Math.max(...counts)} เหตุการณ์/วัน`,counts};
    } else if (timeframe === 'month') {
      const counts=Array(12).fill(0);
      const [yr,mo]=[now.getFullYear(),now.getMonth()];
      logs.forEach((l:any)=>{const d=new Date(l.timestamp);const diff=(yr*12+mo)-(d.getFullYear()*12+d.getMonth());if(diff>=0&&diff<12)counts[11-diff]++;});
      const max=Math.max(...counts,1);
      const labels=Array.from({length:12},(_,i)=>MONTH_SHORT[(mo-11+i+12)%12]);
      return {bars:counts.map((c:number)=>Math.round((c/max)*100)),labels,peak:`${Math.max(...counts)} เหตุการณ์/เดือน`,counts};
    } else {
      const counts=Array(7).fill(0);
      const todayMs=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
      logs.forEach((l:any)=>{const d=new Date(l.timestamp);const diff=Math.round((todayMs-new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime())/86400000);if(diff>=0&&diff<7)counts[6-diff]++;});
      const max=Math.max(...counts,1);
      return {bars:counts.map((c:number)=>Math.round((c/max)*100)),labels:['6 วันก่อน','5 วันก่อน','4 วันก่อน','3 วันก่อน','2 วันก่อน','เมื่อวาน','วันนี้ (Live)'],peak:`${counts[6]} เหตุการณ์วันนี้`,counts};
    }
  }, [timeframe, logs]);

  useEffect(() => { setStartIndex(Math.max(0, chartData.bars.length-10)); }, [timeframe, chartData.bars.length]);
  const maxV=10, visible=chartData.bars.slice(startIndex,startIndex+maxV), visLabels=chartData.labels.slice(startIndex,startIndex+maxV);

  return (
    <div className="bg-zinc-50 border-b border-zinc-200 px-4 pt-4 pb-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
        <div className="flex items-center gap-2">
          <Typo v="caption" w="semibold" color="text-zinc-500" className="uppercase tracking-wider">ปริมาณกิจกรรม</Typo>
          <span className="text-[10px] text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full font-semibold border border-primary-200">สูงสุด: {chartData.peak}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-zinc-500 font-medium">ข้อมูล ณ {new Date().toLocaleDateString('th-TH',{year:'numeric',month:'long',day:'numeric'})}</span>
          <div className="flex bg-white p-0.5 rounded-md border border-zinc-200 shadow-sm">
            {[['realtime','Real-time'],['hour','ชม.'],['day','วัน'],['month','เดือน']].map(([t,label],i)=>(
              <span key={t}>
                {i===1&&<div className="w-px h-4 bg-zinc-200 mx-1"/>}
                <button onClick={()=>setTimeframe(t)} className={`px-2.5 py-1 text-[11px] font-medium rounded transition-all ${timeframe===t?(t==='realtime'?'bg-emerald-100 text-emerald-700 border border-emerald-200/50 shadow-sm':'bg-zinc-100 text-zinc-900 border border-zinc-200/50 shadow-sm'):'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'}`}>{label}</button>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="relative flex items-center px-6 pb-2">
        {startIndex>0&&<button onClick={()=>setStartIndex(p=>Math.max(0,p-maxV))} className="absolute left-0 z-10 p-1 bg-white border border-zinc-200 rounded-full shadow-sm hover:bg-zinc-50 text-zinc-500"><ChevronLeft className="w-4 h-4"/></button>}
        <div className="flex-1 flex items-end gap-1">
          {visible.map((h:number,i:number)=>{
            const ai=startIndex+i;
            return (
              <div key={ai} className="flex-1 flex flex-col items-center gap-2">
                <div className="h-16 w-full flex items-end justify-center relative group cursor-pointer">
                  <div onClick={()=>visLabels[i]&&onBarClick?.(visLabels[i])} className={`w-full hover:bg-primary-400 transition-all duration-500 rounded-t-sm ${activeBarLabel===visLabels[i]?'bg-primary-600':timeframe==='realtime'&&ai===6?'bg-emerald-400':'bg-primary-100'}`} style={{height:`${h}%`}}>
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-[10px] px-2 py-1 rounded pointer-events-none whitespace-nowrap z-10 shadow-md">{chartData.counts[ai]??0} เหตุการณ์</div>
                    {timeframe==='realtime'&&ai===6&&activeBarLabel!==visLabels[i]&&<div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"/>}
                  </div>
                </div>
                <span className="text-zinc-500 text-[10px] font-mono whitespace-nowrap font-medium">{visLabels[i]}</span>
              </div>
            );
          })}
        </div>
        {startIndex+maxV<chartData.bars.length&&<button onClick={()=>setStartIndex(p=>Math.min(chartData.bars.length-maxV,p+maxV))} className="absolute right-0 z-10 p-1 bg-white border border-zinc-200 rounded-full shadow-sm hover:bg-zinc-50 text-zinc-500"><ChevronRight className="w-4 h-4"/></button>}
      </div>
    </div>
  );
};

// ─── LiveAlertsSidebar ────────────────────────────────────────────────────────
const LiveAlertsSidebar = ({ logs, onLogClick }: { logs: any[]; onLogClick?: (l: any) => void }) => {
  const recent = logs.slice(0, 100);
  const delCount = recent.filter((l:any) => l.action === 'DELETE').length;
  const [hs, hc, hb, HI, hm] = delCount > 15
    ? ['Critical','text-rose-600','bg-rose-100',AlertTriangle,'พบการลบข้อมูลจำนวนมากผิดปกติ']
    : delCount > 5
    ? ['Warning','text-amber-600','bg-amber-100',AlertTriangle,'พบการลบข้อมูลบ้าง']
    : ['Healthy','text-emerald-600','bg-emerald-100',ShieldCheck,'ระบบทำงานปกติ'];
  const alerts = useMemo(() => logs.filter((l:any) => l.action==='DELETE').slice(0,15), [logs]);
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="bg-white rounded-lg border border-zinc-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-zinc-900">สถานะระบบปัจจุบัน</h3>
          <span className="flex h-2.5 w-2.5 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"/><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"/></span>
        </div>
        <div className={`flex items-center gap-4 p-4 rounded-lg ${hb}`}>
          <div className={`p-2 rounded-full bg-white ${hc} shadow-sm`}><HI className="w-6 h-6"/></div>
          <div><div className={`text-lg font-bold ${hc}`}>{hs}</div><div className={`text-sm ${hc} opacity-80`}>{hm}</div></div>
        </div>
        <div className="mt-4 flex justify-between items-center text-sm border-t border-zinc-100 pt-4">
          <span className="text-zinc-500">การลบข้อมูล (ล่าสุด 100 รายการ)</span>
          <span className="font-semibold text-zinc-800">{delCount} ครั้ง</span>
        </div>
      </div>
      <div className="bg-white rounded-lg border border-zinc-200 shadow-sm flex flex-col overflow-hidden h-[500px]">
        <div className="p-4 border-b border-zinc-200 bg-zinc-50 flex items-center justify-between">
          <div className="flex items-center gap-2"><Activity className="w-4 h-4 text-rose-500"/><h3 className="font-semibold text-zinc-900">การลบข้อมูลล่าสุด</h3></div>
          <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2 py-0.5 rounded-full">{alerts.length}</span>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
          {alerts.length===0 ? <div className="text-center text-zinc-500 py-10 text-sm">ไม่มีการลบข้อมูล</div> : (
            <div className="space-y-2">
              {alerts.map((log:any) => (
                <div key={log.id} className="p-3 rounded-md bg-white border border-zinc-100 hover:bg-zinc-50 hover:border-zinc-300 transition-colors cursor-pointer group" onClick={()=>onLogClick?.(log)}>
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex-shrink-0 p-1.5 rounded-md bg-rose-100 text-rose-600 border border-rose-200"><Trash2 className="w-3.5 h-3.5"/></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <p className="text-sm font-medium text-zinc-900 truncate pr-2 group-hover:text-primary-600">DELETE · {log.module}</p>
                        <span className="flex-shrink-0 text-[10px] text-zinc-400 flex items-center gap-1"><Clock className="w-3 h-3"/>{timeAgo(log.timestamp)}</span>
                      </div>
                      <p className="text-xs text-zinc-500 truncate mt-0.5">โดย: <span className="text-zinc-700 font-medium">{log.user}</span></p>
                      {log.details?.reason&&<p className="text-xs text-rose-600 mt-1.5 bg-rose-50 p-1.5 rounded line-clamp-2">{log.details.reason}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="bg-white rounded-lg border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-200 bg-zinc-50 flex items-center gap-2"><PenLine className="w-4 h-4 text-blue-500"/><h3 className="font-semibold text-zinc-900">สรุปกิจกรรม</h3></div>
        <div className="p-4 space-y-3">
          {(['CREATE','UPDATE','DELETE'] as const).map(a=>{
            const cnt=logs.filter((l:any)=>l.action===a).length;
            const cl=a==='CREATE'?'text-emerald-600 bg-emerald-50':a==='DELETE'?'text-rose-600 bg-rose-50':'text-blue-600 bg-blue-50';
            return <div key={a} className="flex justify-between items-center text-sm"><span className={`px-2 py-0.5 rounded text-xs font-bold ${cl}`}>{a}</span><span className="font-semibold text-zinc-800">{cnt} รายการ</span></div>;
          })}
        </div>
      </div>
    </div>
  );
};

// ─── PayloadInspectionModal ───────────────────────────────────────────────────
const PayloadInspectionModal = ({ log, onClose }: any) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string,boolean>>({});
  const [showPref, setShowPref] = useState(false);
  const [viewMode, setViewMode] = useState<'inline'|'side-by-side'>('inline');
  const [showWS, setShowWS] = useState(true);
  const [oneFile, setOneFile] = useState(false);
  const [activeFile, setActiveFile] = useState<string|null>(null);
  const [toast, setToast] = useState<string|null>(null);
  const showToast = (m:string) => { setToast(m); setTimeout(()=>setToast(null),3000); };
  const totalFiles = log.details?.files?.length||0;
  const totalAdded = log.details?.files?.reduce((a:number,f:any)=>a+f.stats.added,0)||0;
  const totalRemoved = log.details?.files?.reduce((a:number,f:any)=>a+f.stats.removed,0)||0;
  const filteredFiles = useMemo(()=>{
    if(!log.details?.files) return [];
    if(!search) return log.details.files;
    return log.details.files.filter((f:any)=>f.name.toLowerCase().includes(search.toLowerCase())||f.path.toLowerCase().includes(search.toLowerCase()));
  },[log,search]);
  const grouped = useMemo(()=>filteredFiles.reduce((a:any,f:any)=>{ a[f.path]=a[f.path]||[]; a[f.path].push(f); return a; },{}),[filteredFiles]);
  const scrollTo = (id:string) => { setActiveFile(id); setCollapsed(p=>({...p,[id]:false})); if(!oneFile){const el=document.getElementById(`diff-${id}`);el?.scrollIntoView({behavior:'smooth',block:'start'});} };
  const toggleAll = (col:boolean) => { const s:Record<string,boolean>={}; filteredFiles.forEach((f:any)=>s[f.id]=col); setCollapsed(s); showToast(col?'ยุบไฟล์ทั้งหมดแล้ว':'ขยายไฟล์ทั้งหมดแล้ว'); };
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-zinc-900/40 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose}/>
      <div className="bg-white border border-zinc-200 shadow-2xl rounded-lg w-full max-w-6xl h-[90vh] flex flex-col relative z-10 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-zinc-200 bg-zinc-50">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Typo v="h2" w="semibold">ตรวจสอบข้อมูล (Payload inspection)</Typo>
              <span className="font-mono text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded text-xs border border-primary-200">{log.id}</span>
            </div>
            <Typo v="caption" color="text-zinc-500" className="mt-1">ดำเนินการโดย <strong className="text-zinc-900">{log.user}</strong> เมื่อ {new Date(log.timestamp).toLocaleString('th-TH')}</Typo>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 p-1.5 rounded"><X className="w-5 h-5"/></button>
        </div>
        <div className="px-4 py-3 border-b border-zinc-200 flex flex-wrap gap-x-8 gap-y-3 text-sm bg-white">
          <div className="flex flex-col gap-1"><span className="text-zinc-500 text-xs uppercase tracking-wider">โมดูล</span><span className="font-semibold text-zinc-900">{log.module}</span></div>
          <div className="flex flex-col gap-1"><span className="text-zinc-500 text-xs uppercase tracking-wider">การกระทำ</span><StatusBadge status={log.action}/></div>
          {log.details?.ref_no&&<div className="flex flex-col gap-1"><span className="text-zinc-500 text-xs uppercase tracking-wider">เลขที่อ้างอิง</span><span className="font-mono text-xs text-zinc-900">{log.details.ref_no}</span></div>}
        </div>
        <div className="flex flex-1 overflow-hidden bg-zinc-50">
          {sidebarOpen&&(
            <div className="w-72 border-r border-zinc-200 flex flex-col bg-white flex-shrink-0">
              <div className="p-3 border-b border-zinc-200 flex items-center justify-between">
                <Typo v="h3" className="flex items-center gap-2">ไฟล์ <span className="bg-zinc-100 text-zinc-700 text-xs px-2 py-0.5 rounded-full">{filteredFiles.length}</span></Typo>
                <button onClick={()=>toggleAll(false)} className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded"><ListTree className="w-4 h-4"/></button>
              </div>
              <div className="p-2 border-b border-zinc-200">
                <div className="relative"><Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400"/>
                <input type="text" placeholder="ค้นหา..." className="w-full bg-zinc-50 border border-zinc-200 rounded-md pl-8 pr-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" value={search} onChange={e=>setSearch(e.target.value)}/></div>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                {Object.entries(grouped).map(([path,files]:any)=>(
                  <div key={path} className="mb-2">
                    <div className="flex items-center gap-1.5 px-2 py-1 text-zinc-700 hover:bg-zinc-100 cursor-pointer rounded"><FolderOpen className="w-3.5 h-3.5 text-zinc-400"/><Typo v="caption" w="medium" className="truncate flex-1">{path}</Typo></div>
                    <div className="pl-3 mt-0.5 space-y-0.5">
                      {files.map((f:any)=>(
                        <div key={f.id} onClick={()=>scrollTo(f.id)} className="flex items-center justify-between px-2 py-1.5 hover:bg-zinc-100 cursor-pointer rounded">
                          <div className={`flex items-center gap-1.5 overflow-hidden ${activeFile===f.id?'font-semibold text-primary-700':''}`}>
                            <FileText className={`w-3.5 h-3.5 flex-shrink-0 ${activeFile===f.id?'text-primary-600':'text-primary-500'}`}/>
                            <Typo v="caption" className="truncate">{f.name}</Typo>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono flex-shrink-0">
                            {f.stats.added>0&&<span className="text-emerald-600">+{f.stats.added}</span>}
                            {f.stats.removed>0&&<span className="text-rose-600">-{f.stats.removed}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex-1 flex flex-col overflow-hidden bg-white">
            <div className="bg-zinc-50 border-b border-zinc-200 px-4 py-2.5 flex items-center justify-between flex-shrink-0">
              <button onClick={()=>setSidebarOpen(!sidebarOpen)} className={`p-1.5 rounded transition-colors ${sidebarOpen?'bg-zinc-200 text-zinc-900':'text-zinc-500 hover:bg-zinc-200'}`}><PanelLeft className="w-4 h-4"/></button>
              <div className="flex items-center gap-4 relative">
                <div className="flex items-center gap-2 text-[13px] font-medium text-zinc-700">
                  <FileText className="w-4 h-4 text-zinc-400"/>{totalFiles} ไฟล์
                  <span className="text-emerald-600 font-mono ml-1">+{totalAdded}</span><span className="text-rose-600 font-mono">-{totalRemoved}</span>
                </div>
                <div className="h-4 w-px bg-zinc-200"/>
                <div className="flex items-center gap-1">
                  <button onClick={()=>toggleAll(false)} className="p-1.5 text-zinc-500 hover:bg-zinc-200 rounded"><ChevronsUpDown className="w-4 h-4"/></button>
                  <button onClick={()=>toggleAll(true)} className="p-1.5 text-zinc-500 hover:bg-zinc-200 rounded"><FoldVertical className="w-4 h-4"/></button>
                  <button onClick={()=>setShowPref(!showPref)} className={`p-1.5 rounded flex items-center gap-1 ${showPref?'bg-zinc-200 text-zinc-900':'text-zinc-500 hover:bg-zinc-200'}`}><Settings2 className="w-4 h-4"/><ChevronDown className="w-3 h-3"/></button>
                </div>
                {showPref&&(
                  <div className="absolute top-full right-0 mt-2 bg-zinc-800 text-zinc-200 border border-zinc-700 rounded-md shadow-2xl w-64 z-50 overflow-hidden text-sm">
                    <div className="p-3 border-b border-zinc-700 text-xs font-semibold text-zinc-400 uppercase">Compare changes</div>
                    <div className="p-2 flex flex-col gap-1">
                      <button onClick={()=>setViewMode('side-by-side')} className="flex items-center justify-between w-full px-3 py-1.5 text-left rounded hover:bg-primary-600 hover:text-white">Side-by-side {viewMode==='side-by-side'&&<div className="w-1.5 h-1.5 bg-current rounded-full"/>}</button>
                      <button onClick={()=>setViewMode('inline')} className={`flex items-center justify-between w-full px-3 py-1.5 text-left rounded ${viewMode==='inline'?'bg-primary-600/20 text-primary-400 border border-primary-500/50':'hover:bg-zinc-700'}`}>Inline {viewMode==='inline'&&<div className="w-1.5 h-1.5 bg-current rounded-full"/>}</button>
                    </div>
                    <div className="p-2 border-t border-zinc-700 flex flex-col gap-1">
                      <label className="flex items-center gap-2 px-2 py-1.5 hover:bg-zinc-700 rounded cursor-pointer" onClick={()=>setShowWS(!showWS)}>{showWS?<CheckSquare className="w-4 h-4 text-primary-400"/>:<Square className="w-4 h-4 text-zinc-500"/>} Show whitespace</label>
                      <label className="flex items-center gap-2 px-2 py-1.5 hover:bg-zinc-700 rounded cursor-pointer" onClick={()=>setOneFile(!oneFile)}>{oneFile?<CheckSquare className="w-4 h-4 text-primary-400"/>:<Square className="w-4 h-4 text-zinc-500"/>} Show one file at a time</label>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
              {log.details?.reason&&<div className="p-3 bg-rose-50 border border-rose-200 rounded flex items-start gap-3"><AlertTriangle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0"/><Typo v="body" color="text-rose-700"><strong>สาเหตุ:</strong> {log.details.reason}</Typo></div>}
              {(oneFile&&activeFile?filteredFiles.filter((f:any)=>f.id===activeFile):filteredFiles).map((file:any)=>{
                const isCol=collapsed[file.id]||false;
                return (
                  <div key={file.id} id={`diff-${file.id}`} className="border border-zinc-200 rounded-md overflow-hidden bg-white scroll-mt-4">
                    <div className="bg-zinc-50 border-b border-zinc-200 px-3 py-2 flex items-center justify-between sticky top-0 z-10 cursor-pointer hover:bg-zinc-100" onClick={()=>setCollapsed(p=>({...p,[file.id]:!isCol}))}>
                      <Typo v="caption" w="semibold" color="text-zinc-700" className="flex items-center gap-2 select-none">
                        {isCol?<ChevronRight className="w-4 h-4 text-zinc-400"/>:<ChevronDown className="w-4 h-4 text-zinc-400"/>}
                        {file.path}/{file.name}
                        <button onClick={e=>{e.stopPropagation();showToast(`คัดลอก: ${file.path}/${file.name}`);}} className="ml-1 text-zinc-400 hover:text-zinc-700 p-0.5"><Copy className="w-3.5 h-3.5"/></button>
                      </Typo>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-[11px] font-mono px-2 py-0.5 select-none"><span className="text-emerald-600">+{file.stats.added}</span><span className="text-rose-600">-{file.stats.removed}</span></div>
                        <button onClick={e=>{e.stopPropagation();showToast(`ตัวเลือก: ${file.name}`);}} className="text-zinc-400 hover:text-zinc-600"><MoreVertical className="w-4 h-4"/></button>
                      </div>
                    </div>
                    {!isCol&&(
                      <div className={`bg-white overflow-x-auto custom-scrollbar font-mono text-[13px] leading-6 pb-2 ${viewMode==='side-by-side'?'min-w-max':''}`}>
                        {file.diff.map((line:any,idx:number)=>{
                          const isA=line.type==='added',isR=line.type==='removed';
                          const txt=showWS?line.text:line.text.trim();
                          if(viewMode==='side-by-side') return (
                            <div key={idx} className="flex w-full border-b border-transparent hover:border-zinc-200">
                              <div className={`flex w-1/2 min-w-[300px] border-r border-zinc-200 ${isR?'bg-rose-50/50':isA?'bg-zinc-50/30':'hover:bg-zinc-50'}`}>
                                <div className={`w-12 flex-shrink-0 text-right pr-3 select-none border-r border-zinc-200 ${isR?'bg-rose-100/50 text-rose-700':'bg-zinc-50 text-zinc-400'}`}>{isA?' ':(line.l||' ')}</div>
                                <div className="flex-1 px-4 overflow-x-auto"><span className={`whitespace-pre tracking-wide ${isR?'text-rose-700':'text-zinc-800'}`}>{isA?'':txt}</span></div>
                              </div>
                              <div className={`flex w-1/2 min-w-[300px] ${isA?'bg-emerald-50/50':isR?'bg-zinc-50/30':'hover:bg-zinc-50'}`}>
                                <div className={`w-12 flex-shrink-0 text-right pr-3 select-none border-r border-zinc-200 ${isA?'bg-emerald-100/50 text-emerald-700':'bg-zinc-50 text-zinc-400'}`}>{isR?' ':(line.r||' ')}</div>
                                <div className="flex-1 px-4 overflow-x-auto"><span className={`whitespace-pre tracking-wide ${isA?'text-emerald-700':'text-zinc-800'}`}>{isR?'':txt}</span></div>
                              </div>
                            </div>
                          );
                          const rb=isA?'bg-emerald-50/50':isR?'bg-rose-50/50':'hover:bg-zinc-50';
                          const gb=isA?'bg-emerald-100/50 text-emerald-700':isR?'bg-rose-100/50 text-rose-700':'bg-zinc-50 text-zinc-400';
                          return (
                            <div key={idx} className={`flex w-full border-b border-transparent hover:border-zinc-200 ${rb}`}>
                              <div className={`w-12 flex-shrink-0 text-right pr-3 select-none border-r border-zinc-200 ${gb}`}>{line.l||' '}</div>
                              <div className={`w-12 flex-shrink-0 text-right pr-3 select-none border-r border-zinc-200 ${gb}`}>{line.r||' '}</div>
                              <div className="flex-1 flex px-4 overflow-x-auto">
                                <span className={`w-4 flex-shrink-0 select-none font-bold ${isA?'text-emerald-600':isR?'text-rose-600':'text-transparent'}`}>{isA?'+':isR?'-':' '}</span>
                                <span className={`whitespace-pre tracking-wide ${isA?'text-emerald-700':isR?'text-rose-700':'text-zinc-800'}`}>{txt}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredFiles.length===0&&<div className="p-8 text-center text-zinc-500">ไม่พบไฟล์ที่ตรงกับคำค้นหา</div>}
            </div>
          </div>
        </div>
      </div>
      {toast&&<div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 text-white px-5 py-2.5 rounded-lg shadow-xl z-[200] animate-in fade-in text-sm font-medium flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"/>{toast}</div>}
    </div>
  );
};

// ─── AuditLogExportModal ──────────────────────────────────────────────────────
const AuditLogExportModal = ({ isOpen, onClose, filteredLogs }: { isOpen: boolean; onClose: () => void; filteredLogs: any[] }) => {
  const [showDP, setShowDP] = useState(false);
  const [rangeStart, setRangeStart] = useState<Date|null>(()=>{ const d=new Date(); d.setDate(d.getDate()-29); d.setHours(0,0,0,0); return d; });
  const [rangeEnd, setRangeEnd] = useState<Date|null>(new Date());
  const [rangeText, setRangeText] = useState(()=>`${fmtDate(new Date(new Date().setDate(new Date().getDate()-29)))} - ${fmtDate(new Date())}`);
  const [tab, setTab] = useState('system');
  const [pres, setPres] = useState('lifetime');
  const [gran, setGran] = useState('summarized');
  const [filt, setFilt] = useState('time');
  if(!isOpen) return null;

  const download = () => {
    const h=['id','timestamp','user','module','action','details.reason'];
    const rows=filteredLogs.map(l=>[l.id,new Date(l.timestamp).toLocaleString('th-TH'),l.user,l.module,l.action,l.details?.reason??''].map(v=>`"${v??''}"`).join(','));
    const blob=new Blob(['﻿'+[h.join(','),...rows].join('\n')],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download=`audit_logs_${Date.now()}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); onClose();
  };

  const Radio = ({val,cur,set,label,desc}:{val:string;cur:string;set:(v:string)=>void;label:string;desc:string}) => (
    <label className="flex items-start gap-3 cursor-pointer group" onClick={()=>set(val)}>
      <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${cur===val?'border-primary-600 bg-white':'border-zinc-300 group-hover:border-zinc-500'}`}/>
      <div className="flex flex-col"><span className="text-sm font-medium text-zinc-900">{label}</span><span className="text-xs text-zinc-500">{desc}</span></div>
    </label>
  );

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-zinc-900/40 backdrop-blur-sm">
      <div className="bg-white border border-zinc-200 shadow-2xl rounded-lg w-full max-w-3xl flex flex-col relative z-10 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-zinc-200">
          <Typo v="h3" w="semibold">ส่งออกข้อมูลสถิติ (Export Data)</Typo>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600"><X className="w-5 h-5"/></button>
        </div>
        <div className="p-5 space-y-6">
          <div className="flex border-b border-zinc-200">
            {[['system','ประวัติระบบ (System Logs)'],['security','การแจ้งเตือนความปลอดภัย']].map(([v,l])=>(
              <button key={v} onClick={()=>setTab(v!)} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab===v?'border-primary-600 text-primary-600 bg-primary-50':'border-transparent text-zinc-500 hover:text-zinc-900'}`}>{l}</button>
            ))}
          </div>
          <div className="space-y-2">
            <Typo v="caption" w="semibold" className="uppercase text-zinc-500">โมดูลที่ต้องการ</Typo>
            <div className="w-full bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-primary-400 shadow-sm">
              <span>ทุกโมดูล ({filteredLogs.length} รายการ)</span><ChevronDown className="w-4 h-4 text-zinc-400"/>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 relative">
              <Typo v="caption" w="semibold" className="uppercase text-zinc-500">ช่วงเวลา</Typo>
              <div className="w-full bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-primary-400 shadow-sm" onClick={()=>setShowDP(!showDP)}>
                <div className="flex items-center gap-2"><CalendarDays className="w-4 h-4 text-zinc-500"/><span>{rangeText}</span></div>
                <ChevronDown className="w-4 h-4 text-zinc-400"/>
              </div>
              {showDP&&(
                <DateRangePanel
                  initialStart={rangeStart}
                  initialEnd={rangeEnd}
                  radioName="ep"
                  panelClassName="left-0 w-[600px]"
                  sidebarClassName="flex"
                  onCancel={()=>setShowDP(false)}
                  onApply={(s,e)=>{ setRangeStart(s); setRangeEnd(e); setRangeText(`${fmtDate(s)} - ${fmtDate(e)}`); setShowDP(false); }}
                />
              )}
            </div>
            <div className="space-y-2">
              <Typo v="caption" w="semibold" className="uppercase text-zinc-500">ประเภทข้อมูล</Typo>
              <div className="w-full bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-primary-400 shadow-sm"><span>ข้อมูลและเหตุการณ์ทั้งหมด</span><ChevronDown className="w-4 h-4 text-zinc-400"/></div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-zinc-100">
            <div className="space-y-3"><Typo v="caption" w="semibold" className="uppercase text-zinc-500">รูปแบบการนำเสนอ</Typo>
              <Radio val="lifetime" cur={pres} set={setPres} label="รวมทั้งหมด (Lifetime)" desc="ข้อมูลรวมทั้งหมดจนถึงปัจจุบัน"/>
              <Radio val="daily" cur={pres} set={setPres} label="รายวัน (Daily)" desc="แยกแผ่นสรุปข้อมูลตามวัน"/>
            </div>
            <div className="space-y-3"><Typo v="caption" w="semibold" className="uppercase text-zinc-500">ความละเอียด</Typo>
              <Radio val="detailed" cur={gran} set={setGran} label="เจาะลึก (Detailed)" desc="รวม Payload แบบเต็ม"/>
              <Radio val="summarized" cur={gran} set={setGran} label="สรุป (Summarized)" desc="เหมาะสำหรับรายงานทั่วไป"/>
            </div>
            <div className="space-y-3"><Typo v="caption" w="semibold" className="uppercase text-zinc-500">ตัวกรองพิเศษ</Typo>
              <Radio val="time" cur={filt} set={setFilt} label="ตามเวลาเกิดเหตุ" desc="คัดกรองจากวันที่สร้าง Log"/>
              <Radio val="security" cur={filt} set={setFilt} label="เฉพาะความเสี่ยง" desc="กรองเฉพาะ Log แจ้งเตือน"/>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between p-4 border-t border-zinc-200 bg-zinc-50 rounded-b-lg">
          <span className="text-xs text-zinc-500">{filteredLogs.length} รายการ → CSV</span>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-4 py-2 text-sm font-medium bg-white border border-zinc-300 rounded-md hover:bg-zinc-50 shadow-sm">ยกเลิก</button>
            <button onClick={download} className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-md hover:bg-primary-700 shadow-sm flex items-center gap-2"><Download className="w-4 h-4"/>ดาวน์โหลด</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Types & mapping ──────────────────────────────────────────────────────────
const ACTION_TABS = ['All','CREATE','UPDATE','DELETE'] as const;
type ActionTab = typeof ACTION_TABS[number];
const initStart = () => { const d=new Date(); d.setDate(d.getDate()-6); d.setHours(0,0,0,0); return d; };
const initEnd = () => { const d=new Date(); d.setHours(23,59,59,999); return d; };
const mapLog = (item: any) => ({
  id: item.log_id,
  timestamp: item.performed_at,
  user: item.performed_by ?? 'Unknown',
  module: item.module_name ?? 'System',
  action: item.action_type ?? 'Unknown',
  details: {
    reason: item.reason?.replace(/^สาเหตุ:\s*/, '').replace(/:$/, '').trim() ?? null,
    ref_no: item.ref_no ?? null,
    doc_no: item.doc_no ?? null,
    files: item.changes?.length ? [{
      id: item.log_id,
      name: item.ref_no ?? 'Document',
      path: item.doc_no ?? '-',
      stats: { added: item.changes.filter((c: AuditFieldChange) => !c.old_value).length, removed: item.changes.filter((c: AuditFieldChange) => !c.new_value).length },
      diff: item.changes.map((c: AuditFieldChange, i: number) => ({
        type: !c.old_value ? 'added' : !c.new_value ? 'removed' : 'modified',
        l: i+1, r: i+1,
        text: c.old_value && c.new_value ? `${c.field_label||c.field_name}: ${c.old_value} → ${c.new_value}` : `${c.field_label||c.field_name}: ${c.new_value??c.old_value}`,
      })),
    }] : [],
  },
});

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AuditLogsPage() {
  const [isLive, setIsLive] = useState(true);
  const [viewLayout, setViewLayout] = useState<'list' | 'pipeline'>('list');

  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<ActionTab>('All');
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [filterModule, setFilterModule] = useState('All');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 15;
  const [timeframe, setTimeframe] = useState('realtime');
  const [barLabel, setBarLabel] = useState<string|null>(null);
  const [showDP, setShowDP] = useState(false);
  const [dpText, setDpText] = useState('7 วันล่าสุด');
  const [startDate, setStartDate] = useState<Date|null>(initStart());
  const [endDate, setEndDate] = useState<Date|null>(initEnd());

  // ส่งช่วงวันที่ที่เลือก → backend เพื่อดึง log ตามช่วงจริง (ไม่ใช่แค่ 500 อันล่าสุด)
  // ทำให้ date picker เลือกช่วงเก่าได้ข้อมูลจริง แทนที่จะกรองแค่ฝั่ง client
  const apiFilters = useMemo(() => {
    const f: { limit?: number; start_date?: string; end_date?: string } = { limit: 2000 };
    if (startDate) { const s = new Date(startDate); s.setHours(0,0,0,0); f.start_date = s.toISOString(); }
    if (endDate)   { const e = new Date(endDate);   e.setHours(23,59,59,999); f.end_date = e.toISOString(); }
    return f;
  }, [startDate, endDate]);
  const { data: actionLogs, isLoading } = useActionLogs(apiFilters, { refetchInterval: isLive ? 30_000 : false });
  const modulesList = useMemo(() => [...new Set((actionLogs??[]).map((l:any)=>l.module_name).filter(Boolean))].sort(), [actionLogs]);
  const logs = useMemo(() => (actionLogs??[]).map(mapLog), [actionLogs]);

  useEffect(()=>{
    const t=new Date(),s=new Date(t),e=new Date(t);
    if(timeframe==='hour'){setDpText('24 ชั่วโมงล่าสุด');s.setHours(t.getHours()-24);}
    else if(timeframe==='day'){setDpText('30 วันล่าสุด');s.setDate(t.getDate()-29);}
    else if(timeframe==='month'){setDpText('12 เดือนล่าสุด');s.setMonth(t.getMonth()-11);s.setDate(1);}
    else{setDpText('7 วันล่าสุด');s.setDate(t.getDate()-6);}
    setStartDate(s);setEndDate(e);
    setBarLabel(null);
  },[timeframe]);

  const stats = useMemo(()=>({ All:logs.length, CREATE:logs.filter((l:any)=>l.action==='CREATE').length, UPDATE:logs.filter((l:any)=>l.action==='UPDATE').length, DELETE:logs.filter((l:any)=>l.action==='DELETE').length }),[logs]);

  const filtered = useMemo(()=>logs.filter((log:any)=>{
    const matchTab=activeTab==='All'||log.action===activeTab;
    const matchMod=filterModule==='All'||log.module===filterModule;
    const matchSrch=log.user.toLowerCase().includes(searchTerm.toLowerCase())||log.id.includes(searchTerm)||log.action.toLowerCase().includes(searchTerm.toLowerCase())||log.module.toLowerCase().includes(searchTerm.toLowerCase());
    let matchDate=true;
    if(startDate&&endDate){const d=new Date(log.timestamp),dm=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),s=new Date(startDate.getFullYear(),startDate.getMonth(),startDate.getDate()).getTime(),e=new Date(endDate.getFullYear(),endDate.getMonth(),endDate.getDate()).getTime();matchDate=dm>=s&&dm<=e;}
    let matchBar=true;
    if(barLabel){const d=new Date(log.timestamp);
      if(timeframe==='hour') matchBar=`${d.getHours().toString().padStart(2,'0')}:00`===barLabel;
      else if(timeframe==='day') matchBar=`วันที่ ${d.getDate()}`===barLabel;
      else if(timeframe==='month') matchBar=MONTH_SHORT[d.getMonth()]===barLabel;
      else{const todayMs=new Date(new Date().toDateString()).getTime(),logMs=new Date(d.toDateString()).getTime(),diff=Math.round((todayMs-logMs)/86400000);const lbl=diff===0?'วันนี้ (Live)':diff===1?'เมื่อวาน':diff>=2&&diff<=6?`${diff} วันก่อน`:'';matchBar=lbl===barLabel;}
    }
    return matchTab&&matchMod&&matchSrch&&matchDate&&matchBar;
  }),[logs,activeTab,filterModule,searchTerm,startDate,endDate,barLabel,timeframe]);

  useEffect(()=>{setPage(1);},[activeTab,filterModule,searchTerm,startDate,endDate,barLabel]);
  const totalPages=Math.ceil(filtered.length/perPage);
  const paginated=filtered.slice((page-1)*perPage,page*perPage);

  const tabIcon=(t:ActionTab)=>({All:<BarChart3 className="w-3 h-3"/>,CREATE:<PlusCircle className="w-3 h-3"/>,UPDATE:<RefreshCw className="w-3 h-3"/>,DELETE:<Trash2 className="w-3 h-3"/>}[t]);
  const tabLabel=(t:ActionTab)=>({All:'ภาพรวม',CREATE:'สร้าง',UPDATE:'แก้ไข',DELETE:'ลบ'}[t]);

  return (
    <div className="w-full h-full min-h-full bg-white text-zinc-900 font-sans flex flex-col overflow-hidden">
      <style>{`.custom-scrollbar::-webkit-scrollbar{width:8px;height:8px}.custom-scrollbar::-webkit-scrollbar-track{background:transparent}.custom-scrollbar::-webkit-scrollbar-thumb{background:#d4d4d8;border-radius:4px}.custom-scrollbar::-webkit-scrollbar-thumb:hover{background:#a1a1aa}`}</style>
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 text-white p-6 sm:p-8 rounded-2xl border border-zinc-800 shadow-xl relative overflow-hidden group">
            {/* Ambient decorative glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-600/5 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

            <div className="space-y-1.5 relative z-10">
              <Typo v="caption" w="bold" color="text-primary-400" className="uppercase tracking-wider text-[10px] bg-primary-500/10 px-2.5 py-1 rounded-full border border-primary-500/20 w-fit block mb-1">ความปลอดภัยและการตรวจสอบระบบ</Typo>
              <Typo v="h1" w="bold" className="text-white tracking-tight leading-none">แดชบอร์ดตรวจสอบประวัติ (Audit Logs)</Typo>
              <Typo v="body" color="text-zinc-400" className="block max-w-xl mt-1.5 text-xs sm:text-sm">บันทึกการดำเนินการและการเปลี่ยนแปลงข้อมูลสำคัญในระบบ อัปเดตสด Real-time</Typo>
            </div>
            <div className="flex items-center gap-3 relative z-10">
              <button 
                onClick={()=>setIsLive(!isLive)} 
                className={`inline-flex items-center px-4 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 border ${
                  isLive 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)] hover:bg-emerald-500/20' 
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300'
                }`}
              >
                {isLive ? (
                  <>
                    <span className="relative flex h-2 w-2 mr-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    อัปเดตสด: เปิด
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 mr-2.5 text-zinc-500" />
                    อัปเดตสด: ปิด
                  </>
                )}
              </button>
              <button onClick={()=>setIsExportOpen(true)} className="inline-flex items-center px-4 py-2.5 bg-primary-600 hover:bg-primary-500 active:scale-95 text-white text-sm font-semibold rounded-xl shadow-[0_4px_14px_rgba(37,99,235,0.3)] transition-all"><Download className="w-4 h-4 mr-2"/>ส่งออก CSV</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard title="เหตุการณ์ทั้งหมด" value={isLoading?'-':stats.All} icon={BarChart3} colorClass={{bg:'bg-primary-100/80',text:'text-primary-600',trendClass:'bg-primary-50/50 text-primary-600 border-primary-100'}} trend={isLive?'Live':'ทั้งหมด'} gradientClass="from-white to-zinc-50/50"/>
            <StatCard title="สร้างข้อมูล (CREATE)" value={isLoading?'-':stats.CREATE} icon={PlusCircle} colorClass={{bg:'bg-emerald-100/80',text:'text-emerald-600'}} gradientClass="from-white to-emerald-50/20"/>
            <StatCard title="แก้ไขข้อมูล (UPDATE)" value={isLoading?'-':stats.UPDATE} icon={RefreshCw} colorClass={{bg:'bg-blue-100/80',text:'text-blue-600'}} gradientClass="from-white to-blue-50/20"/>
            <StatCard title="ลบข้อมูล (DELETE)" value={isLoading?'-':stats.DELETE} icon={Trash2} colorClass={{bg:'bg-rose-100/80',text:'text-rose-600'}} gradientClass="from-white to-rose-50/20"/>
          </div>

          <div className="flex flex-col xl:flex-row gap-6">
            <div className="flex-1 bg-white border border-zinc-200 rounded-lg shadow-sm overflow-hidden flex flex-col min-w-0">
              <ActivityTrendChart timeframe={timeframe} setTimeframe={setTimeframe} activeBarLabel={barLabel} onBarClick={(l:string)=>setBarLabel(p=>p===l?null:l)} logs={logs}/>
              <div className="flex border-b border-zinc-200 bg-zinc-50 overflow-x-auto custom-scrollbar px-2 pt-2">
                {ACTION_TABS.map(t=>(
                  <button key={t} onClick={()=>setActiveTab(t)} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap rounded-t-md ${activeTab===t?'border-primary-600 text-primary-600 bg-white':'border-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'}`}>
                    {tabIcon(t)}{tabLabel(t)}
                    <span className={`inline-flex items-center justify-center px-1.5 py-0.5 text-xs rounded-full ${activeTab===t?'bg-primary-100 text-primary-700':'bg-zinc-200 text-zinc-600'}`}>{stats[t as keyof typeof stats]}</span>
                  </button>
                ))}
              </div>
              <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row gap-3 items-center justify-between bg-white">
                <div className="flex w-full sm:w-auto items-center gap-3">
                  <div className="relative w-full sm:w-80"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400"/><input type="text" placeholder="ค้นหา รหัสอ้างอิง, ผู้ใช้, โมดูล..." className="w-full bg-zinc-50 border border-zinc-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 shadow-sm" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/></div>
                  <div className="relative hidden sm:block"><select className="appearance-none bg-zinc-50 border border-zinc-300 text-zinc-900 text-sm rounded-md pl-9 pr-8 py-2 focus:outline-none focus:border-primary-500 cursor-pointer shadow-sm" value={filterModule} onChange={e=>setFilterModule(e.target.value)}><option value="All">ทุกโมดูล</option>{modulesList.map((m:string)=><option key={m} value={m}>{m}</option>)}</select><Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none"/><ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none"/></div>
                </div>
                <div className="flex w-full sm:w-auto items-center gap-2 relative">
                  {/* View Layout Switcher */}
                  <div className="flex bg-zinc-100 p-0.5 rounded-md border border-zinc-200 shadow-sm mr-1">
                    <button
                      onClick={() => setViewLayout('list')}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded flex items-center gap-1 transition-all ${viewLayout === 'list' ? 'bg-white text-primary-600 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
                      title="แสดงผลแบบรายการ"
                    >
                      <List className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">รายการ</span>
                    </button>
                    <button
                      onClick={() => setViewLayout('pipeline')}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded flex items-center gap-1 transition-all ${viewLayout === 'pipeline' ? 'bg-white text-primary-600 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
                      title="แสดงผลแบบไพป์ไลน์"
                    >
                      <GitCommit className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">ไพป์ไลน์</span>
                    </button>
                  </div>

                  {barLabel&&<span className="hidden sm:inline-flex items-center text-[11px] font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-md border border-primary-200">กรองตาม: {barLabel}<button onClick={()=>setBarLabel(null)} className="ml-1 text-primary-400 hover:text-primary-600 rounded-full p-0.5"><X className="w-3 h-3"/></button></span>}
                  <div className="w-full sm:w-64 bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-primary-400 shadow-sm" onClick={()=>setShowDP(!showDP)}><span className="text-zinc-900 truncate">{dpText}</span><ChevronDown className="w-4 h-4 text-zinc-400 flex-shrink-0"/></div>
                  {showDP&&(
                    <DateRangePanel
                      initialStart={startDate}
                      initialEnd={endDate}
                      radioName="mdp"
                      panelClassName="right-0 w-[320px] sm:w-[600px]"
                      sidebarClassName="hidden sm:flex"
                      onCancel={()=>setShowDP(false)}
                      onApply={(s,e)=>{ setDpText(`${fmtDate(s)} - ${fmtDate(e)}`); setStartDate(s); setEndDate(e); setShowDP(false); }}
                    />
                  )}
                </div>
              </div>
              <div className="flex-1">
                {isLoading?<div className="p-12 text-center text-zinc-500"><Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-primary-500"/><Typo v="body" w="medium">กำลังโหลดข้อมูล...</Typo></div>
                :paginated.length===0?<div className="p-12 text-center text-zinc-500"><Activity className="w-12 h-12 mx-auto mb-4 opacity-20"/><Typo v="body" w="medium">ไม่พบข้อมูลที่ตรงกับเงื่อนไขการค้นหา</Typo></div>
                : viewLayout === 'pipeline' ? (
                  <div className="relative pl-6 sm:pl-16 pr-4 py-8 space-y-8 before:absolute before:left-10 sm:before:left-20 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-emerald-400 before:via-primary-500 before:to-rose-400">
                    {paginated.map((log: any) => {
                      const badge = BADGE_CFG[log.action?.toUpperCase()] ?? { bg:'bg-zinc-100', text:'text-zinc-700', border:'border-zinc-300', icon:<Activity className="w-3 h-3 mr-1"/> };
                      const glowMap: Record<string, string> = {
                        CREATE: 'shadow-[0_0_12px_rgba(16,185,129,0.25)] hover:shadow-[0_0_18px_rgba(16,185,129,0.45)] border-emerald-300',
                        UPDATE: 'shadow-[0_0_12px_rgba(59,130,246,0.25)] hover:shadow-[0_0_18px_rgba(59,130,246,0.45)] border-blue-300',
                        DELETE: 'shadow-[0_0_12px_rgba(244,63,94,0.25)] hover:shadow-[0_0_18px_rgba(244,63,94,0.45)] border-rose-300',
                      };
                      const glowCls = glowMap[log.action?.toUpperCase()] ?? 'shadow-md border-zinc-300';
                      
                      return (
                        <div key={log.id} className="relative flex flex-col sm:flex-row gap-4 items-start p-1.5 rounded-2xl transition-all duration-300 group cursor-pointer" onClick={() => setSelectedLog(log)}>
                          {/* Timeline Point */}
                          <div className={`absolute left-[5px] sm:left-[14px] top-6.5 w-7 h-7 rounded-full border-2 bg-white z-10 flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${glowCls} ${badge.text}`}>
                            {badge.icon}
                          </div>
                          
                          {/* Log details box */}
                          <div className="flex-1 bg-white/95 hover:bg-white backdrop-blur-sm p-5 rounded-2xl border border-zinc-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] hover:border-zinc-300/80 hover:-translate-y-0.5 transition-all duration-300 w-full relative group/card">
                            <div className="hidden sm:block absolute right-full top-6.5 w-4 h-px bg-zinc-200 group-hover/card:bg-primary-300 transition-colors -mr-px" />
                            
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2.5 gap-1.5">
                              <div className="flex items-center gap-2.5">
                                <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${badge.bg} ${badge.text} ${badge.border}`}>
                                  {log.action}
                                </span>
                                <span className="text-sm font-bold text-zinc-800 tracking-tight">
                                  {log.module}
                                </span>
                              </div>
                              <span className="text-xs text-zinc-400 font-semibold flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                                {new Date(log.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} น.
                              </span>
                            </div>

                            <p className="text-[13px] text-zinc-600 font-medium leading-relaxed mb-3.5">
                              {log.details?.reason || `บันทึกการทำรายการ ${log.action} ในโมดูล ${log.module}`}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-zinc-100 text-xs text-zinc-500">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-primary-600 bg-primary-50 px-2 py-0.5 rounded border border-primary-200 text-[10px] font-bold">
                                  {log.id}
                                </span>
                                <span>·</span>
                                <span className="text-zinc-700 font-bold">{log.user}</span>
                              </div>
                              <span className="text-[11px] bg-zinc-50 text-zinc-400 px-2.5 py-1 rounded-md font-semibold">
                                {timeAgo(log.timestamp)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-100">
                    {paginated.map((log:any)=>(
                      <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-zinc-50 transition-colors group cursor-pointer" onClick={()=>setSelectedLog(log)}>
                        <div className="flex items-start gap-4">
                          <StatusBadge status={log.action}/>
                          <div className="flex flex-col">
                            <div className="flex flex-wrap items-center gap-2 mb-1"><span className="font-semibold text-zinc-900 text-sm group-hover:text-primary-600">{log.action} · {log.module}</span></div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                              <span className="font-mono text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded border border-primary-200">{log.id}</span>
                              <span>·</span><strong className="text-zinc-700 font-medium">{log.user}</strong>
                              {log.details?.reason&&<><span>·</span><span className="truncate max-w-[200px]">{log.details.reason}</span></>}
                              <span>·</span><span className={timeAgo(log.timestamp)==='เมื่อสักครู่'?'text-emerald-600 font-medium':''}>{timeAgo(log.timestamp)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 sm:mt-0 flex items-center gap-2 sm:opacity-0 group-hover:opacity-100 pl-11 sm:pl-0">
                          <button className="px-3 py-1.5 bg-white hover:bg-zinc-100 text-zinc-700 text-xs font-medium rounded-md border border-zinc-300 inline-flex items-center shadow-sm" onClick={e=>{e.stopPropagation();setSelectedLog(log);}}><FileCode2 className="w-3.5 h-3.5 mr-1.5"/>ดูรายละเอียด</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="bg-zinc-50 px-4 py-3 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between rounded-b-lg gap-4">
                <Typo v="caption" color="text-zinc-500">แสดง {filtered.length===0?0:(page-1)*perPage+1}–{Math.min(page*perPage,filtered.length)} จาก <strong className="text-zinc-900">{filtered.length}</strong> รายการ</Typo>
                <div className="flex items-center gap-4">
                  <Typo v="caption" color="text-zinc-500">หน้า {page} จาก {totalPages||1}</Typo>
                  <div className="flex gap-1">
                    <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="p-1.5 rounded-md border border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-100 disabled:opacity-50"><ChevronLeft className="w-4 h-4"/></button>
                    <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages||totalPages===0} className="p-1.5 rounded-md border border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-100 disabled:opacity-50"><ChevronRight className="w-4 h-4"/></button>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full xl:w-80 flex-shrink-0"><LiveAlertsSidebar logs={logs} onLogClick={setSelectedLog}/></div>
          </div>
        </div>
      </div>
      {selectedLog&&<PayloadInspectionModal log={selectedLog} onClose={()=>setSelectedLog(null)}/>}
      <AuditLogExportModal isOpen={isExportOpen} onClose={()=>setIsExportOpen(false)} filteredLogs={filtered}/>
    </div>
  );
}
