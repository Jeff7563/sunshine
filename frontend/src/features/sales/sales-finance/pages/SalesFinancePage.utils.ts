import type { SalesFinanceAccessoryItem, SalesFinanceFormData, SalesFinanceItem } from '../types';

// สร้าง SalesFinanceItem จากข้อมูลฟอร์ม และคำนวณค่า summary
export const buildItem = (payload: SalesFinanceFormData, id: number, status: SalesFinanceItem['status']): SalesFinanceItem => {
    const accessoryTotal = (payload.accessories ?? []).reduce(
        (sum, accessory: SalesFinanceAccessoryItem) => sum + (accessory.unit_price * accessory.quantity - accessory.discount),
        0,
    );

    const netVehiclePrice = (payload.vehiclePrice ?? 0) + accessoryTotal - (payload.cashDiscount ?? 0);
    const paid = (payload.paymentItems ?? []).reduce(
        (sum: number, payment: { amount: number; discount: number }) => sum + (payment.amount - payment.discount),
        0,
    );
    const customerName = payload.customerName?.trim() || `${payload.firstName} ${payload.lastName}`.trim();

    return {
        ...payload,
        id,
        status,
        netVehiclePrice,
        grand_total: netVehiclePrice,
        balance: Math.max(netVehiclePrice - paid, 0),
        customerName,
    } as SalesFinanceItem;
};
