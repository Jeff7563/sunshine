//// Feature Card Component
//// ใช้สำหรับแสดงเมนูฟีเจอร์หรือ card action ในหน้า Dashboard
//// รองรับ:
//// - แสดง icon, title และ description
//// - รองรับหลายรูปแบบสี (accent / default)
//// - รองรับ badge เช่น NEW หรือ HOT
//// - รองรับการกดคลิก (onClick)
//// - รองรับ disabled state
//// - hover animation และ transition effect
////
//// เหมาะสำหรับ:
//// - เมนู Dashboard
//// - Shortcut Feature
//// - Action Card
//// - Quick Access Menu

import React from 'react';
import { IconType } from 'react-icons';

type CardVariant = 'accent' | 'default' | 'premium' | 'cta';

const variantMap: Record<CardVariant, {
  card: string;
  cardHover: string;
  iconBg: string;
  iconText: string;
  titleText: string;
  descText: string;
}> = {
  // 20% Orange — ใช้กับ Feature หลัก, CTA (พื้นส้ม, Icon ขาว, Hover ดำ)
  accent: {
    card: 'bg-primary-500 border-primary-500',
    cardHover: 'hover:bg-black hover:border-black hover:shadow-md group',
    iconBg: 'bg-white/20',
    iconText: 'text-white',
    titleText: 'text-white text-sm md:text-[15px]',
    descText: 'text-primary-100 text-xs md:text-[13px] group-hover:text-gray-200',
  },
  // 70% White — ใช้กับ Feature รอง, ทั่วไป
  default: {
    card: 'bg-white border-gray-200',
    cardHover: 'hover:border-gray-300 hover:shadow-sm group',
    iconBg: 'bg-gray-100',
    iconText: 'text-gray-500',
    titleText: 'text-gray-900 text-sm md:text-[15px]',
    descText: 'text-gray-500 text-xs md:text-[13px]',
  },
  // Black button for premium pages
  premium: {
    card: 'bg-black border-black',
    cardHover: 'hover:bg-gray-800 hover:border-gray-800 hover:shadow-md group',
    iconBg: 'bg-gray-900',
    iconText: 'text-white',
    titleText: 'text-white text-sm md:text-[15px]',
    descText: 'text-gray-400 text-xs md:text-[13px] group-hover:text-gray-300',
  },
    // Orange CTA button — ใช้กับ Primary Action Button (บันทึกจ่ายค้างของแถม)
    cta: {
      card: 'bg-primary-600 border-primary-600',
      cardHover: 'hover:bg-primary-700 hover:border-primary-700 hover:shadow-lg shadow-primary-100 group',
      iconBg: 'bg-primary-500/30',
      iconText: 'text-white',
      titleText: 'text-white text-sm md:text-[15px]',
      descText: 'text-primary-100 text-xs md:text-[13px] group-hover:text-primary-50',
    },
};

interface FeatureCardProps {
  icon: IconType;
  title: string;
  description?: string;
  variant?: CardVariant;
  onClick?: () => void;
  disabled?: boolean;
  badge?: string;
  className?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  icon: Icon,
  title,
  description,
  variant = 'accent',
  onClick,
  disabled = false,
  badge,
  className = '',
}) => {
  const v = variantMap[variant];

  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`
        relative w-full text-left
        ${v.card} border rounded-xl
        px-6 py-5 flex items-start gap-6
        transition-all duration-300
        ${!disabled && onClick ? `cursor-pointer ${v.cardHover} active:scale-[0.99]` : 'cursor-default'}
          ${variant === 'cta' && !disabled ? 'active:scale-95' : ''}
        ${disabled ? 'opacity-50' : ''}
        ${className}
      `}
    >
      {/* Icon */}
      <div className={`p-3 rounded-xl shrink-0 transition-colors duration-300 ${v.iconBg} ${v.iconText}`}>
        <Icon size={24} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pt-0.5">
        <div className="flex items-center gap-2 mb-1.5">
          {/* ชื่อ Feature */}
          <span className={`text-base font-semibold leading-tight transition-colors duration-300 ${v.titleText}`}>
            {title}
          </span>
          {badge && (
            <span className="px-1.5 py-0.5 text-[9px] font-bold bg-primary-600 text-primary-text rounded leading-none">
              {badge}
            </span>
          )}
        </div>
        {description && (
          <p className={`text-sm font-normal leading-relaxed line-clamp-2 transition-colors duration-300 ${v.descText}`}>
            {description}
          </p>
        )}
      </div>
    </button>
  );
};

export default FeatureCard;
