import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { TbX, TbPhoto, TbCheck, TbRefresh, TbAlertCircle, TbCopy } from 'react-icons/tb';
import { toast } from 'sonner';
import Tesseract from 'tesseract.js';
import { SCAN_STEPS, parseAllSteps, type ScanStep } from '../../utils/idCardOcr';

interface OcrScannerModalProps {
    isOpen: boolean;
    onClose: () => void;
    imageSrc: string;
    fileSizeKb: number;
    imageWidth: number;
    imageHeight: number;
}

type ScanStatus = 'idle' | 'scanning' | 'done' | 'error';
type StepState = 'pending' | 'scanning' | 'found' | 'notfound';

interface OcrStepData {
    step: ScanStep;
    state: StepState;
    value?: string;
    showActions?: boolean;
}

export const OcrScannerModal: React.FC<OcrScannerModalProps> = ({
    isOpen,
    onClose,
    imageSrc,
    fileSizeKb,
    imageWidth,
    imageHeight
}) => {
    const [activeTab, setActiveTab] = useState<'info' | 'ocr'>('info');
    const [status, setStatus] = useState<ScanStatus>('idle');
    const [progress, setProgress] = useState(0);
    const [statusText, setStatusText] = useState('กดปุ่มเพื่อเริ่มสแกนบัตรประชาชน');
    const [rawText, setRawText] = useState('');
    const [steps, setSteps] = useState<OcrStepData[]>(
        SCAN_STEPS.map(s => ({ step: s, state: 'pending' }))
    );
    const [ocrWords, setOcrWords] = useState<any[]>([]);
    const [ocrStepBoxes, setOcrStepBoxes] = useState<Record<string, {x0:number,y0:number,x1:number,y1:number}>>({});

    // Scan line animation state
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const animFrameRef = useRef<number>(0);

    // ── Animation Logic ──
    useEffect(() => {
        if (status !== 'scanning' && status !== 'done') {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
            const ctx = canvasRef.current?.getContext('2d');
            if (ctx && canvasRef.current) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            return;
        }

        const canvas = canvasRef.current;
        const container = imageContainerRef.current;
        const img = imageRef.current;
        if (!canvas || !container || !img) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let scanY = 0;
        let scanDir = 1;

        const draw = () => {
            canvas.width = container.offsetWidth;
            canvas.height = container.offsetHeight;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const r = img.getBoundingClientRect();
            const w = container.getBoundingClientRect();
            
            if (!img.naturalWidth || !img.naturalHeight) {
                animFrameRef.current = requestAnimationFrame(draw);
                return;
            }

            // Calculate actual rendered image dimensions inside the object-fit: contain
            const imgRatio = img.naturalWidth / img.naturalHeight;
            const boxRatio = r.width / r.height;
            let renderWidth, renderHeight, renderX, renderY;

            if (imgRatio > boxRatio) {
                // Image is constrained by width
                renderWidth = r.width;
                renderHeight = r.width / imgRatio;
                renderX = r.left;
                renderY = r.top + (r.height - renderHeight) / 2;
            } else {
                // Image is constrained by height
                renderHeight = r.height;
                renderWidth = r.height * imgRatio;
                renderY = r.top;
                renderX = r.left + (r.width - renderWidth) / 2;
            }

            const ix = renderX - w.left;
            const iy = renderY - w.top;
            const iw = renderWidth;
            const ih = renderHeight;

            // --- Corner Brackets (Green Frame overlay) ---
            const cLen = Math.min(iw, ih) * 0.15; // Corner line length


            ctx.beginPath();
            ctx.strokeStyle = 'rgba(34, 197, 94, 0.8)';
            ctx.lineWidth = 4;

            // Top-Left
            ctx.moveTo(ix, iy + cLen);
            ctx.lineTo(ix, iy);
            ctx.lineTo(ix + cLen, iy);

            // Top-Right
            ctx.moveTo(ix + iw - cLen, iy);
            ctx.lineTo(ix + iw, iy);
            ctx.lineTo(ix + iw, iy + cLen);

            // Bottom-Left
            ctx.moveTo(ix, iy + ih - cLen);
            ctx.lineTo(ix, iy + ih);
            ctx.lineTo(ix + cLen, iy + ih);

            // Bottom-Right
            ctx.moveTo(ix + iw - cLen, iy + ih);
            ctx.lineTo(ix + iw, iy + ih);
            ctx.lineTo(ix + iw, iy + ih - cLen);
            ctx.stroke();

            // --- DRAW SCANNING LINE ANIMATION (Like Line App) ---
            if (status === 'scanning') {
                const speed = 2000; // ms per cycle
                const time = Date.now() % speed;
                let progress = time / speed;
                
                // Make it go up and down (triangle wave)
                if (progress > 0.5) {
                    progress = 1 - (progress - 0.5) * 2;
                } else {
                    progress = progress * 2;
                }

                const scanY = iy + (progress * ih);

                ctx.beginPath();
                ctx.moveTo(ix, scanY);
                ctx.lineTo(ix + iw, scanY);
                ctx.strokeStyle = 'rgba(34, 197, 94, 0.9)';
                ctx.lineWidth = 3;
                
                // Add glow effect to the scanning line
                ctx.shadowColor = 'rgba(34, 197, 94, 1)';
                ctx.shadowBlur = 15;
                ctx.stroke();
                
                // Reset shadow
                ctx.shadowBlur = 0;
            }

            // --- Draw OCR Word Boxes (from AI or Fallback) ---
            ctx.fillStyle = 'rgba(34, 197, 94, 0.25)'; // stronger green fill
            ctx.strokeStyle = 'rgba(34, 197, 94, 0.9)'; // stronger green stroke
            ctx.lineWidth = 2;

            // --- Draw boxes ONLY for successfully extracted fields (from ocrStepBoxes) ---
            if (Object.keys(ocrStepBoxes).length > 0) {
                const ocrImgWidth = 2000;
                const ocrImgHeight = img.naturalHeight * (2000 / img.naturalWidth);
                const scaleX = iw / ocrImgWidth;
                const scaleY = ih / ocrImgHeight;

                for (const [, bbox] of Object.entries(ocrStepBoxes)) {
                    const bx = ix + bbox.x0 * scaleX;
                    const by = iy + bbox.y0 * scaleY;
                    const bw = (bbox.x1 - bbox.x0) * scaleX;
                    const bh = (bbox.y1 - bbox.y0) * scaleY;
                    ctx.fillRect(bx, by, bw, bh);
                    ctx.strokeRect(bx, by, bw, bh);
                }
            }

            animFrameRef.current = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        };
    }, [status, ocrWords, ocrStepBoxes, steps]);


    // ── Helper functions for state updates ──
    const updateStep = (id: string, updates: Partial<OcrStepData>) => {
        setSteps(prev => prev.map(s => s.step.id === id ? { ...s, ...updates } : s));
    };

    // ── Preprocess Image for OCR ONLY (Invisible to User) ──
    const preprocessForOCR = async (src: string): Promise<string> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) return resolve(src);
                
                // ขยายภาพให้ใหญ่ขึ้นระดับนึง (2000px) เพื่อให้ Tesseract อ่านตัวหนังสือชัดขึ้น
                const targetWidth = 2000;
                const scale = targetWidth / img.width;
                canvas.width = targetWidth;
                canvas.height = img.height * scale;
                
                // ใช้ Contrast ช่วยลบโฮโลแกรม (ที่ทำให้ Tesseract เห็นเป็นอักษรแปลกๆ)
                ctx.filter = 'grayscale(100%) contrast(120%) brightness(105%)';
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                resolve(canvas.toDataURL('image/jpeg', 0.95));
            };
            img.src = src;
        });
    };

    // ── Main OCR Runner ──
    const runOcr = async () => {
        setStatus('scanning');
        setProgress(0);
        setStatusText('กำลังเตรียมภาพ...');
        setRawText('');
        setOcrWords([]);
        setOcrStepBoxes({});
        setSteps(SCAN_STEPS.map(s => ({ step: s, state: 'pending' })));

        try {
            const ocrOptimizedImage = await preprocessForOCR(imageSrc);

            setStatusText('กำลังสแกนข้อความ...');

            // ── Use createWorker to enable hOCR output (required for bbox data) ──
            const worker = await Tesseract.createWorker('tha+eng', 1, {
                logger: (m: any) => {
                    if (m.status === 'recognizing text') {
                        const pct = Math.round(m.progress * 100);
                        setProgress(pct);
                        setStatusText(`กำลังสแกน... ${pct}%`);
                    } else if (m.status.includes('loading') || m.status.includes('initializing')) {
                        setStatusText('กำลังโหลด AI Model...');
                    }
                },
                // @ts-ignore
                langPath: 'https://tessdata.projectnaptha.com/4.0.0_best'
            });

            // Force hOCR output — this is what gives us word-level bbox coordinates
            // NOTE: In Tesseract.js v4+, output types must be explicitly enabled in recognize()
            const result = await worker.recognize(ocrOptimizedImage, {}, {
                hocr: true,
                blocks: true,
                text: true,
                tsv: true
            } as any);

            await worker.terminate();

            const ocrText = result.data.text;
            setRawText(ocrText.split('\n').filter(l => l.trim().length > 1).join('\n'));

            // ── Parse hOCR: separate word-level and line-level token pools ──
            type OcrToken = { text: string; bbox: { x0: number; y0: number; x1: number; y1: number } };
            const wordPool: OcrToken[] = [];
            const linePool: OcrToken[] = [];
            const IMG_MAX_X = 2200; // generous limit, image is 2000px wide

            const hocr = (result.data as any).hocr || '';
            if (hocr) {
                const parser = new DOMParser();
                const doc = parser.parseFromString(hocr, 'text/html');

                const extractToken = (span: Element): OcrToken | null => {
                    const title = span.getAttribute('title') || '';
                    const m = /bbox\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)/.exec(title);
                    if (!m) return null;
                    const text = (span.textContent || '').trim();
                    if (!text) return null;
                    const x0 = +m[1], y0 = +m[2], x1 = +m[3], y1 = +m[4];
                    if (x1 > IMG_MAX_X || x0 < 0 || x1 <= x0 || y1 <= y0) return null;
                    return { text, bbox: { x0, y0, x1, y1 } };
                };

                for (const span of Array.from(doc.querySelectorAll('.ocr_word, .ocrx_word'))) {
                    const t = extractToken(span);
                    if (t) wordPool.push(t);
                }
                for (const span of Array.from(doc.querySelectorAll('.ocr_line'))) {
                    const t = extractToken(span);
                    if (t) linePool.push(t);
                }
            }

            console.log('[OCR] wordPool:', wordPool.length, 'linePool:', linePool.length);
            setOcrWords(wordPool);

            // ── Helper: find best bbox for a parsed value ──
            const findBbox = (value: string): { x0: number; y0: number; x1: number; y1: number } | null => {
                const searchTokens = value
                    .replace(/[-\/\u0E2F]/g, ' ')
                    .split(/\s+/)
                    .map(t => t.trim())
                    .filter(t => t.length >= 3);
                if (searchTokens.length === 0) return null;

                // 1. Try LINE-level matching (most reliable for whole-field bbox)
                let bestLine: OcrToken | null = null;
                let bestScore = 0;
                for (const line of linePool) {
                    const score = searchTokens.filter(st => line.text.includes(st)).length;
                    if (score > bestScore) { bestScore = score; bestLine = line; }
                }
                if (bestLine && bestScore >= Math.max(1, Math.ceil(searchTokens.length * 0.5))) {
                    return bestLine.bbox;
                }

                // 2. Fallback: WORD-level matching, group by Y to find best line
                const matchedWords = wordPool.filter(w =>
                    searchTokens.some(st => w.text === st || w.text.includes(st))
                );
                if (matchedWords.length === 0) return null;

                // Group by approximate Y midpoint (bucket size 25px = same line)
                const BUCKET = 25;
                const yGroups = new Map<number, OcrToken[]>();
                for (const word of matchedWords) {
                    const midY = Math.round((word.bbox.y0 + word.bbox.y1) / 2 / BUCKET) * BUCKET;
                    if (!yGroups.has(midY)) yGroups.set(midY, []);
                    yGroups.get(midY)!.push(word);
                }

                // Pick the Y group with the most matching words
                let bestGroup: OcrToken[] = [];
                for (const [, group] of yGroups) {
                    if (group.length > bestGroup.length) bestGroup = group;
                }
                if (bestGroup.length === 0) return null;

                return {
                    x0: Math.min(...bestGroup.map(w => w.bbox.x0)),
                    y0: Math.min(...bestGroup.map(w => w.bbox.y0)),
                    x1: Math.max(...bestGroup.map(w => w.bbox.x1)),
                    y1: Math.max(...bestGroup.map(w => w.bbox.y1)),
                };
            };

            // Process Fields Step by Step
            const parsedResults = parseAllSteps(ocrText);
            let found = 0;
            const newStepBoxes: Record<string, {x0:number,y0:number,x1:number,y1:number}> = {};

            for (const r of parsedResults) {
                setStatusText(`กำลังตรวจสอบ: ${r.step.label}`);
                updateStep(r.step.id, { state: 'scanning' });
                
                await new Promise(res => setTimeout(res, 400));

                if (r.isFound && r.value) {
                    updateStep(r.step.id, { state: 'found', value: r.value });
                    found++;

                    const bbox = findBbox(r.value);
                    if (bbox) {
                        newStepBoxes[r.step.id] = bbox;
                        setOcrStepBoxes({ ...newStepBoxes });
                    }

                } else {
                    updateStep(r.step.id, { state: 'notfound', showActions: true });
                    // We pause here until user clicks Skip or Rescan
                    const action = await new Promise<'skip' | 'rescan'>(resolve => {
                        const handleAction = (e: Event) => {
                            const detail = (e as CustomEvent).detail;
                            if (detail.id === r.step.id) {
                                document.removeEventListener('ocr-action', handleAction);
                                resolve(detail.action);
                            }
                        };
                        document.addEventListener('ocr-action', handleAction);
                    });

                    updateStep(r.step.id, { showActions: false });

                    if (action === 'rescan') {
                        const fresh = r.step.parse(ocrText);
                        if (fresh) {
                            updateStep(r.step.id, { state: 'found', value: fresh });
                            found++;
                        } else {
                            updateStep(r.step.id, { state: 'notfound' });
                        }
                    }
                }
            }

            setStatus('done');
            setStatusText(`สแกนเสร็จสิ้น พบข้อมูล ${found}/${parsedResults.length} รายการ`);

        } catch (err) {
            console.error(err);
            setStatus('error');
            setStatusText('เกิดข้อผิดพลาดในการสแกน กรุณาลองใหม่');
        }
    };

    const handleActionClick = (id: string, action: 'skip' | 'rescan') => {
        document.dispatchEvent(new CustomEvent('ocr-action', { detail: { id, action } }));
    };

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
            <div className="flex flex-col md:flex-row w-full max-w-5xl h-full min-h-[60vh] max-h-[85vh] text-left overflow-hidden bg-white rounded-2xl shadow-2xl relative animate-in fade-in zoom-in duration-200">
                
                {/* Close button */}
                <button 
                    onClick={onClose}
                    className="absolute top-3 right-3 z-50 w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-md text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-200 transition-colors"
                >
                    <TbX size={24} />
                </button>

                {/* Left: Image */}
                <div ref={imageContainerRef} className="flex-[2] bg-gray-100 flex items-center justify-center p-4 relative min-h-[300px]">
                    <img 
                        ref={imageRef}
                        src={imageSrc} 
                        className="max-w-full max-h-[80vh] object-contain shadow-[0_10px_30px_rgba(0,0,0,0.15)] rounded-lg border border-gray-200 relative z-10" 
                        alt="Preview"
                    />
                    <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-20" />
                </div>

                {/* Right: Tabs & Details */}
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
                                    onClick={runOcr}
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
                                    เกิดข้อผิดพลาดในการดึงข้อมูล โปรดตรวจสอบว่าภาพชัดเจนและลองใหม่อีกครั้ง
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
                                                    <button onClick={() => handleActionClick(s.step.id, 'skip')} className="text-[11px] px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold transition-colors">ข้ามไปก่อน</button>
                                                    <button onClick={() => handleActionClick(s.step.id, 'rescan')} className="text-[11px] px-3 py-1.5 rounded bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold transition-colors">สแกนอีกครั้ง</button>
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
            </div>
        </div>,
        document.body
    );
};
