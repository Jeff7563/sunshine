// Main export file for setup-product feature
export { default as ParametersPage } from './product-type/pages/SetupProductPage';
export { default as ProductSetup } from './product-type/pages/ProductSetup';

// Export all setup components
export { BrandSetup } from './product-brand';
export { ModelSetup } from './product-model';
export { StyleSetup } from './product-style';
export { ColorSetup } from './product-color';
export { SizeSetup } from './product-size';
export { PriceSetup } from './product-price';
export { ConditionsSetup } from './product-conditions';
export { GradesSetup } from './product-grades';
export { StatusSetup } from './product-status';

// Export shared UI primitives (internal to setup-product)
export { default as FormInput } from './shared/components/FormInput';
export { default as FormSection } from './shared/components/FormSection';
export { default as SearchableDropdown } from './shared/components/SearchableDropdown';
export { default as ModelLookup } from './shared/components/ModelLookup';
export { default as StatusBadge } from './shared/components/StatusBadge';
export { default as ActionButtons } from './shared/components/ActionButtons';
export { default as SetupPageHeader } from './shared/components/SetupPageHeader';
export { default as SetupAddButton } from './shared/components/SetupAddButton';
export { default as SetupFormActions } from './shared/components/SetupFormActions';
export { default as SetupTableSection } from './shared/components/SetupTableSection';

// Export shared hook
export { useSetupCrud } from './shared/hooks/useSetupCrud';

// NOTE: TabNavigation is owned by parameters/layout — import it directly from there,
// not via this feature barrel, to avoid cross-feature coupling.

// Export types
export type { BrandItem, BrandFormData } from './product-brand/type';
export type { ModelItem, ModelFormData } from './product-model/type';
export type { StyleItem, StyleFormData } from './product-style/type';
export type { ColorItem, ColorFormData } from './product-color/type';
export type { SizeItem, SizeFormData } from './product-size/type';
export type { PriceItem, PriceFormData } from './product-price/type';
export type { ConditionItem, ConditionFormData } from './product-conditions/type';
export type { GradeItem, GradeFormData } from './product-grades/type';
export type { StatusItem, StatusFormData } from './product-status/type';

