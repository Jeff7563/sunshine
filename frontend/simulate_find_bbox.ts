import Tesseract from 'tesseract.js';
import { JSDOM } from 'jsdom';
import { SCAN_STEPS } from '../../../../../OneDrive/Desktop/Work/sunshine/frontend/src/components/forms/id-scanner/utils/idCardOcr.ts';

const imagePath = 'C:\\Users\\Jeffy\\.gemini\\antigravity\\brain\\e1614fae-a13d-4a17-93c3-f5d8b03039b2\\media__1780500821592.png';

interface OcrToken {
  text: string;
  bbox: { x0: number; y0: number; x1: number; y1: number };
}

const normalizeForMatching = (str: string): string => {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/[\u0E30-\u0E3A\u0E40-\u0E4E]/g, '') // Strip all Thai vowels and tone marks
    .replace(/[^a-z0-9\u0E01-\u0E2E]/g, '')
    .trim();
};

async function run() {
  console.log("Initializing Tesseract worker...");
  const worker = await Tesseract.createWorker('tha+eng');
  
  console.log("Running OCR on image...");
  const result = await worker.recognize(imagePath, {}, {
    hocr: true,
    blocks: true,
    text: true,
    tsv: true
  } as any);
  
  await worker.terminate();
  console.log("OCR done.");

  const wordPool: OcrToken[] = [];
  const linePool: OcrToken[] = [];
  const IMG_MAX_X = 2200;

  const hocr = (result.data as any).hocr || '';
  if (hocr) {
    const dom = new JSDOM(hocr);
    const doc = dom.window.document;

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

  console.log(`Parsed wordPool: ${wordPool.length} words, linePool: ${linePool.length} lines.`);

  // Define simulate function
  function findBboxWithWords(value: string, searchTokens: string[]) {
    console.log(`\n--- findBboxWithWords for value: "${value}", searchTokens:`, searchTokens);
    const normSearchTokens = searchTokens.map(st => normalizeForMatching(st)).filter(t => t.length > 0);
    if (normSearchTokens.length === 0) return { bbox: null, matchedWords: [] };

    let bestLine: OcrToken | null = null;
    let bestScore = 0;

    for (const line of linePool) {
      const lineHt = line.bbox.y1 - line.bbox.y0;
      if (lineHt > 75) continue;

      const normLineText = normalizeForMatching(line.text);
      const score = normSearchTokens.filter(nst => normLineText.includes(nst)).length;
      if (score > bestScore) {
        bestScore = score;
        bestLine = line;
      }
    }

    const minScore = Math.max(1, Math.ceil(normSearchTokens.length * 0.4));
    console.log(`bestLine: "${bestLine?.text}", bestScore: ${bestScore}, minScore: ${minScore}`);

    if (bestLine && bestScore >= minScore) {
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
      console.log(`matchedInLines (${matchedInLines.length}):`, matchedInLines.map(l => l.text));

      const allLineWords: OcrToken[] = [];
      for (const line of matchedInLines) {
        const matchedInLine = wordPool
          .filter(w => {
            const overlapY = Math.max(0, Math.min(w.bbox.y1, line.bbox.y1) - Math.max(w.bbox.y0, line.bbox.y0));
            const minHt = Math.min(line.bbox.y1 - line.bbox.y0, w.bbox.y1 - w.bbox.y0);
            const isSameY = overlapY >= minHt * 0.4;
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

        console.log(`  matchedInLine for line "${line.text}":`, matchedInLine.map(w => w.text));

        if (matchedInLine.length > 0) {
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
              bbox: { x0, y0: w.bbox.y0, x1: w.bbox.x1, y1: w.bbox.y1 }
            };
          });

          const xMin = Math.min(...lineWords.map(w => w.bbox.x0));
          const xMax = Math.max(...lineWords.map(w => w.bbox.x1));
          console.log(`  xMin: ${xMin}, xMax: ${xMax}`);

          const completeLineWords = wordPool
            .filter(w => {
              const overlapY = Math.max(0, Math.min(w.bbox.y1, line.bbox.y1) - Math.max(w.bbox.y0, line.bbox.y0));
              const minHt = Math.min(line.bbox.y1 - line.bbox.y0, w.bbox.y1 - w.bbox.y0);
              const isSameY = overlapY >= minHt * 0.4;
              if (!isSameY) return false;
              
              const midX = (w.bbox.x0 + w.bbox.x1) / 2;
              return midX >= xMin - 4 && midX <= xMax + 4;
            })
            .map(w => {
              const matchedShifted = lineWords.find(lw => lw.text === w.text && lw.bbox.x1 === w.bbox.x1);
              return matchedShifted || w;
            })
            .sort((a, b) => a.bbox.x0 - b.bbox.x0);

          console.log(`  completeLineWords:`, completeLineWords.map(w => w.text));
          allLineWords.push(...completeLineWords);
        }
      }

      if (allLineWords.length > 0) {
        const tightBbox = {
          x0: Math.min(...allLineWords.map(w => w.bbox.x0)) - 6,
          y0: Math.min(...allLineWords.map(w => w.bbox.y0)) - 3,
          x1: Math.max(...allLineWords.map(w => w.bbox.x1)) + 6,
          y1: Math.max(...allLineWords.map(w => w.bbox.y1)) + 3,
        };
        console.log(`  Result TIGHT bbox:`, tightBbox);
        return { bbox: tightBbox };
      }

      console.log(`  Result FALLBACK bbox:`, bestLine.bbox);
      return { bbox: bestLine.bbox };
    }
    return { bbox: null };
  }

  // Simulate for Thai Name and Issuer
  const ocrText = result.data.text;
  for (const step of SCAN_STEPS) {
    const val = step.parse(ocrText);
    if (val) {
      const searchTokens = val.split(/\s+/).filter(t => t.length > 0);
      findBboxWithWords(val, searchTokens);
    }
  }
}

run().catch(console.error);
