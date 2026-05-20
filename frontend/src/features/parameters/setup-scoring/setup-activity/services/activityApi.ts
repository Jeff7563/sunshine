import type { ActivityFormData, ActivityResult } from '../types';
import { pdRequest } from '@/regionAPI/pd';

const ACTIVITY_ENDPOINT = '/setup-sell/activities';

export const activityApi = {
  getAll: async (): Promise<ActivityResult[]> => {
    return pdRequest<ActivityResult[]>(ACTIVITY_ENDPOINT, { method: 'GET' }, 'Failed to fetch activities');
  },

  create: async (data: ActivityFormData): Promise<ActivityResult> => {
    return pdRequest<ActivityResult>(
      ACTIVITY_ENDPOINT,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
      'Failed to create activity'
    );
  },

  update: async (id: number, data: ActivityFormData): Promise<ActivityResult> => {
    return pdRequest<ActivityResult>(
      `${ACTIVITY_ENDPOINT}/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      },
      'Failed to update activity'
    );
  },

  delete: async (id: number): Promise<void> => {
    await pdRequest<unknown>(
      `${ACTIVITY_ENDPOINT}/${id}`,
      {
        method: 'DELETE',
      },
      'Failed to delete activity'
    );
  },
};


