import { useState, useRef, useEffect, MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent } from 'react';
import { TbCheck, TbX, TbRefresh, TbWand, TbTextSize, TbRectangle } from 'react-icons/tb';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';

interface Point {
  x: number;
  y: number;
}

export interface RedactBox {
    xPct: number;
    yPct: number;
    wPct: number;
    hPct: number;
}

interface ManualCropModalProps {
  imageSrc: string;
  perspectiveWarp?: (
    img: HTMLImageElement | HTMLCanvasElement, 
    points: Point[], 
    enhance?: boolean,
    watermarkText?: string,
    redactBox?: RedactBox | null
  ) => string | null;
  detectCard?: (img: HTMLImageElement | HTMLCanvasElement) => Point[] | null;
  onConfirm: (croppedImage: string) => void;
  onCancel: () => void;
}

export const ManualCropModal = ({ imageSrc, perspectiveWarp, detectCard, onConfirm, onCancel }: ManualCropModalProps) => {
  const primaryColor = localStorage.getItem('primaryColor') || '#f97316';
  const primaryRgba = (alpha: number) => {
    const clean = primaryColor.replace(/^#/, '');
    const r = parseInt(clean.substring(0, 2), 16) || 249;
    const g = parseInt(clean.substring(2, 4), 16) || 115;
    const b = parseInt(clean.substring(4, 6), 16) || 22;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const highResCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  
  // UI State
  const [corners, setCorners] = useState<Point[]>([]);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [enhance, setEnhance] = useState(false);
  
  // Security Features State
  const [watermarkText, setWatermarkText] = useState("ใช้สำหรับทำธุรกรรมกับ Sunshine เท่านั้น");
  const [isWatermarkEnabled, setIsWatermarkEnabled] = useState(false);
  
  const [redactBox, setRedactBox] = useState<RedactBox | null>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [draggingRedact, setDraggingRedact] = useState(false);
  const [resizingRedact, setResizingRedact] = useState(false);
  const [dragStart, setDragStart] = useState<{x: number, y: number} | null>(null);

  // Loupe state
  const [pointerPos, setPointerPos] = useState<Point | null>(null);

  const initCorners = (canvas?: HTMLCanvasElement) => {
    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    if (canvas && detectCard) {
        try {
            const detectedPoints = detectCard(canvas);
            if (detectedPoints?.length === 4) {
                const scaleX = rect.width / canvas.width;
                const scaleY = rect.height / canvas.height;
                setCorners(detectedPoints.map(p => ({
                    x: p.x * scaleX,
                    y: p.y * scaleY
                })));
                return;
            }
        } catch (e) {
            console.error("Auto detect failed", e);
        }
    }

    const padX = w * 0.1;
    const padY = h * 0.1;
    setCorners([
      { x: padX, y: padY },
      { x: w - padX, y: padY },
      { x: w - padX, y: h - padY },
      { x: padX, y: h - padY },
    ]);
  };

  const getEventPoint = (e: ReactMouseEvent | ReactTouchEvent | MouseEvent | TouchEvent, el: HTMLElement): Point | null => {
    const rect = el.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0]?.clientX ?? 0;
      clientY = e.touches[0]?.clientY ?? 0;
    } else if ('clientX' in e) {
      clientX = (e as any).clientX;
      clientY = (e as any).clientY;
    }
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(clientY - rect.top, rect.height));
    return { x, y };
  };

  const handlePointerDown = (idx: number, e: ReactMouseEvent | ReactTouchEvent) => {
    e.preventDefault();
    setDraggingIdx(idx);
    if (imgRef.current) {
        const pt = getEventPoint(e, imgRef.current);
        if (pt) setPointerPos(pt);
    }
  };

  // Main Image Drag
  useEffect(() => {
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (draggingIdx === null || !imgRef.current) return;
      const pt = getEventPoint(e, imgRef.current);
      if (!pt) return;
      setPointerPos(pt);
      setCorners(prev => {
        const next = [...prev];
        next[draggingIdx] = pt;
        return next;
      });
    };
    const handlePointerUp = () => {
      setDraggingIdx(null);
      setPointerPos(null);
    };

    if (draggingIdx !== null) {
      globalThis.addEventListener('mousemove', handlePointerMove, { passive: false });
      globalThis.addEventListener('touchmove', handlePointerMove, { passive: false });
      globalThis.addEventListener('mouseup', handlePointerUp);
      globalThis.addEventListener('touchend', handlePointerUp);
    }
    return () => {
      globalThis.removeEventListener('mousemove', handlePointerMove);
      globalThis.removeEventListener('touchmove', handlePointerMove);
      globalThis.removeEventListener('mouseup', handlePointerUp);
      globalThis.removeEventListener('touchend', handlePointerUp);
    };
  }, [draggingIdx]);

  // Redact Box Drag & Resize
  useEffect(() => {
    const handleRedactMove = (e: MouseEvent | TouchEvent) => {
      if (!redactBox || !previewContainerRef.current || !dragStart || (!draggingRedact && !resizingRedact)) return;
      
      const pt = getEventPoint(e, previewContainerRef.current);
      if (!pt) return;
      
      const rect = previewContainerRef.current.getBoundingClientRect();
      const dx = (pt.x - dragStart.x) / rect.width;
      const dy = (pt.y - dragStart.y) / rect.height;
      
      if (draggingRedact) {
          setRedactBox(prev => prev ? {
              ...prev,
              xPct: Math.max(0, Math.min(1 - prev.wPct, prev.xPct + dx)),
              yPct: Math.max(0, Math.min(1 - prev.hPct, prev.yPct + dy))
          } : null);
      } else if (resizingRedact) {
          setRedactBox(prev => prev ? {
              ...prev,
              wPct: Math.max(0.05, Math.min(1 - prev.xPct, prev.wPct + dx)),
              hPct: Math.max(0.05, Math.min(1 - prev.yPct, prev.hPct + dy))
          } : null);
      }
      setDragStart(pt);
    };

    const handleRedactUp = () => {
      setDraggingRedact(false);
      setResizingRedact(false);
      setDragStart(null);
    };

    if (draggingRedact || resizingRedact) {
      globalThis.addEventListener('mousemove', handleRedactMove, { passive: false });
      globalThis.addEventListener('touchmove', handleRedactMove, { passive: false });
      globalThis.addEventListener('mouseup', handleRedactUp);
      globalThis.addEventListener('touchend', handleRedactUp);
    }
    return () => {
      globalThis.removeEventListener('mousemove', handleRedactMove);
      globalThis.removeEventListener('touchmove', handleRedactMove);
      globalThis.removeEventListener('mouseup', handleRedactUp);
      globalThis.removeEventListener('touchend', handleRedactUp);
    };
  }, [draggingRedact, resizingRedact, dragStart, redactBox]);

  const generatePreview = () => {
    if (corners.length !== 4 || !imgRef.current || !perspectiveWarp || !highResCanvasRef.current) return null;
    
    const rect = imgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    
    const canvas = highResCanvasRef.current;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const naturalPoints = corners.map(p => ({
        x: p.x * scaleX,
        y: p.y * scaleY
    }));

    try {
        const watermark = isWatermarkEnabled ? watermarkText : "";
        return perspectiveWarp(canvas, naturalPoints, enhance, watermark, redactBox);
    } catch (e) {
        console.error("Preview generation failed:", e);
        return null;
    }
  };

  useEffect(() => {
    if (!draggingIdx && corners.length === 4 && imgLoaded && !draggingRedact && !resizingRedact) {
      const timer = setTimeout(() => {
          const src = generatePreview();
          setPreviewSrc(src);
      }, 50);
      return () => clearTimeout(timer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draggingIdx, corners, enhance, imgLoaded, isWatermarkEnabled, watermarkText, redactBox, draggingRedact, resizingRedact]);

  const handleConfirm = async () => {
    const src = generatePreview();
    if (src) {
        onConfirm(src);
    } else {
        toast.error("ประมวลผลภาพล้มเหลว กรุณาลองใหม่");
    }
  };

  const handleRedactDown = (e: ReactMouseEvent | ReactTouchEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (previewContainerRef.current) {
        const pt = getEventPoint(e, previewContainerRef.current);
        if (pt) {
            setDragStart(pt);
            setDraggingRedact(true);
        }
    }
  };

  const handleResizeDown = (e: ReactMouseEvent | ReactTouchEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (previewContainerRef.current) {
        const pt = getEventPoint(e, previewContainerRef.current);
        if (pt) {
            setDragStart(pt);
            setResizingRedact(true);
        }
    }
  };

  const enableRedact = () => {
      setRedactBox({ xPct: 0.65, yPct: 0.62, wPct: 0.25, hPct: 0.12 });
  };
  
  const disableRedact = () => {
      setRedactBox(null);
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4 sm:p-8 select-none touch-none">
      <div className="bg-white rounded-2xl w-full max-w-7xl h-[95vh] flex flex-col overflow-hidden shadow-2xl">
          
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-gray-100">
            {/* Left: Crop Tool */}
            <div className="flex-1 overflow-hidden flex flex-col items-center justify-center p-4 relative" ref={containerRef}>
                <div className="text-gray-700 text-sm font-semibold mb-4 hidden lg:block bg-white shadow-md px-4 py-1.5 rounded-full z-20">
                    ลากจุด 4 มุมให้ตรงกับมุมบัตร
                </div>
                
                <div className="relative inline-block max-w-full max-h-[80%]">
                    <img 
                        ref={imgRef}
                        src={imageSrc} 
                        alt="Source" 
                        className="max-h-full max-w-full pointer-events-none block rounded-sm shadow-xl" 
                        onLoad={() => {
                            let canvas = null;
                            if (imgRef.current) {
                                const img = imgRef.current;
                                const rect = img.getBoundingClientRect();
                                const isSwapped = (img.naturalWidth > img.naturalHeight) !== (rect.width > rect.height);
                                
                                const trueWidth = isSwapped ? img.naturalHeight : img.naturalWidth;
                                const trueHeight = isSwapped ? img.naturalWidth : img.naturalHeight;
                                
                                canvas = document.createElement('canvas');
                                canvas.width = trueWidth;
                                canvas.height = trueHeight;
                                const ctx = canvas.getContext('2d');
                                if (ctx) {
                                    ctx.drawImage(img, 0, 0, trueWidth, trueHeight);
                                    highResCanvasRef.current = canvas;
                                }
                            }
                            setImgLoaded(true);
                            initCorners(canvas || undefined);
                        }}
                    />
                    
                    {imgLoaded && corners.length === 4 && (
                        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
                            <polygon 
                                points={`${corners[0]?.x ?? 0},${corners[0]?.y ?? 0} ${corners[1]?.x ?? 0},${corners[1]?.y ?? 0} ${corners[2]?.x ?? 0},${corners[2]?.y ?? 0} ${corners[3]?.x ?? 0},${corners[3]?.y ?? 0}`}
                                fill={primaryRgba(0.2)}
                                stroke={primaryColor}
                                strokeWidth="2"
                                strokeDasharray="4 4"
                            />
                            {['tl', 'tr', 'br', 'bl'].map((keyName, i) => {
                                const c = corners[i];
                                if (!c) return null;
                                return (
                                <g 
                                    key={keyName} 
                                    transform={`translate(${c.x}, ${c.y})`}
                                    className="pointer-events-auto cursor-move"
                                    onMouseDown={(e) => handlePointerDown(i, e)}
                                    onTouchStart={(e) => handlePointerDown(i, e)}
                                >
                                    <circle r="30" fill="transparent" />
                                    <circle r="10" fill="#fff" stroke={primaryColor} strokeWidth="3" />
                                    <circle r="4" fill={primaryColor} />
                                </g>
                                );
                            })}
                        </svg>
                    )}

                    {/* Magnifier / Loupe */}
                    {draggingIdx !== null && pointerPos && imgRef.current && (
                        <div 
                            className="absolute z-30 pointer-events-none rounded-full border-4 border-primary-500 overflow-hidden shadow-[0_0_0_2px_rgba(255,255,255,1),0_8px_16px_rgba(0,0,0,0.5)] bg-white"
                            style={{
                                width: '100px',
                                height: '100px',
                                left: `${pointerPos.x}px`,
                                top: `${pointerPos.y}px`,
                                transform: 'translate(-50%, -150px)',
                            }}
                        >
                            <img 
                                src={imageSrc} 
                                alt="Magnifier"
                                style={{
                                    position: 'absolute',
                                    width: `${imgRef.current.width}px`,
                                    height: `${imgRef.current.height}px`,
                                    maxWidth: 'none',
                                    left: `-${pointerPos.x}px`,
                                    top: `-${pointerPos.y}px`,
                                    transform: 'scale(2.5) translate(20px, 20px)',
                                    transformOrigin: `${pointerPos.x}px ${pointerPos.y}px`
                                }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Security & Settings Panel */}
            <div className="w-full lg:w-[450px] bg-white border-l border-gray-200 flex flex-col p-6 shrink-0 overflow-y-auto">
                
                <div className="text-gray-700 text-sm font-semibold mb-4 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${previewSrc ? 'bg-green-500' : 'bg-primary-500 animate-pulse'}`}></div>
                    ตัวอย่างผลลัพธ์
                </div>
                
                <div 
                    ref={previewContainerRef}
                    className="w-full aspect-[1.586/1] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden shadow-sm relative"
                >
                    {previewSrc ? (
                        <>
                            <img src={previewSrc} alt="Preview" className="w-full h-full object-contain pointer-events-none" />
                            {redactBox && (
                                <>
                                    <button 
                                        type="button"
                                        className="absolute bg-black/70 border border-white/50 cursor-move flex items-center justify-center group"
                                        style={{
                                            left: `${redactBox.xPct * 100}%`,
                                            top: `${redactBox.yPct * 100}%`,
                                            width: `${redactBox.wPct * 100}%`,
                                            height: `${redactBox.hPct * 100}%`,
                                        }}
                                        onMouseDown={handleRedactDown}
                                        onTouchStart={handleRedactDown}
                                        onKeyDown={(e) => { if(e.key === 'Enter') handleRedactDown(e as any); }}
                                        aria-label="ย้ายกล่อง PDPA"
                                    >
                                        <div className="text-white/70 text-[10px] font-bold pointer-events-none">PDPA</div>
                                    </button>
                                    <button 
                                        type="button"
                                        className="absolute w-6 h-6 bg-transparent cursor-se-resize flex items-end justify-end opacity-70 hover:opacity-100 focus:opacity-100 z-10"
                                        style={{
                                            left: `calc(${(redactBox.xPct + redactBox.wPct) * 100}% - 12px)`,
                                            top: `calc(${(redactBox.yPct + redactBox.hPct) * 100}% - 12px)`,
                                        }}
                                        onMouseDown={handleResizeDown}
                                        onTouchStart={handleResizeDown}
                                        onKeyDown={(e) => { if(e.key === 'Enter') handleResizeDown(e as any); }}
                                        aria-label="ปรับขนาดกล่อง PDPA"
                                    >
                                        <div className="w-3 h-3 bg-white rounded-tl-sm shadow-md border border-gray-300 pointer-events-none"></div>
                                    </button>
                                </>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center gap-2 text-gray-400">
                            <TbRefresh className="w-6 h-6 animate-spin" />
                            <span className="text-xs">กำลังประมวลผล...</span>
                        </div>
                    )}
                </div>

                <div className="mt-8 flex flex-col gap-3">
                    {/* Auto Enhance */}
                    <div className="w-full bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                        <label className="flex items-center justify-between cursor-pointer group">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg transition-colors ${enhance ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-gray-500'}`}>
                                    <TbWand className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className={`text-sm font-semibold transition-colors ${enhance ? 'text-primary-600' : 'text-gray-700'}`}>ปรับความคมชัด</span>
                                    <span className="text-xs text-gray-500">ลดเงาและดึงตัวหนังสือให้ชัดขึ้น</span>
                                </div>
                            </div>
                            <div className={`relative w-11 h-6 rounded-full transition-colors ${enhance ? 'bg-primary-500' : 'bg-gray-300'}`}>
                                <div className={`absolute top-1 bg-white w-4 h-4 rounded-full transition-transform ${enhance ? 'left-6' : 'left-1'} shadow-sm`}></div>
                            </div>
                            <input aria-label="Toggle Enhance" type="checkbox" className="hidden" checked={enhance} onChange={(e) => setEnhance(e.target.checked)} />
                        </label>
                    </div>

                    {/* Watermark */}
                    <div className="w-full bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex flex-col gap-3">
                        <label className="flex items-center justify-between cursor-pointer group">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg transition-colors ${isWatermarkEnabled ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                                    <TbTextSize className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className={`text-sm font-semibold transition-colors ${isWatermarkEnabled ? 'text-blue-600' : 'text-gray-700'}`}>ใส่ลายน้ำอัตโนมัติ</span>
                                    <span className="text-xs text-gray-500">ป้องกันการนำรูปไปใช้ที่อื่น</span>
                                </div>
                            </div>
                            <div className={`relative w-11 h-6 rounded-full transition-colors ${isWatermarkEnabled ? 'bg-blue-500' : 'bg-gray-300'}`}>
                                <div className={`absolute top-1 bg-white w-4 h-4 rounded-full transition-transform ${isWatermarkEnabled ? 'left-6' : 'left-1'} shadow-sm`}></div>
                            </div>
                            <input aria-label="Toggle Watermark" type="checkbox" className="hidden" checked={isWatermarkEnabled} onChange={(e) => setIsWatermarkEnabled(e.target.checked)} />
                        </label>
                        {isWatermarkEnabled && (
                            <input 
                                type="text"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors shadow-sm"
                                value={watermarkText}
                                onChange={(e) => setWatermarkText(e.target.value)}
                                placeholder="พิมพ์ข้อความลายน้ำ..."
                            />
                        )}
                    </div>

                    {/* PDPA Redact */}
                    <div className="w-full bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                        <label className="flex items-center justify-between cursor-pointer group">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg transition-colors ${redactBox ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
                                    <TbRectangle className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className={`text-sm font-semibold transition-colors ${redactBox ? 'text-red-600' : 'text-gray-700'}`}>เซ็นเซอร์ข้อมูล (PDPA)</span>
                                    <span className="text-xs text-gray-500">เบลอศาสนา/กรุ๊ปเลือด (ลากกล่องได้)</span>
                                </div>
                            </div>
                            <div className={`relative w-11 h-6 rounded-full transition-colors ${redactBox ? 'bg-red-500' : 'bg-gray-300'}`}>
                                <div className={`absolute top-1 bg-white w-4 h-4 rounded-full transition-transform ${redactBox ? 'left-6' : 'left-1'} shadow-sm`}></div>
                            </div>
                            <input aria-label="Toggle PDPA Redact" type="checkbox" className="hidden" checked={!!redactBox} onChange={(e) => e.target.checked ? enableRedact() : disableRedact()} />
                        </label>
                    </div>

                </div>
            </div>
          </div>
          
          <div className="bg-white p-4 sm:p-5 flex flex-wrap justify-between items-center shrink-0 gap-4 border-t border-gray-200">
              <div className="flex gap-3 w-full justify-end">
                <button
                    onClick={() => initCorners()}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 text-gray-600 font-semibold hover:bg-gray-200 transition-all"
                    title="เริ่มใหม่"
                >
                    <TbRefresh className="w-5 h-5" />
                    <span className="hidden sm:inline">คืนค่าเริ่มต้น</span>
                </button>
                <button
                    onClick={onCancel}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200"
                >
                    <TbX className="w-5 h-5" />
                    ยกเลิก
                </button>
                <button
                    onClick={handleConfirm}
                    className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary-500 text-primary-text font-semibold hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/30"
                    disabled={!imgLoaded || corners.length !== 4 || !previewSrc}
                >
                    <TbCheck className="w-5 h-5" />
                    ยืนยัน Crop
                </button>
            </div>
          </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
