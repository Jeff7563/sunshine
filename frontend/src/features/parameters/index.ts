export { default as ParametersPage } from './pages/ParametersPage';
export { default as ParametersDynamicRouteFallback } from './pages/ParametersDynamicRouteFallback';
export { default as ProductSetup } from './setup-product/product-type/pages/ProductSetup';

// Re-exports setup-product
export * from './setup-product/product-brand';
export * from './setup-product/product-color';
export * from './setup-product/product-model';
export * from './setup-product/product-price';
export * from './setup-product/product-size';
export * from './setup-product/product-style';
export * from './setup-product/product-type';

// Re-exports setup-company
export * from './setup-company/creditor-profiles';
export * from './setup-company/customer-grades';
export * from './setup-company/customer-groups';
export * from './setup-company/finance-companies';
export * from './setup-company/insurance-companies';
export * from './setup-company/name-prefixes';
export * from './setup-company/setup-company-profile';
export { default as VendorPage } from './setup-company/vendor-companies/pages/VendorPage';

// Re-exports setup-organization
export * from './setup-organization/branch';
export * from './setup-organization/warehouse';
export * from './setup-organization/company-license';
export * from './setup-organization/departments';
export * from './setup-organization/employees';

// Re-exports setup-finance
export { default as PaymentTypeSetup } from './setup-finance/finance-types/pages/PaymentTypeSetup';
export * from './setup-finance/finance-payment';
export { default as BankPage } from './setup-finance/finance-bank/pages/BankPage';
export { default as PassBookPage } from './setup-finance/finance-passbook/pages/PassBookPage';
export { default as ReturnedCheckReasonPage } from './setup-finance/finance-returned-check-reason/pages/ReturnedCheckReasonPage';
export { default as CashierRegisterPage } from './setup-finance/finance-cashier/pages/CashierRegisterPage';

// Re-exports setup-system
export { default as ProvincesPage } from './setup-system/setup-provinces/pages/ProvincesPage';
export { default as DistrictPage } from './setup-system/setup-district/pages/DistrictPage';
export { default as SubDistrictPage } from './setup-system/setup-sub-district/pages/SubDistrictPage';

// Re-exports setup-scoring
export * from './setup-scoring/setup-career';
export * from './setup-scoring/setup-residential';
export { default as MaritalStatusPage } from './setup-scoring/setup-marital-statuses/pages/maritalStatusesPage';
export { default as IncomeRangesPage } from './setup-scoring/setup-income/pages/IncomeRangesPage';
export { default as CollateralsPage } from './setup-scoring/setup-collateral/pages/CollateralsPage';
export { default as AgeRangesPage } from './setup-scoring/setup-age-ranges/pages/AgeRanges';
export { default as ActivitiesPage } from './setup-scoring/setup-activity/pages/ActivitiesPage';

// Re-exports setup-sell
export * from './setup-sell/customer-profile';
export * from './setup-sell/setup-nationality';
export { default as OtherWorkPage } from './setup-sell/setup-other-work/pages/OtherWorkPage';
export { default as ExpenseEntryPage } from './setup-sell/setup-expense-entries/pages/ExpenseEntryPage';
export { default as DocumentAttachmentPage } from './setup-sell/setup-document-attachments/pages/DocumentAttachmentPage';
export { default as ContractStatuses } from './setup-sell/setup-contract-statuses/pages/ContractStatuses';
export { default as CollectionZones } from './setup-sell/setup-collection-zones/pages/CollectionZones';
export { default as CampaignsPage } from './setup-sell/setup-campaigns/pages/CampaignsPage';
export { default as IdentificationCardsPage } from './setup-sell/setup-identification-cards/pages/IdentificationCardsPage';
export { default as DepositTypesPage } from './setup-sell/setup-deposit-types/pages/DepositTypesPage';
