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
