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

  const bindMethod = (key: string) => {
    const method = bound[key];
    if (!method) {
      throw new Error(`Missing CRUD API method: ${key}`);
    }
    return method;
  };

  return {
    getAll: () => bindMethod(methods.getAll)() as Promise<TRecord[]>,
    create: (data) => bindMethod(methods.create)(data) as Promise<TRecord>,
    update: (id, data) => bindMethod(methods.update)(id, data) as Promise<TRecord>,
    delete: (id) => bindMethod(methods.delete)(id) as Promise<void>,
  };
}
