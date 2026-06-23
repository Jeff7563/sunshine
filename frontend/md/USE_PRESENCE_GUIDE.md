# 📡 Global Real-time Presence Guide (การนำระบบ Active User ไปใช้กับหน้าอื่นๆ)

ระบบ `usePresence` และ `useGlobalPresence` ถูกออกแบบมาให้สามารถนำไปใช้ซ้ำ (Reusable) ได้กับทุกหน้าต่างในโปรเจกต์ (เช่น งานซ่อม, ขายสด, จัดซื้อ) เพื่อแสดงรายชื่อคนที่ Online อยู่ และล็อคหน้าจอไม่ให้ทำงานทับซ้อนกัน

---

## 🛠️ วิธีการนำไปติดตั้งใน Component/Page ใหม่ (5 ขั้นตอน)

### 1. นำเข้า Hook และสร้างตัวแปร Username
ต้องดึงข้อมูลผู้ใช้จาก `useAuth` ก่อน เพื่อประกอบร่างชื่อให้มีรหัสพนักงาน (เช่น `[EMP-001] สมชาย ใจดี`)

```tsx
import { usePresence, useGlobalPresence } from '@/hooks/usePresence';
import { useAuth } from '@/features/auth/hooks';

// ... ภายใน Component ...
const { account } = useAuth();
const empId = account?.acc_user || account?.acc_id || '';
const fullName = account?.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : 'User';
const userName = account ? `[${empId}] ${fullName}` : 'แอดมินระบบ';
```

### 2. เรียกใช้ `usePresence` โดยผูกกับรหัสเอกสาร (Document ID)
จุดสำคัญคือ `pageKey` จะต้องเป็นรหัสเอกสารที่ไม่ซ้ำกัน (เช่น `SV-001`) เพื่อให้คนที่เปิดบิลเดียวกันถูกจัดให้อยู่ในห้อง (Channel) เดียวกัน ถ้ากำลังสร้างบิลใหม่ให้ใช้ชื่อ Default

```tsx
const { users: activeUsers, setMyStatus, myId } = usePresence(
  userName,
  formData?.document_id || 'document-new', // 📌 เปลี่ยนให้ตรงกับ ID ของหน้านั้นๆ
  account?.branch_name,
  account?.department
);
```

### 3. ผูกสถานะ การดู/การแก้ไข (State Sync)
ให้ `setMyStatus` ทำงานตาม State ของฟอร์ม ว่าตอนนี้กำลัง "ดูข้อมูลเฉยๆ" หรือ "กำลังแก้ไขอยู่"

```tsx
useEffect(() => {
  // isEditing คือ State ของฟอร์มว่าอยู่ในโหมดแก้ไขหรือไม่
  setMyStatus(isEditing ? 'editing' : 'viewing');
}, [isEditing, setMyStatus]);
```

### 4. ดักจับคนอื่น และเตะออกถ้ามีการแก้ไขซ้ำซ้อน (Hard Lock)
ถ้ามีใครสักคนในห้องเปลี่ยนสถานะเป็น `editing` คนอื่นจะไม่สามารถแก้ไขได้อีก ต้องดักตรวจและบังคับ Reset กลับไปโหมดดู

```tsx
// 📌 เช็คว่ามีใครคนอื่น (ที่ไม่ได้ใช่ตัวเรา) กำลังกดแก้ไขบิลนี้อยู่หรือไม่?
const isLockedByOthers = formData?.document_id 
  ? activeUsers.some(u => u.id !== myId && u.status === 'editing')
  : false;

useEffect(() => {
  if (isLockedByOthers && isEditing) {
    // แจ้งเตือนและเตะออกจากโหมดแก้ไขทันที
    Alert.warning('ไม่สามารถแก้ไขได้', 'มีผู้ใช้งานท่านอื่นกำลังแก้ไขข้อมูลนี้อยู่');
    cancelEdit(); // 📌 ฟังก์ชัน Reset ฟอร์ม/ยกเลิกของหน้านั้นๆ
  }
}, [isLockedByOthers, isEditing]);
```

### 5. การแสดงสถานะบนหน้าตารางประวัติ (History Table / Lookup Modal)
หากต้องการให้หน้ารวมเอกสาร มีการขึ้นป้ายเตือนแบบ Real-time ว่า `กำลังแก้ไขโดย [...]` ให้ใช้ `useGlobalPresence()`

```tsx
const globalActive = useGlobalPresence();

// ในส่วนของการวนลูป Render ตาราง:
data.map(item => {
    const activeUsersOnItem = globalActive[item.document_id] || [];
    const editingUser = activeUsersOnItem.find(u => u.status === 'editing');
    
    let displayStatus = item.status;
    if (editingUser) {
        displayStatus = `กำลังแก้ไขโดย [${editingUser.name}]`;
    }
    
    return { ...item, status: displayStatus };
})
```
