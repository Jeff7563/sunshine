import {
  TbLayoutDashboard,
  TbMotorbike,
  TbPackage,
  TbCurrencyDollar,
  TbShoppingBag,
  TbTag,
  TbUsers,
  TbSettings,
  TbChartBar,
  TbFileText,
  TbCalendar,
  TbMail,
  TbBell,
  TbShield,
  TbBuilding,
  TbClipboard,
  TbCreditCard,
  TbTruck,
  TbHome,
  TbStack,
} from 'react-icons/tb';
import type { IconType } from 'react-icons';

/**
 * Map ชื่อ icon (string) จาก backend เป็น React Icon Component
 */
const iconMap: Record<string, IconType> = {
  // Dashboard & Analytics
  'TbLayoutDashboard': TbLayoutDashboard,
  'TbChartBar': TbChartBar,
  'TbHome': TbHome,
  
  // Products & Inventory
  'TbMotorbike': TbMotorbike,
  'TbPackage': TbPackage,
  'TbShoppingBag': TbShoppingBag,
  'TbTag': TbTag,
  'TbTruck': TbTruck,
  
  // Finance
  'TbCurrencyDollar': TbCurrencyDollar,
  'TbCreditCard': TbCreditCard,
  
  // Users & Permissions
  'TbUsers': TbUsers,
  'TbShield': TbShield,
  'TbStack': TbStack,
  
  // Settings & Others
  'TbSettings': TbSettings,
  'TbFileText': TbFileText,
  'TbCalendar': TbCalendar,
  'TbMail': TbMail,
  'TbBell': TbBell,
  'TbBuilding': TbBuilding,
  'TbClipboard': TbClipboard,
};

/**
 * ฟังก์ชันแปลงชื่อ icon เป็น React Icon Component
 * @param iconName - ชื่อ icon จาก backend
 * @returns React Icon Component (ถ้าไม่พบจะใช้ TbTag เป็น default)
 */
export const getIconComponent = (iconName?: string): IconType => {
  if (!iconName) return TbTag;
  return iconMap[iconName] || TbTag;
};

/**
 * สีของแต่ละเมนู (ตามชื่อ code หรือ path)
 */
const colorMap: Record<string, string> = {
  'dashboard': 'text-blue-400',
  'motorcycles': 'text-green-400',
  'stock': 'text-yellow-400',
  'sales': 'text-emerald-400',
  'setup-product': 'text-pink-400',
  'products': 'text-purple-400',
  'permissions': 'text-orange-400',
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
