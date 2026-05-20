import type {
  ProductTypeApiResponse,
  ProductTypeFormData,
  ProductTypeItem,
} from '../../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
import { mapPayloadToApi, mapTypeFromApi } from './mappers';

const typeApi = {
  getAll: async (): Promise<ProductTypeItem[]> => {
    const res = await fetch(`${API_URL}/api/pd-product/product-types`, {
      headers: getHeaders(),
    });

    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to fetch product types'));
    }

    const response = (await res.json()) as { success: boolean; data: ProductTypeApiResponse[] };
    if (!response.data || !Array.isArray(response.data)) {
      throw new Error('Invalid response format from server');
    }

    return response.data.map(mapTypeFromApi);
  },

  getById: async (id: number): Promise<ProductTypeItem> => {
    const res = await fetch(`${API_URL}/api/pd-product/product-types/${id}`, {
      headers: getHeaders(),
    });

    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to fetch product type'));
    }

    const response = (await res.json()) as { success: boolean; data: ProductTypeApiResponse };
    if (!response.data) {
      throw new Error('Invalid response format from server');
    }

    return mapTypeFromApi(response.data);
  },

  create: async (form: ProductTypeFormData): Promise<ProductTypeItem> => {
    const payload = mapPayloadToApi(form);
    const res = await fetch(`${API_URL}/api/pd-product/product-types`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to create product type'));
    }

    const response = (await res.json()) as { success: boolean; data: ProductTypeApiResponse };
    if (!response.data) {
      throw new Error('Invalid response format from server');
    }

    return mapTypeFromApi(response.data);
  },

  update: async (id: number, form: ProductTypeFormData): Promise<ProductTypeItem> => {
    const payload = mapPayloadToApi(form);
    const res = await fetch(`${API_URL}/api/pd-product/product-types/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to update product type'));
    }

    const response = (await res.json()) as { success: boolean; data: ProductTypeApiResponse };
    if (!response.data) {
      throw new Error('Invalid response format from server');
    }

    return mapTypeFromApi(response.data);
  },

  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${API_URL}/api/pd-product/product-types/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!res.ok) {
      throw new Error(await parseError(res, 'Failed to delete product type'));
    }
  },
};

export { typeApi };
export default typeApi;
