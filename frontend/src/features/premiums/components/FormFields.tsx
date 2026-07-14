/**
 * FormRow / InputNew — ใช้ร่วมกันทุกฟอร์มพรีเมียม (อิง SalesForm)
 */
import React from 'react';
import type { IconType } from 'react-icons';
import { TbFolder } from 'react-icons/tb';
import { useCanEditDate } from '@/regionAPI/auth/useCanEditDate';

const DATE_INPUT_TYPES = new Set(['date', 'datetime-local', 'time', 'month', 'week']);

export const FormRow = ({
    label,
    children,
    btnIcon: BtnIcon,
    onBtnClick,
    required = false,
    layout,
    className,
}: {
    label: string;
    children: React.ReactNode;
    btnIcon?: IconType;
    onBtnClick?: () => void;
    required?: boolean;
    layout?: 'horizontal' | 'vertical';
    className?: string;
}) => (
    <div className={`flex ${layout === 'vertical' ? 'flex-col gap-1.5' : 'flex-col md:flex-row md:items-center gap-3 md:gap-4'} group${className ? ` ${className}` : ''}`}>
        <label className={`text-sm font-medium text-slate-600 ${layout === 'vertical' ? 'w-full' : 'md:w-36 lg:w-44 shrink-0'}`}>
            {label}
            {required && <span className="text-rose-500 ml-1">*</span>}
        </label>
        <div className="flex-1 flex">
            {children}
            {BtnIcon && (
                <button
                    type="button"
                    onClick={onBtnClick}
                    className="flex items-center justify-center px-3.5 bg-primary-500 hover:bg-primary-600 text-primary-text rounded-r-xl transition-all shadow-sm active:scale-95 shrink-0"
                >
                    <BtnIcon size={18} />
                </button>
            )}
        </div>
    </div>
);

export const InputNew = ({
    hasBtn,
    onBtnClick,
    iconAlign = 'right',
    ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { 
    hasBtn?: boolean;
    onBtnClick?: () => void;
    iconAlign?: 'left' | 'right';
}) => {
    const isLeftIcon = hasBtn && iconAlign === 'left';
    // ช่อง type วันที่/เวลา ต้องมีสิทธิ์ RBAC action EDIT_DATE ของเมนูปัจจุบันถึงแก้ได้
    const canEditDate = useCanEditDate();
    if (DATE_INPUT_TYPES.has(props.type ?? '') && !canEditDate) {
        props = { ...props, disabled: true };
    }
    return (
        <div className="flex-1 flex relative items-center">
            {isLeftIcon && (
                <div 
                    onClick={onBtnClick}
                    className="absolute left-3 text-primary-500 hover:text-primary-600 transition-colors z-10 cursor-pointer flex items-center justify-center"
                >
                    <TbFolder size={18} />
                </div>
            )}
            <input
                {...props}
                onClick={(e) => {
                    if (isLeftIcon && onBtnClick && props.readOnly) {
                        onBtnClick();
                    }
                    props.onClick?.(e);
                }}
                className={`w-full py-2.5 text-sm font-normal text-slate-700 outline-none transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-inner-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 ${
                    isLeftIcon
                        ? 'pl-10 pr-4 rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm cursor-pointer'
                        : hasBtn
                            ? props.readOnly
                                ? 'rounded-l-xl border border-r-0 bg-slate-50 text-slate-500 border-slate-100 border-dashed'
                                : 'rounded-l-xl border border-r-0 border-slate-200 bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm'
                            : props.readOnly
                              ? 'rounded-xl bg-slate-50 text-slate-500 border border-slate-100 border-dashed'
                              : 'rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm'
                } ${props.className || ''}`}
            />
            {hasBtn && iconAlign === 'right' && (
                <button
                    type="button"
                    onClick={onBtnClick}
                    className="flex items-center justify-center px-3.5 bg-primary-500 hover:bg-primary-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95 shrink-0 self-stretch"
                >
                    <TbFolder size={18} />
                </button>
            )}
        </div>
    );
};
