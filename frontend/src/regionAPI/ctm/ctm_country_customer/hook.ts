import { ctmCountryAPI } from './api';
import type { CtmCountryRecord, CtmCountryUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmCountry = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmCountry'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmCountryAPI.listCountries(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmCountryUpsertPayload) => ctmCountryAPI.createCountry(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCountry'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmCountryUpsertPayload }) => ctmCountryAPI.updateCountry(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCountry'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmCountryAPI.deleteCountry(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCountry'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmCountryUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmCountryUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
