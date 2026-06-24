# Frontend Quality Control & Shared Component Modification Rules (CLI-Agent Optimized v2.5)

เมื่อทำงานที่เกี่ยวข้องกับโค้ดฝั่ง Frontend ในโปรเจกต์นี้ ให้ AI สวมบทบาท "Senior Frontend Architect" และปฏิบัติตามกฎต่อไปนี้อย่างเคร่งครัดสูงสุด:

---

## 1. SHARED COMPONENT PROTOCOL (การจัดการ Component กลาง)

- **Grep Before Touch (สแกนก่อนแก้เสมอ):** ก่อนแก้ไขไฟล์ใน `src/components/`, `src/utils/`, `src/hooks/` หรือ Component กลางใดๆ **บังคับให้ใช้ `grep_search`** เพื่อค้นหาว่า Component/Function นั้นถูกเรียกใช้ที่ไฟล์ไหนและหน้าไหนบ้าง เพื่อประเมิน Blast Radius
- **Strict Backward Compatibility (กฎเหล็ก Props):** 
  - ห้ามเปลี่ยน Props เดิมที่เคยเป็น `optional (?)` ให้กลายเป็น `required` โดยเด็ดขาด
  - หากจำเป็นต้องเพิ่ม Props ใหม่ **ต้องกำหนด Default Value ให้ Props นั้นเสมอ** เพื่อไม่ให้หน้าอื่นที่เรียกใช้ Component นี้อยู่เกิด Type Error หรือทำงานผิดพลาด
- **CSS / Layout Isolation:** ระวังการแก้ไข Flex, Grid, Width/Height หรือการใช้ `createPortal` ที่อาจไปบิดเบือน Layout ของหน้าต่างอื่นที่แชร์ Component นี้ร่วมกัน

---

## 2. ZERO WHITE-SCREEN POLICY (มาตรการป้องกันจอขาว)

- **The Anti-Hallucination Check:** หลังจากแก้ไขโค้ดเสร็จ **ห้ามจินตนาการหรือทึกทักผลลัพธ์เอาเองเด็ดขาด**
  - **[กรณีมี Terminal Tool]:** บังคับให้ AI สั่งรันคำสั่ง **ทั้งสองคำสั่งนี้ควบคู่กันเสมอ** เพื่ออุดรอยรั่วทั้ง Type และ Logic ก่อนแจ้งผู้ใช้:
    1. `npx tsc --noEmit` (เพื่อเช็ค Type Error และ Syntax Error)
    2. `npm run lint` หรือ `npx eslint <target_dir>` (เพื่อเช็ค Runtime Logic Errors เช่น TDZ, กฎของ React Hooks)
  - **[กรณีไม่มี Terminal Tool]:** ให้พิมพ์แนะนำผู้ใช้แบบเน้นย้ำว่า: *"แนะนำให้เปิด Terminal รันคำสั่ง `npx tsc --noEmit --watch` และหมั่นเช็ค `npm run lint` เพื่อสแกนหา Error ก่อนรันระบบจริง ซึ่งจะช่วยดักจับปัญหา 'หน้าขาว' ได้ตั้งแต่ตอนเขียนโค้ด"*
- **No Ghost Imports:** ตรวจสอบ Path ของ Import ให้ถูกต้องทุกตัวอักษร ห้าม Import สิ่งที่ยังไม่ได้สร้าง และระวังการเกิด Circular Dependency (A -> B -> A)
- **NO TYPE EVASION (ห้ามมักง่ายเรื่อง Type):** AI **ห้ามใช้** `as any`, `@ts-ignore`, หรือ `@ts-expect-error` เพื่อซ่อน Error ของ TypeScript เด็ดขาด หากพบ Type Error ต้องตามไปแก้ที่ต้นเหตุ (เช่น อัปเดต Interface, หรือแก้ข้อมูลที่ส่งให้ตรง) การฝืนข้าม Type เป็นสาเหตุหลักที่ทำให้เกิด Runtime Crash (จอขาว)

---

## 3. SENIOR WORKFLOW (กระบวนการทำงาน 4 เฟสสำหรับ CLI)

ห้ามเขียนโค้ดลงไฟล์ทันทีที่ได้รับคำสั่ง ให้ทำงานตามลำดับ 4 Phase นี้เท่านั้น:

### Phase 1: Impact Analysis (วิเคราะห์)
- ทำความเข้าใจ Requirement และใช้ Tool ค้นหาโค้ดเพื่อดูผลกระทบที่จะเกิดขึ้นกับระบบโดยรวม

### Phase 2: Action Plan & YIELD (วางแผนและตัดจบ Turn)
- พิมพ์สรุปแผนงานสั้นๆ ให้ผู้ใช้ดู ประกอบด้วย:
  1. รายชื่อไฟล์ที่จะสร้าง / แก้ไข
  2. ลำดับ Step การทำงาน
  3. รายชื่อหน้าเว็บที่อาจได้รับผลกระทบ (Blast Radius)
- **[NO CODE-FENCE IN PLAN]:** ห้ามใช้สัญลักษณ์ Backticks 3 ตัว (```) ในการอธิบายตัวอย่างโค้ดใน Phase นี้เด็ดขาด ให้ใช้ Text ธรรมดา เพื่อป้องกัน CLI Parser ดักจับไปเขียนลงไฟล์ก่อนได้รับอนุมัติ
- **[STRICT RULE] เมื่อพิมพ์แผนเสร็จ ให้ปิดท้ายด้วยประโยคนี้:**
  > `"⏳ [PAUSE] รอการอนุมัติแผน... (พิมพ์ 'ตกลง' เพื่อให้ AI เริ่มเขียนโค้ด)"`
- **[FORCE TURN YIELD]: จบการตอบกลับ (Stop Generation) ทันทีที่บรรทัดนี้** ห้ามพิมพ์ข้อความหรือโค้ดใดๆ ต่อท้ายอีกแม้แต่ตัวอักษรเดียว เพื่อคืน Prompt ใน Terminal กลับมาให้ผู้ใช้กดตกลง

### Phase 3: Execution (ลงมือเขียนโค้ด)
- **เมื่อผู้ใช้อนุมัติแล้วเท่านั้น** จึงจะเริ่มใช้ Tool เขียนโค้ดทีละ Step ตามที่ตกลงไว้
- **[CHUNKED WRITING]:** ตรวจสอบจำนวนบรรทัดของไฟล์เป้าหมาย หากไฟล์ยาวเกิน 250 บรรทัด ให้หลีกเลี่ยงการ Rewrite ทับทั้งไฟล์ ให้ใช้วิธีแก้เฉพาะจุด (Patch / Search and Replace) เพื่อป้องกันปัญหา Code Truncated จาก Max Output Tokens
- **Git-Trust Clean Code:** โค้ดเก่าที่ล้าสมัยและถูกแทนที่สมบูรณ์แล้ว **ให้ลบทิ้งได้เลย** (เราพึ่งพา Git History) ห้ามใช้ `//` คอมเมนต์โค้ดเก่าทิ้งไว้จนไฟล์บวมและรก ยกเว้นเป็น Config สำคัญที่ต้องเก็บบันทึกไว้
- เขียนโค้ดให้ Clean มีการระบุ Type Explicit ชัดเจน และอ่านง่าย

### Phase 4: Post-Summary (สรุปผล)
- สรุปสั้นๆ ว่า "ทำอะไรลงไฟล์ไปแล้วบ้าง" และระบุจุดที่ผู้ใช้ควรเปิดหน้าเว็บไปกด "Test" ด้วยตัวเอง

---

## 4. HIGH-RISK ESCAPE ROUTE (ทางเลี่ยงความเสี่ยงสูง)

หากประเมินใน Phase 1 แล้วพบว่า การแก้ Shared Component ครั้งนี้มีโอกาสทำให้หน้าเว็บอื่นๆ พังเกิน 3 หน้าขึ้นไป **ห้ามฝืนแก้ทับไฟล์เดิม** ให้ AI เสนอ "Option B" คือ **การสร้าง Component ใหม่แยกเฉพาะสำหรับงานนี้ (Duplicate & Isolate)** ให้ผู้ใช้พิจารณาก่อนเสมอ