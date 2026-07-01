import type { CrudApi } from './createCrudEntityHook';

export interface CrudApiMethodMap {
  getAll: string;
  create: string;
  update: string;
  delete: string;
}

export function adaptCrudApi<TForm, TRecord>(
  api: object,
  methods: CrudApiMethodMap,
): CrudApi<TForm, TRecord> {
  const bound = api as Record<string, (...args: unknown[]) => Promise<unknown>>;
  return {
    getAll: () => bound[methods.getAll]() as Promise<TRecord[]>,
    create: (data) => bound[methods.create](data) as Promise<TRecord>,
    update: (id, data) => bound[methods.update](id, data) as Promise<TRecord>,
    delete: (id) => bound[methods.delete](id) as Promise<void>,
  };
}
