export interface Product {
    id: number;
    name: string;
    sku: string;
    category: string;
    description: string;
    stock: number;
    retailPrice: number;   // ราคาปลีก
    salesPrice: number;    // ราคาขาย
    vatRate: number;       // ภาษี (คุมที่ 7%)
    color: string;
    size: string;
    orderStatus: 'pending' | 'processing' | 'shipped' | 'none';
    warehouse_id?: number; // ไอดีคลังที่เก็บสินค้า
    warehouse_name?: string; // ชื่อคลัง (แสดงผล)
}
