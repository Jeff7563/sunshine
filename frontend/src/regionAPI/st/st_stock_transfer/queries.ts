import { useState, useCallback, useEffect } from 'react';
import { stStockTransferAPI } from './api';
import { useStStockVehicle } from '../st_stock_vehicle/queries';
import type { StockTransferItem, TransferVehicle, TransferType, TransferStatus } from './types';

export const useStStockTransfer = () => {
  const { updateStockStatus } = useStStockVehicle();
  const [items, setItems] = useState<StockTransferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async (status?: TransferStatus) => {
    setLoading(true);

    try {
      const data = await stStockTransferAPI.getAll(status);
      setItems(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch stock transfers:', err);
      setItems([]);
      setError(err?.message || 'ไม่สามารถโหลดข้อมูลการโอนย้ายได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const addItem = useCallback(async (data: Partial<StockTransferItem>, type: TransferType = 'branch') => {
    const docStatus: TransferStatus = type === 'warehouse' ? 'completed' : 'pending';
    const vehicleStatus = type === 'warehouse' ? 'Y' : 'รอโอนย้าย';

    const payload = {
      ...data,
      id: Date.now(),
      transfer_type: type,
      status: docStatus,
      vehicles: (data.vehicles || []).map(v => ({ ...v, transfer_status: vehicleStatus })),
    };

    if (type === 'warehouse' && data.vehicles) {
      data.vehicles.forEach(v => {
        updateStockStatus(v.chassis_no, 'พร้อมขาย', undefined, { id: Number(data.to_branch_id), name: data.to_branch_name || '' });
      });
    }

    try {
      const newItem = await stStockTransferAPI.create(payload);
      setItems((prev) => [...prev, newItem]);
      return newItem;
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  }, [updateStockStatus]);

  const updateItem = useCallback(async (id: number, data: Partial<StockTransferItem>) => {
    try {
      const finalData = { ...data };
      if (finalData.status === 'cancelled') {
        const currentItem = items.find(i => i.id === id);
        if (currentItem && currentItem.vehicles) {
          finalData.vehicles = currentItem.vehicles.map(v => ({ ...v, transfer_status: 'PS' }));
        }
      }

      const updatedItem = await stStockTransferAPI.update(id, finalData);
      setItems((prev) => prev.map((item) => (item.id === id ? updatedItem : item)));
      return updatedItem;
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  }, [items]);

  const approveItem = useCallback(async (id: number, approvedBy: string, vehicles: TransferVehicle[]) => {
    const updatedVehicles = vehicles.map(v => {
      if (v.approved_status === 'Rejected') {
        return { ...v, transfer_status: 'PS' };
      }
      return v;
    });

    try {
      const result = await stStockTransferAPI.approve(id, { approved_by: approvedBy, vehicles: updatedVehicles });
      await fetchItems();
      return result;
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  }, [fetchItems]);

  const receiveItem = useCallback(async (id: number, receiverId: string, receiveDate: string) => {
    try {
      const result = await stStockTransferAPI.receive(id, { receiver_staff_id: receiverId, receive_date: receiveDate });

      const currentItem = items.find(i => i.id === id);
      if (currentItem && currentItem.vehicles) {
        currentItem.vehicles.forEach(v => {
          updateStockStatus(v.chassis_no, 'พร้อมขาย',
            { id: Number(currentItem.to_branch_id) || 0, name: currentItem.to_branch_name || '' },
            { id: Number(currentItem.to_warehouse_id) || 0, name: currentItem.to_warehouse_name || '' },
          );
        });
      }

      await fetchItems();
      return result;
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  }, [fetchItems, items, updateStockStatus]);

  const deleteItem = useCallback(async (id: number) => {
    try {
      await stStockTransferAPI.delete(id);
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
    clearAll,
  };
};

/** @deprecated Use useStStockTransfer */
export const useStockTransfer = useStStockTransfer;
