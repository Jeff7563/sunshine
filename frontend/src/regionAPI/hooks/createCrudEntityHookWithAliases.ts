import { createCrudEntityHook, type CrudApi } from './createCrudEntityHook';

export interface CrudMethodAliases {
  create: string;
  update: string;
  delete: string;
}

export function createCrudEntityHookWithAliases<TForm, TRecord>(
  api: CrudApi<TForm, TRecord>,
  errorMessage: string,
  aliases: CrudMethodAliases,
) {
  const useCrudInternal = createCrudEntityHook(api, errorMessage);

  return function useEntityCrud() {
    const crud = useCrudInternal();
    return {
      data: crud.data,
      loading: crud.loading,
      error: crud.error,
      refetch: crud.refetch,
      create: crud.create,
      update: crud.update,
      delete: crud.delete,
      [aliases.create]: crud.create,
      [aliases.update]: crud.update,
      [aliases.delete]: crud.delete,
    };
  };
}
