import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { TbX } from 'react-icons/tb';
import { toast } from 'sonner';
import Tesseract from 'tesseract.js';
import { SCAN_STEPS, parseAllSteps, type ScanStep } from './utils/idCardOcr';
import { OcrImageViewer } from './OcrImageViewer';
import { OcrSidebar } from './OcrSidebar';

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

type BboxType = { x0: number; y0: number; x1: number; y1: number };
type OcrToken = { text: string; bbox: BboxType };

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
    const [ocrStepBoxes, setOcrStepBoxes] = useState<Record<string, BboxType>>({});
    const activeWordBboxRef = useRef<BboxType | null>(null);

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
                
                // Scale up image to 2000px width for better OCR character recognition
                const targetWidth = 2000;
                const scale = targetWidth / img.width;
                canvas.width = targetWidth;
                canvas.height = img.height * scale;
                
                // Draw the original image to canvas
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                // Custom channel weighting to make blue text dark and legible
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imgData.data;
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const gray = Math.min(255, Math.max(0, r * 0.75 + g * 0.25));
                    data[i] = gray;
                    data[i + 1] = gray;
                    data[i + 2] = gray;
                }
                ctx.putImageData(imgData, 0, 0);
                
                // Apply a final mild contrast adjustment to clean up gray noise
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = canvas.width;
                tempCanvas.height = canvas.height;
                const tempCtx = tempCanvas.getContext('2d');
                if (tempCtx) {
                    tempCtx.filter = 'contrast(125%) brightness(102%)';
                    tempCtx.drawImage(canvas, 0, 0);
                    resolve(tempCanvas.toDataURL('image/jpeg', 0.95));
                } else {
                    resolve(canvas.toDataURL('image/jpeg', 0.95));
                }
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
        activeWordBboxRef.current = null;
        setSteps(SCAN_STEPS.map(s => ({ step: s, state: 'pending' })));

        try {
            const ocrOptimizedImage = await preprocessForOCR(imageSrc);
            setStatusText('กำลังสแกนข้อความ...');

            // ── Use createWorker to enable hOCR output (required for bbox data) ──
            const worker = await Tesseract.createWorker('tha+eng', 1, {
                corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/tesseract-core.wasm.js',
                workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/worker.min.js',
                logger: (m: any) => {
                    if (m.status === 'recognizing text') {
                        const pct = Math.round((m.progress || 0) * 100);
                        setProgress(pct);
                        setStatusText(`กำลังสแกน... ${pct}%`);
                    } else if (m.status && (m.status.includes('loading') || m.status.includes('initializing'))) {
                        setStatusText('กำลังโหลด AI Model...');
                    }
                },
                // @ts-ignore
                langPath: 'https://tessdata.projectnaptha.com/4.0.0_best'
            });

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
            const wordPool: OcrToken[] = [];
            const linePool: OcrToken[] = [];
            const IMG_MAX_X = 2200;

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

            // ── Build CHARACTER-level symbol pool from blocks data ──
            type OcrSymbol = { text: string; bbox: BboxType };
            const symbolPool: OcrSymbol[] = [];

            const blocks = (result.data as any).blocks || [];
            for (const block of blocks) {
                for (const para of (block.paragraphs || [])) {
                    for (const line of (para.lines || [])) {
                        for (const word of (line.words || [])) {
                            for (const sym of (word.symbols || [])) {
                                if (sym.bbox && sym.text?.trim()) {
                                    symbolPool.push({ text: sym.text.trim(), bbox: sym.bbox });
                                }
                            }
                        }
                    }
                }
            }

            // ── Helper: normalize Thai strings to base consonants + lower case ──
            const normalizeForMatching = (str: string): string => {
                if (!str) return '';
                return str
                    .toLowerCase()
                    .replace(/[\u0E30-\u0E3A\u0E40-\u0E4E]/g, '') // Strip all Thai vowels and tone marks
                    .replace(/[^a-z0-9\u0E01-\u0E2E]/g, '')
                    .trim();
            };

            // ── Get sorted symbols within a word bbox (for char-by-char animation) ──
            const getSymbolsForBbox = (bbox: BboxType): OcrSymbol[] => {
                return symbolPool
                    .filter(sym =>
                        sym.bbox.x0 >= bbox.x0 - 8 &&
                        sym.bbox.x1 <= bbox.x1 + 8 &&
                        sym.bbox.y0 >= bbox.y0 - 8 &&
                        sym.bbox.y1 <= bbox.y1 + 8
                    )
                    .sort((a, b) => a.bbox.x0 - b.bbox.x0);
            };

            // ── Helper: find best bbox + the individual words that matched ──
            type BboxResult = { bbox: BboxType | null; matchedWords: OcrToken[] };

            const findBboxWithWords = (value: string): BboxResult => {
                const searchTokens = value
                    .replace(/[-\/\u0E2F]/g, ' ')
                    .split(/\s+/)
                    .map(t => t.trim())
                    .filter(t => t.length >= 1);
                if (searchTokens.length === 0) return { bbox: null, matchedWords: [] };

                const normSearchTokens = searchTokens.map(st => normalizeForMatching(st)).filter(t => t.length > 0);
                if (normSearchTokens.length === 0) return { bbox: null, matchedWords: [] };

                let bestLine: OcrToken | null = null;
                let bestScore = 0;

                for (const line of linePool) {
                    // Exclude lines with height > 75px (prevent paragraph blocks from being selected as single lines)
                    const lineHt = line.bbox.y1 - line.bbox.y0;
                    if (lineHt > 75) continue;

                    const normLineText = normalizeForMatching(line.text);
                    const score = normSearchTokens.filter(nst => normLineText.includes(nst)).length;
                    if (score > bestScore) {
                        bestScore = score;
                        bestLine = line;
                    }
                }

                // Threshold: at least 1 match, or 40% of tokens
                const minScore = Math.max(1, Math.ceil(normSearchTokens.length * 0.4));

                if (bestLine && bestScore >= minScore) {
                    // Match multiple vertically adjacent lines if they contain search tokens (e.g. for multi-line Address)
                    // limit to at most 1 extra merged line since Address is at most 2 lines, and use tokens of length >= 3 to prevent noise matching
                    const matchedInLines = [bestLine];
                    const lineSpacingLimit = 100;

                    let currentLine = bestLine;
                    let mergedCount = 0;
                    while (mergedCount < 1) {
                        const nextLine = linePool.find(line => 
                            line.bbox.y0 > currentLine.bbox.y0 && 
                            line.bbox.y0 - currentLine.bbox.y1 < lineSpacingLimit &&
                            line.bbox.y1 - line.bbox.y0 <= 75 &&
                            normSearchTokens.some(nst => nst.length >= 3 && normalizeForMatching(line.text).includes(nst)) &&
                            !matchedInLines.includes(line)
                        );
                        if (nextLine) {
                            matchedInLines.push(nextLine);
                            currentLine = nextLine;
                            mergedCount++;
                        } else {
                            break;
                        }
                    }

                    // Extract matching words from each line, trimming labels if present
                    const allLineWords: OcrToken[] = [];
                    for (const line of matchedInLines) {
                        const matchedInLine = wordPool
                            .filter(w => {
                                const isSameY = w.bbox.y0 >= line.bbox.y0 - 6 && w.bbox.y1 <= line.bbox.y1 + 6;
                                if (!isSameY) return false;

                                const normW = normalizeForMatching(w.text);
                                if (normW.length === 0) return false;

                                return normSearchTokens.some(nst => {
                                    if (nst.length <= 2) {
                                        return normW === nst;
                                    }
                                    return normW.includes(nst) || nst.includes(normW);
                                });
                            })
                            .sort((a, b) => a.bbox.x0 - b.bbox.x0);

                        if (matchedInLine.length > 0) {
                            // Map the matched words directly, shifting them if they contain a label prefix
                            const lineWords = matchedInLine.map(w => {
                                let x0 = w.bbox.x0;
                                const normW = normalizeForMatching(w.text);
                                if (normW.length > 0) {
                                    let firstMatchIdx = -1;
                                    for (const nst of normSearchTokens) {
                                        const idx = normW.indexOf(nst);
                                        if (idx >= 0 && (firstMatchIdx === -1 || idx < firstMatchIdx)) {
                                            firstMatchIdx = idx;
                                        }
                                    }
                                    if (firstMatchIdx === -1) {
                                        const prefixes = ['นาย', 'นาง', 'นางสาว', 'mr', 'mrs', 'miss', 'ms'];
                                        for (const pref of prefixes) {
                                            const idx = normW.indexOf(normalizeForMatching(pref));
                                            if (idx >= 0 && (firstMatchIdx === -1 || idx < firstMatchIdx)) {
                                                firstMatchIdx = idx;
                                            }
                                        }
                                    }
                                    if (firstMatchIdx > 0) {
                                        const ratio = firstMatchIdx / normW.length;
                                        x0 = x0 + (w.bbox.x1 - x0) * ratio;
                                    }
                                }
                                return {
                                    text: w.text,
                                    bbox: {
                                        x0,
                                        y0: w.bbox.y0,
                                        x1: w.bbox.x1,
                                        y1: w.bbox.y1
                                    }
                                };
                            });

                            // Calculate minimum x0 and maximum x1 from the shifted matched words
                            const xMin = Math.min(...lineWords.map(w => w.bbox.x0));
                            const xMax = Math.max(...lineWords.map(w => w.bbox.x1));

                            // Include intermediate/typo words inside the span using midpoint checks
                            const completeLineWords = wordPool
                                .filter(w => {
                                    const isSameY = w.bbox.y0 >= line.bbox.y0 - 6 && w.bbox.y1 <= line.bbox.y1 + 6;
                                    if (!isSameY) return false;
                                    
                                    const midX = (w.bbox.x0 + w.bbox.x1) / 2;
                                    return midX >= xMin - 4 && midX <= xMax + 4;
                                })
                                .map(w => {
                                    // Use the shifted box coordinates if we shifted it
                                    const matchedShifted = lineWords.find(lw => lw.text === w.text && lw.bbox.x1 === w.bbox.x1);
                                    return matchedShifted || w;
                                })
                                .sort((a, b) => a.bbox.x0 - b.bbox.x0);

                            allLineWords.push(...completeLineWords);
                        }
                    }

                    if (allLineWords.length > 0) {
                        const tightBbox: BboxType = {
                            x0: Math.min(...allLineWords.map(w => w.bbox.x0)) - 6,
                            y0: Math.min(...allLineWords.map(w => w.bbox.y0)) - 3,
                            x1: Math.max(...allLineWords.map(w => w.bbox.x1)) + 6,
                            y1: Math.max(...allLineWords.map(w => w.bbox.y1)) + 3,
                        };

                        return {
                            bbox: tightBbox,
                            matchedWords: allLineWords,
                        };
                    }

                    return {
                        bbox: bestLine.bbox,
                        matchedWords: [{ text: '', bbox: bestLine.bbox }],
                    };
                }

                // 2. Fallback: WORD-level, group by Y
                const matchedWords = wordPool.filter(w => {
                    const normW = normalizeForMatching(w.text);
                    if (normW.length === 0) return false;
                    return normSearchTokens.some(nst => normW.includes(nst) || nst.includes(normW));
                });
                if (matchedWords.length === 0) return { bbox: null, matchedWords: [] };

                const BUCKET = 25;
                const yGroups = new Map<number, OcrToken[]>();
                for (const word of matchedWords) {
                    const midY = Math.round((word.bbox.y0 + word.bbox.y1) / 2 / BUCKET) * BUCKET;
                    if (!yGroups.has(midY)) yGroups.set(midY, []);
                    yGroups.get(midY)!.push(word);
                }

                let bestGroup: OcrToken[] = [];
                for (const [, group] of yGroups) {
                    if (group.length > bestGroup.length) bestGroup = group;
                }
                if (bestGroup.length === 0) return { bbox: null, matchedWords: [] };

                const sorted = bestGroup.sort((a, b) => a.bbox.x0 - b.bbox.x0);
                const tightBbox: BboxType = {
                    x0: sorted[0].bbox.x0 - 6,
                    y0: Math.min(...sorted.map(w => sorted[0].bbox.y0)) - 3,
                    x1: sorted[sorted.length - 1].bbox.x1 + 6,
                    y1: Math.max(...sorted.map(w => sorted[0].bbox.y1)) + 3,
                };

                return {
                    bbox: tightBbox,
                    matchedWords: sorted,
                };
            };

            const flashWord = async (bbox: BboxType, ms = 90) => {
                activeWordBboxRef.current = bbox;
                await new Promise(res => setTimeout(res, ms));
                activeWordBboxRef.current = null;
                await new Promise(res => setTimeout(res, 30));
            };

            // Process Fields Step by Step
            const parsedResults = parseAllSteps(ocrText);
            let found = 0;
            const newStepBoxes: Record<string, BboxType> = {};

            for (const r of parsedResults) {
                setStatusText(`กำลังตรวจสอบ: ${r.step.label}`);
                updateStep(r.step.id, { state: 'scanning' });

                await new Promise(res => setTimeout(res, 180));

                if (r.isFound && r.value) {
                    const { bbox, matchedWords } = findBboxWithWords(r.value);

                    for (const word of matchedWords) {
                        const symbols = getSymbolsForBbox(word.bbox);
                        if (symbols.length > 1) {
                            for (const sym of symbols) {
                                await flashWord(sym.bbox, 55);
                            }
                        } else {
                            await flashWord(word.bbox, 90);
                        }
                    }

                    updateStep(r.step.id, { state: 'found', value: r.value });
                    found++;

                    if (bbox) {
                        newStepBoxes[r.step.id] = bbox;
                        setOcrStepBoxes({ ...newStepBoxes });
                    }

                    await new Promise(res => setTimeout(res, 120));

                } else {
                    updateStep(r.step.id, { state: 'notfound', showActions: true });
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

        } catch (err: any) {
            console.error(err);
            setStatus('error');
            const errorMessage = err?.message || err?.toString() || 'Unknown error';
            setStatusText(`เกิดข้อผิดพลาด: ${errorMessage}`);
            toast.error(`OCR Error: ${errorMessage}`);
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

                {/* Left: Image / Canvas */}
                <OcrImageViewer 
                    imageSrc={imageSrc}
                    status={status}
                    ocrWords={ocrWords}
                    ocrStepBoxes={ocrStepBoxes}
                    activeWordBboxRef={activeWordBboxRef}
                />

                {/* Right: Tabbed Sidebar */}
                <OcrSidebar 
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    status={status}
                    statusText={statusText}
                    progress={progress}
                    steps={steps}
                    rawText={rawText}
                    fileSizeKb={fileSizeKb}
                    imageWidth={imageWidth}
                    imageHeight={imageHeight}
                    onRunOcr={runOcr}
                    onActionClick={handleActionClick}
                />
            </div>
        </div>,
        document.body
    );
};
