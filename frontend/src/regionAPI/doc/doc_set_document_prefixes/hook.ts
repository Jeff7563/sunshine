import { Alert } from '@/utils/alerts/sweetalert';
import { docSetDocumentPrefixAPI, generateDocNo } from './api';
import type { DocSetDocumentPrefixRecord, DocSetDocumentPrefixUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const fetchDocNoByPurpose = async (
  purpose: string,
  existingCodes: string[],
  branchCode: string,
  dateOrder: 'ymd' | 'dmy' = 'ymd',
): Promise<string | null> => {
  try {
    const prefix = await docSetDocumentPrefixAPI.getByPurpose(purpose);
    return generateDocNo(existingCodes, branchCode, prefix.doc_code, dateOrder);
  } catch {
    Alert.error('ไม่พบ Prefix', `กรุณาตั้งค่า prefix สำหรับ "${purpose}" ใน Prefix Doc OS ก่อนสร้างเอกสาร`);
    return null;
  }
};

export const useDocSetDocumentPrefixes = () => {

      const queryClient = useQueryClient();
      const queryKey = ['docSetDocumentPrefixes'];

      const query = useQuery({
        queryKey,
        queryFn: () => docSetDocumentPrefixAPI.list(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: DocSetDocumentPrefixUpsertPayload) => docSetDocumentPrefixAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docSetDocumentPrefixes'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: DocSetDocumentPrefixUpsertPayload }) => docSetDocumentPrefixAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docSetDocumentPrefixes'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => docSetDocumentPrefixAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docSetDocumentPrefixes'] }),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch, createItem: (payload: DocSetDocumentPrefixUpsertPayload) => createItemMutation.mutateAsync(payload), updateItem: (id: number, payload: DocSetDocumentPrefixUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }), deleteItem: (id: number) => deleteItemMutation.mutateAsync(id) };
};
