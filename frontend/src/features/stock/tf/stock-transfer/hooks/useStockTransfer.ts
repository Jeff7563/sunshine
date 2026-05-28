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
   * เธ”เธถเธเธเนเธญเธกเธนเธฅเธ—เธฑเนเธเธซเธกเธ”เธเธฒเธ API
   */
  const fetchItems = useCallback(async (status?: TransferStatus) => {
    setLoading(true);
    try {
      const data = await stockTransferApi.getAll(status);
      // MOCK DATA: ถ้า API โหลดมาแล้วว่าง ให้ใช้ Mock
      if (data.length === 0) {
        throw new Error('Force mock');
      }
      setItems(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch transfers');
      // Fallback: เธฅเธญเธเธ”เธถเธเธเธฒเธ localStorage เธ–เนเธฒ API เธเธฑเธ (เธเนเธงเธ Dev)
      const saved = localStorage.getItem('sunshine_stock_transfers_v3');
      const finalItems = saved ? JSON.parse(saved) : [];
      setItems(finalItems);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  /**
   * เธเธฑเธเธ—เธถเธเธฃเธฒเธขเธเธฒเธฃเนเธซเธกเน
   */
  const addItem = useCallback(async (data: Partial<StockTransferItem>, type: TransferType = 'branch') => {
    const docStatus: TransferStatus = type === 'warehouse' ? 'completed' : 'pending';
    const vehicleStatus = type === 'warehouse' ? 'Y' : 'เธฃเธญเนเธญเธเธขเนเธฒเธข';

    const payload = {
      ...data,
      id: Date.now(),
      transfer_type: type,
      status: docStatus,
      vehicles: (data.vehicles || []).map(v => ({ ...v, transfer_status: vehicleStatus }))
    };

    // ๐”— Sync with Master Vehicle if it's a direct warehouse move
    if (type === 'warehouse' && data.vehicles) {
      data.vehicles.forEach(v => {
        updateStockStatus(v.chassis_no, 'เธเธฃเนเธญเธกเธเธฒเธข', undefined, { id: Number(data.receiving_branch_id), name: data.receiving_branch_name || '' });
      });
    }

    try {
      const newItem = await stockTransferApi.create(payload);
      setItems((prev) => [...prev, newItem]);
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v3') || '[]');
      localStorage.setItem('sunshine_stock_transfers_v3', JSON.stringify([...current, newItem]));
      return newItem;
    } catch (err: any) {
      // Fallback to local state if API fails
      console.warn('API Failed, using mock local storage', err.message);
      setItems((prev) => [...prev, payload as StockTransferItem]);
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v3') || '[]');
      localStorage.setItem('sunshine_stock_transfers_v3', JSON.stringify([...current, payload]));
      return payload as StockTransferItem;
    }
  }, [updateStockStatus]);

  /**
   * เธญเธฑเธเน€เธ”เธ•เธฃเธฒเธขเธเธฒเธฃ (เธ—เธฑเนเธงเนเธ)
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
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v3') || '[]');
      const updatedList = current.map((i: any) => i.id === id ? updatedItem : i);
      localStorage.setItem('sunshine_stock_transfers_v3', JSON.stringify(updatedList));
      return updatedItem;
    } catch (err: any) {
      console.warn('API Failed, using mock local storage', err.message);
      
      let finalData = { ...data };
      const currentItems = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v3') || '[]');
      const currentItem = currentItems.find((i: any) => i.id === id);
      
      if (finalData.status === 'cancelled' && currentItem && currentItem.vehicles) {
        finalData.vehicles = currentItem.vehicles.map((v: any) => ({ ...v, transfer_status: 'PS' }));
      }

      let updatedMock: StockTransferItem | undefined;
      setItems((prev) => prev.map((item) => {
        if (item.id === id) {
          updatedMock = { ...item, ...finalData };
          return updatedMock;
        }
        return item;
      }));
      const updatedList = currentItems.map((i: any) => i.id === id ? { ...i, ...finalData } : i);
      localStorage.setItem('sunshine_stock_transfers_v3', JSON.stringify(updatedList));
      if (!updatedMock) throw new Error('Item not found in mock state');
      return updatedMock;
    }
  }, []);

  /**
   * เธขเธทเธเธขเธฑเธเธเธฒเธฃเธญเธเธธเธกเธฑเธ•เธด (Approval)
   */
  const approveItem = useCallback(async (id: number, approvedBy: string, vehicles: TransferVehicle[]) => {
    const updatedVehicles = vehicles.map(v => {
      if (v.approved_status === 'Rejected') {
        return { ...v, transfer_status: 'PS' }; // เธเธฅเธฑเธเนเธเธเธฃเนเธญเธกเธเธฒเธข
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
      console.warn('API Failed, using mock local storage for approve', err.message);
      
      setItems((prev) => prev.map((item) => {
        if (item.id === id) {
          return { ...item, ...approvalData };
        }
        return item;
      }));

      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v3') || '[]');
      const updatedList = current.map((i: any) => i.id === id ? { ...i, ...approvalData } : i);
      localStorage.setItem('sunshine_stock_transfers_v3', JSON.stringify(updatedList));

      return { success: true };
    }
  }, [fetchItems]);

  /**
   * เธขเธทเธเธขเธฑเธเธเธฒเธฃเธฃเธฑเธเธฃเธ– (Receiving)
   */
  const receiveItem = useCallback(async (id: number, receiverId: string, receiveDate: string) => {
    const receiveData = {
      receiver_staff_id: receiverId,
      receive_date: receiveDate,
      status: 'completed' as TransferStatus
    };

    try {
      const result = await stockTransferApi.receive(id, { receiver_staff_id: receiverId, receive_date: receiveDate });
      
      // ๐”— Sync with Master Vehicle on success
      const currentItem = items.find(i => i.id === id);
      if (currentItem && currentItem.vehicles) {
        currentItem.vehicles.forEach(v => {
          updateStockStatus(v.chassis_no, 'เธเธฃเนเธญเธกเธเธฒเธข', 
            { id: Number(currentItem.receiving_branch_id), name: currentItem.receiving_branch_name || '' },
            { id: Number(currentItem.to_warehouse_id), name: currentItem.to_warehouse_name || '' }
          );
        });
      }

      await fetchItems();
      return result;
    } catch (err: any) {
      console.warn('API Failed, using mock local storage for receive', err.message);

      setItems((prev) => prev.map((item) => {
        if (item.id === id) {
          const updatedVehicles = (item.vehicles || []).map(v => ({ ...v, transfer_status: 'Y' }));
          
          // ๐”— Sync with Master Vehicle in Fallback mode
          updatedVehicles.forEach(v => {
            updateStockStatus(v.chassis_no, 'เธเธฃเนเธญเธกเธเธฒเธข', 
              { id: Number(item.receiving_branch_id), name: item.receiving_branch_name || '' },
              { id: Number(item.to_warehouse_id), name: item.to_warehouse_name || '' }
            );
          });

          return { ...item, ...receiveData, vehicles: updatedVehicles };
        }
        return item;
      }));

      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v3') || '[]');
      const updatedList = current.map((i: any) => {
        if (i.id === id) {
          const updatedVehicles = (i.vehicles || []).map((v: any) => ({ ...v, transfer_status: 'Y' }));
          return { ...i, ...receiveData, vehicles: updatedVehicles };
        }
        return i;
      });
      localStorage.setItem('sunshine_stock_transfers_v3', JSON.stringify(updatedList));

      return { success: true };
    }
  }, [fetchItems, items, updateStockStatus]);

  /**
   * เธฅเธเธฃเธฒเธขเธเธฒเธฃ
   */
  const deleteItem = useCallback(async (id: number) => {
    try {
      await stockTransferApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v3') || '[]');
      localStorage.setItem('sunshine_stock_transfers_v3', JSON.stringify(current.filter((i: any) => i.id !== id)));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);
  
  const clearAll = useCallback(() => {
    localStorage.removeItem('sunshine_stock_transfers_v3');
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
