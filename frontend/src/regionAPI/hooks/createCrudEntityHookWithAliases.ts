import { createCrudEntityHook, type CrudApi } from './createCrudEntityHook';

export interface CrudMethodAliases {
  create: string;
  update: string;
  delete: string;
}

/** Return มาตรฐานของ entity hook: data, loading, error, refetch + CRUD ตามชื่อ alias */
export type StandardCrudHookReturn<
  TForm,
  TRecord,
  TAliases extends CrudMethodAliases,
> = {
  data: TRecord[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<TRecord[]>;
} & {
  [K in TAliases['create']]-?: (form: TForm) => Promise<TRecord>;
} & {
  [K in TAliases['update']]-?: (id: number, form: TForm) => Promise<TRecord>;
} & {
  [K in TAliases['delete']]-?: (id: number) => Promise<void>;
};

export function createCrudEntityHookWithAliases<
  TForm,
  TRecord,
  const TAliases extends CrudMethodAliases,
>(
  api: CrudApi<TForm, TRecord>,
  errorMessage: string,
  aliases: TAliases,
) {
  const useCrudInternal = createCrudEntityHook(api, errorMessage);

  return function useEntityCrud(): StandardCrudHookReturn<TForm, TRecord, TAliases> {
    const crud = useCrudInternal();
    return {
      data: crud.data,
      loading: crud.loading,
      error: crud.error,
      refetch: crud.refetch,
      [aliases.create]: crud.create,
      [aliases.update]: crud.update,
      [aliases.delete]: crud.delete,
    } as StandardCrudHookReturn<TForm, TRecord, TAliases>;
  };
};
