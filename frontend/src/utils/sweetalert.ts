import Swal, { SweetAlertOptions } from 'sweetalert2';

/**
 * Sunshine Standard SweetAlert Utility
 * Provides consistent styling and behavior for alerts across the application.
 */

// Colors based on Sunshine V3 Design System
const COLORS = {
  primary: '#f97316', // orange-500 (V4 theme)
  success: '#10b981', // emerald-500
  error: '#ef4444',   // red-500
  warning: '#f59e0b', // amber-500
  info: '#3b82f6',    // blue-500
  cancel: '#64748b',  // slate-500
};

const DEFAULT_OPTIONS: SweetAlertOptions = {
  confirmButtonColor: COLORS.primary,
  cancelButtonColor: COLORS.cancel,
  confirmButtonText: 'ตกลง',
  cancelButtonText: 'ยกเลิก',
  reverseButtons: true,
  customClass: {
    container: 'z-[10001]',
    popup: 'rounded-[24px] border-none shadow-2xl font-sans',
    title: 'text-[20px] font-bold text-slate-800',
    htmlContainer: 'text-[14px] text-slate-600',
    confirmButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
    cancelButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
  },
};

export const Alert = {
  /**
   * Show a success alert
   */
  success: (title: string, text?: string) => {
    return Swal.fire({
      ...DEFAULT_OPTIONS,
      icon: 'success',
      title,
      text,
      confirmButtonColor: COLORS.success,
    });
  },

  /**
   * Show an error alert
   */
  error: (title: string, text?: string) => {
    return Swal.fire({
      ...DEFAULT_OPTIONS,
      icon: 'error',
      title,
      text,
      confirmButtonColor: COLORS.error,
    });
  },

  /**
   * Show a warning alert
   */
  warning: (title: string, text?: string) => {
    return Swal.fire({
      ...DEFAULT_OPTIONS,
      icon: 'warning',
      title,
      text,
      confirmButtonColor: COLORS.warning,
    });
  },

  /**
   * Show an info alert
   */
  info: (title: string, text?: string) => {
    return Swal.fire({
      ...DEFAULT_OPTIONS,
      icon: 'info',
      title,
      text,
    });
  },

  /**
   * Show a confirmation dialog
   */
  confirm: (title: string, text?: string, icon: 'question' | 'warning' = 'question') => {
    return Swal.fire({
      ...DEFAULT_OPTIONS,
      icon,
      title,
      text,
      showCancelButton: true,
    });
  },

  /**
   * Show a standard delete confirmation dialog
   */
  confirmDelete: (text = 'ต้องการลบข้อมูลนี้จริงใช่ไหม', title = 'ยืนยันการลบข้อมูล') => {
    return Swal.fire({
      ...DEFAULT_OPTIONS,
      icon: 'warning',
      title,
      text,
      showCancelButton: true,
      confirmButtonText: 'ลบข้อมูล',
      confirmButtonColor: COLORS.error,
    });
  },

  /**
   * Show a small toast notification
   */
  toast: (title: string, icon: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    return Swal.fire({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      icon,
      title,
      customClass: {
        container: 'z-[10001]',
        popup: 'rounded-xl border-none shadow-lg font-sans',
      },
    });
  },

  /**
   * Show a loading alert (no buttons, cannot be dismissed by user)
   */
  loading: (title: string, text?: string) => {
    return Swal.fire({
      ...DEFAULT_OPTIONS,
      title,
      text,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });
  },

  /**
   * Close any open alert
   */
  close: () => {
    Swal.close();
  },

  /**
   * Direct access to Swal for custom cases
   */
  fire: (options: SweetAlertOptions) => {
    return Swal.fire({
      ...DEFAULT_OPTIONS,
      ...options,
    } as any);
  },
};
