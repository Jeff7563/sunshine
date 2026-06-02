import { API_URL, getHeaders, parseError } from '@/regionAPI/shared';
import type {
  IdentificationCardItem,
  CreateIdentificationCardRequest,
  UpdateIdentificationCardRequest,
} from '../types';

const IDENTIFICATION_CARDS_ENDPOINT = `${API_URL}/setup-sell/identification-cards`;

const parseJsonResponse = async <T>(response: Response, fallbackMessage: string): Promise<T> => {
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return undefined as T;
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new Error(fallbackMessage);
  }
};

/**
 * API Service à¸ªà¸³à¸«à¸£à¸±à¸šà¸ˆà¸±à¸”à¸à¸²à¸£à¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§ (CRUD)
 */
export const identificationCardApi = {
  /**
   * à¸”à¸¶à¸‡à¸‚à¹‰à¸­à¸¡à¸¹à¸¥à¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”
   */
  getAll: async (): Promise<IdentificationCardItem[]> => {
    const response = await fetch(IDENTIFICATION_CARDS_ENDPOINT, {
      headers: getHeaders(),
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(
        await parseError(response, 'Failed to fetch identification cards')
      );
    }

    const payload = await parseJsonResponse<unknown>(
      response,
      'Failed to fetch identification cards'
    );

    if (!Array.isArray(payload)) {
      throw new Error('Failed to fetch identification cards');
    }

    return payload as IdentificationCardItem[];
  },

  /**
   * à¸ªà¸£à¹‰à¸²à¸‡à¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§à¹ƒà¸«à¸¡à¹ˆ
   */
  create: async (data: CreateIdentificationCardRequest): Promise<IdentificationCardItem> => {
    const response = await fetch(IDENTIFICATION_CARDS_ENDPOINT, {
      method: 'POST',
      headers: getHeaders(),
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(
        await parseError(response, 'Failed to create identification card')
      );
    }

    return parseJsonResponse<IdentificationCardItem>(
      response,
      'Failed to create identification card'
    );
  },

  /**
   * à¹à¸à¹‰à¹„à¸‚à¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§
   */
  update: async (id: number, data: UpdateIdentificationCardRequest): Promise<IdentificationCardItem> => {
    const response = await fetch(`${IDENTIFICATION_CARDS_ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(
        await parseError(response, 'Failed to update identification card')
      );
    }

    return parseJsonResponse<IdentificationCardItem>(
      response,
      'Failed to update identification card'
    );
  },

  /**
   * à¸¥à¸šà¸šà¸±à¸•à¸£à¸›à¸£à¸°à¸ˆà¸³à¸•à¸±à¸§
   */
  delete: async (id: number): Promise<void> => {
    const response = await fetch(`${IDENTIFICATION_CARDS_ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(
        await parseError(response, 'Failed to delete identification card')
      );
    }
  },
};

export default identificationCardApi;


