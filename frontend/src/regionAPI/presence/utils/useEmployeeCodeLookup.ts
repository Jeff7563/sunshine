import { useEffect, useState } from 'react';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { buildEmployeeCodeLookup } from './presenceDisplay';

// module-level (นอก component) แปลว่าแคชนี้ใช้ร่วมกันทุกจุดที่เรียก useEmployeeCodeLookup
// ทั้งแอป — ActiveUserPresence mount กี่รอบ กี่หน้า ก็ยิง /api/rbac/users แค่ครั้งเดียวต่อ session
let cachedLookup: Map<string, string> | null = null;
// กัน race: ถ้าหลายหน้า mount ActiveUserPresence พร้อมกันตอนยังไม่มีแคช ให้ทุกคนรอ promise เดียวกัน
// แทนที่จะยิง /api/rbac/users คนละ request
let inFlight: Promise<Map<string, string>> | null = null;

function fetchLookup(): Promise<Map<string, string>> {
  if (cachedLookup) return Promise.resolve(cachedLookup);
  if (inFlight) return inFlight;

  inFlight = rbacAPI.listUsers()
    .then((users) => {
      cachedLookup = buildEmployeeCodeLookup(users);
      return cachedLookup;
    })
    // เงียบไว้ ไม่ throw: ถ้า role ปัจจุบันไม่มีสิทธิ์เรียก /api/rbac/users (403) หรือ endpoint ล่ม
    // ให้ได้ Map ว่างแทน — enrichPresenceUser จะ fallback ไปโชว์ raw id เหมือนเดิม ไม่ทำให้ presence UI พังทั้งหน้า
    .catch(() => new Map<string, string>())
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

/** ดึงรายชื่อพนักงานทั้งหมดมาสร้าง lookup รหัส<->ชื่อ ครั้งเดียวต่อ session (module-level cache) เพื่อ enrich presence record ที่ยังไม่มี employee_code (เช่น client เก่าที่ยังไม่ reload) */
export function useEmployeeCodeLookup(): Map<string, string> {
  const [lookup, setLookup] = useState<Map<string, string>>(cachedLookup ?? new Map());

  useEffect(() => {
    if (cachedLookup) return;
    fetchLookup().then(setLookup);
  }, []);

  return lookup;
}
