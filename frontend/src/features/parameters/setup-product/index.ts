// Main export file for setup-product feature
export { default as ProductSetup } from "./product-type/pages/ProductSetup";

// Export all setup components
export { BrandSetup } from "./product-brand";
export { ModelSetup } from "./product-model";
export { StyleSetup } from "./product-style";
export { ColorSetup } from "./product-color";
export { SizeSetup } from "./product-size";
export { PriceSetup } from "./product-price";
export { ConditionsSetup } from "./product-conditions";
export { GradesSetup } from "./product-grades";
export { default as StatusSetup } from "@/features/parameters/setup-all-status/product-status/pages/StatusSetup";

// Export shared UI primitives (internal to setup-product)
export { default as StatusBadge } from "./shared/components/StatusBadge";
export { default as ActionButtons } from "../shared/components/ActionButtons";
export { default as SetupPageHeader } from "./shared/components/SetupPageHeader";
export { default as SetupAddButton } from "../shared/components/SetupAddButton";
export { default as SetupFormActions } from "./shared/components/SetupFormActions";

// Export shared hook
export { useSetupCrud } from "./shared/hooks/useSetupCrud";
export { useSetupProduct } from "./shared/hooks/useSetupProduct";

// NOTE: TabNavigation is owned by parameters/layout — import it directly from there,
// not via this feature barrel, to avoid cross-feature coupling.

// Export types
export type { BrandItem, BrandFormData } from "./product-brand/types";
export type { ModelItem, ModelFormData } from "./product-model/types";
export type { StyleItem, StyleFormData } from "./product-style/types";
export type { ColorItem, ColorFormData } from "./product-color/types";
export type { SizeItem, SizeFormData } from "./product-size/types";
export type { PriceItem, PriceFormData } from "@/features/parameters/setup-product/product-price/pages/PriceSetup";
export type {
  ConditionItem,
  ConditionFormData,
} from "./product-conditions/types";
export type { GradeItem, GradeFormData } from "./product-grades/types";
export type { StatusItem, StatusFormData } from "@/features/parameters/setup-all-status/product-status/types";
export type {
  ProductTypeItem,
  ProductTypeFormData,
} from "./product-type/types";
