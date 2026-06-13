import Swal, { type SweetAlertOptions } from 'sweetalert2';

const baseAlertTheme: SweetAlertOptions = {
    buttonsStyling: false,
    customClass: {
        popup: 'rounded-[3rem] border border-gray-100 shadow-2xl',
        confirmButton: 'rounded-2xl px-10 py-3.5 font-black uppercase tracking-widest bg-gray-950 text-white hover:bg-primary-600 transition-all duration-300 mx-2',
        cancelButton: 'rounded-2xl px-10 py-3.5 font-black uppercase tracking-widest bg-gray-50 text-gray-400 hover:bg-gray-200 hover:text-gray-950 transition-all duration-300 mx-2'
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
