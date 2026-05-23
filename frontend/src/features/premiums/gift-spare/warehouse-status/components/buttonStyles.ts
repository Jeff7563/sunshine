export const warehousePrimaryButtonClass =
    'bg-orange-500 text-white hover:bg-black transition-all shadow-lg shadow-orange-100 active:scale-95';

export const warehouseIconButtonClass =
    'bg-orange-500 text-white hover:bg-black transition-all shadow-md shadow-orange-100 border border-orange-500 active:scale-95';

export const warehouseSecondaryButtonClass =
    'bg-white text-orange-600 border border-orange-200 hover:bg-black hover:text-white hover:border-black transition-all shadow-sm active:scale-95';

export const warehousePageTitleClass = 'text-2xl font-bold text-gray-800 tracking-tight';

export const warehouseSectionTitleClass = 'text-xl font-semibold text-gray-800';

export const warehouseSubTitleClass = 'text-lg font-semibold text-gray-800';

export const getWarehouseToggleButtonClass = (isActive: boolean): string =>
    isActive
        ? 'p-2 rounded-lg bg-orange-500 text-white shadow-sm transition-all'
        : 'p-2 rounded-lg text-orange-500 hover:bg-orange-50 hover:text-black transition-all';
