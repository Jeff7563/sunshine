# OCR Scanner — Bounding Box Progress Notes
> **ไฟล์นี้สรุปสิ่งที่ทำ และสิ่งที่กำลังจะแก้**  
> อัปเดตล่าสุด: 2026-06-04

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
- นำระบบการเดาคำด้วยสัทศาสตร์ภาษาอังกฤษออก และยึดตามหน้าบัตร 100%

### 2. Bounding Box System
- ใช้ **`DOMParser`** parse hOCR HTML เพื่อดึง word/line bbox ออกมา
- แยก **`wordPool`** (`.ocr_word`, `.ocrx_word`) กับ **`linePool`** (`.ocr_line`) ออกจากกัน
- **Text-Search Matching**: พอ parse ได้ค่าแต่ละ field → ค้นหา token ใน pool → merge bbox
- กล่องขึ้นทีละ field **พร้อมกับ** ฝั่งขวา tick ✓ (real-time)

### 3. Image Preprocessing (Native Canvas Filter)
- ใช้ native CSS filter `grayscale(100%) contrast(145%) brightness(102%)` ผ่าน 2D Context ของ Canvas
- ขอบอักษรโค้งเรียบเนียน (Smooth Anti-aliasing) ไม่แตกเป็นรอยหยัก ลบลายน้ำทิ้ง และเก็บรายละเอียดสระไทยได้ดี

### 4. Matching Algorithm & Heuristics
- ใช้ **Field-aware Heuristic Line-Scoring Engine** ในการหา Bounding Box
- สร้างพจนานุกรมชื่อจังหวัด เพื่อการสะกดและซ่อมคำ (Heal) อย่างแม่นยำ
- ให้ความสำคัญกับเดือนภาษาอังกฤษเหนือภาษาไทย (English Priority) เพื่อข้ามขยะสระที่ถูกตราปั๊มทับ
- ใช้ 13-Digit Separated Regex Pattern Matcher ป้องกันขยะจาก Label บนบัตรเข้าไปปนในเลขประจำตัวประชาชน

### 5. Scanning Line Animation
- มีเส้นสีเขียววิ่งขึ้นลงระหว่างสแกน (แบบ Line App)
- หยุดอัตโนมัติเมื่อสแกนเสร็จ

### 6. Modal Fix & State Management
- ย้าย Modal ไปใช้ **`createPortal`** (mount บน `document.body`) แก้ปัญหา z-index ซ้อนกัน
- ล้างสถานะ (Reset State) และ Terminate Tesseract Worker ทันทีเมื่อผู้ใช้สลับรูปภาพหรือปิด Modal

---

## 🔄 สถานะปัจจุบัน (ณ วันที่ 2026-06-04)

| ฟีเจอร์ | สถานะ |
|---|---|
| OCR text extraction (ครบ 11 field) | ✅ ทำงานได้แม่นยำสูง |
| Scanning line animation | ✅ ทำงานได้ |
| hOCR coordinates extraction | ✅ wordPool: ~296, linePool: ~19 |
| Bounding boxes เฉพาะ field ที่ scan ได้ | ✅ ทำงานได้ |
| กล่องตรงตำแหน่งข้อมูล (Field-aware Heuristic Matching) | ✅ แก้ไขกล่องกระโดด/ไม่ตรงข้อมูลด้วย Field-specific heuristic scoring |
| ล้างผลลัพธ์เก่าและยกเลิกคิวสแกนค้างทันทีเมื่อสลับรูป | ✅ ทำงานได้สมบูรณ์แบบ |
| ปุ่มกดเริ่มสแกนด้วยตนเอง (Manual click) | ✅ ทำงานได้ |
| Image Preprocessing / Filter | ✅ ได้ภาพเนียนเรียบ ไม่มี Noise รบกวน |

---

## 🎯 สิ่งที่ต้องทำต่อ

### Priority 1: แก้ปัญหาสระหาย (Thai Vowel Missing) ด้วย Confidence Check
**แนวคิด:** ใช้ `x_wconf` (word confidence) ที่มีใน hOCR เพื่อระบุคำที่อ่านผิด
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

### Priority 2: UX Polish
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
