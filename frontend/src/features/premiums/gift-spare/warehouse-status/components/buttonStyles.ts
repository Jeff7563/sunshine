export const warehousePrimaryButtonClass =
    'bg-white text-gray-900 hover:text-white hover:bg-gray-900 transition-all duration-300 shadow-sm border border-gray-200 hover:border-gray-900 active:scale-95 px-6 py-3.5 rounded-2xl font-bold text-sm tracking-tight';

export const warehouseIconButtonClass =
    'bg-gray-50 text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition-all duration-300 border border-gray-100 hover:border-primary-200 active:scale-95 rounded-xl';

export const warehouseSecondaryButtonClass =
    'bg-white text-gray-600 border border-gray-200 hover:border-primary-500 hover:text-primary-600 transition-all shadow-sm active:scale-95 rounded-xl font-bold text-sm';

export const warehousePageTitleClass = 'text-3xl font-bold text-gray-900 tracking-tight';

export const warehouseSectionTitleClass = 'text-xl font-bold text-gray-800 tracking-tight';

export const warehouseSubTitleClass = 'text-lg font-bold text-gray-800 tracking-tight';

export const getWarehouseToggleButtonClass = (isActive: boolean): string =>
    isActive
        ? 'p-2.5 rounded-xl bg-gray-900 text-white shadow-sm transition-all duration-300'
        : 'p-2.5 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-all duration-200';

