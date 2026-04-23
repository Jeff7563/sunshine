# ERD FK Map (Full System)

เอกสารนี้สรุปความสัมพันธ์ตารางทั้งหมดจาก entities ในระบบ โดยรวมไว้ไฟล์เดียวสำหรับค้นหา/แก้ไขง่าย

## Legend

- `1 -> N` = ฝั่งซ้ายหนึ่งรายการ ผูกได้หลายรายการฝั่งขวา
- `self` = self-reference ในตารางเดียวกัน
- `logical/external` = อ้างอิงเชิงธุรกิจหรืออ้างตารางนอกขอบเขต schema ปัจจุบัน

---

## A) Accounts / Permission

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `ac_account` | `RoleID` | `ac_roles.id` | N -> 1 | ผ่าน relation `Role *Role` |
| `ac_account` | `GroupComID_acc` | `companys.company_id` | N -> 1 | logical mapping จากคอมเมนต์ |
| `ac_account` | `BranchID` | `branches.BranchID` | N -> 1 | |
| `ac_account` | `DepID` | `departments.department_id` | N -> 1 | logical mapping |
| `ac_account` | `PositionID` | `positions.PositionID` | N -> 1 | external table |
| `ac_mn_menus_sub` | `MenuID` | `ac_menus_main.id` | N -> 1 | relation `Menu *Menu` |
| `ac_mn_menus_sub` | `AccUser` | `ac_account.AccUser` | N -> 1 | logical mapping |
| `ac_menus_main` | `ParentID` | `ac_menus_main.id` | self | เมนูแม่/เมนูลูก |

---

## B) Organization

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `branches` | `companys_types_id` | `branches_types.Branch_Types_ID` | N -> 1 | |
| `branches` | `province_id` | `province master` | N -> 1 | external table |
| `departments` | `companys_types_id` | `branches_types.Branch_Types_ID` | N -> 1 | |

---

## C) Products (pd_*)

### C.1 Master Relations

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `pd_product_brands` | `category_id` | `pd_product_categories.category_id` | N -> 1 | relation `Category *ProductCategory` |
| `pd_product_groups` | `category_id` | `pd_product_categories.category_id` | N -> 1 | relation `Category *ProductCategory` |
| `pd_product_models` | `brand_id` | `pd_product_brands.brand_id` | N -> 1 | relation `Brand *ProductBrand` |
| `pd_product_sub_models` | `model_id` | `pd_product_models.model_id` | N -> 1 | relation `Model *ProductModel` |
| `pd_product_patterns` | `brand_id` | `pd_product_brands.brand_id` | N -> 1 | relation `Brand *ProductBrand` |
| `pd_product_patterns` | `model_id` | `pd_product_models.model_id` | N -> 1 | relation `Model *ProductModel` |

### C.2 Main/Product Relations

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `pd_products` | `product_group` | `pd_product_groups.group_id` | N -> 1 | relation `Group *ProductGroup` |
| `pd_products` | `brand_id` | `pd_product_brands.brand_id` | N -> 1 | relation `Brand *ProductBrand` |
| `pd_product_branches` | `category_id` | `pd_product_categories.category_id` | N -> 1 | |
| `pd_product_branches` | `branch_id` | `branches.BranchID` | N -> 1 | |
| `pd_product_branches` | `product_id` | `pd_products.product_id` | N -> 1 | |
| `pd_product_branches` | `product_group` | `pd_product_groups.group_id` | N -> 1 | |

### C.3 Pricing Relations

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `pd_product_standard_prices` | `cond_id` | `pd_vehicle_conditions.cond_id` | N -> 1 | relation `Condition *VehicleCondition` |
| `pd_product_standard_prices` | `brand_id` | `pd_product_brands.brand_id` | N -> 1 | relation `Brand *ProductBrand` |
| `pd_product_standard_prices` | `model_id` | `pd_product_models.model_id` | N -> 1 | relation `Model *ProductModel` |
| `pd_product_standard_prices` | `sub_model_id` | `pd_product_sub_models.sub_model_id` | N -> 1 | relation `SubModel *ProductSubModel` |
| `pd_product_standard_prices` | `design_id` | `pd_product_patterns.design_id` | N -> 1 | relation `Design *ProductPattern` |
| `pd_product_standard_prices` | `color_id` | `pd_product_colors.color_id` | N -> 1 | relation `Color *ProductColor` |
| `pd_product_standard_prices` | `size_id` | `pd_engine_sizes.size_id` | N -> 1 | relation `Size *EngineSize` |

---

## D) Stock (st_*)

### D.1 Core

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `st_warehouse` | `branch_id` | `branches.BranchID` | N -> 1 | relation `Branch *branches.Branches` |
| `st_stock_status` | `warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | relation `Warehouse *Warehouse` |
| `st_stock_items` | `warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | relation `Warehouse *Warehouse` |
| `st_stock_items` | `product_id` | `pd_products.product_id` | N -> 1 | |
| `st_stock_items` | `status_id` | `st_stock_status.status_id` | N -> 1 | |

### D.2 Inbound / Costing

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `st_inbound` | `branch_id` | `branches.BranchID` | N -> 1 | |
| `st_inbound` | `supplier_id` | `supplier/vendor master` | N -> 1 | external table |
| `st_inbound` | `warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | |
| `st_inbound` | `created_by` | `ac_account.AccID` | N -> 1 | |
| `st_inbound_items` | `inbound_id` | `st_inbound.inbound_id` | N -> 1 | |
| `st_inbound_items` | `product_id` | `pd_products.product_id` | N -> 1 | |
| `st_costing` | `inbound_id` | `st_inbound.inbound_id` | N -> 1 | |
| `st_costing` | `supplier_id` | `supplier/vendor master` | N -> 1 | external table |
| `st_costing` | `created_by` | `ac_account.AccID` | N -> 1 | |

### D.3 Repair

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `st_repair_jobs` | `branch_id` | `branches.BranchID` | N -> 1 | |
| `st_repair_jobs` | `staff_id` | `ac_account.AccID` | N -> 1 | |
| `st_repair_jobs` | `mechanic_id` | `ac_account.AccID` | N -> 1 | |
| `st_repair_items` | `job_id` | `st_repair_jobs.job_id` | N -> 1 | |

### D.4 Transfer Branch

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `st_transfer_branch` | `from_branch_id` | `branches.BranchID` | N -> 1 | |
| `st_transfer_branch` | `to_branch_id` | `branches.BranchID` | N -> 1 | |
| `st_transfer_branch` | `from_warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | |
| `st_transfer_branch` | `to_warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | |
| `st_transfer_branch` | `transfer_staff_id` | `ac_account.AccID` | N -> 1 | |
| `st_transfer_branch` | `approver_id` | `ac_account.AccID` | N -> 1 | nullable |
| `st_transfer_branch_items` | `transfer_id` | `st_transfer_branch.transfer_id` | N -> 1 | |
| `st_transfer_branch_items` | `stock_id` | `st_stock_items.stock_id` | N -> 1 | |

### D.5 Transfer Warehouse

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `st_transfer_warehouse` | `from_warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | |
| `st_transfer_warehouse` | `to_warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | |
| `st_transfer_warehouse` | `branch_id` | `branches.BranchID` | N -> 1 | |
| `st_transfer_warehouse` | `transfer_staff_id` | `ac_account.AccID` | N -> 1 | |
| `st_transfer_warehouse_items` | `transfer_id` | `st_transfer_warehouse.transfer_id` | N -> 1 | |
| `st_transfer_warehouse_items` | `stock_id` | `st_stock_items.stock_id` | N -> 1 | |

### D.6 Transfer Receiving

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `st_transfer_receiving` | `dispatch_branch_id` | `branches.BranchID` | N -> 1 | |
| `st_transfer_receiving` | `receiving_branch_id` | `branches.BranchID` | N -> 1 | |
| `st_transfer_receiving` | `to_warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | |
| `st_transfer_receiving` | `sender_staff_id` | `ac_account.AccID` | N -> 1 | |
| `st_transfer_receiving` | `receiver_staff_id` | `ac_account.AccID` | N -> 1 | |
| `st_transfer_receiving` | `approver_id` | `ac_account.AccID` | N -> 1 | nullable |
| `st_transfer_receiving_items` | `receiving_id` | `st_transfer_receiving.receiving_id` | N -> 1 | |
| `st_transfer_receiving_items` | `stock_id` | `st_stock_items.stock_id` | N -> 1 | |

---

## E) Spare Parts (sp_*)

### E.1 Purchase

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `sp_purchase` | `branch_id` | `branches.BranchID` | N -> 1 | |
| `sp_purchase` | `vendor_id` | `supplier/vendor master` | N -> 1 | external table |
| `sp_purchase` | `created_by` | `ac_account.AccID` | N -> 1 | |
| `sp_purchase_items` | `purchase_id` | `sp_purchase.purchase_id` | N -> 1 | |
| `sp_purchase_items` | `product_id` | `pd_products.product_id` | N -> 1 | |

### E.2 Return Vendor

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `sp_return_vendor` | `branch_id` | `branches.BranchID` | N -> 1 | |
| `sp_return_vendor` | `purchase_id` | `sp_purchase.purchase_id` | N -> 1 | |
| `sp_return_vendor` | `vendor_id` | `supplier/vendor master` | N -> 1 | external table |
| `sp_return_vendor` | `created_by` | `ac_account.AccID` | N -> 1 | |
| `sp_return_vendor_items` | `return_id` | `sp_return_vendor.return_id` | N -> 1 | |
| `sp_return_vendor_items` | `product_id` | `pd_products.product_id` | N -> 1 | |

### E.3 Transfer Branch / Receive

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `sp_transfer_branch` | `from_branch_id` | `branches.BranchID` | N -> 1 | |
| `sp_transfer_branch` | `to_branch_id` | `branches.BranchID` | N -> 1 | |
| `sp_transfer_branch` | `warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | |
| `sp_transfer_branch` | `created_by` | `ac_account.AccID` | N -> 1 | |
| `sp_transfer_branch` | `approver_id` | `ac_account.AccID` | N -> 1 | |
| `sp_transfer_branch_items` | `transfer_id` | `sp_transfer_branch.transfer_id` | N -> 1 | |
| `sp_transfer_branch_items` | `product_id` | `pd_products.product_id` | N -> 1 | |
| `sp_transfer_receive` | `transfer_id` | `sp_transfer_branch.transfer_id` | N -> 1 | |
| `sp_transfer_receive` | `to_branch_id` | `branches.BranchID` | N -> 1 | |
| `sp_transfer_receive` | `warehouse_id` | `st_warehouse.warehousepart_id` | N -> 1 | |
| `sp_transfer_receive` | `sender_emp_id` | `ac_account.AccID` | N -> 1 | |
| `sp_transfer_receive` | `receiver_emp_id` | `ac_account.AccID` | N -> 1 | |
| `sp_transfer_receive` | `approver_id` | `ac_account.AccID` | N -> 1 | |
| `sp_transfer_receive_items` | `receive_id` | `sp_transfer_receive.receive_id` | N -> 1 | |
| `sp_transfer_receive_items` | `product_id` | `pd_products.product_id` | N -> 1 | |

### E.4 Customer Return / Inventory Adjust / Picking

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `sp_customer_return` | `branch_id` | `branches.BranchID` | N -> 1 | |
| `sp_customer_return` | `return_emp_id` | `ac_account.AccID` | N -> 1 | |
| `sp_customer_return` | `customer_id` | `customer master` | N -> 1 | external table |
| `sp_customer_return_items` | `return_id` | `sp_customer_return.return_id` | N -> 1 | |
| `sp_customer_return_items` | `product_id` | `pd_products.product_id` | N -> 1 | |
| `sp_inventory_adjust` | `branch_id` | `branches.BranchID` | N -> 1 | |
| `sp_inventory_adjust` | `emp_id` | `ac_account.AccID` | N -> 1 | |
| `sp_inventory_adjust_items` | `adjust_id` | `sp_inventory_adjust.adjust_id` | N -> 1 | |
| `sp_inventory_adjust_items` | `product_id` | `pd_products.product_id` | N -> 1 | |
| `sp_picking` | `branch_id` | `branches.BranchID` | N -> 1 | |
| `sp_picking` | `sale_person_id` | `ac_account.AccID` | N -> 1 | |
| `sp_picking` | `customer_id` | `customer master` | N -> 1 | external table |
| `sp_picking_items` | `picking_id` | `sp_picking.picking_id` | N -> 1 | |
| `sp_picking_items` | `product_id` | `pd_products.product_id` | N -> 1 | |

---

## F) Other Modules

| Source Table | FK Column | Target Table.Column | Cardinality | Notes |
|---|---|---|---|---|
| `isr_insurances` | `AccID` | `ac_account.AccID` | N -> 1 | |
| `isr_insurances` | `Provider` | `isr_insurance_companys.CompanyName` | logical | ไม่ใช่ key เชิงตัวเลข |
| `sl_sells` | `AccID` | `ac_account.AccID` | N -> 1 | |
| `sl_sells` | `StockID` | `st_stock_items.stock_id` | N -> 1 | |

---

## G) Tables With No FK (Independent / Master)

- `companys`
- `branches_types`
- `ac_roles`
- `isr_insurance_companys`
- `isr_insurance_types`
- `premiums`
- `pd_product_categories`
- `pd_vehicle_conditions`
- `pd_products_grades`
- `pd_product_colors`
- `pd_engine_sizes`

---

## H) Quick Trace Examples

### H.1 สายสินค้าอะไหล่

`sp_purchase_items.product_id` -> `pd_products.product_id` -> `st_stock_items.product_id`

### H.2 สายโอนคลัง

`st_transfer_warehouse_items.stock_id` -> `st_stock_items.stock_id`

### H.3 สายสิทธิ์เมนู

`ac_mn_menus_sub.AccUser` -> `ac_account.AccUser`
`ac_mn_menus_sub.MenuID` -> `ac_menus_main.id`

---

## I) Notes

- เอกสารนี้อ้างอิงจาก entity tags/คอมเมนต์ในโค้ดปัจจุบัน
- ความสัมพันธ์ที่เป็น `external` หรือ `logical` ต้องยืนยันกับ schema ภายนอก (vendor/customer/position/province)
- หากมีการ rename table/column ให้แก้ที่ entity ก่อน แล้ว update เอกสารนี้ทันที
