import type { CollectionZoneFormData, CollectionZoneResult } from '../types';
import { API_URL, getHeaders, throwIfNotOk } from '@/regionAPI/pd';
const COLLECTION_ZONE_ENDPOINT = `${API_URL}/setup-sell/collection-zones`;

export const collectionZoneApi = {
  getAll: async (): Promise<CollectionZoneResult[]> => {
    const res = await fetch(COLLECTION_ZONE_ENDPOINT, { headers: getHeaders() });
    await throwIfNotOk(res, res.url, 'Failed to fetch collection zones');
    return res.json() as Promise<CollectionZoneResult[]>;
  },

  create: async (data: CollectionZoneFormData): Promise<CollectionZoneResult> => {
    const res = await fetch(COLLECTION_ZONE_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await throwIfNotOk(res, res.url, 'Failed to create collection zone');
    return res.json() as Promise<CollectionZoneResult>;
  },

  update: async (id: number, data: CollectionZoneFormData): Promise<CollectionZoneResult> => {
    const res = await fetch(`${COLLECTION_ZONE_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await throwIfNotOk(res, res.url, 'Failed to update collection zone');
    return res.json() as Promise<CollectionZoneResult>;
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${COLLECTION_ZONE_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await throwIfNotOk(res, res.url, 'Failed to delete collection zone');
  },
};


