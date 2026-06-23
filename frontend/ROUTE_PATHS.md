# Frontend Route Paths

อ้างอิงจาก:
- frontend/src/routes/appRoutes.tsx

การใช้งาน:
- Full URL = <frontend-origin> + route path
- ตัวอย่าง: http://localhost:3010/dashboard

## Public

- /login

## Root Redirect

- / -> /dashboard

## Main

- /dashboard
- /motorcycles

## Parameters

- /parameters
- /parameters/setup-product/product-type (default redirect จาก /parameters)

### Setup สินค้า
- /parameters/setup-product/product-type
- /parameters/setup-product/brand
- /parameters/setup-product/model
- /parameters/setup-product/sub-model
- /parameters/setup-product/style
- /parameters/setup-product/color
- /parameters/setup-product/size
- /parameters/setup-product/price
- /parameters/setup-product/conditions
- /parameters/setup-product/grades
- /parameters/setup-product/status

### Setup บริษัท
- /parameters/setup-company/insurance-companies
- /parameters/setup-company/insurance-types
- /parameters/setup-company/finance-companies
- /parameters/setup-company/creditor-profiles
- /parameters/setup-company/name-prefixes
- /parameters/setup-company/customer-groups
- /parameters/setup-company/customer-grades
- /parameters/setup-company/setup-company-profile
- /parameters/setup-company/vendor-companies

### Setup การเงิน
- /parameters/setup-finance/payment-type
- /parameters/setup-finance/payment-items
- /parameters/setup-finance/bank
- /parameters/setup-finance/passbook
- /parameters/setup-finance/returned-check-reasons
- /parameters/setup-finance/cashier/register

Redirect:
- /parameters/setup-finance/cashier -> /parameters/setup-finance/cashier/register

### Setup องค์กร
- /parameters/setup-organization/branch
- /parameters/setup-organization/warehouse
- /parameters/setup-organization/departments
- /parameters/setup-organization/employees
- /parameters/setup-organization/company-license

### Setup ทั่วไป
- /parameters/setup-system/provinces
- /parameters/setup-system/districts
- /parameters/setup-system/sub-districts

### Setup Scoring
- /parameters/setup-scoring/careers
- /parameters/setup-scoring/residential-types
- /parameters/setup-scoring/income-ranges
- /parameters/setup-scoring/age-ranges
- /parameters/setup-scoring/marital-statuses
- /parameters/setup-scoring/collaterals
- /parameters/setup-scoring/activities

### Setup ขาย
- /parameters/setup-sell/customer-profile
- /parameters/setup-sell/nationality
- /parameters/setup-sell/identification-cards
- /parameters/setup-sell/campaigns
- /parameters/setup-sell/contract-statuses
- /parameters/setup-sell/collection-zones
- /parameters/setup-sell/setup-other-work
- /parameters/setup-sell/setup-expense-entries
- /parameters/setup-sell/setup-document-attachments
- /parameters/setup-sell/deposit-types

### อื่น ๆ ใน Parameters
- /parameters/setup-number
- /parameters/setup-rejection-reasons

## Menu / Admin

- /menu-management
- /system-status
- /system-status/modules

## Stock

- /stock
- /stock/receive (default redirect จาก /stock)
- /stock/receive
- /stock/receive/tax-invoice
- /stock/cost
- /stock/repair
- /stock/repair/history
- /stock/transfer
- /stock/transfer/warehouse
- /stock/transfer/receiving
- /stock/transfer/history
- /stock/transfer/import
- /stock/transfer/approval
- /stock/vehicle-edit/detail
- /stock/vehicle-edit/chassis
- /stock/recall
- /stock/report
- /stock/report/transfer-check
- /stock/report/transfer-account
- /stock/report/receive-transfer
- /stock/report/transfer-chassis
- /stock/report/transfer-warehouse
- /stock/report/in-transit
- /stock/report/receive-cost
- /stock/report/inventory
- /stock/report/inventory-excel
- /stock/report/receive-summary
- /stock/report/receive-excel
- /stock/report/transfer-excel
- /stock/report/cancel-log
- /stock/extras
- /stock/inquiry
- /stock/design-system
- /stock/design-standard-v4

## Sales

- /sales
- /sales/booking (default redirect จาก /sales)
- /sales/booking
- /sales/order
- /sales/finance
- /sales/installment/credit-request
- /sales/installment/credit-approval
- /sales/installment/contract
- /sales/edit-installment
- /sales/agents
- /sales/customers/new
- /sales/mrr
- /sales/calculate
- /sales/history
- /sales/report

### Sales Reports
- /sales/sales-report/booking/received
- /sales/sales-report/booking/no-chassis
- /sales/sales-report/booking/reserved
- /sales/sales-report/booking/unsold
- /sales/sales-report/sale-check

## Finance

- /finance
- /finance/payment (default redirect จาก /finance)
- /finance/payment

## Inquiry

- /inquiry-dashboard
- /inquiry
- /inquiry/by-receiving-date
- /inquiry/stock-on-date
- /inquiry/vehicle-stock
- /inquiry/sellable-stock
- /inquiry/in-transit

## Premiums

- /premiums
- /premiums/receive
- /premiums/transfer
- /premiums/in-transit
- /premiums/return-exchange
- /premiums/return-vendor
- /premiums/adjustment
- /premiums/withdrawal
- /premiums/backlog
- /premiums/depreciation
- /premiums/price-update
- /premiums/received-cost
- /premiums/repair-cost
- /premiums/backdated-tax
- /premiums/promotions
- /premiums/setup/brands
- /premiums/setup/product-groups
- /premiums/setup/product-master
- /premiums/setup/product-branch

### Premiums Reports
- /premiums/reports
- /premiums/reports/receive
- /premiums/reports/stock-balance
- /premiums/reports/movement
- /premiums/reports/transfer
- /premiums/reports/giveaway-trade
- /premiums/reports/giveaway-sales
- /premiums/reports/return-exchange
- /premiums/reports/adjustment
- /premiums/reports/non-moving
- /premiums/reports/promotion-performance

## RBAC

- /permissions
- /set-template
- /rbac/menus
- /accounts
- /route-policies
- /system-operations
- /rbac
- /rbac/api-tools

## Catch-all

- * -> /dashboard
​
