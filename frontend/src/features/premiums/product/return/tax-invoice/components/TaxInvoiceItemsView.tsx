/**
 * ส่วนแสดงผล: รายการสินค้าในใบกำกับภาษี (Tax Invoice Items View)
 */
import React from 'react';
import { TbPlus, TbEdit, TbX, TbFileText } from 'react-icons/tb';
import { TaxInvoiceLineItem } from '@/regionAPI/pr/pageHooks/product_return_tax-invoice/types';
import { DashboardMainTable } from '@/features/premiums/components';

interface TaxInvoiceItemsViewProps {
  items: TaxInvoiceLineItem[];
  onAddItem: () => void;
  onRemoveItem: (id: number) => void;
  onEditItem: (item: TaxInvoiceLineItem) => void;
  readOnly?: boolean;
}

export default function TaxInvoiceItemsView({
  items,
  onAddItem,
  onRemoveItem,
  onEditItem,
  readOnly = false,
}: TaxInvoiceItemsViewProps) {
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="w-full space-y-8">
      <DashboardMainTable
        title="รายการสินค้า"
        icon={TbFileText}
        isWhiteHeader
        data={items}
        emptyMessage="ยังไม่มีรายการสินค้า กรุณาเพิ่มรายการสินค้า"
        columns={[
          {
            header: 'ลำดับ',
            render: (_item: any, index: number) => (
              <span className="text-slate-400">{index + 1}</span>
            ),
            width: '80px',
            align: 'center'
          },
          {
            header: 'รหัสสินค้า',
            key: 'itemCode',
            className: 'text-primary-600 font-bold',
            width: '180px'
          },
          {
            header: 'ชื่อสินค้า',
            key: 'itemName'
          },
          {
            header: 'จำนวน',
            render: (item: TaxInvoiceLineItem) => <span className="font-black text-slate-900">{item.quantity.toLocaleString()}</span>,
            align: 'right',
            width: '120px'
          },
          {
            header: 'หน่วย',
            key: 'unit',
            align: 'center',
            width: '100px'
          },
          {
            header: 'ราคา/หน่วย',
            render: (item: TaxInvoiceLineItem) => <span className="text-slate-500">฿{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
            align: 'right',
            width: '180px'
          },
          {
            header: 'จำนวนเงิน',
            render: (item: TaxInvoiceLineItem) => <span className="font-black text-primary-600">฿{item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
            align: 'right',
            width: '180px'
          },
          {
            header: 'จัดการ',
            render: (item: TaxInvoiceLineItem) => (
              !readOnly ? (
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onEditItem(item); }}
                    className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 rounded-xl transition-all shadow-sm"
                  >
                    <TbEdit size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onRemoveItem(item.id); }}
                    className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 rounded-xl transition-all shadow-sm"
                  >
                    <TbX size={18} />
                  </button>
                </div>
              ) : null
            ),
            align: 'center',
            width: '120px'
          }
        ]}
        headerActions={
          !readOnly && (
            <button
              type="button"
              onClick={onAddItem}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-primary-text rounded-xl text-sm font-bold hover:bg-black transition-all shadow-sm active:scale-95"
            >
              <TbPlus size={16} /> เพิ่มรายการสินค้า
            </button>
          )
        }
      />
    </div>
  );
}
