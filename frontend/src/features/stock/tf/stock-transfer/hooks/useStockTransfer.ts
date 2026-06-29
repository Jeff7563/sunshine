import { useState, useCallback, useEffect } from 'react';
import { stockTransferApi } from '../services/transferApi';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import type { StockTransferItem, TransferVehicle, TransferType, TransferStatus } from '../types';


export const useStockTransfer = () => {
  const { updateStockStatus } = useVehicleMaster();
  const [items, setItems] = useState<StockTransferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  const fetchItems = useCallback(async (status?: TransferStatus) => {
    setLoading(true);
    
    const mockData: StockTransferItem[] = [{
      id: 999,
      transfer_no: 'TR-MOCK-001',
      transfer_date: new Date().toISOString().split('T')[0],
      transfer_type: 'branch',
      status: 'pending',
      from_branch_id: 1,
      to_branch_id: 2,
      from_warehouse_id: 1,
      to_warehouse_id: 2,
      transfer_staff_id: 'STAFF_1',
      created_by: 'Mock User',
      created_date: new Date().toISOString(),
      vehicles: [
        {
          id: 1, chassis_no: 'VIN-MOCK-1111', engine_no: 'ENG-MOCK-1111',
          brand: 'YAMAHA', model_name: 'AEROX 155', model_desc: 'AEROX 155 STD',
          color: 'RED', type_code: 'AT', engine_size: '155', condition: 'รถใหม่',
          transfer_status: 'รอโอนย้าย', approved_status: 'Pending'
        },
        {
          id: 2, chassis_no: 'VIN-MOCK-2222', engine_no: 'ENG-MOCK-2222',
          brand: 'HONDA', model_name: 'PCX 160', model_desc: 'PCX 160 ABS',
          color: 'WHITE', type_code: 'AT', engine_size: '160', condition: 'รถใหม่',
          transfer_status: 'รอโอนย้าย', approved_status: 'Pending'
        }
      ]
    } as unknown as StockTransferItem];

    try {
      const data = await stockTransferApi.getAll(status);
      
      // Inject Mock Data if empty for testing Tab 2
      if (data.length === 0) {
        data.push(...mockData);
      }
      
      setItems(data);
      setError(null);
    } catch (err: any) {
      console.warn("API Failed, using mock data for testing", err);
      setItems(mockData);
      setError(null);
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
      vehicles: (data.vehicles || []).map(v => ({ ...v, transfer_status: vehicleStatus }))
    };

    //  Sync with Master Vehicle if it's a direct warehouse move
    if (type === 'warehouse' && data.vehicles) {
      data.vehicles.forEach(v => {
        updateStockStatus(v.chassis_no, 'พร้อมขาย', undefined, { id: Number(data.to_branch_id), name: data.to_branch_name || '' });
      });
    }

    try {
      const newItem = await stockTransferApi.create(payload);
      setItems((prev) => [...prev, newItem]);
      return newItem;
    } catch (err: any) { console.error(err); throw err; }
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

      const updatedItem = await stockTransferApi.update(id, finalData);
      setItems((prev) => prev.map((item) => (item.id === id ? updatedItem : item)));
      return updatedItem;
    } catch (err: any) { console.error(err); throw err; }
  }, [items]);

 
  const approveItem = useCallback(async (id: number, approvedBy: string, vehicles: TransferVehicle[]) => {
    const updatedVehicles = vehicles.map(v => {
      if (v.approved_status === 'Rejected') {
        return { ...v, transfer_status: 'PS' }; 
      }
      return v;
    });

    try {
      const result = await stockTransferApi.approve(id, { approved_by: approvedBy, vehicles: updatedVehicles });
      await fetchItems();
      return result;
    } catch (err: any) { console.error(err); throw err; }
  }, [fetchItems]);

 
  const receiveItem = useCallback(async (id: number, receiverId: string, receiveDate: string) => {
    try {
      const result = await stockTransferApi.receive(id, { receiver_staff_id: receiverId, receive_date: receiveDate });
      
      // 🔗 Sync with Master Vehicle on success
      const currentItem = items.find(i => i.id === id);
      if (currentItem && currentItem.vehicles) {
        currentItem.vehicles.forEach(v => {
          updateStockStatus(v.chassis_no, 'พร้อมขาย', 
            { id: Number(currentItem.to_branch_id) || 0, name: currentItem.to_branch_name || '' },
            { id: Number(currentItem.to_warehouse_id) || 0, name: currentItem.to_warehouse_name || '' }
          );
        });
      }

      await fetchItems();
      return result;
    } catch (err: any) { console.error(err); throw err; }
  }, [fetchItems, items, updateStockStatus]);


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

