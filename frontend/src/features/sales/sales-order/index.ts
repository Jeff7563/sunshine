// โฟลเดอร์ `sales-order` - จุดเข้าใช้งานหลักสำหรับฟีเจอร์ Sales Order
// คำอธิบาย: ส่งออกหน้าและ hook ที่จำเป็นสำหรับการจัดการคำสั่งขายสด

export { default as SalesOrderPage } from './pages/SalesOrderPage.tsx';
export { useSalesOrder } from '@/regionAPI/sl/sl_sales_order/hooks/useSalesOrder';
export * from '@/regionAPI/sl/sl_sales_order/types';
