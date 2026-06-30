import type { MockCashRequestApproval } from '../mock/mockCashRequestApproval';

export const applyApprovalToForm = (
  record: MockCashRequestApproval,
  setField: (key: string, value: unknown) => void,
  approvalNo: string,
) => {
  setField('customerCode', record.customerCode);
  setField('customerId', record.customerCode);
  setField('customerName', record.customerName);
  setField('prefix', record.prefix);
  setField('firstName', record.firstName);
  setField('lastName', record.lastName);
  setField('idCard', record.idCard);
  setField('contactAddress', record.contactAddress);
  setField('address', record.address);
  setField('phone', record.phone);
  setField('referencePerson', record.referencePerson);

  setField('chassisNo', record.vehicle.chassisNo);
  setField('engineNo', record.vehicle.engineNo);
  setField('brand', record.vehicle.brand);
  setField('model', record.vehicle.model);
  setField('variant', record.vehicle.variant);
  setField('color', record.vehicle.color);
  setField('condition', record.vehicle.condition);

  setField('storeCashPrice', String(record.pricing.storeCashPrice));
  setField('cashPriceBeforeTax', String(record.pricing.cashPriceBeforeTax));
  setField('cashPriceTax', String(record.pricing.cashPriceTax));
  setField('cashPriceTotal', String(record.pricing.cashPriceTotal));
  setField('reservationNo', record.pricing.bookingNo);
  setField('bookingAmount', String(record.pricing.bookingAmount));

  setField('discountAmount', String(record.discount.amount));
  setField('discountApprovalNo', approvalNo);
  setField('approverName', 'ผู้จัดการสาขา');

  setField('actPaymentType', record.act.paymentType);
  setField('actFee', String(record.act.fee));
  setField('insurancePaymentType', record.insurance.paymentType);
  setField('insuranceYears', record.insurance.years);
  setField('insuranceFee', String(record.insurance.fee));

  setField('cashRequestNo', record.requestNo);
  setField('approvalStatus', 'approved');
  setField('discountApproved', record.discount.status === 'approved');
  setField('insuranceApproved', record.insurance.status === 'approved');
};
