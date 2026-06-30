import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { TbX } from 'react-icons/tb';
import { toast } from 'sonner';
import { SCAN_STEPS, parseAllSteps, type ScanStep } from './utils/idCardOcr';
import { OcrImageViewer } from './OcrImageViewer';
import { OcrSidebar } from './OcrSidebar';

// Dynamic import for Tesseract to avoid Vite bundling issues
const getTesseract = async () => {
    const moduleName = 'tesseract.js';
    const Tesseract = await import(/* @vite-ignore */ moduleName);
    return Tesseract.default;
};

interface OcrScannerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm?: (data: any) => void;
    imageSrc?: string;
    fileSizeKb?: number;
    imageWidth?: number;
    imageHeight?: number;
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
type OcrToken = { text: string; bbox: BboxType; confidence?: number };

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
    const activeWorkerRef = useRef<any>(null);
    const scanIdRef = useRef<number>(0);

    const cancelActiveScan = async () => {
        scanIdRef.current++;
        if (activeWorkerRef.current) {
            try {
                await activeWorkerRef.current.terminate();
            } catch (e) {
                console.error('Error terminating worker:', e);
            }
            activeWorkerRef.current = null;
        }
    };


    // ── Helper functions for state updates ──
    const updateStep = (id: string, updates: Partial<OcrStepData>) => {
        setSteps(prev => prev.map(s => s.step.id === id ? { ...s, ...updates } : s));
    };

    // ── Preprocess Image for OCR (Grayscale & 300 DPI Equivalent) ──
    const preprocessForOCR = async (src: string): Promise<string> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) return resolve(src);

                // 1. ปรับความละเอียดเป็น 300 DPI (บัตรประชาชนกว้าง ~3.37 นิ้ว x 300 = ~1012 px)
                // ขยายใหญ่ขึ้นนิดหน่อยเผื่อบัตรที่ถ่ายมาไม่เต็มเฟรม
                const targetWidth = 1500;
                const scale = targetWidth / img.width;
                canvas.width = targetWidth;
                canvas.height = img.height * scale;

                // 2. ใช้ CSS Filter แบบ Grayscale แทนการบังคับ Binarization (ตัดขาว-ดำล้วน)
                // เพราะ Tesseract AI (LSTM) ควรอ่านภาพที่มีขอบนุ่ม (Anti-aliasing) จะแม่นยำกว่าภาพที่ขอบหยักจากการตัดขาวดำ
                ctx.filter = 'grayscale(100%) contrast(140%) brightness(105%)';

                // วาดภาพต้นฉบับลง Canvas
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                resolve(canvas.toDataURL('image/jpeg', 0.95));
            };
            img.src = src;
        });
    };

    // ── Main OCR Runner ──
    const runOcr = async () => {
        if (!imageSrc) return;
        const scanId = ++scanIdRef.current;
        setStatus('scanning');
        setProgress(0);
        setStatusText('กำลังเตรียมภาพ...');
        setRawText('');
        setOcrWords([]);
        setOcrStepBoxes({});
        activeWordBboxRef.current = null;
        setSteps(SCAN_STEPS.map(s => ({ step: s, state: 'pending' })));

        try {
            const ocrOptimizedImage = await preprocessForOCR(imageSrc || '');
            if (scanId !== scanIdRef.current) return;
            setStatusText('กำลังสแกนข้อความ...');

            // ── Use createWorker to enable hOCR output (required for bbox data) ──
            const Tesseract = await getTesseract();
            const worker = await Tesseract.createWorker('tha+eng', 1, {
                corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/tesseract-core.wasm.js',
                workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/worker.min.js',
                logger: (m: any) => {
                    if (scanId !== scanIdRef.current) return;
                    if (m.status === 'recognizing text') {
                        const pct = Math.round((m.progress || 0) * 100);
                        setProgress(pct);
                        setStatusText(`กำลังสแกน... ${pct}%`);
                    } else if (m.status && (m.status.includes('loading') || m.status.includes('initializing'))) {
                        setStatusText('กำลังโหลด AI Model...');
                    }
                },
                // @ts-expect-error tesseract.js worker options include langPath
                langPath: 'https://tessdata.projectnaptha.com/4.0.0_best'
            });

            if (scanId !== scanIdRef.current) {
                await worker.terminate();
                return;
            }

            activeWorkerRef.current = worker;

            const result = await worker.recognize(ocrOptimizedImage, {}, {
                hocr: true,
                blocks: true,
                text: true,
                tsv: true
            } as any);

            activeWorkerRef.current = null;
            await worker.terminate();

            if (scanId !== scanIdRef.current) return;

            let ocrText = result.data.text;
            setRawText(ocrText.split('\n').filter((l: string) => l.trim().length > 1).join('\n'));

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
                    const [, sx0, sy0, sx1, sy1] = m;
                    if (!sx0 || !sy0 || !sx1 || !sy1) return null;
                    const x0 = +sx0, y0 = +sy0, x1 = +sx1, y1 = +sy1;
                    if (x1 > IMG_MAX_X || x0 < 0 || x1 <= x0 || y1 <= y0) return null;

                    const confMatch = /x_wconf\s+(\d+)/.exec(title);
                    const confidence = confMatch && confMatch[1] ? parseInt(confMatch[1], 10) : 100;

                    return { text, bbox: { x0, y0, x1, y1 }, confidence };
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
                                const rawText = sym.text;
                                if (sym.bbox && typeof rawText === 'string') {
                                    const text = rawText.trim();
                                    if (text) {
                                        symbolPool.push({ text, bbox: sym.bbox });
                                    }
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
                    .replace(/-/g, ' ')
                    .replace(/\//g, ' ')
                    .replace(/\u0E2F/g, ' ')
                    .split(/\s+/)
                    .map(t => t.trim())
                    .filter(t => t.length >= 1);
                if (searchTokens.length === 0) return { bbox: null, matchedWords: [] };

                const normSearchTokens = searchTokens.map(st => normalizeForMatching(st)).filter(t => t.length > 0);
                if (normSearchTokens.length === 0) return { bbox: null, matchedWords: [] };

                // 1. Search LINE-level for the best line matching target tokens
                let bestLine: OcrToken | null = null;
                let bestScore = 0;

                for (const line of linePool) {
                    const lineHt = line.bbox.y1 - line.bbox.y0;
                    if (lineHt > 80) continue; // Skip large paragraphs/blocks

                    const normLineText = normalizeForMatching(line.text);
                    // Score = count of search tokens found in this line
                    const score = normSearchTokens.filter(nst => normLineText.includes(nst)).length;
                    if (score > bestScore) {
                        bestScore = score;
                        bestLine = line;
                    }
                }

                // Threshold: at least 30% of tokens must match to accept the line
                const minScore = Math.max(1, Math.ceil(normSearchTokens.length * 0.3));

                if (bestLine && bestScore >= minScore) {
                    const line = bestLine;

                    // Find matched words in wordPool that are on this line
                    const matchedInLine = wordPool
                        .filter(w => {
                            // Check if word Y is within the line vertical boundaries (with 10px margin)
                            const isSameY = w.bbox.y0 >= line.bbox.y0 - 10 && w.bbox.y1 <= line.bbox.y1 + 10;
                            if (!isSameY) return false;

                            const normW = normalizeForMatching(w.text);
                            if (normW.length === 0) return false;

                            return normSearchTokens.some(nst => {
                                // Permissive matching since we are already on the correct line
                                return normW.includes(nst) || nst.includes(normW);
                            });
                        })
                        .sort((a, b) => a.bbox.x0 - b.bbox.x0);

                    if (matchedInLine.length > 0) {
                        const xMin = Math.min(...matchedInLine.map(w => w.bbox.x0));
                        const xMax = Math.max(...matchedInLine.map(w => w.bbox.x1));

                        // Include any word in between to bridge gaps (excluding words to the left of xMin, like labels)
                        const allLineWords = wordPool
                            .filter(w => {
                                const isSameY = w.bbox.y0 >= line.bbox.y0 - 10 && w.bbox.y1 <= line.bbox.y1 + 10;
                                if (!isSameY) return false;
                                const midX = (w.bbox.x0 + w.bbox.x1) / 2;
                                return midX >= xMin - 5 && midX <= xMax + 5;
                            })
                            .sort((a, b) => a.bbox.x0 - b.bbox.x0);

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

                    // Fallback to whole line bbox if word-level mapping failed
                    return {
                        bbox: line.bbox,
                        matchedWords: [{ text: line.text, bbox: line.bbox }],
                    };
                }

                // 2. Fallback: WORD-level search, group by Y coordinate (within 35px bucket for stability)
                const matchedWords = wordPool.filter(w => {
                    const normW = normalizeForMatching(w.text);
                    if (normW.length === 0) return false;
                    return normSearchTokens.some(nst => normW.includes(nst) || nst.includes(normW));
                });
                if (matchedWords.length === 0) return { bbox: null, matchedWords: [] };

                const BUCKET = 35; // Larger bucket for rotated cards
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

                const sorted = [...bestGroup].sort((a, b) => a.bbox.x0 - b.bbox.x0);
                const firstWord = sorted[0];
                const lastWord = sorted[sorted.length - 1];
                if (!firstWord || !lastWord) return { bbox: null, matchedWords: [] };

                const xMin = firstWord.bbox.x0;
                const xMax = lastWord.bbox.x1;
                const sampleY = (firstWord.bbox.y0 + firstWord.bbox.y1) / 2;

                // Grab all words on the same horizontal plane between xMin and xMax
                const finalWords = wordPool
                    .filter(w => {
                        const midY = (w.bbox.y0 + w.bbox.y1) / 2;
                        if (Math.abs(midY - sampleY) > 20) return false;
                        const midX = (w.bbox.x0 + w.bbox.x1) / 2;
                        return midX >= xMin - 5 && midX <= xMax + 5;
                    })
                    .sort((a, b) => a.bbox.x0 - b.bbox.x0);

                if (finalWords.length === 0) return { bbox: null, matchedWords: [] };
                const fFirst = finalWords[0];
                const fLast = finalWords[finalWords.length - 1];
                if (!fFirst || !fLast) return { bbox: null, matchedWords: [] };

                const tightBbox: BboxType = {
                    x0: fFirst.bbox.x0 - 6,
                    y0: Math.min(...finalWords.map(w => w.bbox.y0)) - 3,
                    x1: fLast.bbox.x1 + 6,
                    y1: Math.max(...finalWords.map(w => w.bbox.y1)) + 3,
                };

                return {
                    bbox: tightBbox,
                    matchedWords: finalWords,
                };
            };

            const THAI_MONTH_PAT = 'ม\\.?ค\\.?|ก\\.?พ\\.?|มี\\.?ค\\.?|เม\\.?ย\\.?|พ\\.?ค\\.?|มิ\\.?ย\\.?|ม\\.?ย\\.?|ก\\.?ค\\.?|ส\\.?ค\\.?|ก\\.?ย\\.?|ต\\.?ค\\.?|พ\\.?ย\\.?|ธ\\.?ค\\.?';
            const ENG_MONTH_PAT = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec';

            // ── New Field-aware Bbox Matcher to prevent yellow boxes jumping randomly ──
            const findFieldBbox = (fieldId: string, value: string): BboxResult => {
                const valTokens = value
                    .replace(/-/g, ' ')
                    .replace(/\//g, ' ')
                    .replace(/\u0E2F/g, ' ')
                    .split(/\s+/)
                    .map(t => t.trim())
                    .filter(t => t.length > 0);
                const normValTokens = valTokens.map(t => normalizeForMatching(t)).filter(t => t.length > 0);

                const getLineScore = (line: OcrToken): number => {
                    const lineText = line.text;
                    const normLine = normalizeForMatching(lineText);

                    let tokenScore = 0;
                    for (const nst of normValTokens) {
                        if (normLine.includes(nst)) {
                            tokenScore += 15;
                        } else {
                            const shared = normValTokens.filter(nst => {
                                if (nst.length >= 3 && normLine.includes(nst.substring(0, 3))) return true;
                                if (normLine.length >= 3 && nst.includes(normLine.substring(0, 3))) return true;
                                return false;
                            }).length;
                            tokenScore += shared * 8;
                        }
                    }

                    let heuristicScore = 0;
                    const cleanLineText = lineText.toLowerCase();

                    switch (fieldId) {
                        case 'idNumber': {
                            const digitsCount = (lineText.match(/\d/g) || []).length;
                            if (digitsCount >= 10) heuristicScore += 60;
                            if (digitsCount >= 5) heuristicScore += 25;
                            if (cleanLineText.includes('identification') || cleanLineText.includes('เลขประจำตัว')) {
                                heuristicScore += 40;
                            }
                            break;
                        }

                        case 'thaiName':
                            if (/(นาย|นาง|นางสาว|น\.ส\.)/.test(lineText)) heuristicScore += 60;
                            if (/(ชื่อตัว|ชื่อสกุล|ชื่อตัวและชื่อสกุล|ชือตัว)/.test(lineText)) heuristicScore += 40;
                            break;

                        case 'engName':
                            if (/(mr|mrs|miss|ms)\.?\b/i.test(lineText)) heuristicScore += 60;
                            if (/name/i.test(lineText) && !/last/i.test(lineText)) heuristicScore += 40;
                            break;

                        case 'engLastName':
                            if (/last\s*name|lastname|lest/i.test(lineText)) heuristicScore += 60;
                            break;

                        case 'thaiDob':
                        case 'engDob':
                            if (/เกิดวันที่|birth|born|เกิด/i.test(lineText)) heuristicScore += 60;
                            if (/\b(19\d{2}|20\d{2}|24\d{2}|25\d{2})\b/.test(lineText)) heuristicScore += 30;
                            break;

                        case 'religion':
                            if (/ศาสนา|religion|พุทธ|คริสต์|อิสลาม/i.test(lineText)) heuristicScore += 60;
                            break;

                        case 'address':
                            if (/ที่อยู่|address|หมู่|หมู|ต\.|ตำบล|อ\.|อำเภอ|จ\.|จังหวัด/i.test(lineText)) heuristicScore += 50;
                            if (/^\d+\s*\//.test(lineText.trim())) heuristicScore += 25;
                            break;

                        case 'issueDate':
                            if (/วันออกบัตร|issue|ออกบัตร/i.test(lineText)) heuristicScore += 60;
                            break;

                        case 'expiryDate':
                            if (/วันหมดอายุ|expiry|หมดอายุ/i.test(lineText)) heuristicScore += 60;
                            break;

                        case 'issuer':
                            if (/เจ้าพนักงาน|issuer|ผู้ออกบัตร|ออกบัตร/i.test(lineText) && !/วัน/i.test(lineText)) heuristicScore += 60;
                            break;
                    }

                    return tokenScore + heuristicScore;
                };

                if (fieldId === 'engLastName') {
                    const engNameLineResult = findFieldBbox('engName', '');
                    if (engNameLineResult.bbox) {
                        const engNameY = (engNameLineResult.bbox.y0 + engNameLineResult.bbox.y1) / 2;
                        const candidates = linePool
                            .filter(l => {
                                const midY = (l.bbox.y0 + l.bbox.y1) / 2;
                                return midY > engNameY && midY - engNameY < 90;
                            })
                            .sort((a, b) => a.bbox.y0 - b.bbox.y0);

                        if (candidates.length > 0) {
                            const bestLine = candidates[0];
                            if (bestLine) {
                                const lineWords = wordPool
                                    .filter(w => w.bbox.y0 >= bestLine.bbox.y0 - 5 && w.bbox.y1 <= bestLine.bbox.y1 + 5)
                                    .sort((a, b) => a.bbox.x0 - b.bbox.x0);

                                const valueWords = lineWords.filter(w => !/last|name|lest/i.test(w.text));
                                if (valueWords.length > 0) {
                                    const vFirst = valueWords[0];
                                    const vLast = valueWords[valueWords.length - 1];
                                    if (vFirst && vLast) {
                                        const tightBbox: BboxType = {
                                            x0: vFirst.bbox.x0 - 6,
                                            y0: Math.min(...valueWords.map(w => w.bbox.y0)) - 3,
                                            x1: vLast.bbox.x1 + 6,
                                            y1: Math.max(...valueWords.map(w => w.bbox.y1)) + 3,
                                        };
                                        return { bbox: tightBbox, matchedWords: valueWords };
                                    }
                                }
                                return { bbox: bestLine.bbox, matchedWords: lineWords };
                            }
                        }
                    }
                }

                if (fieldId === 'address') {
                    const addrLines = linePool.filter(l => {
                        const text = l.text;
                        const isAddr = /ที่อยู่|address|หมู่|หมู|ต\.|ตำบล|อ\.|อำเภอ|จ\.|จังหวัด/i.test(text) ||
                            (/^\d+\s*\//.test(text.trim())) ||
                            (text.includes('ตรอก') || text.includes('ซอย') || text.includes('ถนน') || text.includes('ถ.'));

                        const isNoise = /เกิดวันที่|ออกบัตร|หมดอายุ|birth|issue|expiry|ศาสนา|religion/i.test(text);
                        return isAddr && !isNoise;
                    });

                    if (addrLines.length > 0) {
                        const addrWords: OcrToken[] = [];
                        for (const line of addrLines) {
                            const words = wordPool
                                .filter(w => w.bbox.y0 >= line.bbox.y0 - 8 && w.bbox.y1 <= line.bbox.y1 + 8)
                                .filter(w => !/ที่อยู่|address/gi.test(w.text));
                            addrWords.push(...words);
                        }

                        if (addrWords.length > 0) {
                            const tightBbox: BboxType = {
                                x0: Math.min(...addrWords.map(w => w.bbox.x0)) - 6,
                                y0: Math.min(...addrWords.map(w => w.bbox.y0)) - 3,
                                x1: Math.max(...addrWords.map(w => w.bbox.x1)) + 6,
                                y1: Math.max(...addrWords.map(w => w.bbox.y1)) + 3,
                            };
                            return {
                                bbox: tightBbox,
                                matchedWords: addrWords.sort((a, b) => a.bbox.y0 - b.bbox.y0 || a.bbox.x0 - b.bbox.x0)
                            };
                        }
                    }
                }

                let bestLine: OcrToken | null = null;
                let maxScore = 0;

                for (const line of linePool) {
                    const lineHt = line.bbox.y1 - line.bbox.y0;
                    if (lineHt > 100) continue;

                    const score = getLineScore(line);
                    if (score > maxScore) {
                        maxScore = score;
                        bestLine = line;
                    }
                }

                if (bestLine && maxScore > 15) {
                    const line = bestLine;
                    const lineWords = wordPool
                        .filter(w => w.bbox.y0 >= line.bbox.y0 - 12 && w.bbox.y1 <= line.bbox.y1 + 12)
                        .sort((a, b) => a.bbox.x0 - b.bbox.x0);

                    if (lineWords.length > 0) {
                        let valueWords = lineWords;

                        if (fieldId === 'idNumber') {
                            valueWords = lineWords.filter(w => /\d/.test(w.text));
                        } else if (fieldId === 'thaiName') {
                            valueWords = lineWords.filter(w => !/ชื่อ|ตัว|และ|สกุล|ข้อ|ข็อ|ชือ/g.test(w.text));
                        } else if (fieldId === 'engName') {
                            valueWords = lineWords.filter(w => !/name/i.test(w.text));
                        } else if (fieldId === 'thaiDob' || fieldId === 'engDob') {
                            valueWords = lineWords.filter(w => /\d/.test(w.text) || new RegExp(THAI_MONTH_PAT, 'i').test(w.text) || new RegExp(ENG_MONTH_PAT, 'i').test(w.text));
                        } else if (fieldId === 'religion') {
                            valueWords = lineWords.filter(w => !/ศาสนา|religion/i.test(w.text));
                        } else if (fieldId === 'issueDate' || fieldId === 'expiryDate') {
                            valueWords = lineWords.filter(w => /\d/.test(w.text) || new RegExp(THAI_MONTH_PAT, 'i').test(w.text) || new RegExp(ENG_MONTH_PAT, 'i').test(w.text));
                        } else if (fieldId === 'issuer') {
                            valueWords = lineWords.filter(w => !/เจ้าพนักงาน|ออกบัตร|ท้องถิ่น|กรุงเทพมหานคร/g.test(w.text));
                        }

                        if (valueWords.length === 0) valueWords = lineWords;

                        const tightBbox: BboxType = {
                            x0: Math.min(...valueWords.map(w => w.bbox.x0)) - 6,
                            y0: Math.min(...valueWords.map(w => w.bbox.y0)) - 3,
                            x1: Math.max(...valueWords.map(w => w.bbox.x1)) + 6,
                            y1: Math.max(...valueWords.map(w => w.bbox.y1)) + 3,
                        };

                        return { bbox: tightBbox, matchedWords: valueWords };
                    }
                    return { bbox: line.bbox, matchedWords: [{ text: line.text, bbox: line.bbox }] };
                }

                return findBboxWithWords(value);
            };

            const checkCancelled = () => scanId !== scanIdRef.current;

            const flashWord = async (bbox: BboxType, ms = 90) => {
                if (checkCancelled()) return;
                activeWordBboxRef.current = bbox;
                await new Promise(res => setTimeout(res, ms));
                if (checkCancelled()) return;
                activeWordBboxRef.current = null;
                await new Promise(res => setTimeout(res, 30));
            };

            // ── Deep Crop Re-Scan for Low Confidence Words ──
            const lowConfWords = wordPool.filter(w => w.confidence !== undefined && w.confidence < 70 && w.text.length >= 2);
            if (lowConfWords.length > 0 && scanId === scanIdRef.current) {
                setStatusText(`กำลังสแกนซ่อมแซมจุดที่อ่านยาก... (0/${lowConfWords.length})`);
                try {
                    const Tesseract = await getTesseract();
                    const repairWorker = await Tesseract.createWorker('tha', 1, {
                        corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/tesseract-core.wasm.js',
                        workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/worker.min.js',
                        // @ts-expect-error tesseract.js worker options include langPath
                        langPath: 'https://tessdata.projectnaptha.com/4.0.0_best'
                    });

                    if (scanId !== scanIdRef.current) {
                        await repairWorker.terminate();
                        return;
                    }

                    activeWorkerRef.current = repairWorker;
                    const img = new Image();
                    img.src = ocrOptimizedImage;
                    await new Promise(r => { img.onload = r; });
                    const cropCanvas = document.createElement('canvas');
                    const cropCtx = cropCanvas.getContext('2d');

                    let repairedCount = 0;
                    for (let i = 0; i < lowConfWords.length; i++) {
                        if (scanId !== scanIdRef.current) break;
                        const word = lowConfWords[i];
                        if (!word || !cropCtx || word.confidence === undefined) continue;

                        setStatusText(`กำลังสแกนซ่อมแซมจุดที่อ่านยาก... (${i + 1}/${lowConfWords.length})`);

                        // Add padding to bbox and scale up 3x for clarity
                        const pad = 4;
                        const cw = (word.bbox.x1 - word.bbox.x0) + pad * 2;
                        const ch = (word.bbox.y1 - word.bbox.y0) + pad * 2;
                        const scale = 3;
                        cropCanvas.width = cw * scale;
                        cropCanvas.height = ch * scale;
                        cropCtx.imageSmoothingEnabled = false;
                        cropCtx.clearRect(0, 0, cropCanvas.width, cropCanvas.height);

                        // Draw cropped region from optimized image
                        cropCtx.drawImage(
                            img,
                            Math.max(0, word.bbox.x0 - pad),
                            Math.max(0, word.bbox.y0 - pad),
                            cw, ch,
                            0, 0, cropCanvas.width, cropCanvas.height
                        );

                        const reOcr = await repairWorker.recognize(cropCanvas.toDataURL('image/jpeg', 1.0), {}, { hocr: true } as any);
                        const newConf = reOcr.data.confidence;
                        const newText = reOcr.data.text.trim();

                        // Replace if confidence improved
                        if (newConf > word.confidence && newText.length > 0 && /[\u0E00-\u0E7Fa-zA-Z0-9]/.test(newText)) {
                            // Regex escape word.text for replacement
                            const escapedOld = word.text.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
                            ocrText = ocrText.replace(new RegExp(escapedOld, 'g'), newText);
                            word.text = newText;
                            word.confidence = newConf;
                            repairedCount++;
                        }
                    }

                    await repairWorker.terminate();
                    activeWorkerRef.current = null;

                    if (repairedCount > 0) {
                        setRawText(ocrText.split('\n').filter((l: string) => l.trim().length > 1).join('\n'));
                    }
                } catch (err) {
                    console.error('Deep crop repair error', err);
                }
            }

            // Process Fields Step by Step
            const parsedResults = parseAllSteps(ocrText);
            let found = 0;
            const newStepBoxes: Record<string, BboxType> = {};

            for (const r of parsedResults) {
                if (checkCancelled()) return;
                setStatusText(`กำลังตรวจสอบ: ${r.step.label}`);
                updateStep(r.step.id, { state: 'scanning' });

                await new Promise(res => setTimeout(res, 180));
                if (checkCancelled()) return;

                if (r.isFound && r.value) {
                    const { bbox, matchedWords } = findFieldBbox(r.step.id, r.value);

                    // Set the green bounding box IMMEDIATELY so the user sees it anchor first!
                    if (bbox) {
                        newStepBoxes[r.step.id] = bbox;
                        setOcrStepBoxes({ ...newStepBoxes });
                    }

                    for (const word of matchedWords) {
                        const symbols = getSymbolsForBbox(word.bbox);
                        if (symbols.length > 1) {
                            for (const sym of symbols) {
                                if (checkCancelled()) return;
                                await flashWord(sym.bbox, 55);
                            }
                        } else {
                            if (checkCancelled()) return;
                            await flashWord(word.bbox, 90);
                        }
                    }

                    if (checkCancelled()) return;
                    updateStep(r.step.id, { state: 'found', value: r.value });
                    found++;

                    await new Promise(res => setTimeout(res, 120));
                    if (checkCancelled()) return;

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

                    if (checkCancelled()) return;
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

            if (checkCancelled()) return;
            setStatus('done');
            setStatusText(`สแกนเสร็จสิ้น พบข้อมูล ${found}/${parsedResults.length} รายการ`);

        } catch (err: any) {
            if (scanId !== scanIdRef.current) return;
            console.error(err);
            setStatus('error');
            const errorMessage = err?.message || err?.toString() || 'Unknown error';
            setStatusText(`เกิดข้อผิดพลาด: ${errorMessage}`);
            toast.error(`OCR Error: ${errorMessage}`);
        }
    };

    // ── Reset state when modal opens or imageSrc changes (Requires manual click to run) ──
    useEffect(() => {
        cancelActiveScan();
        setStatus('idle');
        setProgress(0);
        setStatusText('กดปุ่มเพื่อเริ่มสแกนบัตรประชาชน');
        setRawText('');
        setOcrWords([]);
        setOcrStepBoxes({});
        activeWordBboxRef.current = null;
        setSteps(SCAN_STEPS.map(s => ({ step: s, state: 'pending' })));

        return () => {
            cancelActiveScan();
        };
    }, [isOpen, imageSrc]);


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
                    imageSrc={imageSrc || ''}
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
                    fileSizeKb={fileSizeKb || 0}
                    imageWidth={imageWidth || 0}
                    imageHeight={imageHeight || 0}
                    onRunOcr={runOcr}
                    onActionClick={handleActionClick}
                />
            </div>
        </div>,
        document.body
    );
};
