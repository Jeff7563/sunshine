export interface WarehouseStock {
    id: number;
    name: string;
    location: string;
    totalItems: number;
    premiumsCount: number;
    sparesCount: number;
    lowStockCount: number;
    lastMovement: string;
    manager: string;
    status: 'active' | 'full' | 'maintenance';
}

export const getWarehouseStatusLabel = (status: WarehouseStock['status']): string => {
    switch (status) {
        case 'active':
            return 'ใช้งานปกติ';
        case 'full':
            return 'คลังเต็ม';
        case 'maintenance':
            return 'ปิดปรับปรุง';
        default:
            return status;
    }
};
