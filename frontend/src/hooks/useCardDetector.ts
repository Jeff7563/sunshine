import { useCallback } from 'react';

export const useCardDetector = (cvReady: boolean, cv: any) => {

  const detectCard = useCallback((imageSource: HTMLImageElement | HTMLCanvasElement) => {
    if (!cvReady || !cv) return null;
    try {
      const src = cv.imread(imageSource);
      
      // 1. Downscale for faster & more robust edge detection
      const maxDim = 800.0;
      const scale = Math.min(maxDim / src.cols, maxDim / src.rows, 1.0);
      
      const resized = new cv.Mat();
      if (scale < 1.0) {
          cv.resize(src, resized, new cv.Size(0, 0), scale, scale, cv.INTER_AREA);
      } else {
          src.copyTo(resized);
      }

      const gray = new cv.Mat();
      cv.cvtColor(resized, gray, cv.COLOR_RGBA2GRAY, 0);
      
      const blur = new cv.Mat();
      cv.GaussianBlur(gray, blur, new cv.Size(5, 5), 0, 0, cv.BORDER_DEFAULT);

      const edges = new cv.Mat();
      cv.Canny(blur, edges, 50, 150);
      
      // Dilate slightly to connect broken edges
      const kernel = cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(3, 3));
      cv.dilate(edges, edges, kernel);

      const contours = new cv.MatVector();
      const hierarchy = new cv.Mat();
      cv.findContours(edges, contours, hierarchy, cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE);

      let maxArea = 0;
      let maxContourIndex = -1;
      const imgArea = resized.rows * resized.cols;

      for (let i = 0; i < contours.size(); ++i) {
        const contour = contours.get(i);
        const area = cv.contourArea(contour, false);
        // Card should be reasonably large, e.g., > 10% of image
        if (area > maxArea && area > imgArea * 0.1 && area < imgArea * 0.95) {
          maxArea = area;
          maxContourIndex = i;
        }
      }

      if (maxContourIndex === -1) {
        src.delete(); resized.delete(); gray.delete(); blur.delete(); edges.delete(); kernel.delete(); contours.delete(); hierarchy.delete();
        return null;
      }

      const maxContour = contours.get(maxContourIndex);
      const peri = cv.arcLength(maxContour, true);
      const approx = new cv.Mat();
      
      let points = [];
      let found4 = false;
      
      // Try different epsilons to find exactly 4 corners (robust against rounded corners)
      for (let ep = 0.01; ep <= 0.08; ep += 0.01) {
          cv.approxPolyDP(maxContour, approx, ep * peri, true);
          if (approx.rows === 4) {
              found4 = true;
              for (let i = 0; i < 4; i++) {
                  points.push({ 
                      x: approx.data32S[i * 2] / scale, 
                      y: approx.data32S[i * 2 + 1] / scale 
                  });
              }
              break;
          }
      }

      if (!found4) {
          // Fallback to bounding box of the largest contour
          const rect = cv.boundingRect(maxContour);
          points = [
              {x: rect.x / scale, y: rect.y / scale},
              {x: (rect.x + rect.width) / scale, y: rect.y / scale},
              {x: (rect.x + rect.width) / scale, y: (rect.y + rect.height) / scale},
              {x: rect.x / scale, y: (rect.y + rect.height) / scale}
          ];
      }

      src.delete(); resized.delete(); gray.delete(); blur.delete(); edges.delete(); kernel.delete(); contours.delete(); hierarchy.delete(); maxContour.delete(); approx.delete();
      
      if (points.length === 4) {
        return orderPoints(points);
      }
      return null;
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
            // Document Enhancement: Mild contrast and sharpen
            // 1. Unsharp Masking (Sharpening)
            const blurred = new cv.Mat();
            cv.GaussianBlur(dst, blurred, new cv.Size(0, 0), 3);
            cv.addWeighted(dst, 1.5, blurred, -0.5, 0, dst);
            blurred.delete();

            // 2. Mild Contrast & Brightness (reduced from 1.15 / 10 to prevent overexposure)
            dst.convertTo(dst, -1, 1.05, 5); // alpha=1.05 (contrast), beta=5 (brightness)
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
  // Robust method: sum and diff of coordinates
  const sortedBySum = [...pts].sort((a, b) => (a.x + a.y) - (b.x + b.y));
  const tl = sortedBySum[0]; // Top-left has smallest x+y
  const br = sortedBySum[3]; // Bottom-right has largest x+y
  
  const sortedByDiff = [...pts].sort((a, b) => (a.y - a.x) - (b.y - b.x));
  const tr = sortedByDiff[0]; // Top-right has smallest y-x
  const bl = sortedByDiff[3]; // Bottom-left has largest y-x
  
  return [tl, tr, br, bl] as {x: number, y: number}[];
}
