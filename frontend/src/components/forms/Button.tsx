
//// Reusable Button Component
//// ใช้เป็นปุ่มกลางของระบบที่สามารถนำกลับมาใช้ซ้ำได้
//// รองรับ:
//// - หลายสี (primary, secondary, danger, success ฯลฯ)
//// - หลายขนาด (sm, md, lg)
//// - ใส่ icon ซ้าย/ขวา
//// - ปุ่มเต็มความกว้าง (fullWidth)
//// - disabled state
//// - custom className เพิ่มเติม
//// ใช้ React.forwardRef เพื่อรองรับการส่ง ref จาก component ภายนอก

import React from 'react';
import { IconType } from 'react-icons';

export type ButtonVariant = 'primary' | 'secondary' | 'dark' | 'outline' | 'danger' | 'danger-solid' | 'dark-danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconType;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      icon: Icon,
      iconPosition = 'left',
      fullWidth = false,
      className = '',
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    // ─── Base Classes ────────────────────────────────────────────────────────
    const baseClasses =
      'inline-flex items-center justify-center font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';

    // ─── Variant Classes (McLaren Theme) ─────────────────────────────────────
    const variantClasses: Record<ButtonVariant, string> = {
      // primary text color reads from CSS var --color-primary-text (set by applyTextColor in theme.ts)
      // hover reads from --color-primary-600 (auto or custom hover color from theme setup)
      primary: 'bg-primary-500 hover:bg-primary-600 shadow-sm focus:ring-primary-500 [color:var(--color-primary-text,#fff)]',
      secondary: 'bg-gray-950 hover:bg-gray-700 text-white shadow-sm focus:ring-gray-950',
      dark: 'bg-gray-950 hover:bg-primary-500 text-white shadow-sm focus:ring-primary-500', // Black -> Orange
      success: 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm focus:ring-primary-600',
      outline:
        'border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 focus:ring-gray-200',
      danger:
        'border border-gray-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-gray-500 focus:ring-red-200',
      'danger-solid': 'bg-red-500 hover:bg-gray-950 text-white shadow-sm focus:ring-red-500',
      'dark-danger': 'bg-gray-950 hover:bg-red-600 text-white shadow-sm focus:ring-red-600',
    };

    // ─── Size Classes ────────────────────────────────────────────────────────
    const sizeClasses: Record<ButtonSize, string> = {
      sm: 'px-3 py-1.5 text-[11px] gap-1',
      md: 'px-4 py-2 text-xs gap-1.5',
      lg: 'px-5 py-2.5 text-sm gap-2',
    };

    // ─── Icon Size Mapping ───────────────────────────────────────────────────
    const iconSizes: Record<ButtonSize, number> = {
      sm: 14,
      md: 16,
      lg: 18,
    };

    const widthClass = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        type={type}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`}
        disabled={disabled}
        {...props}
      >
        {Icon && iconPosition === 'left' && <Icon size={iconSizes[size]} className="shrink-0" />}
        {children}
        {Icon && iconPosition === 'right' && <Icon size={iconSizes[size]} className="shrink-0" />}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
