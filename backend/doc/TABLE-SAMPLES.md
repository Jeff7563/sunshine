# DB Table Samples (ตัวอย่างโครงตาราง)

เอกสารนี้เป็นตัวอย่าง schema แบบย่อ เพื่อให้ทีมเห็นภาพก่อน query จริง

## 1) pd_products

| column | type (conceptual) | key | note |
|---|---|---|---|
| product_id | varchar(100) | PK | รหัสสินค้า |
| product_name_th | varchar(500) | - | ชื่อสินค้า |
| product_group | int | FK | -> `pd_product_groups.group_id` |
| brand_id | int | FK | -> `pd_product_brands.brand_id` |
| is_active | bool | - | สถานะใช้งาน |

ตัวอย่างข้อมูล:

| product_id | product_name_th | product_group | brand_id | is_active |
|---|---|---:|---:|---|
| P-0001 | ผ้าเบรกหน้า | 3 | 12 | true |
| P-0002 | โซ่ราวลิ้น | 5 | 7 | true |

## 2) sp_purchase + sp_purchase_items

### sp_purchase

| column | key | note |
|---|---|---|
| purchase_id | PK | เลขเอกสารรับซื้อ |
| branch_id | FK | -> `branches.BranchID` |
| vendor_id | FK | supplier master |
| created_by | FK | -> `ac_account.AccID` |

### sp_purchase_items

| column | key | note |
|---|---|---|
| item_id | PK | รายการย่อย |
| purchase_id | FK | -> `sp_purchase.purchase_id` |
| product_id | FK | -> `pd_products.product_id` |
| qty_receive | - | จำนวนรับ |

## 3) st_stock_items

| column | key | note |
|---|---|---|
| stock_id | PK | รหัสสต็อก |
| warehouse_id | FK | -> `st_warehouse.warehousepart_id` |
| product_id | FK | -> `pd_products.product_id` |
| status_id | FK | -> `st_stock_status.status_id` |
| quantity | - | จำนวนคงเหลือ |

## Query ตัวอย่าง

```sql
-- ดูยอดคงเหลือสินค้าตามคลัง
SELECT
  s.stock_id,
  s.product_id,
  s.warehouse_id,
  s.quantity
FROM st_stock_items s
WHERE s.quantity > 0
ORDER BY s.stock_id DESC;
```

```sql
-- ดูเอกสารรับซื้อพร้อมรายการ
SELECT
  h.purchase_id,
  h.receive_no,
  d.item_id,
  d.product_id,
  d.qty_receive
FROM sp_purchase h
JOIN sp_purchase_items d ON d.purchase_id = h.purchase_id
ORDER BY h.purchase_id DESC, d.item_id ASC;
```
