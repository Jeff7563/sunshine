import { forwardRef, type InputHTMLAttributes } from 'react';

const CHECK_SVG =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='white'%3E%3Cpath d='M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z'/%3E%3C/svg%3E";

export const PERM_CHECKBOX_CLASS = [
  'h-4 w-4 shrink-0 appearance-none rounded border border-slate-300 bg-white transition-colors',
  'checked:border-primary-500 checked:bg-primary-500',
  `checked:bg-[url('${CHECK_SVG}')] checked:bg-[length:100%_100%]`,
  'indeterminate:border-primary-500 indeterminate:bg-primary-500',
  `indeterminate:bg-[url('${CHECK_SVG}')] indeterminate:bg-[length:100%_100%]`,
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-400',
  'disabled:cursor-not-allowed disabled:opacity-50',
].join(' ');

export const PermissionCheckbox = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  (props, ref) => <input ref={ref} type="checkbox" className={PERM_CHECKBOX_CLASS} {...props} />,
);

PermissionCheckbox.displayName = 'PermissionCheckbox';
