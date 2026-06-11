# คู่มือการใช้งาน Dashboard Form Components

เอกสารนี้อธิบายวิธีการใช้งานชุด Component กลางสำหรับสร้างฟอร์มที่มีโครงสร้างแบบ 3 คอลัมน์ (Dashboard Layout) ที่เราได้ออกแบบไว้ เพื่อให้ทุกหน้าในระบบมีหน้าตาและสัดส่วนที่สวยงาม เป็นมาตรฐานเดียวกัน

---

## 📦 Components ที่เกี่ยวข้อง

ชุด Component เหล่านี้ถูกเตรียมไว้ใน `src/components/forms/FormLayout.tsx` และสามารถเรียกใช้งานได้ผ่าน:

```tsx
import { DashboardGridLayout, DashboardGridColumn, FormField } from '@/components';
```

### 1. `DashboardGridLayout`
เป็น Container หลักสำหรับครอบคอลัมน์ทั้งหมด จะทำการจัดเรียง Layout ให้เป็นแบบ Grid 3 คอลัมน์โดยอัตโนมัติ (และจะปรับลดเป็น 1 คอลัมน์ในหน้าจอมือถือ)

**คุณสมบัติ:**
- จัดการระยะห่างช่องไฟ (`gap`) ระหว่างคอลัมน์ให้สมดุล
- รองรับ Responsive แบบสมบูรณ์ (Mobile -> Desktop)

### 2. `DashboardGridColumn`
เป็น Component สำหรับสร้างแต่ละคอลัมน์ย่อย โดยจะมาพร้อมกับ **หัวข้อที่มีเส้นคั่น (Border Bottom)** และจัดช่องไฟระหว่างฟิลด์กรอกข้อมูลให้แบบอัตโนมัติ

**Props:**
- `title` (string) : ชื่อหัวข้อคอลัมน์
- `titleColor` (string) : สีของตัวอักษรหัวข้อ (Optional: ค่าเริ่มต้นคือ `text-slate-800` สามารถใส่ค่าเช่น `text-orange-600` ได้)

### 3. `FormField`
เป็น Component สำหรับครอบ Input ต่างๆ เพื่อสร้าง Label (ชื่อฟิลด์) และแสดงข้อความ Error อย่างเป็นระเบียบ

**คุณสมบัติ:**
- ขนาดตัวอักษรของ Label ถูกล็อกไว้ที่ **14px (`text-sm`)**
- น้ำหนักตัวอักษรเป็น **Semi-bold** เพื่อให้อ่านง่าย
- มี Asterisk สีแดงขึ้นให้อัตโนมัติถ้าส่ง prop `required`

---

## 🚀 ตัวอย่างการใช้งานจริง (Example Usage)

```tsx
import React, { useState } from 'react';
import { DashboardGridLayout, DashboardGridColumn, FormField } from '@/components';

export default function MyCustomFormPage() {
  const [formData, setFormData] = useState({ name: '', vendor: '', taxId: '' });

  return (
    <div className="p-6">
      <DashboardGridLayout>
        
        {/* คอลัมน์ที่ 1 */}
        <DashboardGridColumn title="ข้อมูลทั่วไป">
          <FormField label="ชื่อ-นามสกุล" required>
            <input 
              type="text" 
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-orange-500 text-sm outline-none"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </FormField>
          
          <FormField label="เบอร์โทรศัพท์">
             <input type="text" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none" />
          </FormField>
        </DashboardGridColumn>

        {/* คอลัมน์ที่ 2 */}
        <DashboardGridColumn title="ผู้จำหน่ายและอ้างอิง">
          <FormField label="รหัสผู้จำหน่าย">
             <input type="text" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none" />
          </FormField>
        </DashboardGridColumn>

        {/* คอลัมน์ที่ 3 (กำหนดสีหัวข้อได้) */}
        <DashboardGridColumn title="ข้อมูลใบกำกับภาษี" titleColor="text-orange-600">
          <FormField label="เลขที่ใบกำกับภาษี" error="⚠️ เลขใบกำกับภาษีซ้ำในระบบ">
             <input type="text" className="w-full px-3 py-2 rounded-lg border border-rose-300 text-sm outline-none" />
          </FormField>
        </DashboardGridColumn>

      </DashboardGridLayout>
    </div>
  );
}
```

---

## 🎨 แนวทางการเขียน Styling ภายใน Input

เพื่อให้ตัวอักษรของ Input มีขนาดพอดีกับ Label (14px เท่ากันหมด) กรุณาใช้คลาส Tailwind ดังนี้สำหรับ Input ภายใน `FormField`:

```css
className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 outline-none transition-all text-sm font-semibold bg-white"
```

- `text-sm`: กำหนดขนาดตัวหนังสือ 14px
- `font-semibold`: เพิ่มน้ำหนักตัวพิมพ์เล็กน้อยให้ชัดเจน (หรือตัดออกได้ถ้าต้องการให้บางลง)
- `rounded-lg`: มุมโค้งพอดีกับดีไซน์ยุคใหม่
- `focus:border-orange-500`: สีของขอบเวลาที่คลิกเมาส์เข้าช่องกรอก
