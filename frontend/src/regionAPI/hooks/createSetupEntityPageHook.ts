import { useEffect } from 'react';
import { useSetupCrud, type UseSetupCrudOptions } from './useSetupCrud';

type EntityCrudHook<T, F> = () => {
  data: T[];
  loading: boolean;
  createItem: (payload: F) => Promise<unknown>;
  updateItem: (id: number, payload: F) => Promise<unknown>;
  deleteItem: (id: number) => Promise<unknown>;
};

type SetupPageHookConfig<T extends object, F extends object> = Omit<
  UseSetupCrudOptions<T, F>,
  'initialData' | 'onSave' | 'onDelete'
> & {
  useEntityHook: EntityCrudHook<T, F>;
};

/**
 * Wires entity hook.ts (data CRUD) with useSetupCrud (page orchestration).
 * Use in regionAPI/{entity}/use{Entity}Page.ts — one file per screen.
 */
export function createSetupEntityPageHook<T extends object, F extends object>(
  config: SetupPageHookConfig<T, F>,
) {
  const { useEntityHook, ...crudOptions } = config;

  return function useSetupEntityPage() {
    const { data, loading, createItem, updateItem, deleteItem } = useEntityHook();

    const crud = useSetupCrud<T, F>({
      ...crudOptions,
      initialData: data,
      onSave: async (form, id) => {
        if (id !== null) {
          await updateItem(id, form);
        } else {
          await createItem(form);
        }
      },
      onDelete: async (id) => {
        await deleteItem(id);
      },
    });

    useEffect(() => {
      crud.setItems(data);
    }, [data, crud.setItems]);

    return {
      ...crud,
      loading,
      items: data,
    };
  };
}
