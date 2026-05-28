import { useState, useCallback } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';
import { MOCK_RECEIVE_ITEMS } from '@/mocks/stockData';
import { stockReceiveApi } from '../services/receiveApi';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { Alert } from '@/utils/sweetalert';
import { createAuditEntry } from '@/features/stock/utils/auditLogger';

export const useStockReceive = () => {
  const { account } = useAuth()!;
  const [storedItems, setStoredItems] = useLocalStorage<StockReceiveItem[]>('stock-receives-v3', MOCK_RECEIVE_ITEMS);

  // ๐“‘ Main State
  const [items, setItems] = useState<StockReceiveItem[]>([]);
  const [allItems, setAllItems] = useState<StockReceiveItem[]>([]);
  const [pagination, setPagination] = useState({
    data: [] as StockReceiveItem[],
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { upsertVehicle, bulkUpsertVehicles, deleteVehicle } = useVehicleMaster(); // ๐€ เนเธเนเธฃเธฐเธเธเธเธฑเธเธ—เธถเธเนเธฅเธฐเธฅเธเธเนเธญเธกเธนเธฅเธฃเธ–เนเธ Master
  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'เนเธญเธ”เธกเธดเธเธฃเธฐเธเธ';

  /**
   * ๐“ก Fetch Items (Simulated Server-side Pagination & Filtering)
   */
  const fetchItems = useCallback(async (status?: string, page = 1, limit = 10) => {
    setLoading(true);
    setError(null);
    try {
      const allData = await stockReceiveApi.getAll();
      setAllItems(allData);

      let filtered = [...allData];
      if (status && status !== 'all') {
        filtered = filtered.filter(i => i.status === status);
      }

      const startIndex = (page - 1) * limit;
      const paginatedData = filtered.slice(startIndex, startIndex + limit);

      setPagination({
        data: paginatedData,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
        currentPage: page,
        pageSize: limit
      });
    } catch (err) {
      setError('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เนเธซเธฅเธ”เธเนเธญเธกเธนเธฅเนเธ”เน');
    } finally {
      setLoading(false);
    }
  }, [storedItems]);

  const clearError = useCallback(() => setError(null), []);

  const addItem = useCallback(async (data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const now = new Date().toISOString();
      const vehicles: ReceiveVehicleItem[] = vehicleList.map((v, idx) => ({
        ...v,
        id: Date.now() + idx,
        created_by: account?.acc_user || 'system',
        created_date: now,
      }));

      // ๐”— Sync with Master Vehicle
      vehicles.forEach(v => {
        upsertVehicle({
          chassis_no: v.chassis_no,
          engine_no: v.engine_no,
          brand_name: v.brand,
          model_name: v.model_desc,
          sub_model: v.sub_model,
          color_name: v.color,
          engine_size: v.engine_size,
          manufacture_year: v.manufacture_year,
          license_plate: v.license_plate,
          branch_id: data.branch_id,
          stock_status: data.status === 'received' ? 'เธเธฃเนเธญเธกเธเธฒเธข' : 'In Stock',
          receive_id: data.receive_id,
          receive_date: data.receive_date,
          sale_price_vat: v.sale_price_vat,
        });
      });

      const newItem = {
        ...data,
        id: Math.max(...storedItems.map((i) => i.id), 0) + 1,
        created_by: account?.acc_user || 'system',
        created_date: now,
        vehicles,
      };

      setStoredItems((prev) => [...prev, newItem]);
      Alert.success('เธเธฑเธเธ—เธถเธเธเธฒเธฃเธฃเธฑเธเธฃเธ–เธชเธณเน€เธฃเนเธ');
      return newItem;
    } catch (err) {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธเนเธ”เน');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [storedItems, setStoredItems, account, upsertVehicle]);

  const updateItem = useCallback(async (id: number, data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setStoredItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, ...data, vehicles: vehicleList.map((v, idx) => ({ ...v, id: v.id ?? Date.now() + idx })) } : item
        )
      );
      Alert.success('เนเธเนเนเธเธเนเธญเธกเธนเธฅเธชเธณเน€เธฃเนเธ');
    } catch (err) {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธญเธฑเธเน€เธ”เธ•เนเธ”เน');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setStoredItems]);

  const requestCancel = useCallback(async (id: number, reason: string) => {
    setLoading(true);
    try {
      const current = await stockReceiveApi.getById(id);
      const payload = {
        ...current,
        status: 'cancelled',
        cancel_reason: reason,
        cancelled_by: account?.acc_user || 'system',
        cancelled_date: new Date().toISOString()
      };

      await stockReceiveApi.update(id, payload as any);

      // โ เธฅเธเธเนเธญเธกเธนเธฅเธฃเธ–เนเธ Master Vehicle list เน€เธเธทเนเธญเธเธทเธเน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ/เน€เธฅเธเน€เธเธฃเธทเนเธญเธเธเธฅเธฑเธเน€เธเนเธฒเธฃเธฐเธเธเนเธซเนเธชเธฒเธกเธฒเธฃเธ–เธเธณเธกเธฒเนเธเนเธเธฒเธเนเธซเธกเนเนเธ”เน
      if (current.vehicles && current.vehicles.length > 0) {
        for (const v of current.vehicles) {
          await deleteVehicle(v.chassis_no);
        }
      }

      // ๐ก๏ธ SECURITY: เธเธฑเธเธ—เธถเธ Audit Log เน€เธกเธทเนเธญเธกเธตเธเธฒเธฃเธขเธเน€เธฅเธดเธเนเธเธฃเธฑเธเธฃเธ–
      createAuditEntry({
        action_type: 'CANCEL',
        module_name: 'stock-receive',
        ref_no: String(id),
        performed_by: userName,
        reason: `เธขเธเน€เธฅเธดเธเนเธเธฃเธฑเธเธฃเธ– เน€เธเธทเนเธญเธเธเธฒเธ: ${reason}`,
      });

      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('เธขเธเน€เธฅเธดเธเน€เธญเธเธชเธฒเธฃเน€เธฃเธตเธขเธเธฃเนเธญเธข');
    } catch (err) {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธขเธเน€เธฅเธดเธเนเธ”เน');
    } finally {
      setLoading(false);
    }
  }, [account, fetchItems, pagination.currentPage, pagination.pageSize, userName, deleteVehicle]);

  /**
   * ๐งพ เธญเธฑเธเน€เธ”เธ•เธเนเธญเธกเธนเธฅเนเธเธเธณเธเธฑเธเธ เธฒเธฉเธตเธฃเธ–
   */
  const updateInvoices = useCallback(async (receiveId: string, vehiclesWithInvoices: any[]) => {
    setLoading(true);
    try {
      const current = await stockReceiveApi.getById(receiveId);

      // 1. เธญเธฑเธเน€เธ”เธ•เธเนเธญเธกเธนเธฅเธฃเธ–เธฃเธฒเธขเธเธฑเธ
      const updatedVehicles = current.vehicles.map((v) => {
        const update = vehiclesWithInvoices.find((uv) => uv.id === v.id || uv.chassis_no === v.chassis_no);
        if (!update) return v;
        return {
          ...v,
          ...update,
          tax_invoice_no: update.invoice_no, // Save as tax invoice too
          tax_invoice_date: update.invoice_date, // Save as tax invoice too
          invoice_updated_by: account?.acc_user || 'system',
          invoice_updated_date: new Date().toISOString()
        };
      });

      // 2. ๐ก๏ธ เธญเธฑเธเน€เธ”เธ• "เธซเธฑเธงเธเธดเธฅ" (Header) เธ”เนเธงเธขเน€เธฅเธเนเธเธเธณเธเธฑเธเธฅเนเธฒเธชเธธเธ”เน€เธชเธกเธญ เน€เธเธทเนเธญเนเธซเนเธชเธญเธ”เธเธฅเนเธญเธเธเธฑเธ
      const sampleUpdate = vehiclesWithInvoices.find(uv => uv.invoice_no);
      const updatedHeader = {
        ...current,
        invoice_no: sampleUpdate?.invoice_no || current.invoice_no || '',
        invoice_date: sampleUpdate?.invoice_date || current.invoice_date || '',
        invoice_issuer_name: sampleUpdate?.invoice_issuer_name || current.invoice_issuer_name || '',
        vehicles: updatedVehicles
      };

      await stockReceiveApi.update(receiveId, updatedHeader as any);

      // 3. ๐€ ๐”‘ เธชเธณเธเธฑเธ: เธเธดเธเธเนเธเนเธญเธกเธนเธฅเน€เธเนเธฒ Master Vehicle เน€เธเธทเนเธญเนเธซเนเนเธกเธ”เธนเธฅเธญเธทเนเธ (เน€เธเนเธ เธ•เนเธเธ—เธธเธ) เน€เธซเนเธเธเนเธญเธกเธนเธฅเธ”เนเธงเธข
      const masterSyncData = updatedVehicles
        .filter(v => vehiclesWithInvoices.some(uv => uv.chassis_no === v.chassis_no))
        .map(v => ({
          chassis_no: v.chassis_no,
          invoice_no: v.invoice_no,
          tax_invoice_no: v.invoice_no, // mapping field
          invoice_date: v.invoice_date,
          invoice_issuer_name: v.invoice_issuer_name,
          updated_at: new Date().toISOString()
        }));

      if (masterSyncData.length > 0) {
        await bulkUpsertVehicles(masterSyncData as any);
      }

      await fetchItems();
    } catch (err: any) {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธญเธฑเธเน€เธ”เธ•เธเนเธญเธกเธนเธฅเธ เธฒเธฉเธตเนเธ”เน', err.message);
    } finally {
      setLoading(false);
    }
  }, [account, fetchItems, bulkUpsertVehicles]);

  /**
   * ๐—‘๏ธ เธฅเธเธฃเธฒเธขเธเธฒเธฃเนเธเธฃเธฑเธเธฃเธ–
   */
  const deleteItem = useCallback(async (id: number | string) => {
    try {
      const current = await stockReceiveApi.getById(id);
      await stockReceiveApi.delete(id);

      // โ เธฅเธเธเนเธญเธกเธนเธฅเธฃเธ–เนเธ Master Vehicle list เน€เธกเธทเนเธญเธฅเธเน€เธญเธเธชเธฒเธฃเนเธเธฃเธฑเธเธฃเธ–เนเธเธเธ–เธฒเธงเธฃ
      if (current.vehicles && current.vehicles.length > 0) {
        for (const v of current.vehicles) {
          await deleteVehicle(v.chassis_no);
        }
      }

      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('เธฅเธเธฃเธฒเธขเธเธฒเธฃเธชเธณเน€เธฃเนเธ');
    } catch (err: any) {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธฅเธเนเธ”เน', err.message);
    }
  }, [fetchItems, pagination.currentPage, pagination.pageSize, deleteVehicle]);

  return {
    items,
    allItems,
    pagination,
    loading,
    error,
    clearError,
    fetchItems,
    addItem,
    updateItem,
    updateInvoices,
    deleteItem,
    requestCancel
  };
};
