import Swal, { SweetAlertOptions } from 'sweetalert2';

/**
 * Sunshine Standard SweetAlert Utility
 * Provides consistent styling and behavior for alerts across the application.
 */

// Colors based on Sunshine V3 Design System
// Colors based on Sunshine V3 Design System
const COLORS = {
  get primary() {
    return localStorage.getItem('primaryColor') || '#f97316';
  },
  success: '#10b981', // primary-500
  error: '#ef4444',   // red-500
  warning: '#f59e0b', // amber-500
  info: '#3b82f6',    // blue-500
  cancel: '#64748b',  // slate-500
};

const getOptions = (): SweetAlertOptions => ({
  confirmButtonColor: COLORS.primary,
  cancelButtonColor: COLORS.cancel,
  confirmButtonText: 'ตกลง',
  cancelButtonText: 'ยกเลิก',
  reverseButtons: true,
  customClass: {
    container: 'z-[100200]',
    popup: 'rounded-[24px] border-none shadow-2xl font-sans',
    title: 'text-[20px] font-bold text-slate-800',
    htmlContainer: 'text-[14px] text-slate-600',
    confirmButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
    cancelButton: 'rounded-xl px-6 py-2.5 font-bold text-[14px]',
  },
});

export const Alert = {
  /**
   * Show a success alert
   */
  success: (title: string, text?: string) => {
    return Swal.fire({
      ...getOptions(),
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
      ...getOptions(),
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
      ...getOptions(),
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
      ...getOptions(),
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
      ...getOptions(),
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
      ...getOptions(),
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
      ...getOptions(),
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
      ...getOptions(),
      ...options,
    } as any);
  },
};
