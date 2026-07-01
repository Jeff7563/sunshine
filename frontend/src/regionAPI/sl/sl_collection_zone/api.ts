import { createSetupSellCrudApi } from '../setup_sell_crud';
import type { SlCollectionZoneFormData, SlCollectionZoneRecord } from './types';

export const slCollectionZoneAPI = createSetupSellCrudApi<SlCollectionZoneFormData, SlCollectionZoneRecord>(
  'collection-zones',
  'collection zones',
);

export { slCollectionZoneAPI as collectionZoneApi };
