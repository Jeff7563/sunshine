import * as TbIcons from 'react-icons/tb';
import type { IconType } from 'react-icons';

/**
 * ฟังก์ชันแปลงชื่อ icon เป็น React Icon Component
 * รองรับ icon ทั้งหมดจาก Tabler Icons (1500+ icons)
 * @param iconName - ชื่อ icon จาก backend (เช่น 'TbHome', 'TbUser')
 * @returns React Icon Component (ถ้าไม่พบจะใช้ TbQuestionMark เป็น default)
 */
export const getIconComponent = (iconName?: string): IconType => {
  if (!iconName) return TbIcons.TbQuestionMark;
  
  // เข้าถึง icon แบบ dynamic จาก TbIcons
  const IconComponent = (TbIcons as any)[iconName];
  
  return IconComponent || TbIcons.TbQuestionMark;
};

/**
 * สีของแต่ละเมนู (ตามชื่อ code หรือ path)
 */
const colorMap: Record<string, string> = {
  'dashboard': 'text-blue-400',
  'motorcycles': 'text-green-400',
  'stock': 'text-yellow-400',
  'sales': 'text-primary-400',
  'setup-product': 'text-pink-400',
  'products': 'text-purple-400',
  'permissions': 'text-primary-400',
  'users': 'text-indigo-400',
  'settings': 'text-gray-400',
};

/**
 * ฟังก์ชันดึงสีของเมนู
 * @param code - รหัสเมนู
 * @returns Tailwind color class
 */
export const getMenuColor = (code: string): string => {
  const lowerCode = code.toLowerCase();
  return colorMap[lowerCode] || 'text-gray-400';
};
