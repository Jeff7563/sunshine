// RegionAPI: Module exports
// File: pd\index.ts
// Purpose: Re-export API, hooks, and types for convenient imports.

import { API_URL, getHeaders, parseError, throwIfNotOk, requestJson } from '../shared';

export { API_URL, getHeaders, parseError, throwIfNotOk, requestJson as pdRequest };
export * from './pd_shared';
export * from './pd_product_brand';
export * from './pd_product_type';
export * from './pd_product_type_vehicle';
export * from './pd_product_vehicle_source';
export * from './pd_product_model';
export * from './pd_product_submodel';
export * from './pd_product_design_style';
export * from './pd_product_color';
export * from './pd_product_size';
export * from './pd_product_grade';
export * from './pd_product_condition';
export * from './pd_product_status';
export * from './pd_product_price';
export * from './pd_product_setup_segment';
export * from './pd_product_unit_item';
export * from './pd_product_consumable_types';
export * from './pd_product_discontinued_types';
export * from './pd_product_style';
export * from './pd_product_sub_types';
export * from './pd_master_vehicle';
export * from './pd_master_spare_part';
export * from './pd_master_accessory';
export * from './pd_motorcycles';
