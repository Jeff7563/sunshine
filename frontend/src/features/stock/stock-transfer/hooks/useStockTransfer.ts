import { useState, useCallback, useEffect } from 'react';
import { stockTransferApi } from '../services/transferApi';
import type { StockTransferItem, TransferVehicle, TransferType, TransferStatus } from '../types';

/**
 * 🎣 USE STOCK TRANSFER HOOK
 * Hook หลักในการจัดการข้อมูลการโอนย้ายรถมอเตอร์ไซค์
 */
export const useStockTransfer = () => {
  const [items, setItems] = useState<StockTransferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * ดึงข้อมูลทั้งหมดจาก API
   */
  const fetchItems = useCallback(async (status?: TransferStatus) => {
    setLoading(true);
    try {
      const data = await stockTransferApi.getAll(status);
      setItems(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch transfers');
      // Fallback: ลองดึงจาก localStorage ถ้า API พัง (ช่วง Dev)
      const saved = localStorage.getItem('sunshine_stock_transfers_v2');
      if (saved) setItems(JSON.parse(saved));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  /**
   * บันทึกรายการใหม่
   */
  const addItem = useCallback(async (data: Partial<StockTransferItem>, type: TransferType = 'branch') => {
    const docStatus: TransferStatus = type === 'warehouse' ? 'completed' : 'pending';
    const vehicleStatus = type === 'warehouse' ? 'Y' : 'รอโอนย้าย';

    const payload = {
      ...data,
      id: Date.now(), // Fake ID for mock
      transfer_type: type,
      status: docStatus,
      vehicles: (data.vehicles || []).map(v => ({ ...v, transfer_status: vehicleStatus }))
    };

    try {
      const newItem = await stockTransferApi.create(payload);
      setItems((prev) => [...prev, newItem]);
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v2') || '[]');
      localStorage.setItem('sunshine_stock_transfers_v2', JSON.stringify([...current, newItem]));
      return newItem;
    } catch (err: any) {
      // Fallback to local state if API fails
      console.warn('API Failed, using mock local storage', err.message);
      setItems((prev) => [...prev, payload as StockTransferItem]);
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v2') || '[]');
      localStorage.setItem('sunshine_stock_transfers_v2', JSON.stringify([...current, payload]));
      return payload as StockTransferItem;
    }
  }, []);

  /**
   * อัปเดตรายการ (ทั่วไป)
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
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v2') || '[]');
      const updatedList = current.map((i: any) => i.id === id ? updatedItem : i);
      localStorage.setItem('sunshine_stock_transfers_v2', JSON.stringify(updatedList));
      return updatedItem;
    } catch (err: any) {
      console.warn('API Failed, using mock local storage', err.message);
      
      let finalData = { ...data };
      const currentItems = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v2') || '[]');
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
      localStorage.setItem('sunshine_stock_transfers_v2', JSON.stringify(updatedList));
      if (!updatedMock) throw new Error('Item not found in mock state');
      return updatedMock;
    }
  }, []);

  /**
   * ยืนยันการอนุมัติ (Approval)
   */
  const approveItem = useCallback(async (id: number, approvedBy: string, vehicles: TransferVehicle[]) => {
    const updatedVehicles = vehicles.map(v => {
      if (v.approved_status === 'Rejected') {
        return { ...v, transfer_status: 'PS' }; // กลับไปพร้อมขาย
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

      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v2') || '[]');
      const updatedList = current.map((i: any) => i.id === id ? { ...i, ...approvalData } : i);
      localStorage.setItem('sunshine_stock_transfers_v2', JSON.stringify(updatedList));

      return { success: true };
    }
  }, [fetchItems]);

  /**
   * ยืนยันการรับรถ (Receiving)
   */
  const receiveItem = useCallback(async (id: number, receiverId: string, receiveDate: string) => {
    const receiveData = {
      receiver_staff_id: receiverId,
      receive_date: receiveDate,
      status: 'completed' as TransferStatus
    };

    try {
      const result = await stockTransferApi.receive(id, { receiver_staff_id: receiverId, receive_date: receiveDate });
      await fetchItems();
      return result;
    } catch (err: any) {
      console.warn('API Failed, using mock local storage for receive', err.message);

      setItems((prev) => prev.map((item) => {
        if (item.id === id) {
          const updatedVehicles = (item.vehicles || []).map(v => ({ ...v, transfer_status: 'Y' }));
          return { ...item, ...receiveData, vehicles: updatedVehicles };
        }
        return item;
      }));

      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v2') || '[]');
      const updatedList = current.map((i: any) => {
        if (i.id === id) {
          const updatedVehicles = (i.vehicles || []).map((v: any) => ({ ...v, transfer_status: 'Y' }));
          return { ...i, ...receiveData, vehicles: updatedVehicles };
        }
        return i;
      });
      localStorage.setItem('sunshine_stock_transfers_v2', JSON.stringify(updatedList));

      return { success: true };
    }
  }, [fetchItems]);

  /**
   * ลบรายการ
   */
  const deleteItem = useCallback(async (id: number) => {
    try {
      await stockTransferApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers_v2') || '[]');
      localStorage.setItem('sunshine_stock_transfers_v2', JSON.stringify(current.filter((i: any) => i.id !== id)));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);
  
  const clearAll = useCallback(() => {
    localStorage.removeItem('sunshine_stock_transfers_v2');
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
