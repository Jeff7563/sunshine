import { useState, useCallback, useEffect } from 'react';
import { stockTransferApi } from '../services/transferApi';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { createAuditEntry } from '@/features/stock/utils/auditLogger';
import type { StockTransferItem, TransferVehicle, TransferType, TransferStatus } from '../types';

/**
 * ๐ฃ USE STOCK TRANSFER HOOK
 * Hook เธซเธฅเธฑเธเนเธเธเธฒเธฃเธเธฑเธ”เธเธฒเธฃเธเนเธญเธกเธนเธฅเธเธฒเธฃเนเธญเธเธขเนเธฒเธขเธฃเธ–เธกเธญเน€เธ•เธญเธฃเนเนเธเธเน
 */
export const useStockTransfer = () => {
  const { updateStockStatus } = useVehicleMaster();
  const [items, setItems] = useState<StockTransferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * เธ”เธถเธ‡เธ‚เน‰เธญเธกเธนเธฅเธ—เธฑเน‰เธ‡เธซเธกเธ”เธˆเธฒเธ  API
   */
  const fetchItems = useCallback(async (status?: TransferStatus) => {
    setLoading(true);
    try {
      const data = await stockTransferApi.getAll(status);
      setItems(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch transfers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  /**
   * เธšเธฑเธ™เธ—เธถเธ เธฃเธฒเธขเธ เธฒเธฃเนƒเธซเธกเนˆ
   */
  const addItem = useCallback(async (data: Partial<StockTransferItem>, type: TransferType = 'branch') => {
    const docStatus: TransferStatus = type === 'warehouse' ? 'completed' : 'pending';
    const vehicleStatus = type === 'warehouse' ? 'Y' : 'เธฃเธญเน‚เธญเธ™เธขเน‰เธฒเธข';

    const payload = {
      ...data,
      id: Date.now(),
      transfer_type: type,
      status: docStatus,
      vehicles: (data.vehicles || []).map(v => ({ ...v, transfer_status: vehicleStatus }))
    };

    // ๐Ÿ”— Sync with Master Vehicle if it's a direct warehouse move
    if (type === 'warehouse' && data.vehicles) {
      data.vehicles.forEach(v => {
        updateStockStatus(v.chassis_no, 'เธžเธฃเน‰เธญเธกเธ‚เธฒเธข', undefined, { id: Number(data.receiving_branch_id), name: data.receiving_branch_name || '' });
      });
    }

    try {
      const newItem = await stockTransferApi.create(payload);
      setItems((prev) => [...prev, newItem]);
      return newItem;
    } catch (err: any) {
      throw err;
    }
  }, [updateStockStatus]);

  /**
   * เธญเธฑเธ›เน€เธ”เธ•เธฃเธฒเธขเธ เธฒเธฃ (เธ—เธฑเนˆเธงเน„เธ›)
   */
  const updateItem = useCallback(async (id: number, data: Partial<StockTransferItem>) => {
    try {
      let finalData = { ...data };
      if (finalData.status === 'cancelled') {
        const currentItem = items.find(i => i.id === id);
        if (currentItem && currentItem.vehicles) {
          finalData.vehicles = currentItem.vehicles.map(v => ({ ...v, transfer_status: 'PS' }));
        }
      }

      const updatedItem = await stockTransferApi.update(id, finalData);
      setItems((prev) => prev.map((item) => (item.id === id ? updatedItem : item)));
      return updatedItem;
    } catch (err: any) {
      throw err;
    }
  }, []);

  /**
   * เธขเธทเธ™เธขเธฑเธ™เธ เธฒเธฃเธญเธ™เธธเธกเธฑเธ•เธด (Approval)
   */
  const approveItem = useCallback(async (id: number, approvedBy: string, vehicles: TransferVehicle[]) => {
    const updatedVehicles = vehicles.map(v => {
      if (v.approved_status === 'Rejected') {
        return { ...v, transfer_status: 'PS' }; // เธ เธฅเธฑเธšเน„เธ›เธžเธฃเน‰เธญเธกเธ‚เธฒเธข
      }
      return v;
    });

    const allRejected = vehicles.every(v => v.approved_status === 'Rejected');
    const docStatus: TransferStatus = allRejected ? 'cancelled' : 'approved';

    const approvalData = {
      approved_by: approvedBy,
      approved_date: new Date().toISOString(),
      status: docStatus,
      vehicles: updatedVehicles
    };

    try {
      const result = await stockTransferApi.approve(id, { approved_by: approvedBy, vehicles: updatedVehicles });
      await fetchItems();
      return result;
    } catch (err: any) {
      throw err;
    }
  }, [fetchItems]);

  /**
   * เธขเธทเธ™เธขเธฑเธ™เธ เธฒเธฃเธฃเธฑเธšเธฃเธ– (Receiving)
   */
  const receiveItem = useCallback(async (id: number, receiverId: string, receiveDate: string) => {
    const receiveData = {
      receiver_staff_id: receiverId,
      receive_date: receiveDate,
      status: 'completed' as TransferStatus
    };

    try {
      const result = await stockTransferApi.receive(id, { receiver_staff_id: receiverId, receive_date: receiveDate });
      
      // ๐Ÿ”— Sync with Master Vehicle on success
      const currentItem = items.find(i => i.id === id);
      if (currentItem && currentItem.vehicles) {
        currentItem.vehicles.forEach(v => {
          updateStockStatus(v.chassis_no, 'เธžเธฃเน‰เธญเธกเธ‚เธฒเธข', 
            { id: Number(currentItem.receiving_branch_id), name: currentItem.receiving_branch_name || '' },
            { id: Number(currentItem.to_warehouse_id), name: currentItem.to_warehouse_name || '' }
          );
        });
      }

      await fetchItems();
      return result;
    } catch (err: any) {
      throw err;
    }
  }, [fetchItems, items, updateStockStatus]);

  /**
   * เธฅเธšเธฃเธฒเธขเธ เธฒเธฃ
   */
  const deleteItem = useCallback(async (id: number) => {
    try {
      await stockTransferApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);
  
  const clearAll = useCallback(() => {
    setItems([]);
  }, []);

  return { 
    items, 
    loading, 
    error, 
    fetchItems, 
    addItem, 
    updateItem, 
    approveItem, 
    receiveItem, 
    deleteItem,
    clearAll
  };
};
