import { useState, useMemo, useEffect } from 'react';
import {
  Play, Activity, Download, Search, ChevronDown, ChevronLeft, ChevronRight,
  X, Filter, Loader2, PlusCircle, RefreshCw, Trash2, AlertTriangle,
  ShieldCheck, PenLine, CalendarDays, FolderOpen, GitCommit, History,
} from 'lucide-react';
import { useActionLogs } from '@/regionAPI/audit/audit_action_log/queries';
import type { AuditFieldChange } from '@/regionAPI/audit/audit_action_log/types';
import { useSystemUsers } from '@/regionAPI/ac/users';
import { useAuditFkLabels, canResolveFkField } from '@/regionAPI/audit/audit_fk_labels';
import { moduleLabel, displayValue } from '../configs/auditDisplay';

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
  CREATE:        { bg:'bg-emerald-100', text:'text-emerald-700', border:'border-emerald-200', icon:<PlusCircle className="w-3 h-3 mr-1"/> },
  UPDATE:        { bg:'bg-blue-100',    text:'text-blue-700',    border:'border-blue-200',    icon:<RefreshCw  className="w-3 h-3 mr-1"/> },
  DELETE:        { bg:'bg-rose-100',    text:'text-rose-700',    border:'border-rose-200',    icon:<Trash2     className="w-3 h-3 mr-1"/> },
  UPDATE_STATUS: { bg:'bg-indigo-100',  text:'text-indigo-700',  border:'border-indigo-200',  icon:<PenLine    className="w-3 h-3 mr-1"/> },
  RESTORE:       { bg:'bg-teal-100',    text:'text-teal-700',    border:'border-teal-200',    icon:<ShieldCheck className="w-3 h-3 mr-1"/> },
  IMPORT:        { bg:'bg-amber-100',   text:'text-amber-700',   border:'border-amber-200',   icon:<Download   className="w-3 h-3 mr-1"/> },
  RECEIVE:       { bg:'bg-amber-100',   text:'text-amber-700',   border:'border-amber-200',   icon:<FolderOpen className="w-3 h-3 mr-1"/> },
  TRANSFER:      { bg:'bg-violet-100',  text:'text-violet-700',  border:'border-violet-200',  icon:<GitCommit  className="w-3 h-3 mr-1"/> },
};

/// action ที่ backend เขียนลง log นอกเหนือจาก CRUD — จัดกลุ่มไว้ในแท็บ "อื่นๆ" เพื่อไม่ให้หายไปจากหน้าจอ
const CRUD_ACTIONS = ['CREATE', 'UPDATE', 'DELETE'];
const StatusBadge = ({ status }: { status: string }) => {
  const c = BADGE_CFG[status?.toUpperCase()] ?? { bg:'bg-zinc-100', text:'text-zinc-700', border:'border-zinc-300', icon:<Activity className="w-3 h-3 mr-1"/> };
  return <div className={`inline-flex items-center px-2 py-0.5 rounded-full border ${c.bg} ${c.text} ${c.border}`}>{c.icon}<Typo v="caption" w="medium" color={c.text}>{status}</Typo></div>;
};
// ─── AuditDetailModal ─────────────────────────────────────────────────────────
const ChangeValue = ({ value, tone }: { value: string | null; tone: 'old' | 'new' }) => {
  if (value === null)
    return <span className="text-zinc-400 italic">— ไม่มีค่า —</span>;
  const cl = tone === 'old' ? 'text-rose-700 bg-rose-50 border-rose-200' : 'text-emerald-700 bg-emerald-50 border-emerald-200';
  return <span className={`inline-block px-2 py-0.5 rounded border font-medium break-all ${cl}`}>{value}</span>;
};

const AuditDetailModal = ({ log, onClose, onViewHistory }: any) => {
  const [search, setSearch] = useState('');
  const changes: ChangeRow[] = useMemo(() => log.details?.changes ?? [], [log]);
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return changes;
    return changes.filter(c =>
      c.label.toLowerCase().includes(q) ||
      c.field.toLowerCase().includes(q) ||
      (c.oldValue ?? '').toLowerCase().includes(q) ||
      (c.newValue ?? '').toLowerCase().includes(q));
  }, [changes, search]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [onClose]);

  const meta = [
    { label: 'โมดูล', value: log.moduleDisplay !== log.module ? `${log.moduleDisplay} (${log.module})` : log.module },
    { label: 'เลขที่อ้างอิง', value: log.details?.ref_no },
    { label: 'เลขที่เอกสาร', value: log.details?.doc_no },
    { label: 'ผู้ดำเนินการ', value: log.user },
    { label: 'เวลา', value: new Date(log.timestamp).toLocaleString('th-TH') },
  ].filter(m => m.value);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-zinc-900/40 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="bg-white border border-zinc-200 shadow-2xl rounded-lg w-full max-w-3xl max-h-[90vh] flex flex-col relative z-10 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">

        <div className="flex items-start justify-between p-4 border-b border-zinc-200 bg-zinc-50">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <StatusBadge status={log.action} />
              <Typo v="h2" w="semibold">{log.moduleDisplay ?? log.module}</Typo>
              {log.moduleDisplay && log.moduleDisplay !== log.module && (
                <span className="font-mono text-xs text-zinc-400">{log.module}</span>
              )}
            </div>
            <Typo v="caption" color="text-zinc-500">
              โดย <strong className="text-zinc-900">{log.user}</strong> · {new Date(log.timestamp).toLocaleString('th-TH')}
            </Typo>
          </div>
          <div className="flex items-center gap-2">
            {log.details?.ref_no && onViewHistory && (
              <button
                onClick={() => onViewHistory(log)}
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-primary-700 bg-primary-50 border border-primary-200 rounded-md hover:bg-primary-100"
              >
                <History className="w-4 h-4 mr-1.5" />ประวัติทั้งหมดของรายการนี้
              </button>
            )}
            <button onClick={onClose} className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 p-1.5 rounded"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="px-4 py-3 border-b border-zinc-200 flex flex-wrap gap-x-8 gap-y-3 text-sm bg-white">
          {meta.map(m => (
            <div key={m.label} className="flex flex-col gap-0.5">
              <span className="text-zinc-500 text-xs">{m.label}</span>
              <span className="font-medium text-zinc-900">{m.value}</span>
            </div>
          ))}
        </div>

        {log.details?.reason && (
          <div className="mx-4 mt-4 p-3 bg-amber-50 border border-amber-200 rounded flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <Typo v="body" color="text-amber-800"><strong>สาเหตุ:</strong> {log.details.reason}</Typo>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3">
          <Typo v="h3" className="flex items-center gap-2">
            รายการเปลี่ยนแปลง
            <span className="bg-zinc-100 text-zinc-700 text-xs px-2 py-0.5 rounded-full">{changes.length}</span>
          </Typo>
          {changes.length > 4 && (
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
              <input
                type="text" placeholder="ค้นหาฟิลด์..." value={search} onChange={e => setSearch(e.target.value)}
                className="bg-zinc-50 border border-zinc-200 rounded-md pl-8 pr-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              />
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-4">
          {changes.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-zinc-200 rounded-lg">
              <Typo v="body" color="text-zinc-500">ไม่มีการเปลี่ยนแปลงค่าในรายการนี้</Typo>
            </div>
          ) : rows.length === 0 ? (
            <div className="p-8 text-center text-zinc-500">ไม่พบฟิลด์ที่ตรงกับคำค้นหา</div>
          ) : (
            <div className="border border-zinc-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm table-fixed">
                <thead className="bg-zinc-50 border-b border-zinc-200">
                  <tr className="text-left text-xs text-zinc-500">
                    <th className="w-1/4 px-3 py-2 font-medium">ฟิลด์</th>
                    <th className="w-[37.5%] px-3 py-2 font-medium">ค่าเดิม</th>
                    <th className="w-[37.5%] px-3 py-2 font-medium">ค่าใหม่</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {rows.map(c => (
                    <tr key={c.field} className="hover:bg-zinc-50 align-top">
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-zinc-900">{c.label}</div>
                        <div className="font-mono text-[11px] text-zinc-400 break-all">{c.field}</div>
                      </td>
                      <td className="px-3 py-2.5"><ChangeValue value={c.oldValue} tone="old" /></td>
                      <td className="px-3 py-2.5"><ChangeValue value={c.newValue} tone="new" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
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

// ─── RecordTimeline ───────────────────────────────────────────────────────────
// ประวัติทั้งหมดของ record เดียว เรียงจากเก่าไปใหม่ (ครั้งที่ 1, 2, 3 ...)
// เห็นค่าก่อน-หลังของทุกครั้งในหน้าเดียว ไม่ต้องเปิด modal ทีละอัน
const RecordTimeline = ({ entries, onBack, module: moduleName, refNo }: any) => {
  const ordered = useMemo(
    () => [...entries].sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()),
    [entries]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-zinc-200 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-300 rounded-md hover:bg-zinc-50">
            <ChevronLeft className="w-4 h-4 mr-1" />ย้อนกลับ
          </button>
          <div>
            <Typo v="h3">{moduleLabel(moduleName) ?? moduleName}</Typo>
            {moduleLabel(moduleName) && (
              <span className="font-mono text-xs text-zinc-400 ml-2">{moduleName}</span>
            )}
            <Typo v="caption" color="text-zinc-500" className="block">
              เลขที่อ้างอิง <span className="font-mono">{refNo}</span> · แก้ไขทั้งหมด {ordered.length} ครั้ง
            </Typo>
          </div>
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-lg p-4 sm:p-6">
        <ol className="relative border-l-2 border-zinc-200 ml-3">
          {ordered.map((log: any, i: number) => {
            const rows: ChangeRow[] = log.details?.changes ?? [];
            const cfg = BADGE_CFG[log.action?.toUpperCase()] ?? { bg: 'bg-zinc-100', text: 'text-zinc-700', border: 'border-zinc-300', icon: <Activity className="w-3 h-3 mr-1" /> };
            return (
              <li key={log.id} className="mb-6 last:mb-0 ml-6">
                <span className={`absolute -left-[13px] flex items-center justify-center w-6 h-6 rounded-full border-2 border-white ${cfg.bg} ${cfg.text} text-[11px] font-bold`}>
                  {i + 1}
                </span>

                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <StatusBadge status={log.action} />
                  <Typo v="caption" color="text-zinc-500">
                    โดย <strong className="text-zinc-900">{log.user}</strong> · {new Date(log.timestamp).toLocaleString('th-TH')} · {timeAgo(log.timestamp)}
                  </Typo>
                </div>

                {log.details?.reason && (
                  <div className="mb-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded px-3 py-1.5 inline-flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5" />สาเหตุ: {log.details.reason}
                  </div>
                )}

                {rows.length === 0 ? (
                  <Typo v="caption" color="text-zinc-400" className="block">ไม่มีการเปลี่ยนแปลงค่า</Typo>
                ) : (
                  <div className="border border-zinc-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm table-fixed">
                      <tbody className="divide-y divide-zinc-100">
                        {rows.map(c => (
                          <tr key={c.field} className="align-top">
                            <td className="w-1/4 px-3 py-2 bg-zinc-50 text-zinc-600">{c.label}</td>
                            <td className="w-3/4 px-3 py-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <ChangeValue value={c.oldValue} tone="old" />
                                <span className="text-zinc-400">→</span>
                                <ChangeValue value={c.newValue} tone="new" />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};

// ─── Types & mapping ──────────────────────────────────────────────────────────
const ACTION_TABS = ['All','CREATE','UPDATE','DELETE','OTHER'] as const;
type ActionTab = typeof ACTION_TABS[number];
const initStart = () => { const d=new Date(); d.setDate(d.getDate()-6); d.setHours(0,0,0,0); return d; };
const initEnd = () => { const d=new Date(); d.setHours(23,59,59,999); return d; };
/** แถวหนึ่งในตารางรายการเปลี่ยนแปลง — ตรงกับ AuditFieldChange ของ backend */
type ChangeRow = {
  label: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  kind: 'added' | 'removed' | 'modified';
};

type FkResolver = (fieldName: string, id: string) => string | null;

/** ลำดับการแปลงค่า: FK id → ชื่อจากตารางต้นทาง, ไม่ใช่ FK → code ที่รู้จัก (vendor_type ฯลฯ), ไม่รู้จัก → ค่าดิบ */
const toDisplay = (fieldName: string, raw: string | null, resolveFk?: FkResolver): string | null => {
  if (raw === null) return null;
  const fkName = resolveFk?.(fieldName, raw);
  if (fkName) return `${fkName} (${raw})`;
  return displayValue(fieldName, raw);
};

const toChangeRows = (changes: AuditFieldChange[] | null | undefined, resolveFk?: FkResolver): ChangeRow[] =>
  (changes ?? []).map((c) => {
    // backend ส่ง old/new ครบแล้ว: มีทั้งคู่ = แก้ค่า, ไม่มี old = ค่าใหม่, ไม่มี new = ค่าที่หายไป
    const oldValue = toDisplay(c.field_name, c.old_value === '' ? null : c.old_value, resolveFk);
    const newValue = toDisplay(c.field_name, c.new_value === '' ? null : c.new_value, resolveFk);
    return {
      label: c.field_label || c.field_name,
      field: c.field_name,
      oldValue,
      newValue,
      kind: oldValue === null ? 'added' : newValue === null ? 'removed' : 'modified',
    };
  });

const mapLog = (item: any, resolveUser?: (id: string) => string | null, resolveFk?: FkResolver) => ({
  id: item.log_id,
  timestamp: item.performed_at,
  // performed_by เป็น user id — แปลงเป็นชื่อถ้าเจอในระบบ (โชว์ id กำกับไว้เผื่อตามรอย)
  user: (item.performed_by && resolveUser?.(String(item.performed_by)))
    ? `${resolveUser(String(item.performed_by))} (${item.performed_by})`
    : item.performed_by ?? 'Unknown',
  module: item.module_name ?? 'System',
  moduleDisplay: moduleLabel(item.module_name) ?? item.module_name ?? 'System',
  action: item.action_type ?? 'Unknown',
  details: {
    reason: item.reason?.replace(/^สาเหตุ:\s*/, '').replace(/:$/, '').trim() ?? null,
    ref_no: item.ref_no ?? null,
    doc_no: item.doc_no ?? null,
    changes: toChangeRows(item.changes, resolveFk),
  },
});

// ─── Main Page ────────────────────────────────────────────────────────────────
const ACTION_FILTERS = [
  { key: 'All',    label: 'ทั้งหมด' },
  { key: 'CREATE', label: 'สร้าง' },
  { key: 'UPDATE', label: 'แก้ไข' },
  { key: 'DELETE', label: 'ลบ' },
  { key: 'OTHER',  label: 'อื่นๆ' },
] as const;

/** สรุปสั้น ๆ ว่ารายการนี้แตะฟิลด์อะไรบ้าง เพื่อให้อ่านจากตารางได้เลยโดยไม่ต้องเปิด modal */
const changeSummary = (rows: ChangeRow[]) => {
  if (rows.length === 0) return null;
  const names = rows.map(r => r.label);
  const head = names.slice(0, 3).join(', ');
  return names.length > 3 ? `${head} +${names.length - 3}` : head;
};

export default function AuditLogsPage() {
  const [isLive, setIsLive] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeAction, setActiveAction] = useState<ActionTab>('All');
  const [filterModule, setFilterModule] = useState('All');
  // เจาะดูประวัติของ record เดียว — ref_no ซ้ำข้ามโมดูลได้ (id=1 มีทุกตาราง) จึงต้องจับคู่กับ module
  const [recordFilter, setRecordFilter] = useState<{ module: string; ref: string } | null>(null);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 20;
  const [showDP, setShowDP] = useState(false);
  const [dpText, setDpText] = useState('7 วันล่าสุด');
  const [startDate, setStartDate] = useState<Date | null>(initStart());
  const [endDate, setEndDate] = useState<Date | null>(initEnd());

  // ดึงตามช่วงวันที่จริงจาก backend ไม่ใช่กรองเฉพาะฝั่ง client
  const apiFilters = useMemo(() => {
    const f: { limit?: number; start_date?: string; end_date?: string } = { limit: 2000 };
    if (startDate) { const s = new Date(startDate); s.setHours(0, 0, 0, 0); f.start_date = s.toISOString(); }
    if (endDate) { const e = new Date(endDate); e.setHours(23, 59, 59, 999); f.end_date = e.toISOString(); }
    return f;
  }, [startDate, endDate]);

  const { data: actionLogs, isLoading } = useActionLogs(apiFilters, { refetchInterval: isLive ? 30_000 : false });

  // ดึงรายชื่อผู้ใช้ครั้งเดียว เพื่อแปลง performed_by (user id) เป็นชื่อคน
  const { data: systemUsers, fetchUsers } = useSystemUsers();
  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  const userNameById = useMemo(() => {
    const m = new Map<string, string>();
    for (const u of systemUsers) {
      const full = [u.first_name, u.last_name].filter(Boolean).join(' ').trim();
      m.set(String(u.user_id), full || u.username);
    }
    return m;
  }, [systemUsers]);

  // ดึงตาราง lookup เฉพาะ FK field ที่โผล่ใน log ชุดนี้จริงๆ (react-query cache 5 นาที)
  const fkFieldNames = useMemo(() => {
    const s = new Set<string>();
    for (const l of actionLogs ?? []) {
      for (const c of (l as any).changes ?? []) {
        if (canResolveFkField(c.field_name)) s.add(c.field_name);
      }
    }
    return [...s].sort();
  }, [actionLogs]);
  const { resolve: resolveFk } = useAuditFkLabels(fkFieldNames);

  const logs = useMemo(
    () => (actionLogs ?? []).map((item: any) => mapLog(item, (id) => userNameById.get(id) ?? null, resolveFk)),
    [actionLogs, userNameById, resolveFk]);
  const modulesList = useMemo(
    () => [...new Set((actionLogs ?? []).map((l: any) => l.module_name).filter(Boolean))].sort(),
    [actionLogs]);

  const counts = useMemo(() => ({
    All: logs.length,
    CREATE: logs.filter((l: any) => l.action === 'CREATE').length,
    UPDATE: logs.filter((l: any) => l.action === 'UPDATE').length,
    DELETE: logs.filter((l: any) => l.action === 'DELETE').length,
    OTHER: logs.filter((l: any) => !CRUD_ACTIONS.includes(l.action)).length,
  }), [logs]);

  const filtered = useMemo(() => logs.filter((log: any) => {
    // โหมดดูประวัติของ record เดียว: ตัวกรองอื่นถูกข้าม เพื่อให้เห็นทุกครั้งที่รายการนี้ถูกแตะ
    if (recordFilter) {
      return log.module === recordFilter.module && String(log.details?.ref_no ?? '') === recordFilter.ref;
    }
    const matchAction = activeAction === 'All'
      || (activeAction === 'OTHER' ? !CRUD_ACTIONS.includes(log.action) : log.action === activeAction);
    const matchModule = filterModule === 'All' || log.module === filterModule;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch = !q
      || log.user.toLowerCase().includes(q)
      || log.module.toLowerCase().includes(q)
      || log.action.toLowerCase().includes(q)
      || String(log.id).toLowerCase().includes(q)
      || String(log.details?.ref_no ?? '').toLowerCase().includes(q);
    return matchAction && matchModule && matchSearch;
  }), [logs, activeAction, filterModule, searchTerm, recordFilter]);

  useEffect(() => { setPage(1); }, [activeAction, filterModule, searchTerm, startDate, endDate, recordFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  const hasFilter = activeAction !== 'All' || filterModule !== 'All' || searchTerm !== '';
  const resetFilters = () => { setActiveAction('All'); setFilterModule('All'); setSearchTerm(''); };

  return (
    <div className="w-full h-full min-h-full bg-zinc-50 text-zinc-900 font-sans flex flex-col overflow-hidden">
      <style>{`.custom-scrollbar::-webkit-scrollbar{width:8px;height:8px}.custom-scrollbar::-webkit-scrollbar-track{background:transparent}.custom-scrollbar::-webkit-scrollbar-thumb{background:#d4d4d8;border-radius:4px}.custom-scrollbar::-webkit-scrollbar-thumb:hover{background:#a1a1aa}`}</style>

      <div className="bg-white border-b border-zinc-200 px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Typo v="h1" w="bold" className="tracking-tight">ประวัติการใช้งานระบบ</Typo>
          <Typo v="caption" color="text-zinc-500" className="block mt-0.5">
            บันทึกการสร้าง แก้ไข และลบข้อมูล พร้อมค่าก่อน-หลังการเปลี่ยนแปลง
          </Typo>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsLive(!isLive)}
            className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md border transition-colors ${isLive ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-zinc-300 text-zinc-600 hover:bg-zinc-50'}`}
            title={isLive ? 'อัปเดตอัตโนมัติทุก 30 วินาที' : 'หยุดอัปเดตอัตโนมัติ'}
          >
            {isLive
              ? <span className="relative flex h-2 w-2 mr-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" /></span>
              : <Play className="w-3.5 h-3.5 mr-2" />}
            อัปเดตสด
          </button>
          <button onClick={() => setIsExportOpen(true)} className="inline-flex items-center px-3 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium rounded-md transition-colors">
            <Download className="w-4 h-4 mr-2" />ส่งออก CSV
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6">
        <div className="max-w-[1400px] mx-auto space-y-4">

          {recordFilter ? (
            <RecordTimeline
              entries={filtered}
              module={recordFilter.module}
              refNo={recordFilter.ref}
              onBack={() => setRecordFilter(null)}
            />
          ) : (
          <>

          <div className={`bg-white border border-zinc-200 rounded-lg p-3 flex flex-wrap items-center gap-2 ${recordFilter ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                placeholder="ค้นหา ผู้ใช้ / โมดูล / เลขที่อ้างอิง"
                className="w-full bg-white border border-zinc-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              />
            </div>

            <div className="relative">
              <select
                value={filterModule} onChange={e => setFilterModule(e.target.value)}
                className="appearance-none bg-white border border-zinc-300 text-sm rounded-md pl-9 pr-8 py-2 focus:outline-none focus:border-primary-500 cursor-pointer max-w-[220px]"
              >
                <option value="All">ทุกโมดูล</option>
                {modulesList.map((m: string) => <option key={m} value={m}>{moduleLabel(m) ? `${moduleLabel(m)} (${m})` : m}</option>)}
              </select>
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            </div>

            <div className="relative">
              <div
                className="w-56 bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-primary-400"
                onClick={() => setShowDP(!showDP)}
              >
                <span className="flex items-center gap-2 truncate"><CalendarDays className="w-4 h-4 text-zinc-400 flex-shrink-0" />{dpText}</span>
                <ChevronDown className="w-4 h-4 text-zinc-400 flex-shrink-0" />
              </div>
              {showDP && (
                <DateRangePanel
                  initialStart={startDate} initialEnd={endDate} radioName="mdp"
                  panelClassName="right-0 w-[320px] sm:w-[600px]" sidebarClassName="hidden sm:flex"
                  onCancel={() => setShowDP(false)}
                  onApply={(s, e) => { setDpText(`${fmtDate(s)} - ${fmtDate(e)}`); setStartDate(s); setEndDate(e); setShowDP(false); }}
                />
              )}
            </div>

            {hasFilter && (
              <button onClick={resetFilters} className="inline-flex items-center px-3 py-2 text-sm text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md">
                <X className="w-4 h-4 mr-1.5" />ล้างตัวกรอง
              </button>
            )}
          </div>

          <div className={`flex flex-wrap items-center gap-2 ${recordFilter ? 'hidden' : ''}`}>
            {ACTION_FILTERS.map(a => {
              const active = activeAction === a.key;
              return (
                <button
                  key={a.key} onClick={() => setActiveAction(a.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-full border transition-colors ${active ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-600 border-zinc-300 hover:border-zinc-400'}`}
                >
                  {a.label}
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20' : 'bg-zinc-100 text-zinc-600'}`}>
                    {isLoading ? '-' : counts[a.key as keyof typeof counts]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
            {isLoading ? (
              <div className="p-16 text-center text-zinc-500">
                <Loader2 className="w-8 h-8 mx-auto mb-3 animate-spin text-primary-500" />
                <Typo v="body">กำลังโหลดข้อมูล...</Typo>
              </div>
            ) : paginated.length === 0 ? (
              <div className="p-16 text-center text-zinc-500">
                <Activity className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <Typo v="body" w="medium">ไม่พบรายการที่ตรงกับเงื่อนไข</Typo>
                {hasFilter && <button onClick={resetFilters} className="mt-3 text-sm text-primary-600 hover:underline">ล้างตัวกรองทั้งหมด</button>}
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-sm">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-500">
                    <tr className="text-left">
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">เวลา</th>
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">การกระทำ</th>
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">โมดูล</th>
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">อ้างอิง</th>
                      <th className="px-4 py-2.5 font-medium whitespace-nowrap">ผู้ดำเนินการ</th>
                      <th className="px-4 py-2.5 font-medium">การเปลี่ยนแปลง</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {paginated.map((log: any) => {
                      const rows: ChangeRow[] = log.details?.changes ?? [];
                      const summary = changeSummary(rows);
                      return (
                        <tr
                          key={log.id}
                          onClick={() => setSelectedLog(log)}
                          className="hover:bg-primary-50/40 cursor-pointer transition-colors"
                        >
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-zinc-900">{new Date(log.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.</div>
                            <div className="text-xs text-zinc-400">{timeAgo(log.timestamp)}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={log.action} /></td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="font-medium text-zinc-900">{log.moduleDisplay ?? log.module}</div>
                            {log.moduleDisplay && log.moduleDisplay !== log.module && (
                              <div className="font-mono text-[11px] text-zinc-400">{log.module}</div>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="font-mono text-xs text-zinc-600">{log.details?.doc_no || log.details?.ref_no || '-'}</span>
                            {log.details?.ref_no && !recordFilter && (
                              <button
                                onClick={e => { e.stopPropagation(); setRecordFilter({ module: log.module, ref: String(log.details.ref_no) }); }}
                                className="ml-2 text-zinc-400 hover:text-primary-600"
                                title="ดูประวัติทั้งหมดของรายการนี้"
                              ><History className="w-3.5 h-3.5 inline" /></button>
                            )}
                          </td>
                          <td className="px-4 py-3 text-zinc-700 whitespace-nowrap">{log.user}</td>
                          <td className="px-4 py-3">
                            {summary ? (
                              <div className="flex items-center gap-2">
                                <span className="text-zinc-700 truncate max-w-[280px]">{summary}</span>
                                <span className="text-xs text-zinc-400 whitespace-nowrap">({rows.length} ฟิลด์)</span>
                              </div>
                            ) : (
                              <span className="text-zinc-400">ไม่มีการเปลี่ยนแปลงค่า</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {!isLoading && filtered.length > 0 && (
              <div className="bg-zinc-50 px-4 py-3 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <Typo v="caption" color="text-zinc-500">
                  แสดง {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} จาก <strong className="text-zinc-900">{filtered.length}</strong> รายการ
                </Typo>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="p-1.5 rounded-md border border-zinc-300 bg-white text-zinc-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-100"
                  ><ChevronLeft className="w-4 h-4" /></button>
                  <Typo v="caption" color="text-zinc-600">หน้า {page} / {totalPages}</Typo>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                    className="p-1.5 rounded-md border border-zinc-300 bg-white text-zinc-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-100"
                  ><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
          </>
          )}
        </div>
      </div>

      {selectedLog && (
        <AuditDetailModal
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
          onViewHistory={(log: any) => {
            setRecordFilter({ module: log.module, ref: String(log.details?.ref_no ?? '') });
            setSelectedLog(null);
          }}
        />
      )}
      <AuditLogExportModal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} filteredLogs={filtered} />
    </div>
  );
}
