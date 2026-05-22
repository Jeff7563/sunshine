import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { stockTransferApi } from '../services/transferApi';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { createAuditEntry } from '@/features/stock/utils/auditLogger';
import type { StockTransferItem, TransferVehicle, TransferType, TransferStatus } from '../types';

/**
 * 🎣 USE STOCK TRANSFER HOOK
 * Hook หลักในการจัดการข้อมูลการโอนย้ายรถมอเตอร์ไซค์
 * พร้อมระบบบันทึก Audit Logging เพื่อความปลอดภัย (Phase 9)
 */
export const useStockTransfer = () => {
  const { account } = useAuth()!;
  const { updateStockStatus } = useVehicleMaster();
  const [items, setItems] = useState<StockTransferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'แอดมินระบบ';

  /**
   * ดึงข้อมูลทั้งหมดจาก API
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
      // Fallback: ลองดึงจาก localStorage ถ้า API พัง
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
   * บันทึกรายการใหม่ (เริ่มโอน)
   */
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

    try {
      const newItem = await stockTransferApi.create(payload);

      // 🛡️ SECURITY: บันทึก Audit Log เมื่อเริ่มมีการโอนย้ายรถ
      createAuditEntry({
        action_type: 'TRANSFER_INT',
        module_name: 'stock-transfer',
        ref_no: String(newItem.id),
        performed_by: userName,
        reason: `เริ่มรายการโอนย้ายรถ (${type === 'branch' ? 'ข้ามสาขา' : 'เข้าคลัง'}) จาก ${data.from_branch_name} ไปยัง ${data.to_branch_name}`,
      });

      // 🔗 Sync with Master Vehicle if it's a direct warehouse move
      if (type === 'warehouse' && data.vehicles) {
        data.vehicles.forEach(v => {
          updateStockStatus(v.chassis_no, 'พร้อมขาย', undefined, { id: Number(data.to_branch_id), name: data.to_branch_name || '' });
        });
      }

      setItems((prev) => [...prev, newItem]);
      return newItem;
    } catch (err: any) {
      console.error('Transfer Failed', err);
      throw err;
    }
  }, [updateStockStatus, userName]);

  /**
   * ยืนยันการอนุมัติ (Approval)
   */
  const approveItem = useCallback(async (id: number, vehicles: TransferVehicle[]) => {
    const updatedVehicles = vehicles.map(v => {
      if (v.approved_status === 'Rejected') {
        return { ...v, transfer_status: 'PS' }; // กลับไปพร้อมขาย
      }
      return v;
    });

    const allRejected = vehicles.every(v => v.approved_status === 'Rejected');
    const docStatus: TransferStatus = allRejected ? 'cancelled' : 'approved';

    try {
      const result = await stockTransferApi.approve(id, { approved_by: userName, vehicles: updatedVehicles });

      // 🛡️ SECURITY: บันทึก Audit Log เมื่อมีการอนุมัติหรือปฏิเสธการโอน
      createAuditEntry({
        action_type: 'UPDATE',
        module_name: 'stock-transfer',
        ref_no: String(id),
        performed_by: userName,
        reason: `อนุมัติรายการโอนย้ายรถ เลขที่: ${id} (สถานะ: ${docStatus})`,
      });

      await fetchItems();
      return result;
    } catch (err: any) {
      console.error('Approval Failed', err);
      throw err;
    }
  }, [fetchItems, userName]);

  /**
   * อัปเดตรายการ (แก้ไขทั่วไป หรือ ยกเลิก)
   */
  const updateItem = useCallback(async (id: number, data: Partial<StockTransferItem>) => {
    try {
      let finalData = { ...data };
      const isCancelling = data.status === 'cancelled';

      // 🛡️ SECURITY: เตรียมข้อมูล Audit Log
      const auditLog = createAuditEntry({
        action_type: isCancelling ? 'CANCEL' : 'UPDATE',
        module_name: 'stock-transfer',
        ref_no: String(id),
        performed_by: userName,
        reason: isCancelling ? 'ยกเลิกรายการโอนย้ายรถ' : 'แก้ไขข้อมูลใบโอนย้าย',
      });
      console.log(`[SECURITY AUDIT]: Transfer ${isCancelling ? 'Cancelled' : 'Updated'}`, auditLog);

      if (isCancelling) {
        const currentItem = items.find(i => i.id === id);
        if (currentItem && currentItem.vehicles) {
          // ปลดล็อกรถ: เปลี่ยนสถานะกลับเป็นพร้อมขาย (PS)
          finalData.vehicles = currentItem.vehicles.map(v => ({ ...v, transfer_status: 'PS' }));
          
          // Sync with Master Vehicle: แจ้งระบบว่ารถคันนี้กลับมาพร้อมขายที่สาขาเดิม
          currentItem.vehicles.forEach(v => {
            updateStockStatus(v.chassis_no, 'พร้อมขาย', 
              { id: Number(currentItem.from_branch_id), name: currentItem.from_branch_name || '' }
            );
          });
        }
      }

      const updatedItem = await stockTransferApi.update(id, finalData);
      setItems((prev) => prev.map((item) => (item.id === id ? updatedItem : item)));
      return updatedItem;
    } catch (err: any) {
      console.error('Update Failed', err);
      throw err;
    }
  }, [items, updateStockStatus, userName]);

  /**
   * ยืนยันการรับรถ (Receiving)
   */
  const receiveItem = useCallback(async (id: number, receiverId: string, receiveDate: string) => {
    try {
      const result = await stockTransferApi.receive(id, { receiver_staff_id: receiverId, receive_date: receiveDate });
      
      // 🛡️ SECURITY: บันทึก Audit Log เมื่อมีการรับรถเข้าสาขาปลายทาง
      createAuditEntry({
        action_type: 'RECEIVE',
        module_name: 'stock-transfer',
        ref_no: String(id),
        performed_by: userName,
        reason: `รับโอนรถเข้าสาขาปลายทางเรียบร้อย เลขที่รายการ: ${id}`,
      });

      // 🔗 Sync with Master Vehicle on success
      const currentItem = items.find(i => i.id === id);
      if (currentItem && currentItem.vehicles) {
        currentItem.vehicles.forEach(v => {
          updateStockStatus(v.chassis_no, 'พร้อมขาย', 
            { id: Number(currentItem.to_branch_id), name: currentItem.to_branch_name || '' },
            { id: Number(currentItem.to_warehouse_id), name: currentItem.to_warehouse_name || '' }
          );
        });
      }

      await fetchItems();
      return result;
    } catch (err: any) {
      console.error('Receive Failed', err);
      throw err;
    }
  }, [fetchItems, items, updateStockStatus, userName]);

  /**
   * ลบรายการ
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

  /**
   * ล้างข้อมูลทั้งหมด (Dev Utility)
   */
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
