// Module exports
export * from './insurance-companies';
export * from './finance-companies';
export * from './creditor-profiles';
export * from './name-prefixes';
export * from './company-prefix';
export * from './customer-groups';
export * from './customer-grades';
export * from './vendor-companies';
export * from './insurance-types';

// Export company profile page explicitly
export { default as SetupCompanyPage } from './setup-company-profile/pages/SetupCompanyPage';
export { default as CompanySetupPage } from './setup-company-profile/pages/SetupCompanyPage';

// Shared components
export * from './shared';