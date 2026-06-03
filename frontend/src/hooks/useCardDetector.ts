import { useCallback } from 'react';

const processImageToContours = (cv: any, src: any, scale: number) => {
  const resized = new cv.Mat();
  if (scale < 1) {
      cv.resize(src, resized, new cv.Size(0, 0), scale, scale, cv.INTER_AREA);
  } else {
      src.copyTo(resized);
  }
  
  const gray = new cv.Mat();
  cv.cvtColor(resized, gray, cv.COLOR_RGBA2GRAY, 0);
  
  const blur = new cv.Mat();
  cv.GaussianBlur(gray, blur, new cv.Size(5, 5), 0, 0, cv.BORDER_DEFAULT);
  
  const edges = new cv.Mat();
  // Stricter Canny to ignore soft shadows on the table
  cv.Canny(blur, edges, 75, 200); 
  
  // Use a smaller 3x3 cross kernel for dilate to connect lines without grabbing nearby shadows
  const kernel = cv.getStructuringElement(cv.MORPH_CROSS, new cv.Size(3, 3));
  cv.dilate(edges, edges, kernel);
  
  const contours = new cv.MatVector();
  const hierarchy = new cv.Mat();
  cv.findContours(edges, contours, hierarchy, cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE);

  const imgArea = resized.rows * resized.cols;
  let contourMats: { contour: any, area: number }[] = [];
  let tempHull = new cv.Mat();
  
  for (let i = 0; i < contours.size(); ++i) {
    const contour = contours.get(i);
    const area = cv.contourArea(contour, false);
    if (area > imgArea * 0.05 && area < imgArea * 0.95) {
        cv.convexHull(contour, tempHull, false, true);
        const hullArea = cv.contourArea(tempHull, false);
        if (hullArea > 0 && (area / hullArea) > 0.85) {
            contourMats.push({ contour: contour.clone(), area: area });
        }
    }
    contour.delete();
  }
  tempHull.delete();
  
  contourMats.sort((a, b) => b.area - a.area);
  
  resized.delete(); gray.delete(); blur.delete(); edges.delete(); kernel.delete();
  contours.delete(); hierarchy.delete();
  
  return contourMats;
};

const evaluateApprox = (cv: any, approx: any, scale: number): {x: number, y: number}[] | null => {
    if (approx.rows !== 4 || !cv.isContourConvex(approx)) return null;
    
    const p0 = { x: approx.data32S[0], y: approx.data32S[1] };
    const p1 = { x: approx.data32S[2], y: approx.data32S[3] };
    const p2 = { x: approx.data32S[4], y: approx.data32S[5] };
    const p3 = { x: approx.data32S[6], y: approx.data32S[7] };
    
    const d01 = Math.hypot(p0.x - p1.x, p0.y - p1.y);
    const d12 = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    const d23 = Math.hypot(p2.x - p3.x, p2.y - p3.y);
    const d30 = Math.hypot(p3.x - p0.x, p3.y - p0.y);
    
    const minSide = Math.min(d01, d12, d23, d30);
    const maxSide = Math.max(d01, d12, d23, d30);
    
    if (minSide > 0) {
        const ratio = maxSide / minSide;
        if (ratio >= 1.25 && ratio <= 2.2) {
            return [p0, p1, p2, p3].map(p => ({ x: p.x / scale, y: p.y / scale }));
        }
    }
    return null;
};

const findCardPolygon = (cv: any, contourMats: { contour: any, area: number }[], scale: number) => {
  let points: {x: number, y: number}[] | null = null;
  let approx = new cv.Mat();
  
  for (let i = 0; i < Math.min(contourMats.length, 5); i++) {
      const contourObj = contourMats[i];
      if (!contourObj) continue;
      const contour = contourObj.contour;
      
      const peri = cv.arcLength(contour, true);
      
      for (let ep = 0.02; ep <= 0.08; ep += 0.01) {
          cv.approxPolyDP(contour, approx, ep * peri, true);
          points = evaluateApprox(cv, approx, scale);
          if (points) break;
      }
      if (points) break;
  }
  
  approx.delete();
  return points;
};

export const useCardDetector = (cvReady: boolean, cv: any) => {

  const detectCard = useCallback((imageSource: HTMLImageElement | HTMLCanvasElement) => {
    if (!cvReady || !cv) return null;
    try {
      const src = cv.imread(imageSource);
      const maxDim = 800;
      const scale = Math.min(maxDim / src.cols, maxDim / src.rows, 1);
      
      const contourMats = processImageToContours(cv, src, scale);
      const points = findCardPolygon(cv, contourMats, scale);
      
      src.delete();
      for (let c of contourMats) {
          c.contour.delete();
      }
      
      return points ? orderPoints(points) : null;
    } catch (e) {
      console.error("OpenCV processing error", e);
      return null;
    }
  }, [cvReady, cv]);

  const perspectiveWarp = useCallback((
    imageSource: HTMLImageElement | HTMLCanvasElement, 
    corners: {x: number, y: number}[], 
    enhance: boolean = false,
    watermarkText: string = "",
    redactBox: { xPct: number, yPct: number, wPct: number, hPct: number } | null = null
  ) => {
     if (!cvReady || !cv) return null;
     try {
        const src = cv.imread(imageSource);
        
        // Calculate dynamic dimensions to preserve original resolution
        const pts = corners as [{x: number, y: number}, {x: number, y: number}, {x: number, y: number}, {x: number, y: number}];
        const widthA = Math.hypot(pts[2].x - pts[3].x, pts[2].y - pts[3].y);
        const widthB = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const maxWidth = Math.max(widthA, widthB);

        const heightA = Math.hypot(pts[1].x - pts[2].x, pts[1].y - pts[2].y);
        const heightB = Math.hypot(pts[0].x - pts[3].x, pts[0].y - pts[3].y);
        const maxHeight = Math.max(heightA, heightB);

        let finalWidth, finalHeight;
        let srcPts = pts;

        // Auto-rotate 90 degrees if portrait (ID cards are always landscape)
        if (maxHeight > maxWidth) {
            finalWidth = Math.round(maxHeight);
            finalHeight = Math.round(maxHeight / 1.586);
            // Shift corners to rotate 90 degrees
            srcPts = [pts[1], pts[2], pts[3], pts[0]];
        } else {
            finalWidth = Math.round(maxWidth);
            finalHeight = Math.round(maxWidth / 1.586);
        }

        const srcTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
            srcPts[0].x, srcPts[0].y,
            srcPts[1].x, srcPts[1].y,
            srcPts[2].x, srcPts[2].y,
            srcPts[3].x, srcPts[3].y
        ]);

        const dstTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
            0, 0,
            finalWidth, 0,
            finalWidth, finalHeight,
            0, finalHeight
        ]);

        const M = cv.getPerspectiveTransform(srcTri, dstTri);
        const dst = new cv.Mat();
        const dsize = new cv.Size(finalWidth, finalHeight);
        cv.warpPerspective(src, dst, M, dsize, cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar());

        // Auto 180-degree rotation check for upside-down ID cards
        // Thai ID cards have dense text, the Garuda, and the microchip on the left side,
        // and a face photo on the right side. The text/chip side has a much higher edge density.
        const grayWarped = new cv.Mat();
        cv.cvtColor(dst, grayWarped, cv.COLOR_RGBA2GRAY, 0);
        
        const edgesWarped = new cv.Mat();
        cv.Canny(grayWarped, edgesWarped, 50, 150);

        const w40 = Math.floor(finalWidth * 0.4);
        const leftRoi = edgesWarped.roi(new cv.Rect(0, 0, w40, finalHeight));
        const rightRoi = edgesWarped.roi(new cv.Rect(finalWidth - w40, 0, w40, finalHeight));

        const leftEdges = cv.countNonZero(leftRoi);
        const rightEdges = cv.countNonZero(rightRoi);

        // If right side has more edges, the text is on the right, meaning it's upside down!
        if (rightEdges > leftEdges) {
            cv.rotate(dst, dst, cv.ROTATE_180);
        }

        leftRoi.delete(); rightRoi.delete(); edgesWarped.delete(); grayWarped.delete();

        if (enhance) {
            // iPhone-like Document Enhancement (Crisp Text, White Background)
            const blurred = new cv.Mat();
            
            // 1. High Contrast & Brightness (Pushes light gray to white, dark gray to black)
            dst.convertTo(dst, -1, 1.3, 30);
            
            // 2. Strong Unsharp Masking (Sharpen edges intensely)
            cv.GaussianBlur(dst, blurred, new cv.Size(0, 0), 3);
            cv.addWeighted(dst, 2.5, blurred, -1.5, 0, dst);
            
            blurred.delete();
        }

        const canvas = document.createElement('canvas');
        cv.imshow(canvas, dst);
        
        // Post-processing on canvas (Watermark & Redaction)
        const ctx = canvas.getContext('2d');
        if (ctx) {
            // Apply Redaction Blur Box
            if (redactBox) {
                const rx = redactBox.xPct * finalWidth;
                const ry = redactBox.yPct * finalHeight;
                const rw = redactBox.wPct * finalWidth;
                const rh = redactBox.hPct * finalHeight;
                
                // Draw a pixelated mosaic or solid black box
                ctx.fillStyle = '#111827'; // Dark gray/black
                ctx.fillRect(rx, ry, rw, rh);
                
                // Add a "CENSORED" label for aesthetics
                ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.font = `bold ${Math.max(12, rh * 0.4)}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('PDPA', rx + rw / 2, ry + rh / 2);
            }

            // Apply Watermark
            if (watermarkText.trim() !== "") {
                ctx.save();
                // Move to center to rotate
                ctx.translate(finalWidth / 2, finalHeight / 2);
                ctx.rotate(-30 * Math.PI / 180);
                
                ctx.fillStyle = 'rgba(100, 100, 100, 0.4)'; // Semi-transparent gray
                ctx.font = `bold ${Math.max(16, finalHeight * 0.05)}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                // Tile the watermark
                const stepY = finalHeight * 0.15;
                for (let y = -finalHeight; y <= finalHeight; y += stepY) {
                    ctx.fillText(watermarkText, 0, y);
                }
                ctx.restore();
            }
        }

        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

        src.delete(); srcTri.delete(); dstTri.delete(); M.delete(); dst.delete();
        return dataUrl;
     } catch (e) {
         console.error("Warp error", e);
         return null;
     }
  }, [cvReady, cv]);

  return { detectCard, perspectiveWarp };
};

function orderPoints(pts: {x: number, y: number}[]): {x: number, y: number}[] {
  // Robust method: sort by X to separate left and right, then sort by Y
  const sortedByX = [...pts].sort((a, b) => a.x - b.x);
  
  const leftPoints = [sortedByX[0] || {x:0, y:0}, sortedByX[1] || {x:0, y:0}];
  const rightPoints = [sortedByX[2] || {x:0, y:0}, sortedByX[3] || {x:0, y:0}];
  
  // Sort left points by Y to get Top-Left and Bottom-Left
  leftPoints.sort((a, b) => a.y - b.y);
  const tl = leftPoints[0];
  const bl = leftPoints[1];
  
  // Sort right points by Y to get Top-Right and Bottom-Right
  rightPoints.sort((a, b) => a.y - b.y);
  const tr = rightPoints[0];
  const br = rightPoints[1];
  
  return [tl, tr, br, bl] as {x: number, y: number}[];
}
