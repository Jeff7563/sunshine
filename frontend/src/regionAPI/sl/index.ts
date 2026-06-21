// RegionAPI: Module exports
// File: sl\index.ts
// Purpose: Re-export API, hooks, and types for convenient imports.

import { API_URL, getHeaders, parseError, requestJson } from '../shared';

export { API_URL, getHeaders, parseError, requestJson as slRequest };
export * from './sl_shared';
export * from './sl_payment_types';
export * from './sl_price_types';
export * from './sl_types_sell';
export * from './sl_down_payment';
export * from './sl_commission';
export * from './sl_activity';
export * from './sl_interest_rates';
export * from './sl_penalty_rates';
