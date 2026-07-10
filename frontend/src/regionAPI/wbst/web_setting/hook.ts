// RegionAPI: Hook layer
// File: wbst\web_setting\hook.ts
// Purpose: Wrap API calls with React state and convenient cascade helpers.
import { webSettingAPI } from './api';
import type { 
  WebSettingListParams, 
  WebSettingRecord, 
  CreateWebSettingRequest, 
  UpdateWebSettingRequest 
} from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useWebSetting = (initialParams?: WebSettingListParams) => {

      const queryClient = useQueryClient();
      const queryKey = ['webSetting', initialParams];

      const query = useQuery({
        queryKey,
        queryFn: () => webSettingAPI.list(initialParams),
      });

      const createSettingMutation = useMutation({
        mutationFn: (req: CreateWebSettingRequest) => webSettingAPI.create(req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['webSetting'] }),
      });

      const updateSettingMutation = useMutation({
        mutationFn: ({ id, req }: { id: number, req: UpdateWebSettingRequest }) => webSettingAPI.update(id, req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['webSetting'] }),
      });

      const deleteSettingMutation = useMutation({
        mutationFn: (id: number) => webSettingAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['webSetting'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createSetting: (req: CreateWebSettingRequest) => createSettingMutation.mutateAsync(req),
    updateSetting: (id: number, req: UpdateWebSettingRequest) => updateSettingMutation.mutateAsync({ id, req }),
    deleteSetting: (id: number) => deleteSettingMutation.mutateAsync(id),
  };
};
