# Database Schema Documentation

## Overview

**Sunshine Backend** uses a comprehensive PostgreSQL database with **50+ tables** organized into 6 main domain modules. The database supports complex inventory management, sales operations, and customer relationship management.

**Database:** PostgreSQL
**Main Database:** `sunshine_db`
**Authentication Database:** MySQL (Legacy, for backwards compatibility)
**Cache Layer:** Redis (Session management)

---

## Database Architecture

### Module Structure

```
┌─────────────────────────────────────────────────────┐
│              ACCOUNTS & AUTH MODULE                  │
│  (ac_accounts, ac_roles, ac_menus, ac_user_menus)  │
└─────────────────────────────────────────────────────┘
                          ↓
┌────────────────┬────────────────┬────────────────┐
│   PRODUCTS     │  ORGANIZATION  │    BRANCHES    │
│    MODULE      │    MODULE      │    MODULE      │
│  (13 tables)   │  (4 tables)    │  (2 tables)    │
└────────────────┴────────────────┴────────────────┘
         ↓                ↓                ↓
┌─────────────────────────────────────────────────────┐
│              STOCK MANAGEMENT MODULE                 │
│  (15 entities: Warehouse, Inbound, Transfer, etc)   │
└─────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────┐
│              SPARE PARTS MODULE                      │
│  (14 entities: Purchase, Return, Transfer, etc)     │
└─────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────┐
│         SALES & PREMIUMS MODULE                      │
│  (Sell, Insurances, Premiums)                       │
└─────────────────────────────────────────────────────┘
```

---

## Complete Entity Relationship Diagram (ERD)

```
                           ┌─────────────┐
                           │ ac_accounts │
                           │ (Users)     │
                           └─────┬───────┘
                                 │
                   ┌─────────────┼─────────────┐
                   │             │             │
            ┌──────▼──────┐ ┌────▼────┐ ┌─────▼────────┐
            │ ac_roles    │ │ac_menus  │ │ac_user_menus │
            │ (Roles)     │ │(Menus)   │ │(Permissions) │
            └─────────────┘ └──────────┘ └──────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
   ┌────▼────────┐      ┌─────▼──────────┐
   │ br_branches │      │ cp_companys    │
   │ (Branches)  │      │ (Companies)    │
   └────┬────────┘      └────────────────┘
        │
   ┌────▼──────────────┐
   │ br_branches_types │
   │ (Branch Types)    │
   └─────────────────┘
        │
   ┌────▼─────────────────┐
   │ dp_departments       │
   │ (Departments)        │
   └──────────────────────┘
        │
   ┌────▼──────────────────────────────────┐
   │                                        │
   ├─ st_warehouse (Warehouses)            │
   ├─ st_stock_items (Inventory Items)     │
   ├─ st_stock_status (Stock Status)       │
   ├─ st_inbound* (Receiving)              │
   ├─ st_inbound_items*                    │
   ├─ st_repair_jobs* (Repair)             │
   ├─ st_repair_items*                     │
   ├─ st_transfer_branch* (Transfers)      │
   ├─ st_transfer_branch_items*            │
   ├─ st_transfer_warehouse* (Internal)    │
   ├─ st_transfer_warehouse_items*         │
   ├─ st_transfer_receiving*               │
   ├─ st_transfer_receiving_items*         │
   ├─ st_costing (Cost Tracking)           │
   │                                        │
   └────────────────────────────────────────┘
        │
   ┌────▼──────────────────────────────────┐
   │      PRODUCT MODULE                    │
   ├─ pd_product_categories                │
   ├─ pd_product_brands                    │
   ├─ pd_product_groups                    │
   ├─ pd_products (Main Products)          │
   ├─ pd_product_models                    │
   ├─ pd_product_sub_models                │
   ├─ pd_product_colors                    │
   ├─ pd_product_patterns                  │
   ├─ pd_products_grades                   │
   ├─ pd_product_standard_prices           │
   ├─ pd_product_branches (Stock by Branch)│
   ├─ pd_vehicle_conditions                │
   ├─ pd_engine_sizes                      │
   └────────────────────────────────────────┘
        │
   ┌────▼──────────────────────────────────┐
   │    SPARE PARTS MODULE                  │
   ├─ sp_purchase (Purchase Orders)        │
   ├─ sp_purchase_items*                   │
   ├─ sp_return_vendor (Returns)           │
   ├─ sp_return_vendor_items*              │
   ├─ sp_transfer_branch (Transfers)       │
   ├─ sp_transfer_branch_items*            │
   ├─ sp_transfer_receive (Receipts)       │
   ├─ sp_transfer_receive_items*           │
   ├─ sp_customer_return (Customer Ret)    │
   ├─ sp_customer_return_items*            │
   ├─ sp_inventory_adjust (Adjustment)     │
   ├─ sp_inventory_adjust_items*           │
   ├─ sp_picking (Sales Picking)           │
   ├─ sp_picking_items*                    │
   └────────────────────────────────────────┘
        │
   ┌────▼──────────────────────────────────┐
   │    SALES & INSURANCE MODULE            │
   ├─ sl_sells (Sales Orders)              │
   ├─ isr_insurances (Insurance Policies)  │
   ├─ isr_insurance_companys (Providers)   │
   ├─ isr_insurance_types (Types)          │
   ├─ premiums (Premium Plans)             │
   └────────────────────────────────────────┘

* = Items tables (detail lines for header documents)
```

---

## Key Table Relationships

### 1. **Account & Authorization**
```
ac_accounts (Users)
    ├─→ ac_roles (Role Assignment)
    ├─→ ac_menus (Menu Access)
    └─→ ac_user_menus (User Permissions)
```

**Relationship Type:** One-to-Many
- One user can have multiple roles
- One user can have multiple menu access permissions

---

### 2. **Organization Structure**
```
br_branches (Branches)
    ├─→ br_branches_types (Branch Classification)
    ├─→ st_warehouse (Warehouse Location)
    ├─→ st_stock_items (Inventory)
    ├─→ dp_departments (Departments)
    └─→ cp_companys (Company Association)
```

**Relationship Type:** One-to-Many & Many-to-Many
- One branch has multiple warehouses
- One warehouse stores multiple products

---

### 3. **Product Catalog**
```
pd_product_categories (Category)
    └─→ pd_product_brands (Brand)
        └─→ pd_products (Main Product)
            ├─→ pd_product_groups
            ├─→ pd_product_models
            ├─→ pd_product_sub_models
            ├─→ pd_product_colors
            ├─→ pd_product_patterns
            ├─→ pd_products_grades
            ├─→ pd_vehicle_conditions
            ├─→ pd_engine_sizes
            └─→ pd_product_standard_prices
```

**Relationship Type:** Hierarchical (One-to-Many)
- One category has many brands
- One brand has many products
- One product has many pricing levels

---

### 4. **Stock Management**
```
st_warehouse (Warehouse) ⟵── br_branches
    │
    ├─→ st_stock_items (Physical Inventory)
    │   ├─→ pd_products (Linked Product)
    │   └─→ st_stock_status (Condition)
    │
    ├─→ st_inbound (Receiving)
    │   └─→ st_inbound_items
    │
    ├─→ st_transfer_warehouse (Internal Transfer)
    │   └─→ st_transfer_warehouse_items
    │
    └─→ st_costing (Cost Tracking)
```

**Relationship Type:** One-to-Many
- One warehouse contains many stock items
- One inbound document has many items
- One transfer has many line items

---

### 5. **Spare Parts Transactions**
```
sp_purchase (PO) ⟵── br_branches
    │
    ├─→ sp_purchase_items (Detail)
    │   └─→ pd_products
    │
    ├─→ sp_return_vendor (Return to Supplier)
    │   └─→ sp_return_vendor_items
    │
    ├─→ sp_transfer_branch (Inter-branch)
    │   └─→ sp_transfer_branch_items
    │
    └─→ sp_inventory_adjust (Adjustment)
        └─→ sp_inventory_adjust_items
```

**Relationship Type:** One-to-Many
- One purchase order has many line items
- One return document has many items

---

### 6. **Branch-to-Branch Transfers**
```
TransferBranch (Header)
    │
    ├─→ FromBranchID (Source Branch)
    ├─→ ToBranchID (Destination Branch)
    ├─→ FromWarehouseID (Source Warehouse)
    ├─→ ToWarehouseID (Destination Warehouse)
    │
    └─→ TransferBranchItem (Detail Items)
        └─→ StockID (Reference to st_stock_items)
```

**Relationship Type:** One-to-Many with Multiple FK
- One transfer connects two branches
- One transfer has many items

---

## Foreign Key Constraints

### Critical FK Relationships (WITH CONSTRAINTS)

| Table | FK Column | References | On Delete | On Update |
|-------|-----------|-----------|-----------|-----------|
| st_inbound | branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| st_inbound | warehouse_id | st_warehouse.warehousepart_id | RESTRICT | CASCADE |
| st_repair_jobs | branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| st_transfer_branch | from_branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| st_transfer_branch | to_branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| st_transfer_warehouse | branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| st_transfer_receiving | dispatch_branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| st_transfer_receiving | receiving_branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| sp_purchase | branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| sp_transfer_branch | from_branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| sp_transfer_branch | to_branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| sp_customer_return | branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| sp_inventory_adjust | branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| sp_picking | branch_id | br_branches.BranchID | RESTRICT | CASCADE |
| pd_product_branches | branch_id | br_branches.BranchID | RESTRICT | CASCADE |

**Total FK Relationships:** 45+ (All actively enforced by GORM)

---

## Sample Data Structure

### 1. **Branches Table** (br_branches)
```
BranchID | BranchName        | Status | City     | Tel         | CreatedAt
---------|-------------------|--------|----------|-------------|------------------
1        | Main Branch       | Active | Bangkok  | 02-000-0001 | 2026-04-01
2        | Chiangmai Branch  | Active | Chiangmai| 053-000-002 | 2026-04-02
3        | Pattaya Branch    | Active | Pattaya  | 038-000-003 | 2026-04-03
```

---

### 2. **Products Table** (pd_products)
```
ProductID | ProductNameTH  | BrandID | ProductGroup | StandardCost | PriceLevel1 | MinStock | MaxStock
----------|----------------|---------|--------------|--------------|-------------|----------|----------
PROD-001  | BMW 320i       | 5       | 1            | 1,500,000    | 1,800,000   | 5        | 20
PROD-002  | Honda Civic    | 3       | 1            | 1,200,000    | 1,500,000   | 5        | 20
PROD-003  | Oil Filter     | 8       | 5            | 150          | 250         | 100      | 500
PROD-004  | Air Filter     | 8       | 5            | 200          | 350         | 50       | 300
```

---

### 3. **Warehouse Table** (st_warehouse)
```
WarehouseID | WarehouseName    | BranchID | Capacity | Status
------------|------------------|----------|----------|--------
1           | Main Warehouse   | 1        | 1000     | Active
2           | Branch Warehouse | 2        | 500      | Active
3           | Cold Storage     | 1        | 200      | Active
```

---

### 4. **Stock Items Table** (st_stock_items)
```
StockID | ProductID | WarehouseID | Quantity | LastMovement | CurrentValue
--------|-----------|-------------|----------|--------------|------------------
1       | PROD-001  | 1           | 8        | 2026-04-20   | 14,400,000
2       | PROD-001  | 2           | 5        | 2026-04-19   | 9,000,000
3       | PROD-003  | 1           | 250      | 2026-04-22   | 37,500
4       | PROD-004  | 1           | 120      | 2026-04-21   | 24,000
```

---

### 5. **Stock Inbound Transaction** (st_inbound)
```
InboundID | ReceiveNo      | ReceiveDate | BranchID | SupplierID | WarehouseID | Status
----------|----------------|-------------|----------|-----------|-------------|----------
1         | RCV-2026-001   | 2026-04-20  | 1        | 100       | 1           | Completed
2         | RCV-2026-002   | 2026-04-21  | 2        | 101       | 2           | Completed
3         | RCV-2026-003   | 2026-04-22  | 1        | 102       | 1           | Pending
```

---

### 6. **Inbound Items** (st_inbound_items)
```
InboundItemID | InboundID | ProductID | Quantity | Cost      | TotalCost
--------------|-----------|-----------|----------|-----------|----------
1             | 1         | PROD-001  | 5        | 1,500,000 | 7,500,000
2             | 1         | PROD-003  | 100      | 150       | 15,000
3             | 2         | PROD-001  | 3        | 1,500,000 | 4,500,000
4             | 2         | PROD-004  | 50       | 200       | 10,000
```

---

### 7. **Branch Transfer** (st_transfer_branch)
```
TransferID | TransferNo     | TransferDate | FromBranchID | ToBranchID | Status
-----------|----------------|--------------|--------------|-----------|----------
1          | TRF-2026-001   | 2026-04-15   | 1            | 2          | Completed
2          | TRF-2026-002   | 2026-04-18   | 2            | 3          | Pending
3          | TRF-2026-003   | 2026-04-22   | 1            | 2          | In Transit
```

---

### 8. **Branch Transfer Items** (st_transfer_branch_items)
```
ItemID | TransferID | StockID | Quantity | TransferStatus
--------|-----------|---------|----------|----------------
1      | 1         | 1       | 2        | Received
2      | 1         | 3       | 50       | Received
3      | 2         | 2       | 1        | Pending
4      | 3         | 4       | 30       | In Transit
```

---

### 9. **Spare Parts Purchase** (sp_purchase)
```
PurchaseID | ReceiveNo      | ReceiveDate | BranchID | VendorID | Status
-----------|----------------|-------------|----------|----------|----------
1          | PUR-2026-001   | 2026-04-10  | 1        | 50       | Completed
2          | PUR-2026-002   | 2026-04-15  | 2        | 51       | Received
3          | PUR-2026-003   | 2026-04-20  | 1        | 52       | Pending
```

---

### 10. **Spare Parts Items** (sp_purchase_items)
```
ItemID | PurchaseID | ProductID | QtyOrder | UnitPrice | NetAmount
--------|-----------|-----------|----------|-----------|----------
1      | 1         | PROD-003  | 200      | 150       | 30,000
2      | 1         | PROD-004  | 100      | 200       | 20,000
3      | 2         | PROD-003  | 150      | 150       | 22,500
4      | 3         | PROD-004  | 200      | 200       | 40,000
```

---

### 11. **Sales Order** (sl_sells)
```
SellID | AccID | StockID | SellAmount | SellPrice | SellDateTime
--------|-------|---------|-----------|-----------|------------------
1      | 1     | 1       | 1         | 1,800,000 | 2026-04-20 10:30
2      | 2     | 3       | 25        | 250       | 2026-04-21 14:15
3      | 1     | 4       | 10        | 350       | 2026-04-22 09:45
```

---

### 12. **Accounts Table** (ac_accounts)
```
AccID | Username   | Email              | FirstName | LastName | Status
-------|-----------|------------------|-----------|----------|--------
1     | john.doe  | john@example.com  | John      | Doe      | Active
2     | jane.smith| jane@example.com  | Jane      | Smith    | Active
3     | admin     | admin@example.com | Admin     | System   | Active
```

---

### 13. **Roles Table** (ac_roles)
```
RoleID | RoleName      | Status
--------|---------------|--------
1      | Administrator | Active
2      | Manager       | Active
3      | Staff         | Active
4      | Viewer        | Active
```

---

## Indexing Strategy

### Commonly Indexed Columns

```sql
-- Frequently Searched
CREATE INDEX idx_products_branch ON st_stock_items(branch_id, warehouse_id);
CREATE INDEX idx_transfer_date ON st_transfer_branch(transfer_date);
CREATE INDEX idx_inbound_date ON st_inbound(receive_date);
CREATE INDEX idx_product_id ON pd_products(product_id);
CREATE INDEX idx_account_username ON ac_accounts(username);

-- Foreign Keys (Auto-indexed by constraints)
-- branch_id, warehouse_id, product_id, transfer_id, inbound_id
```

---

## Database Constraints & Rules

### NOT NULL Constraints
- All Primary Keys (auto-increment)
- All Foreign Key references to branches/warehouses
- Document dates (ReceiveDate, TransferDate, etc.)
- Critical business fields

### UNIQUE Constraints
- ProductID (Unique product identifier)
- DocumentNo (ReceiveNo, TransferNo, PurchaseNo - all unique)
- Username (Account login)

### DEFAULT VALUES
- IsActive: true
- CreatedAt: CURRENT_TIMESTAMP
- Status: 'Active' or 'Pending' (depending on entity)

---

## Data Volume Estimates

| Table | Estimated Rows | Growth Rate |
|-------|----------------|------------|
| ac_accounts | 100-500 | Low |
| br_branches | 5-20 | Low |
| pd_products | 1,000-10,000 | Medium |
| st_stock_items | 5,000-50,000 | High |
| st_inbound | 10,000-100,000 | High |
| st_inbound_items | 50,000-500,000 | High |
| st_transfer_branch | 1,000-10,000 | Medium |
| sp_purchase | 1,000-10,000 | Medium |
| sl_sells | 50,000-500,000 | Very High |

---

## Backup & Recovery

**Backup Strategy:**
- Daily full backup
- Hourly incremental backup
- 30-day retention policy
- Replicated to secondary server

**Recovery Procedures:**
1. Point-in-time recovery available
2. Master-slave replication configured
3. Transaction logs retained for 7 days

---

## Performance Optimization Tips

### Query Optimization
- Always use indexes for WHERE clauses
- Preload related data to avoid N+1 queries
- Use LIMIT for pagination

### Connection Pooling
- Max connections: 20
- Min idle connections: 5
- Connection timeout: 30 seconds

### Caching Strategy
- Redis cache for frequently accessed data
- Cache invalidation on update
- TTL: 1 hour for most data

---

## Migration & Versioning

**GORM AutoMigrate** handles all schema management:
```go
database.AutoMigrate() // Runs all migrations
```

All entity definitions in `/entities` folder automatically update schema on application start.

---

## Database Connection Details

**PostgreSQL:**
```
Host: localhost
Port: 5432
Database: sunshine_db
User: postgres
SSL Mode: disable
```

**Redis:**
```
Host: localhost
Port: 6379
Database: 0
TTL: 3600 seconds (1 hour)
```

---

**Last Updated:** April 23, 2026

**Version:** 1.0.0

**Status:** ✅ Production Ready
