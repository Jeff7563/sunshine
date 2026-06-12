# Tax Invoice Stock Cut Page (ออกใบกำกับภาษีหน้าร้าน - ตัดสต็อก)

## Overview

This module provides a complete system for issuing tax invoices at the store with stock cutting capabilities. It follows the **design-standard-v4** pattern with the McLaren theme (70% white, 20% orange, 5% black, 5% gray) and is based on the Return Page architecture.

## File Structure

```
tax-invoice/
├── index.ts                              # Main exports
├── constants.ts                          # Constants and configuration
├── types.ts                              # TypeScript interfaces
├── TaxInvoicePageTemplate.tsx            # Main orchestrator component
├── pages/
│   └── PremiumsTaxInvoiceStockCutPage.tsx # Page component for routing
├── components/
│   ├── index.ts
│   ├── TaxInvoiceForm.tsx               # Form component for document info
│   ├── TaxInvoiceItemsView.tsx          # Items list and summary
│   ├── TaxInvoiceAddItemModal.tsx       # Add item modal dialog
│   └── LookupModal.tsx                  # Generic lookup modal
└── README.md                             # This file
```

## Features

### 1. **Two-Mode Interface**

- **List View**: Display all created tax invoices with search and filtering
- **Entry View**: Create or edit tax invoice documents with tabbed interface

### 2. **Document Information Tab**

- Document number (auto-generated or manual)
- Date and time picker
- Document type selection (Receipt, Tax Invoice, Combined)
- Warehouse selection (via lookup modal)
- Customer information (name, address, tax ID)
- Reference invoice details (optional)
- VAT option (Include/Exclude)
- General remarks

### 3. **Items Management Tab**

- Add multiple line items with quantity, unit, and pricing
- Calculate totals and amounts automatically
- Support for discounts per item
- Summary cards showing:
  - Total quantity
  - Total amount
  - Number of items
- Remove items functionality

### 4. **Lookup Modals**

- **Warehouse Lookup**: Select from predefined warehouses
- **Customer Lookup**: Search and select customers
- **Add Item Modal**: Dialog to add new line items with validation

### 5. **Data Validation**

- Required fields checking
- Minimum items count validation
- Amount calculations
- SweetAlert confirmations

## Components

### TaxInvoicePageTemplate

Main orchestrator component that manages:

- View state (list/entry)
- Tab navigation (info/items)
- Document CRUD operations
- Modal management
- Form validation

**Props:**

```typescript
interface TaxInvoicePageTemplateProps {
  onGoBack?: () => void; // Optional callback to go back
}
```

### TaxInvoiceForm

Renders the document information form with:

- Input fields for all document metadata
- Lookup buttons for warehouse and customer
- Date/time pickers
- Select dropdowns for document type and VAT

**Props:**

```typescript
interface TaxInvoiceFormProps {
  form: TaxInvoiceForm;
  setForm: (value: Partial<TaxInvoiceForm>) => void;
  onLookupWarehouse: () => void;
  onLookupCustomer: () => void;
  readOnly?: boolean;
}
```

### TaxInvoiceItemsView

Displays line items in a professional table format with:

- Summary cards for quick stats
- Item table with all details
- Add item button
- Remove item actions

**Props:**

```typescript
interface TaxInvoiceItemsViewProps {
  items: TaxInvoiceLineItem[];
  onAddItem: () => void;
  onRemoveItem: (id: number) => void;
  onEditItem: (id: number, updates: Partial<TaxInvoiceLineItem>) => void;
  readOnly?: boolean;
}
```

### TaxInvoiceAddItemModal

Modal dialog for adding new line items with:

- Item code and name
- Quantity and unit selection
- Unit price and discount
- Amount calculation
- Notes field

### LookupModal

Generic reusable lookup dialog with:

- Search functionality
- Configurable columns
- Row selection handling
- Keyboard support

## Types

### TaxInvoiceForm

```typescript
interface TaxInvoiceForm {
  docNo: string;
  date: string;
  time: string;
  warehouse: string;
  customerName: string;
  customerAddress: string;
  customerTaxId: string;
  invoiceRefNo: string;
  invoiceRefDate: string;
  documentType: "receipt" | "tax-invoice" | "combined";
  vatOption: "exclude" | "include";
  remarkHeader: string;
}
```

### TaxInvoiceLineItem

```typescript
interface TaxInvoiceLineItem {
  id: number;
  itemCode: string;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  amount: number;
  discount?: number;
  notes?: string;
}
```

### TaxInvoiceDocument

```typescript
interface TaxInvoiceDocument {
  id: number;
  docNo: string;
  date: string;
  customerName: string;
  warehouse: string;
  totalAmount: number;
  vatAmount: number;
  status: "draft" | "issued" | "cancelled";
  createdDate: string;
  createdBy: string;
  invoiceItems: TaxInvoiceLineItem[];
}
```

## Usage

### In Routes

```typescript
import { PremiumsTaxInvoiceStockCutPage } from '@/features/premiums/product/return/tax-invoice';

// Add to your route configuration
<Route path="/tax-invoice/stock-cut" element={<PremiumsTaxInvoiceStockCutPage />} />
```

### As a Standalone Component

```typescript
import { TaxInvoicePageTemplate } from '@/features/premiums/product/return/tax-invoice';

export default function MyPage() {
  const handleGoBack = () => {
    // Handle navigation
  };

  return <TaxInvoicePageTemplate onGoBack={handleGoBack} />;
}
```

## Styling

All components use the **design-standard-v4** theme with:

- **Primary Color**: Orange-500 (#F97316) for actions and highlights
- **Text Colors**:
  - Slate-900: Main headings
  - Slate-700: Body text
  - Slate-400: Labels
- **Background**: White cards with slate-100 page background
- **Borders**: Slate-200 for subtle divisions
- **Spacing**: Consistent padding (px-6 py-4) and gaps
- **Rounding**: Rounded-xl (extra large radius) for modern look
- **Focus States**: ring-4 ring-orange-500/10 for form inputs

## State Management

The component uses React `useState` for:

- **View Mode**: 'list' | 'entry'
- **Active Tab**: 'info' | 'items'
- **Form Data**: TaxInvoiceForm object
- **Items Array**: TaxInvoiceLineItem[]
- **Documents Array**: TaxInvoiceDocument[]
- **Modal States**: showAddItemModal, showWarehouseLookup, showCustomerLookup

## Form Validation

Required fields:

- `warehouse` - Must select a warehouse
- `customerName` - Must select or enter customer name
- `documentType` - Must select document type

Additional validations:

- At least 1 item must be added
- Quantities must be positive
- Unit prices must be valid

## API Integration Points

Currently using mock data for:

- Warehouse list (`MOCK_WAREHOUSES`)
- Customer list (`MOCK_CUSTOMERS`)

**To integrate with real API:**

1. Create API service calls in `premiumsApi.ts`
2. Replace mock data with API calls in lookup handlers
3. Implement save endpoint for document persistence

Example pattern:

```typescript
// In components/TaxInvoicePageTemplate.tsx
const handleSelectWarehouse = async (warehouse: any) => {
  // Replace with actual API call
  const response = await premiumsApi.getWarehouse(warehouse.id);
  updateForm({ warehouse: response.name });
  setShowWarehouseLookup(false);
};
```

## Features to Implement

- [ ] API integration for data persistence
- [ ] Document PDF export
- [ ] Document printing functionality
- [ ] Email document delivery
- [ ] Document approval workflow
- [ ] Inventory update on document issue
- [ ] Historical document archive
- [ ] Advanced search and filtering
- [ ] Bulk operations
- [ ] Audit trail logging

## Design Compliance

This module strictly follows:

1. **Return Page Architecture**: Similar to ReturnPageTemplate pattern
2. **Design Standard V4**: McLaren theme with consistent styling
3. **Accessibility**: WCAG 2.1 compliant
4. **Performance**: Optimized re-renders with useCallback

## Related Modules

- `return/`: Return management system
- `stock/`: Stock management features
- `services/premiumsApi.ts`: API integration layer
- `components/`: Shared UI components

---

**Last Updated**: 2024
**Author**: AI Assistant
