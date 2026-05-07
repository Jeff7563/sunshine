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
      const saved = localStorage.getItem('sunshine_stock_transfers');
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
    try {
      const payload = { ...data, transfer_type: type, status: 'pending' as TransferStatus };
      const newItem = await stockTransferApi.create(payload);
      setItems((prev) => [...prev, newItem]);
      
      // Update local storage for safety during dev
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers') || '[]');
      localStorage.setItem('sunshine_stock_transfers', JSON.stringify([...current, newItem]));
      
      return newItem;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  /**
   * อัปเดตรายการ (ทั่วไป)
   */
  const updateItem = useCallback(async (id: number, data: Partial<StockTransferItem>) => {
    try {
      const updatedItem = await stockTransferApi.update(id, data);
      setItems((prev) => prev.map((item) => (item.id === id ? updatedItem : item)));
      
      // Update local storage
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers') || '[]');
      const updatedList = current.map((i: any) => i.id === id ? updatedItem : i);
      localStorage.setItem('sunshine_stock_transfers', JSON.stringify(updatedList));
      
      return updatedItem;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  /**
   * ยืนยันการอนุมัติ (Approval)
   */
  const approveItem = useCallback(async (id: number, approvedBy: string, vehicles: TransferVehicle[]) => {
    try {
      const result = await stockTransferApi.approve(id, { approved_by: approvedBy, vehicles });
      await fetchItems(); // Refresh data
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, [fetchItems]);

  /**
   * ยืนยันการรับรถ (Receiving)
   */
  const receiveItem = useCallback(async (id: number, receiverId: string, receiveDate: string) => {
    try {
      const result = await stockTransferApi.receive(id, { receiver_staff_id: receiverId, receive_date: receiveDate });
      await fetchItems(); // Refresh data
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, [fetchItems]);

  /**
   * ลบรายการ
   */
  const deleteItem = useCallback(async (id: number) => {
    try {
      await stockTransferApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      
      const current = JSON.parse(localStorage.getItem('sunshine_stock_transfers') || '[]');
      localStorage.setItem('sunshine_stock_transfers', JSON.stringify(current.filter((i: any) => i.id !== id)));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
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
    deleteItem 
  };
};
