import React from 'react';
import { TbPhoto, TbCheck, TbRefresh, TbAlertCircle, TbCopy, TbX } from 'react-icons/tb';
import { toast } from 'sonner';
import { type ScanStep } from './utils/idCardOcr';

type ScanStatus = 'idle' | 'scanning' | 'done' | 'error';
type StepState = 'pending' | 'scanning' | 'found' | 'notfound';

interface OcrStepData {
    step: ScanStep;
    state: StepState;
    value?: string;
    showActions?: boolean;
}

interface OcrSidebarProps {
    activeTab: 'info' | 'ocr';
    setActiveTab: (tab: 'info' | 'ocr') => void;
    status: ScanStatus;
    statusText: string;
    progress: number;
    steps: OcrStepData[];
    rawText: string;
    fileSizeKb: number;
    imageWidth: number;
    imageHeight: number;
    onRunOcr: () => void;
    onActionClick: (id: string, action: 'skip' | 'rescan') => void;
}

export const OcrSidebar: React.FC<OcrSidebarProps> = ({
    activeTab,
    setActiveTab,
    status,
    statusText,
    progress,
    steps,
    rawText,
    fileSizeKb,
    imageWidth,
    imageHeight,
    onRunOcr,
    onActionClick
}) => {
    return (
        <div className="flex-1 bg-white flex flex-col shrink-0 border-l border-gray-200 min-w-[300px]">
            {/* Tabs Header */}
            <div className="flex border-b border-gray-200 pt-4 px-2 bg-gray-50/50">
                <button 
                    onClick={() => setActiveTab('info')}
                    className={`flex-1 pb-3 pt-2 text-sm font-semibold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${activeTab === 'info' ? 'text-blue-600 border-blue-600 bg-blue-50/30' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
                >
                    <TbPhoto size={18} /> ข้อมูลไฟล์
                </button>
                <button 
                    onClick={() => setActiveTab('ocr')}
                    className={`flex-1 pb-3 pt-2 text-sm font-semibold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${activeTab === 'ocr' ? 'text-blue-600 border-blue-600 bg-blue-50/30' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
                >
                    <TbCheck size={18} /> สแกนบัตร
                </button>
            </div>

            {/* Tab 1: Info Content */}
            {activeTab === 'info' && (
                <div className="flex-1 overflow-y-auto p-5 space-y-3">
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <div className="text-xs text-gray-400 mb-1">สถานะ</div>
                        <div className="text-sm font-semibold text-green-600 flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>อัปโหลดเรียบร้อยแล้ว
                        </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <div className="text-xs text-gray-400 mb-1">วันที่ทำรายการ</div>
                        <div className="text-sm font-semibold text-gray-800">
                            {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })} เวลา {new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
                        </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <div className="text-xs text-gray-400 mb-1">ขนาดไฟล์</div>
                        <div className="text-sm font-semibold text-gray-800">{fileSizeKb > 0 ? `${fileSizeKb.toLocaleString()} KB` : 'ไม่ทราบ'}</div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <div className="text-xs text-gray-400 mb-1">ความละเอียด</div>
                        <div className="text-sm font-semibold text-gray-800">{imageWidth} × {imageHeight} px</div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 mt-2">
                        <div className="text-xs text-blue-600 font-medium mb-1">ความปลอดภัย (Local Processing)</div>
                        <div className="text-xs text-blue-800 leading-relaxed">ประมวลผลบนเครื่องของคุณ ไม่มีการส่งภาพไปเซิร์ฟเวอร์</div>
                    </div>
                </div>
            )}

            {/* Tab 2: OCR Content */}
            {activeTab === 'ocr' && (
                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-500 font-medium flex-1 mr-2 line-clamp-2">{statusText}</div>
                        <button 
                            onClick={onRunOcr}
                            disabled={status === 'scanning'}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors shadow-sm shrink-0 font-semibold"
                        >
                            <TbRefresh size={14} className={status === 'scanning' ? 'animate-spin' : ''} />
                            {status === 'idle' ? 'เริ่มสแกน' : 'สแกนอีกครั้ง'}
                        </button>
                    </div>

                    {/* Progress bar */}
                    {(status === 'scanning' || status === 'done') && (
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                        </div>
                    )}

                    {/* Error State */}
                    {status === 'error' && (
                        <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl flex items-start gap-2 text-sm">
                            <TbAlertCircle size={18} className="shrink-0 mt-0.5" />
                            <div className="flex flex-col gap-1">
                                <span className="font-semibold">เกิดข้อผิดพลาดในการดึงข้อมูล</span>
                                <span className="text-xs opacity-80 font-mono">{statusText}</span>
                                <span className="text-xs mt-1">โปรดตรวจสอบว่าภาพชัดเจน การเชื่อมต่ออินเทอร์เน็ตปกติ และลองใหม่อีกครั้ง</span>
                            </div>
                        </div>
                    )}

                    {/* Notice for Done State (Thai Vowels / Typos Warning) */}
                    {status === 'done' && (
                        <div className="bg-amber-50 border border-amber-200 text-amber-700 p-3 rounded-xl flex items-start gap-2.5 text-xs leading-relaxed animate-in fade-in duration-300">
                            <TbAlertCircle size={18} className="text-amber-500 shrink-0 mt-0.5" />
                            <div>
                                <span className="font-semibold block mb-0.5">โปรดตรวจสอบข้อมูลเพื่อความถูกต้อง</span>
                                <span>ระบบสแกนภาษาไทยอาจมีสระ วรรณยุกต์ หรือตัวอักษรบางส่วนตกหล่นหรือผิดเพี้ยนได้ตามความชัดเจนของบัตร</span>
                            </div>
                        </div>
                    )}


                    {/* Step Cards */}
                    <div className="space-y-2">
                        {steps.map((s) => (
                            <div 
                                key={s.step.id} 
                                className={`flex items-start gap-3 p-2.5 rounded-xl border transition-all duration-300 ${
                                    s.state === 'pending' ? 'border-gray-100 bg-gray-50/50 opacity-50' : ''
                                } ${
                                    s.state === 'scanning' ? 'border-blue-200 bg-blue-50/50 shadow-sm' : ''
                                } ${
                                    s.state === 'found' ? 'border-green-200 bg-green-50' : ''
                                } ${
                                    s.state === 'notfound' ? 'border-red-200 bg-red-50/50' : ''
                                }`}
                            >
                                <div className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                    s.state === 'pending' ? 'border-gray-300' : ''
                                } ${
                                    s.state === 'scanning' ? 'border-blue-400' : ''
                                } ${
                                    s.state === 'found' ? 'border-green-500 bg-green-500' : ''
                                } ${
                                    s.state === 'notfound' ? 'border-red-400' : ''
                                }`}>
                                    {s.state === 'scanning' && <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>}
                                    {s.state === 'found' && <TbCheck className="text-white w-4 h-4" />}
                                    {s.state === 'notfound' && <TbX className="text-red-400 w-4 h-4" />}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start gap-2">
                                        <div>
                                            <div className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{s.step.labelEn}</div>
                                            <div className="text-sm font-semibold text-gray-800">{s.step.label}</div>
                                        </div>
                                        {s.state === 'found' && (
                                            <button 
                                                onClick={() => {
                                                    navigator.clipboard.writeText(s.value || '');
                                                    toast.success('คัดลอกข้อมูลแล้ว');
                                                }}
                                                className="mt-0.5 p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-green-600 transition-all shrink-0"
                                                title="คัดลอก"
                                            >
                                                <TbCopy size={16} />
                                            </button>
                                        )}
                                    </div>
                                    
                                    {s.state === 'found' && (
                                        <div className="mt-1.5 text-sm font-mono text-green-700 bg-white px-2 py-1.5 rounded border border-green-100 font-bold break-all">
                                            {s.value}
                                        </div>
                                    )}
                                    
                                    {s.state === 'notfound' && !s.showActions && (
                                        <div className="text-xs font-mono mt-1.5 text-red-500">ไม่พบข้อมูล</div>
                                    )}

                                    {s.showActions && (
                                        <div className="flex gap-2 mt-2">
                                            <button onClick={() => onActionClick(s.step.id, 'skip')} className="text-[11px] px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold transition-colors">ข้ามไปก่อน</button>
                                            <button onClick={() => onActionClick(s.step.id, 'rescan')} className="text-[11px] px-3 py-1.5 rounded bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold transition-colors">สแกนอีกครั้ง</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Raw Text View */}
                    {rawText && (
                        <details className="mt-2 group border border-gray-100 rounded-xl overflow-hidden bg-gray-50/50">
                             <summary className="text-xs text-gray-500 font-medium cursor-pointer hover:bg-gray-100 p-3 list-none flex items-center justify-between select-none">
                                ข้อความดิบ (Raw OCR)
                                {' '}<span className="group-open:rotate-180 transition-transform text-gray-400">▼</span>
                            </summary>
                            <div className="text-[11px] text-gray-500 font-mono p-3 pt-0 max-h-32 overflow-y-auto whitespace-pre-line leading-relaxed">
                                {rawText}
                            </div>
                        </details>
                    )}
                </div>
            )}
        </div>
    );
};
