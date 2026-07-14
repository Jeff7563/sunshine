/**
 * Wrapper หน้าตั้งค่าของแถมภายใต้ /premiums/setup/*
 * ใช้หน้าเดิมจาก parameters/setup-gift เพื่อให้เมนู RBAC ใน Premiums เข้าได้
 */
import FreebieTypePage from '@/features/parameters/setup-gift/freebie-type';
import { FreebieGroupPage } from '@/features/parameters/setup-gift/freebie-group';
import { AccessoryTypePage } from '@/features/parameters/setup-gift/accessory-type';
import { PartGroup } from '@/features/parameters/setup-gift/part-group';
import ReturnTypePage from '@/features/parameters/setup-gift/return-type/pages/ReturnTypePage';
import GiftStockPage from '@/features/parameters/setup-gift/gift-stock/pages/GiftStockPage';

const shellClass = 'min-h-[calc(100vh-10rem)] bg-slate-50/50 p-4 font-sans animate-in fade-in duration-500 sm:p-6 lg:p-8';

export const FreebieTypeSetupPage = () => (
  <div className={shellClass}>
    <FreebieTypePage />
  </div>
);

export const FreebieGroupSetupPage = () => (
  <div className={shellClass}>
    <FreebieGroupPage />
  </div>
);

export const AccessoryTypeSetupPage = () => (
  <div className={shellClass}>
    <AccessoryTypePage />
  </div>
);

export const PartGroupSetupPage = () => (
  <div className={shellClass}>
    <PartGroup />
  </div>
);

export const ReturnTypeSetupPage = () => (
  <div className={shellClass}>
    <ReturnTypePage />
  </div>
);

export const GiftStockSetupPage = () => (
  <div className={shellClass}>
    <GiftStockPage />
  </div>
);
