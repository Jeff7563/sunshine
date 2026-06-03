import React, { useEffect, useRef } from 'react';

type ScanStatus = 'idle' | 'scanning' | 'done' | 'error';

interface OcrImageViewerProps {
    imageSrc: string;
    status: ScanStatus;
    ocrWords: any[];
    ocrStepBoxes: Record<string, { x0: number; y0: number; x1: number; y1: number }>;
    activeWordBboxRef: React.MutableRefObject<{ x0: number; y0: number; x1: number; y1: number } | null>;
}

export const OcrImageViewer: React.FC<OcrImageViewerProps> = ({
    imageSrc,
    status,
    ocrWords,
    ocrStepBoxes,
    activeWordBboxRef
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const animFrameRef = useRef<number>(0);

    // ── Animation Drawing Logic ──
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

            // --- DRAW SCANNING LINE ANIMATION ---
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

            // ── shared OCR scale (2000px wide processed image → canvas) ──
            const ocrImgWidth = 2000;
            const ocrImgHeight = img.naturalHeight * (2000 / img.naturalWidth);
            const scaleX = iw / ocrImgWidth;
            const scaleY = ih / ocrImgHeight;

            // --- Draw ACTIVE WORD (yellow highlight — word-by-word reading animation) ---
            if (activeWordBboxRef.current) {
                const bx = ix + activeWordBboxRef.current.x0 * scaleX;
                const by = iy + activeWordBboxRef.current.y0 * scaleY;
                const bw = (activeWordBboxRef.current.x1 - activeWordBboxRef.current.x0) * scaleX;
                const bh = (activeWordBboxRef.current.y1 - activeWordBboxRef.current.y0) * scaleY;

                ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
                ctx.strokeStyle = 'rgba(251, 191, 36, 1)';
                ctx.lineWidth = 2.5;
                ctx.shadowColor = 'rgba(251, 191, 36, 0.9)';
                ctx.shadowBlur = 10;
                ctx.fillRect(bx, by, bw, bh);
                ctx.strokeRect(bx, by, bw, bh);
                ctx.shadowBlur = 0;
            }

            // --- Draw GREEN BOXES for confirmed fields (ocrStepBoxes) ---
            if (Object.keys(ocrStepBoxes).length > 0) {
                ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
                ctx.strokeStyle = 'rgba(34, 197, 94, 0.9)';
                ctx.lineWidth = 2;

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
    }, [status, ocrWords, ocrStepBoxes]);

    return (
        <div ref={imageContainerRef} className="flex-[2] bg-gray-100 flex items-center justify-center p-4 relative min-h-[300px]">
            <img 
                ref={imageRef}
                src={imageSrc} 
                className="max-w-full max-h-[80vh] object-contain shadow-[0_10px_30px_rgba(0,0,0,0.15)] rounded-lg border border-gray-200 relative z-10" 
                alt="Preview"
            />
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-20" />
        </div>
    );
};
