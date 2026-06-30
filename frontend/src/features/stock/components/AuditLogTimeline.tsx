import { TbHistory, TbUserCircle, TbClock, TbEdit, TbPlus, TbTrash, TbBan, TbArrowsTransferDown, TbBuildingWarehouse } from 'react-icons/tb';
import type { AuditActionLog } from '@/regionAPI/st/st_stock_shared/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface AuditLogTimelineProps {
  logs: AuditActionLog[];
  title?: string;
  flat?: boolean;
}

const AuditLogTimeline: React.FC<AuditLogTimelineProps> = ({ 
  logs, 
  title = "ประวัติการบันทึกและแก้ไขข้อมูล",
  flat = false
}) => {
  const getActionIcon = (type: AuditActionLog['action_type']) => {
    switch (type) {
      case 'RECEIVE': return <TbPlus className="text-primary-500" />;
      case 'TRANSFER_INT': return <TbBuildingWarehouse className="text-purple-500" />;
      case 'TRANSFER_EXT': return <TbArrowsTransferDown className="text-primary-500" />;
      case 'CREATE': return <TbPlus className="text-primary-500" />;
      case 'UPDATE': return <TbEdit className="text-blue-500" />;
      case 'DELETE': return <TbTrash className="text-red-500" />;
      case 'CANCEL': 
      case 'VOID': return <TbBan className="text-rose-600" />;
      default: return <TbHistory className="text-slate-500" />;
    }
  };

  const getActionLabel = (type: AuditActionLog['action_type']) => {
    switch (type) {
      case 'RECEIVE': return 'รับรถเข้าสต็อก';
      case 'TRANSFER_INT': return 'โอนย้ายภายใน';
      case 'TRANSFER_EXT': return 'ส่งออก / โอนต่างสาขา';
      case 'CREATE': return 'สร้างรายการใหม่';
      case 'UPDATE': return 'แก้ไขข้อมูล';
      case 'DELETE': return 'ลบรายการ';
      case 'CANCEL': 
      case 'VOID': return 'ยกเลิกรายการ';
      default: return type;
    }
  };

  const getActionClass = (type: AuditActionLog['action_type']) => {
    switch (type) {
      case 'RECEIVE':
      case 'CREATE': return 'bg-primary-50 text-primary-600 border-primary-100';
      case 'TRANSFER_INT': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'TRANSFER_EXT': return 'bg-primary-50 text-primary-600 border-primary-100';
      case 'UPDATE': return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-rose-50 text-rose-600 border-rose-100';
    }
  };

  const timelineContent = (
    <div className="space-y-12 relative">
      {/* Vertical Line */}
      <div className="absolute left-[23px] top-2 bottom-2 w-0.5 bg-slate-100" />

      {logs.length === 0 ? (
        <div className="py-10 text-center text-slate-400 font-semibold italic opacity-60">
          ไม่พบประวัติการแก้ไขข้อมูล
        </div>
      ) : (
        logs.map((log, idx) => (
          <div key={log.log_id} className="relative pl-16 group">
            {/* Dot Icon */}
            <div className={`absolute left-0 w-12 h-12 rounded-2xl border-4 border-white shadow-md flex items-center justify-center text-xl z-10 transition-transform group-hover:scale-110 ${
              idx === 0 ? 'bg-slate-950 text-white ring-4 ring-slate-100' : 'bg-slate-50'
            }`}>
              {getActionIcon(log.action_type)}
            </div>

            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <BodyText as="span" className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border inline-block ${getActionClass(log.action_type)}`}>
                      {getActionLabel(log.action_type)}
                    </BodyText>
                    {log.module_name && (
                      <BodyText as="span" className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 rounded text-[10px] font-semibold uppercase tracking-wider">
                        {
                          log.module_name === 'stock-receive' ? 'รับเข้าคลัง' :
                          log.module_name === 'stock-transfer' ? 'โอนย้ายรถ' :
                          log.module_name === 'vehicle-edit' ? 'แก้ไขข้อมูลรถ' : log.module_name
                        }
                      </BodyText>
                    )}
                  </div>
                  <SectionTitle as="h4" className="text-base font-bold text-slate-900 tracking-tight flex flex-wrap items-center gap-1.5">
                    <span>{log.doc_no ? `เลขที่เอกสาร: ${log.doc_no}` : `อ้างอิง: ${log.ref_no}`}</span>
                    {log.doc_no && (
                      <span className="text-xs font-semibold text-slate-400">
                        (ตัวถัง: {log.ref_no})
                      </span>
                    )}
                  </SectionTitle>
                </div>

                <div className="flex items-center gap-6 text-sm font-semibold text-slate-400">
                  <div className="flex items-center gap-2">
                    <TbUserCircle size={18} className="text-slate-300" />
                    <BodyText as="span" className="text-slate-600">{log.performed_by}</BodyText>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <TbClock size={18} className="text-slate-300" />
                    <BodyText as="span">{new Date(log.performed_at).toLocaleString('th-TH')}</BodyText>
                  </div>
                </div>
              </div>

              {log.reason && (
                <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-100 text-sm font-semibold text-slate-600 italic">
                  " {log.reason} "
                </div>
              )}

              {log.changes && log.changes.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {log.changes.map((change, cIdx) => (
                    <div key={`${change.field_label}-${cIdx}`} className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm">
                      <BodyText as="p" className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mb-2">
                        {change.field_label}
                      </BodyText>
                      <div className="flex items-center gap-3">
                        <BodyText as="span" className="text-sm font-medium text-slate-400 line-through truncate max-w-[200px]">
                          {change.old_value || '-'}
                        </BodyText>
                        <BodyText as="span" className="text-blue-500 shrink-0">→</BodyText>
                        <BodyText as="span" className="text-sm font-medium text-slate-800 break-words">
                          {change.new_value}
                        </BodyText>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );

  if (flat) {
    return timelineContent;
  }

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 p-10 overflow-hidden relative">
      <div className="flex items-center gap-4 mb-10 border-b border-slate-50 pb-8">
        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-200">
          <TbHistory size={24} />
        </div>
        <div>
          <SectionTitle as="h3" className="text-xl font-semibold text-slate-900 tracking-tight">{title}</SectionTitle>
          <BodyText as="p" className="text-sm font-medium text-slate-400 uppercase tracking-widest mt-1">Audit Trail & History</BodyText>
        </div>
      </div>
      {timelineContent}
    </div>
  );
};

export default AuditLogTimeline;
