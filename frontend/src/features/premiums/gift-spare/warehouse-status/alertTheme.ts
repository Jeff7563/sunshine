import Swal, { type SweetAlertOptions } from 'sweetalert2';

const baseAlertTheme: SweetAlertOptions = {
    buttonsStyling: false,
    customClass: {
        popup: 'rounded-3xl',
        0        confirmButton: 'rounded-xl px-8 py-2.5 font-bold bg-orange-500 text-white hover:bg-black transition-all',
        cancelButton: 'rounded-xl px-8 py-2.5 font-bold bg-slate-100 text-slate-700 hover:bg-black hover:text-white transition-all'
    }
};

export const fireWarehouseAlert = (options: SweetAlertOptions) => {
    const mergedOptions = Object.assign({}, baseAlertTheme, options) as SweetAlertOptions;
    mergedOptions.customClass = {
        ...(baseAlertTheme.customClass ?? {}),
        ...(options.customClass ?? {})
    };

    return Swal.fire(mergedOptions);
};
