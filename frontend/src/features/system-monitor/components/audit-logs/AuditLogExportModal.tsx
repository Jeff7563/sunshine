import { useState } from 'react';
import { X, CalendarDays, ChevronDown, Activity, Download, Loader2, FileCode2 } from 'lucide-react';
import { Typography } from './AuditLogsTypography';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  filteredLogs: any[];
}

export function AuditLogExportModal({ isOpen, onClose, filteredLogs }: Props) {
  const [exportStep, setExportStep] = useState<'configuring' | 'processing' | 'ready'>('configuring');
  const [exportProgress, setExportProgress] = useState(0);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState('11 ก.พ. 2026 - 10 มี.ค. 2026');
  
  const [tempStartDate, setTempStartDate] = useState<Date | null>(new Date(2026, 1, 11)); 
  const [tempEndDate, setTempEndDate] = useState<Date | null>(new Date(2026, 2, 10)); 
  const [selectionStep, setSelectionStep] = useState('start'); 
  const [exportViewDate, setExportViewDate] = useState(new Date(2026, 1, 1));

  const [exportTab, setExportTab] = useState('system');
  const [exportPresentation, setExportPresentation] = useState('lifetime');
  const [exportGranularity, setExportGranularity] = useState('summarized');
  const [exportFilter, setExportFilter] = useState('time');

  if (!isOpen) return null;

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

    onClose();
    // reset
    setTimeout(() => {
      setExportStep('configuring');
      setExportProgress(0);
    }, 500);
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

    setTempStartDate(start);
    setTempEndDate(end);
    setExportViewDate(new Date(start.getFullYear(), start.getMonth(), 1));
    setSelectionStep('start');
  };

  const renderMonth = (viewDate: Date, isRight: boolean) => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth() + (isRight ? 1 : 0);
    const renderYear = month > 11 ? year + 1 : year;
    const renderMonth = month > 11 ? 0 : month;
    
    const daysInMonth = new Date(renderYear, renderMonth + 1, 0).getDate();
    const startDay = new Date(renderYear, renderMonth, 1).getDay();
    
    const startDate = tempStartDate;
    const endDate = tempEndDate;
    const monthNames = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
    
    return (
      <div className={`flex-1 ${isRight ? 'hidden sm:block' : ''}`}>
        <div className="flex justify-between items-center mb-4">
          {!isRight ? <button type="button" className="text-zinc-400 hover:text-zinc-900" onClick={() => setExportViewDate(new Date(exportViewDate.getFullYear(), exportViewDate.getMonth() - 1, 1))}><ChevronDown className="w-4 h-4 rotate-90" /></button> : <div className="w-4"></div>}
          <span className="text-sm font-medium">{monthNames[renderMonth]} {renderYear}</span>
          {isRight ? <button type="button" className="text-zinc-400 hover:text-zinc-900" onClick={() => setExportViewDate(new Date(exportViewDate.getFullYear(), exportViewDate.getMonth() + 1, 1))}><ChevronDown className="w-4 h-4 -rotate-90" /></button> : <div className="w-4"></div>}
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
              <div key={`day-${day}`} className={`py-1 ${bgClass}`} onClick={() => handleDateClick(renderYear, renderMonth, day)}>
                {day}
              </div>
            )
          })}
        </div>
      </div>
    );
  };

  const handleClose = () => {
    if (exportStep !== 'processing') {
      onClose();
      // small delay to not see reset during closing animation
      setTimeout(() => setExportStep('configuring'), 300);
    }
  };

  return (
    <>
      {exportStep === 'configuring' && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-zinc-900/40 backdrop-blur-sm">
          <div className="bg-white border border-zinc-200 shadow-2xl rounded-lg w-full max-w-3xl flex flex-col relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-zinc-200">
              <Typography variant="h3" weight="semibold">ส่งออกข้อมูลสถิติ (Export Data)</Typography>
              <button onClick={handleClose} className="text-zinc-400 hover:text-zinc-600 transition-colors"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-5 space-y-6">
              <div className="flex border-b border-zinc-200">
                <button onClick={() => setExportTab('system')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${exportTab === 'system' ? 'border-primary-600 text-primary-600 bg-primary-50' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`}>
                  ประวัติระบบ (System Logs)
                </button>
                <button onClick={() => setExportTab('security')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${exportTab === 'security' ? 'border-primary-600 text-primary-600 bg-primary-50' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`}>
                  การแจ้งเตือนความปลอดภัย
                </button>
              </div>

              <div className="space-y-2">
                <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">โมดูลที่ต้องการ (Target Module)</Typography>
                <div className="w-full bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-primary-400 shadow-sm">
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
                  <div className="w-full bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-primary-400 shadow-sm" onClick={() => setShowDatePicker(!showDatePicker)}>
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
                          <label key={preset} className="flex items-center gap-2 p-2 hover:bg-zinc-200 rounded cursor-pointer text-sm" onClick={() => applyPreset(preset)}>
                            <input type="radio" name="datePreset" className="accent-blue-600" />
                            <span className="text-zinc-700">{preset}</span>
                          </label>
                        ))}
                        <label className="flex items-center gap-2 p-2 bg-primary-50 rounded cursor-pointer text-sm border border-primary-200">
                          <input type="radio" name="datePreset" defaultChecked className="accent-blue-600" />
                          <span className="text-primary-700 font-medium">กำหนดเอง</span>
                        </label>
                      </div>
                      <div className="flex-1 p-4 bg-white flex flex-col">
                        <div className="flex gap-6 flex-1">
                          {renderMonth(exportViewDate, false)}
                          {renderMonth(exportViewDate, true)}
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
                              className="px-3 py-1.5 text-sm bg-primary-600 text-white rounded hover:bg-primary-700 font-medium shadow-sm"
                            >อัปเดต</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">ประเภทข้อมูล</Typography>
                  <div className="w-full bg-white border border-zinc-300 rounded-md px-3 py-2 text-sm flex justify-between items-center cursor-pointer hover:border-primary-400 shadow-sm">
                    <span>ข้อมูลและเหตุการณ์ทั้งหมด</span>
                    <ChevronDown className="w-4 h-4 text-zinc-400" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-zinc-100">
                <div className="space-y-3">
                  <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">รูปแบบการนำเสนอ</Typography>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportPresentation('lifetime')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportPresentation === 'lifetime' ? 'border-primary-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">รวมทั้งหมด (Lifetime)</span>
                      <span className="text-xs text-zinc-500">ข้อมูลรวมทั้งหมดจนถึงปัจจุบัน</span>
                    </div>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportPresentation('daily')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportPresentation === 'daily' ? 'border-primary-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">รายวัน (Daily)</span>
                      <span className="text-xs text-zinc-500">แยกแผ่นสรุปข้อมูลตามวัน</span>
                    </div>
                  </label>
                </div>
                <div className="space-y-3">
                  <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">ความละเอียด</Typography>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportGranularity('detailed')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportGranularity === 'detailed' ? 'border-primary-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">เจาะลึก (Detailed)</span>
                      <span className="text-xs text-zinc-500">รวม Payload แบบเต็มและประวัติเชิงลึก</span>
                    </div>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportGranularity('summarized')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportGranularity === 'summarized' ? 'border-primary-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">สรุป (Summarized)</span>
                      <span className="text-xs text-zinc-500">เหมาะสำหรับการทำรายงานทั่วไป</span>
                    </div>
                  </label>
                </div>
                <div className="space-y-3">
                  <Typography variant="caption" weight="semibold" className="uppercase text-zinc-500">ตัวกรองพิเศษ</Typography>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportFilter('time')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportFilter === 'time' ? 'border-primary-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">ตามเวลาเกิดเหตุ</span>
                      <span className="text-xs text-zinc-500">คัดกรองจากวันที่สร้าง Log</span>
                    </div>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer group" onClick={() => setExportFilter('security')}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full border-4 transition-colors ${exportFilter === 'security' ? 'border-primary-600 bg-white' : 'border-zinc-300 group-hover:border-zinc-500'}`}></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-zinc-900">เฉพาะความเสี่ยง</span>
                      <span className="text-xs text-zinc-500">กรองเอาเฉพาะ Log แจ้งเตือนเท่านั้น</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-4 border-t border-zinc-200 bg-zinc-50 rounded-b-lg">
              <button onClick={handleClose} className="px-4 py-2 text-sm font-medium bg-white border border-zinc-300 rounded-md hover:bg-zinc-50 transition-colors shadow-sm">ยกเลิก</button>
              <button onClick={handleGenerateExport} className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors shadow-sm">สร้างเอกสาร (Generate)</button>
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
            <button onClick={handleClose} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button>
          </div>
          
          <Typography variant="body" color="text-zinc-500" className="block mb-4 text-xs leading-relaxed">
            {exportStep === 'ready' 
              ? 'ระบบประมวลผลข้อมูลการตรวจสอบของคุณเสร็จสิ้นแล้ว สามารถกดดาวน์โหลดไฟล์ CSV ไปยังเครื่องของคุณได้ทันที'
              : 'ระบบกำลังดึงข้อมูลและสร้างไฟล์ CSV ตามเงื่อนไขของคุณ อาจใช้เวลาสักครู่ขึ้นอยู่กับปริมาณข้อมูล กรุณารอจนกว่ากระบวนการจะเสร็จสิ้น'}
          </Typography>

          <div className="bg-zinc-50 p-3 rounded border border-zinc-200 mb-4">
            <div className="flex items-center gap-2 mb-1">
              <FileCode2 className="w-3.5 h-3.5 text-primary-600" />
              <Typography variant="caption" weight="medium" color="text-zinc-700">Audit Logs • {selectedDateRange}</Typography>
            </div>
            <div className="flex items-center justify-between text-zinc-500 text-[11px]">
              <span>สร้างเมื่อ {new Date().toLocaleDateString('th-TH')}</span>
              <span className="font-mono text-primary-600 font-semibold">{exportProgress}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full bg-zinc-200 rounded-full overflow-hidden">
              <div className="h-full bg-primary-600 transition-all duration-300 ease-out relative" style={{ width: `${exportProgress}%` }}>
                {exportStep === 'processing' && <div className="absolute inset-0 bg-white/20 animate-pulse"></div>}
              </div>
            </div>
          </div>

          <button disabled={exportStep === 'processing'} onClick={handleDownload} className={`w-full py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${exportStep === 'ready' ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm' : 'bg-zinc-100 text-zinc-400 cursor-not-allowed border border-zinc-200'}`}>
            {exportStep === 'processing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {exportStep === 'ready' ? 'ดาวน์โหลดไฟล์ (Download)' : 'กำลังประมวลผล...'}
          </button>
        </div>
      )}
    </>
  );
}
