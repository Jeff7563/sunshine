import type { InquiryResultItem } from '@/regionAPI/st/pageHooks/inquiry/types';
import type { VehicleStockData, VehicleStockDetail } from '@/regionAPI/st/st_inquiry_vehicle_stock/types';
import { VEHICLE_STATUS_LABELS } from '../constants';

/**
 * Map InquiryResultItem to VehicleStockData
 * This function transforms raw API data into the format required by VehicleStockQuery component
 *
 * Note: Some fields like license, customer, pricing information may need to be fetched
 * from additional API endpoints. For now, we provide sensible defaults or extract from
 * available data where possible.
 */
export const mapToVehicleStockData = (vehicle: InquiryResultItem): VehicleStockData => {
    return {
        chassis: vehicle.chassisNo || '',
        license: '', // License may need to be fetched from a separate API
        refNo: vehicle.contractNo ? `REF-${vehicle.contractNo}` : '',
        customer: '', // Customer info may need to be fetched from a separate API
        brand: vehicle.brand || '',
        model: vehicle.model || '',
        color: vehicle.color || '',
        year: '', // Year may need to be fetched or derived from other fields
        status: VEHICLE_STATUS_LABELS[vehicle.status] ?? vehicle.status ?? 'ไม่ระบุ',
        price: '0.00', // Pricing may need to be fetched from a separate API
        tax: '0.00', // Tax may need to be fetched from a separate API
        totalCost: '0.00', // Total cost may need to be fetched from a separate API
        contractNo: vehicle.contractNo,
        engineNo: vehicle.engineNo,
        keyNo: vehicle.keyNo,
        reservationNo: vehicle.reservationNo,
        warehouse: vehicle.warehouse,
        saleType: vehicle.saleType,
        receivingDate: vehicle.receivingDate,
    };
};

export const mapToVehicleStockDetail = (vehicle: InquiryResultItem): VehicleStockDetail => {
    return {
        ...mapToVehicleStockData(vehicle),
        transferNotifyNo: vehicle.transferNotifyNo,
        transferNotifyDate: vehicle.transferNotifyDate,
        stockDays: vehicle.stockDays,
    };
};
