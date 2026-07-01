import { pdRequest } from '@/regionAPI/pd';

export interface SetupSellCrudApi<TForm, TResult> {
  getAll: () => Promise<TResult[]>;
  create: (data: TForm) => Promise<TResult>;
  update: (id: number, data: TForm) => Promise<TResult>;
  delete: (id: number) => Promise<void>;
}

export const createSetupSellCrudApi = <TForm, TResult>(
  resourcePath: string,
  resourceLabel: string,
): SetupSellCrudApi<TForm, TResult> => {
  const endpoint = `/setup-sell/${resourcePath}`;
  const fail = (action: string) => `Failed to ${action} ${resourceLabel}`;

  return {
    getAll: () => pdRequest<TResult[]>(endpoint, { method: 'GET' }, fail('fetch')),
    create: (data) =>
      pdRequest<TResult>(endpoint, { method: 'POST', body: JSON.stringify(data) }, fail('create')),
    update: (id, data) =>
      pdRequest<TResult>(`${endpoint}/${id}`, { method: 'PUT', body: JSON.stringify(data) }, fail('update')),
    delete: async (id) => {
      await pdRequest<unknown>(`${endpoint}/${id}`, { method: 'DELETE' }, fail('delete'));
    },
  };
};
