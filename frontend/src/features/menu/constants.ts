import * as TbIcons from 'react-icons/tb';
import type { IconType } from 'react-icons';

export interface IconOption {
  value: string;
  label: string;
  Icon: IconType;
}

/**
 * ดึง icon ทั้งหมดจาก Tabler Icons (1500+ icons)
 */
export const getAllIconOptions = (): IconOption[] => {
  const iconNames = Object.keys(TbIcons).filter(name => name.startsWith('Tb'));
  
  return iconNames.map(name => ({
    value: name,
    label: name.replace('Tb', '').replace(/([A-Z])/g, ' $1').trim(),
    Icon: (TbIcons as any)[name] as IconType,
  }));
};

// Icon options ยอดนิยม (สำหรับแสดงด่วน)
export const POPULAR_ICON_OPTIONS: IconOption[] = [
  { value: 'TbLayoutDashboard', label: 'Dashboard', Icon: TbIcons.TbLayoutDashboard },
  { value: 'TbHome', label: 'Home', Icon: TbIcons.TbHome },
  { value: 'TbMotorbike', label: 'Motorcycle', Icon: TbIcons.TbMotorbike },
  { value: 'TbPackage', label: 'Package', Icon: TbIcons.TbPackage },
  { value: 'TbBox', label: 'Box', Icon: TbIcons.TbBox },
  { value: 'TbCurrencyDollar', label: 'Currency', Icon: TbIcons.TbCurrencyDollar },
  { value: 'TbShoppingBag', label: 'Shopping', Icon: TbIcons.TbShoppingBag },
  { value: 'TbReceipt', label: 'Receipt', Icon: TbIcons.TbReceipt },
  { value: 'TbTag', label: 'Tag', Icon: TbIcons.TbTag },
  { value: 'TbUsers', label: 'Users', Icon: TbIcons.TbUsers },
  { value: 'TbSettings', label: 'Settings', Icon: TbIcons.TbSettings },
  { value: 'TbFileText', label: 'Document', Icon: TbIcons.TbFileText },
  { value: 'TbFileAnalytics', label: 'Analytics', Icon: TbIcons.TbFileAnalytics },
  { value: 'TbChartBar', label: 'Chart', Icon: TbIcons.TbChartBar },
  { value: 'TbTruck', label: 'Truck', Icon: TbIcons.TbTruck },
  { value: 'TbClipboardList', label: 'Clipboard', Icon: TbIcons.TbClipboardList },
  { value: 'TbStack', label: 'Stack', Icon: TbIcons.TbStack },
  { value: 'TbLock', label: 'Lock', Icon: TbIcons.TbLock },
  { value: 'TbShield', label: 'Shield', Icon: TbIcons.TbShield },
  { value: 'TbBuilding', label: 'Building', Icon: TbIcons.TbBuilding },
  { value: 'TbCalendar', label: 'Calendar', Icon: TbIcons.TbCalendar },
  { value: 'TbMail', label: 'Mail', Icon: TbIcons.TbMail },
  { value: 'TbBell', label: 'Bell', Icon: TbIcons.TbBell },
  { value: 'TbCreditCard', label: 'Credit Card', Icon: TbIcons.TbCreditCard },
  { value: 'TbList', label: 'List', Icon: TbIcons.TbList },
];

// Default: ใช้ icon ยอดนิยม
export const ICON_OPTIONS = POPULAR_ICON_OPTIONS;
