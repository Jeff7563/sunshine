export const applyCustomerToForm = (
  row: Record<string, unknown>,
  setField: (key: string, value: unknown) => void,
) => {
  const prefix = String(row.name_prefix ?? row.namePrefix ?? row.prefix_name ?? '');
  const firstName = String(row.first_name ?? row.firstName ?? '');
  const lastName = String(row.last_name ?? row.lastName ?? '');
  const fullName =
    String(row.full_name ?? row.fullName ?? '') ||
    `${prefix}${firstName} ${lastName}`.trim();

  setField('customerCode', String(row.customer_code ?? row.customerCode ?? ''));
  setField('customerId', String(row.customer_code ?? row.customerCode ?? ''));
  setField('customerName', fullName);
  setField('prefix', prefix);
  setField('firstName', firstName);
  setField('lastName', lastName);
  setField('idCard', String(row.card_number ?? row.cardNumber ?? row.tax_id ?? row.taxId ?? ''));
  setField('contactAddress', String(row.id_card_address ?? row.idCardAddress ?? ''));
  setField(
    'address',
    String(row.current_address ?? row.currentAddress ?? row.id_card_address ?? row.idCardAddress ?? ''),
  );
  setField('phone', String(row.mobile_phone ?? row.phone ?? row.phone_number_1 ?? ''));
  setField('referencePerson', String(row.contact_person ?? row.contactPerson ?? ''));
};
