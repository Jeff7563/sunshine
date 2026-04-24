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

// Export shared components
export { default as TabNavigation } from '../layout/TabNavigation';
export { default as FormInput } from './shared/components/FormInput';
export { default as FormSection } from './shared/components/FormSection';
export { default as SearchableDropdown } from './shared/components/SearchableDropdown';

// Export mock data
export {
  MOCK_BRANDS,
  MOCK_MODELS,
  MOCK_STYLES,
  MOCK_COLORS,
  MOCK_SIZES,
  MOCK_CONDITIONS,
  MOCK_GRADES,
  MOCK_STATUS,
} from './shared/mockData';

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
