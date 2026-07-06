import fs from 'fs';
import path from 'path';

const root = path.resolve('src');

const replacements = [
  ["from '../services/campaignApi'", "from '@/regionAPI/sl/sl_campaign'"],
  ["from \"../services/campaignApi\"", "from '@/regionAPI/sl/sl_campaign'"],
  ["from '../services/depositTypeApi'", "from '@/regionAPI/sl/sl_deposit_type'"],
  ["from \"../services/depositTypeApi\"", "from '@/regionAPI/sl/sl_deposit_type'"],
  ["from '../services/expenseEntryApi'", "from '@/regionAPI/sl/sl_expense_entry'"],
  ["from \"../services/expenseEntryApi\"", "from '@/regionAPI/sl/sl_expense_entry'"],
  ["from '../services/collectionZoneApi'", "from '@/regionAPI/sl/sl_collection_zone'"],
  ["from \"../services/collectionZoneApi\"", "from '@/regionAPI/sl/sl_collection_zone'"],
  ["from '../services/otherWorkApi'", "from '@/regionAPI/sl/sl_other_work'"],
  ["from \"../services/otherWorkApi\"", "from '@/regionAPI/sl/sl_other_work'"],
  ["from '../services/documentAttachmentApi'", "from '@/regionAPI/sl/sl_document_attachment'"],
  ["from \"../services/documentAttachmentApi\"", "from '@/regionAPI/sl/sl_document_attachment'"],
  ["from '../services/returnedCheckReasonApi'", "from '@/regionAPI/bk/bk_returned_check_reason'"],
  ["from '../services/cashierRegisterApi'", "from '@/regionAPI/bk/bk_cashier_register'"],
  ["from '../services/rejectionReasonApi'", "from '@/regionAPI/sl/sl_rejection_reason'"],
  ["from \"../services/rejectionReasonApi\"", "from '@/regionAPI/sl/sl_rejection_reason'"],
  ["from '../services/bookingRefundParametersApi'", "from '@/regionAPI/sl/sl_booking_refund_parameters'"],
  ["from '../services/menuManagementApi'", "from '@/regionAPI/rbac/menu_management'"],
  ["from '../services/motorcyclesApi'", "from '@/regionAPI/pd/pd_motorcycles'"],
  ["from '../inquiry-by-conditions/services/inquiryApi'", "from '@/regionAPI/st/st_inquiry_by_conditions'"],
  ["from '../services/inquiryApi'", "from '@/regionAPI/st/st_inquiry_by_conditions'"],
  ["from '../services/vehicleStockInquiryApi'", "from '@/regionAPI/st/st_inquiry_vehicle_stock'"],
  ["from '../services/inquirySellableStockApi'", "from '@/regionAPI/st/st_inquiry_sellable_stock'"],
  ["from '../services/stockOnDateApi'", "from '@/regionAPI/st/st_inquiry_stock_on_date'"],
  ["from '../services/inquiryByReceivingDateApi'", "from '@/regionAPI/st/st_inquiry_by_receiving_date'"],
  ["from '../services/inquiryInTransitApi'", "from '@/regionAPI/st/st_inquiry_in_transit'"],
  ["export { campaignApi } from './services/campaignApi'", "export { campaignApi } from '@/regionAPI/sl/sl_campaign'"],
  ["export { depositTypeApi } from './services/depositTypeApi'", "export { depositTypeApi } from '@/regionAPI/sl/sl_deposit_type'"],
  ["export { expenseEntryApi } from './services/expenseEntryApi'", "export { expenseEntryApi } from '@/regionAPI/sl/sl_expense_entry'"],
  ["export { collectionZoneApi } from './services/collectionZoneApi'", "export { collectionZoneApi } from '@/regionAPI/sl/sl_collection_zone'"],
  ["export { otherWorkApi } from './services/otherWorkApi'", "export { otherWorkApi } from '@/regionAPI/sl/sl_other_work'"],
  ["export { documentAttachmentApi } from './services/documentAttachmentApi'", "export { documentAttachmentApi } from '@/regionAPI/sl/sl_document_attachment'"],
  ["export * from './services/returnedCheckReasonApi'", "export * from '@/regionAPI/bk/bk_returned_check_reason'"],
  ["export * from './services/cashierRegisterApi'", "export * from '@/regionAPI/bk/bk_cashier_register'"],
  ["export { rejectionReasonApi } from './services/rejectionReasonApi'", "export { rejectionReasonApi } from '@/regionAPI/sl/sl_rejection_reason'"],
  ["export * from './services/bookingRefundParametersApi'", "export * from '@/regionAPI/sl/sl_booking_refund_parameters'"],
  ["export * from './services/menuManagementApi'", "export * from '@/regionAPI/rbac/menu_management'"],
  ["export * from './services/motorcyclesApi'", "export * from '@/regionAPI/pd/pd_motorcycles'"],
  ["export { inquiryApi } from './services/inquiryApi'", "export { inquiryApi } from '@/regionAPI/st/st_inquiry_by_conditions'"],
  ["export { inquirySellableStockApi } from './services/inquirySellableStockApi'", "export { inquirySellableStockApi } from '@/regionAPI/st/st_inquiry_sellable_stock'"],
  ["export { stockOnDateApi } from './services/stockOnDateApi'", "export { stockOnDateApi } from '@/regionAPI/st/st_inquiry_stock_on_date'"],
  ["export { inquiryByReceivingDateApi } from './services/inquiryByReceivingDateApi'", "export { inquiryByReceivingDateApi } from '@/regionAPI/st/st_inquiry_by_receiving_date'"],
  ["export { inquiryInTransitApi } from './services/inquiryInTransitApi'", "export { inquiryInTransitApi } from '@/regionAPI/st/st_inquiry_in_transit'"],
  ["import motorcyclesAPI from '../services/motorcyclesApi'", "import motorcyclesAPI from '@/regionAPI/pd/pd_motorcycles'"],
  ["import type { MenuModule } from '../services/menuManagementApi'", "import type { MenuModule } from '@/regionAPI/rbac/menu_management'"],
];

let count = 0;
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(ent.name)) {
      let c = fs.readFileSync(p, 'utf8');
      let n = c;
      for (const [a, b] of replacements) n = n.split(a).join(b);
      if (n !== c) {
        fs.writeFileSync(p, n);
        count++;
      }
    }
  }
}
walk(root);
console.log('updated', count, 'consumer files');
