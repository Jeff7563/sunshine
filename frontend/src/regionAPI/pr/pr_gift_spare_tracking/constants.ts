export const ORDERS_UI_ONLY: Array<{
    orderId: string;
    orderDate: string;
    email: string;
    phone: string;
    customerName: string;
    trackingNumber: string;
    status: string;
    statusLabel: string;
    statusType: string;
    total: number;
    timeline: Array<{ label: string; time: string; active: boolean }>;
    items: Array<{ name: string; qty: number; price: number }>;
}> = [];

export const IN_TRANSIT_UI_ONLY: Array<{
    transfer_code: string;
    transfer_date: string;
    transfer_type: string;
    from_name: string;
    to_name: string;
    qty: number;
}> = [];
