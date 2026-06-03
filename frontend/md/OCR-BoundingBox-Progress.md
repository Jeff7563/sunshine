# OCR Scanner — Bounding Box Progress Notes
> **ไฟล์นี้สรุปสิ่งที่ทำ + ปัญหาที่เจอ + วิธีที่กำลังจะแก้**  
> อัปเดตล่าสุด: 2026-06-03

---

## 📁 ไฟล์หลักที่เกี่ยวข้อง

| ไฟล์ | หน้าที่ |
|---|---|
| `src/components/forms/OcrScannerModal.tsx` | Modal หลัก — OCR pipeline, canvas drawing, step animation |
| `src/utils/idCardOcr.ts` | Parser สำหรับแต่ละ field (เลขบัตร, ชื่อ, ที่อยู่ ฯลฯ) |

---

## ✅ สิ่งที่ทำสำเร็จแล้ว

### 1. ระบบ OCR Pipeline
- ใช้ **`Tesseract.createWorker('tha+eng')`** พร้อมกับ `tessdata_best` model (ความแม่นยำสูงสุด)
- บังคับ **hOCR output** โดย pass `{ hocr: true, blocks: true }` เข้า `worker.recognize()`
- Parse text ได้ถูกต้อง: ชื่อ, เลขบัตร, วันเกิด, ที่อยู่, ศาสนา, วันออกบัตร ฯลฯ ครบ 11 field

### 2. Bounding Box System
- ใช้ **`DOMParser`** parse hOCR HTML เพื่อดึง word/line bbox ออกมา
- แยก **`wordPool`** (`.ocr_word`, `.ocrx_word`) กับ **`linePool`** (`.ocr_line`) ออกจากกัน
- **Text-Search Matching**: พอ parse ได้ค่าแต่ละ field → ค้นหา token ใน pool → merge bbox
- กล่องขึ้นทีละ field **พร้อมกับ** ฝั่งขวา tick ✓ (real-time)

### 3. Scanning Line Animation
- มีเส้นสีเขียววิ่งขึ้นลงระหว่างสแกน (แบบ Line App)
- หยุดอัตโนมัติเมื่อสแกนเสร็จ

### 4. Modal Fix
- ย้าย Modal ไปใช้ **`createPortal`** (mount บน `document.body`) แก้ปัญหา z-index ซ้อนกัน

---

## 🚨 ปัญหาที่เจอระหว่างทาง

### ปัญหา 1: `Tesseract.recognize()` ไม่ส่ง Coordinates มาเลย
**อาการ:** `result.data.words`, `result.data.lines`, `result.data.tsv` ว่างหมด  
**สาเหตุ:** `Tesseract.recognize()` (shorthand API) ไม่เปิด hOCR output โดย default  
**แก้:** เปลี่ยนเป็น `createWorker` แล้ว pass `{ hocr: true }` เข้า `recognize()`

```typescript
// ❌ แบบเก่า — ไม่มี coordinates
const result = await Tesseract.recognize(image, 'tha+eng', { ... });

// ✅ แบบใหม่ — ได้ hOCR พร้อม bbox
const worker = await Tesseract.createWorker('tha+eng', 1, { ... });
const result = await worker.recognize(image, {}, { hocr: true, blocks: true } as any);
await worker.terminate();
```

### ปัญหา 2: `setParameters({ tessedit_create_hocr: '1' })` ไม่ทำงาน
**อาการ:** ใส่ parameter แต่ hOCR ยังว่างอยู่  
**สาเหตุ:** ใน LSTM engine mode, parameter นี้ถูก ignore  
**แก้:** ใช้ output options ใน `recognize()` แทน (ดูด้านบน)

### ปัญหา 3: กล่องเต็มบัตร (296 กล่องแทน 11 กล่อง)
**อาการ:** กล่องเขียวขึ้นทุก word บนบัตร ไม่ใช่แค่ field ที่ scan ได้  
**สาเหตุ:** Code เก่า draw `ocrWords` (wordPool ทั้งหมด) ก่อน draw `ocrStepBoxes`  
**แก้:** ลบ ocrWords drawing path ออก เหลือแต่ `ocrStepBoxes` path เดียว

### ปัญหา 4: Matching กว้างเกินไป
**อาการ:** token "24" match กับ word อื่นๆ บนบัตรด้วย ทำให้ bbox ผิด  
**แก้:**
- เพิ่ม minimum token length เป็น 3 ตัวอักษร
- ใช้ **Line-level matching ก่อน** (ได้ bbox ทั้งบรรทัด — แม่นที่สุด)
- ถ้า line ไม่ match → Fallback ไป Word-level + **Group by Y-coordinate** (bucket 25px)

```typescript
const findBbox = (value: string) => {
    const searchTokens = value.replace(/[-\/]/g, ' ').split(/\s+/).filter(t => t.length >= 3);
    // 1. ลอง LINE-level ก่อน
    let bestLine = null, bestScore = 0;
    for (const line of linePool) {
        const score = searchTokens.filter(st => line.text.includes(st)).length;
        if (score > bestScore) { bestScore = score; bestLine = line; }
    }
    if (bestLine && bestScore >= Math.ceil(searchTokens.length * 0.5)) return bestLine.bbox;
    // 2. Fallback WORD-level + Group by Y
};
```

### ปัญหา 5: Ghost Scanning Lines (เส้นซ้อน 2 เส้น)
**อาการ:** มีเส้นสแกน 2 เส้นค้างอยู่หลังสแกนเสร็จ  
**สาเหตุ:** มีโค้ดสแกน version เก่าค้างอยู่ (`scanY`, `scanDir`) ทำงานพร้อมกัน  
**แก้:** ลบ block เก่าออก เหลือแต่ block ใหม่ที่ใช้ `Date.now()` + condition `status === 'scanning'`

---

## 🔄 สถานะปัจจุบัน (ณ วันที่ 2026-06-03)

| ฟีเจอร์ | สถานะ |
|---|---|
| OCR text extraction (ครบ 11 field) | ✅ ทำงานได้ |
| Scanning line animation | ✅ ทำงานได้ |
| hOCR coordinates extraction | ✅ wordPool: ~296, linePool: ~19 |
| Bounding boxes เฉพาะ field ที่ scan ได้ | ✅ ทำงานได้ |
| กล่องตรงตำแหน่งข้อมูล (production-ready) | ⚠️ ยังต้องทดสอบหลาย scene |
| สระหาย (missing vowels in Thai OCR) | ❌ ยังไม่ได้แก้ |

---

## 🎯 สิ่งที่ต้องทำต่อ

### Priority 1: ทดสอบ Bounding Box
- ทดสอบกับบัตรหลายๆ ใบ (ถ่ายมุมต่าง, zoom ต่าง, แสงต่าง)
- ดู console: `[OCR] wordPool: X linePool: Y` — wordPool ควร > 100
- ตรวจว่า `findBbox()` ทำงานถูกต้องกับแต่ละ field ทั้ง 11 field

### Priority 2: แก้ปัญหาสระหาย (Thai Vowel Missing)
**แนวคิด:** ใช้ `x_wconf` (word confidence) ที่มีใน hOCR เพื่อระบุคำที่อ่านผิด

```html
<!-- ตัวอย่าง hOCR word span -->
<span class='ocrx_word' title='bbox 100 200 300 250; x_wconf 45'>จรวรธน</span>
<!--                                                  ↑ confidence 45% = น่าจะผิด -->
```

**แผนการแก้:**
1. ระหว่าง parse hOCR → เก็บ `confidence` ของแต่ละ word ด้วย
2. หา word ที่ `confidence < 70` และอยู่ใน parsed field value
3. Crop region นั้นออกจาก original image (ขยาย 3x resolution)
4. Re-OCR เฉพาะ region นั้น
5. เปรียบเทียบ → ถ้าดีกว่า ให้แทนที่

```typescript
// ตัวอย่างโค้ดที่ต้องเพิ่ม
const lowConfWords = wordPool.filter(w => (w.confidence ?? 100) < 70);
for (const word of lowConfWords) {
    const croppedCanvas = cropImageRegion(originalImage, word.bbox, { scale: 3 });
    const reOcr = await Tesseract.recognize(croppedCanvas, 'tha');
    if (reOcr.data.confidence > word.confidence) {
        // แทนที่คำเดิมด้วยคำใหม่
    }
}
```

### Priority 3: UX Polish
- เพิ่ม label เล็กๆ บนกล่อง (เช่น "ชื่อ", "เลขบัตร")
- Animate กล่องขึ้นมาแบบ fade-in ทีละกล่อง

---

## 🔑 Key Technical Notes

### วิธี enable hOCR ใน Tesseract.js v4+
```typescript
const worker = await Tesseract.createWorker('tha+eng', 1, {
    logger: m => { /* progress */ },
    langPath: 'https://tessdata.projectnaptha.com/4.0.0_best'
});

// ← ต้องใส่ output options ตรงนี้!
const result = await worker.recognize(imageDataUrl, {}, {
    hocr: true,
    blocks: true,
    text: true,
} as any);

await worker.terminate();
```

### วิธี parse hOCR ด้วย DOMParser
```typescript
const doc = new DOMParser().parseFromString(hocr, 'text/html');

// Word-level (แม่นที่สุด)
for (const span of doc.querySelectorAll('.ocr_word, .ocrx_word')) {
    const title = span.getAttribute('title') || '';
    const [,x0,y0,x1,y1] = /bbox\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)/.exec(title) || [];
    const confidence = parseInt(/x_wconf\s+(\d+)/.exec(title)?.[1] || '100');
    const text = span.textContent?.trim();
    wordPool.push({ text, bbox: { x0:+x0, y0:+y0, x1:+x1, y1:+y1 }, confidence });
}

// Line-level (ได้ bbox คลุมทั้งบรรทัด)
for (const span of doc.querySelectorAll('.ocr_line')) {
    // เหมือนกัน...
}
```

> 💡 **Tip:** เช็ค `[OCR] wordPool: X linePool: Y` ใน Console หลังสแกน  
> wordPool > 100 = pipeline ปกติ, wordPool = 0 = hOCR ไม่ทำงาน
