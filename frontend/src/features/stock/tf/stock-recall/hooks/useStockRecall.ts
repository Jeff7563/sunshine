import { useState, useCallback, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { RecallHistoryItem } from '../types';
import { stockRecallApi } from '../services/recallApi';
import { createAuditEntry } from '../../../utils/auditLogger';

/**
 * 🎣 USE STOCK RECALL HOOK
 * Hook สำหรับจัดการข้อมูลการเรียกเก็บรถเข้า HQ (Recall) เชื่อมต่อผ่าน API Service
 */
export const useStockRecall = () => {
  const [items, setItems] = useState<RecallHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ดึงข้อมูล User จาก Auth มาใช้ทำ Audit Log
  const auth = useAuth();
  const { account } = auth || {};
  const currentUserName = account ? `${account.acc_fname} ${account.acc_lname}` : 'System User';

  /**
   * 📡 ดึงข้อมูลจาก API
   */
  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await stockRecallApi.getAll();
      setItems(data);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setLoading(false);
    }
  }, []);

  // โหลดข้อมูลอัตโนมัติเมื่อ Mount
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const clearError = useCallback(() => setError(null), []);

  /**
   * ➕ เพิ่มรายการเรียกเก็บใหม่
   */
  const addItem = useCallback(async (item: Omit<RecallHistoryItem, 'id'>) => {
    setLoading(true);
    setError(null);
    try {
      const newItem = await stockRecallApi.create(item);
      
      // 📝 AUDIT LOG: บันทึกการสร้างรายการใหม่
      const auditLog = createAuditEntry({
        action_type: 'CREATE',
        module_name: 'stock-recall',
        ref_no: newItem.recall_no,
        performed_by: currentUserName,
        reason: 'สร้างรายการเรียกเก็บรถใหม่',
        changes: []
      });
      console.log('[AUDIT CREATE]:', auditLog);

      setItems(prev => [newItem, ...prev]);
      Alert.success('สร้างรายการเรียกคืนสำเร็จ');
      return newItem;
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถบันทึกได้');
      Alert.error('ข้อผิดพลาด', 'ไม่สามารถบันทึกรายการเรียกคืนได้');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentUserName]);

  /**
   * 📝 อัปเดตข้อมูล
   */
  const updateItem = useCallback(async (id: number | string, data: Partial<RecallHistoryItem>) => {
    setLoading(true);
    try {
      const updated = await stockRecallApi.update(id, data);

      // 📝 AUDIT LOG: บันทึกการแก้ไขข้อมูล
      const auditLog = createAuditEntry({
        action_type: 'UPDATE',
        module_name: 'stock-recall',
        ref_no: updated.recall_no,
        performed_by: currentUserName,
        reason: 'แก้ไขข้อมูลรายการเรียกเก็บรถ',
        changes: [] // ในอนาคตสามารถใช้ trackChanges() มาใส่ตรงนี้ได้
      });
      console.log('[AUDIT UPDATE]:', auditLog);

      setItems(prev => prev.map(item => item.id === id ? { ...item, ...updated } : item));
      Alert.success('แก้ไขข้อมูลสำเร็จ');
    } catch (err: any) {
      Alert.error('ไม่สามารถแก้ไขได้', err.message);
    } finally {
      setLoading(false);
    }
  }, [currentUserName]);

  /**
   * 🗑️ ลบรายการ
   */
  const deleteItem = useCallback(async (id: number | string) => {
    setLoading(true);
    try {
      await stockRecallApi.delete(id);
      setItems(prev => prev.filter(item => item.id !== id));
      Alert.success('ลบรายการสำเร็จ');
    } catch (err: any) {
      Alert.error('ไม่สามารถลบได้', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * 🚫 ยกเลิกรายการ (Cancel Request)
   */
  const requestCancel = useCallback(async (recallNo: string, reason: string, cancelledBy: string) => {
    setLoading(true);
    try {
      const target = items.find(i => i.recall_no === recallNo);
      if (!target) throw new Error('ไม่พบรายการที่ต้องการยกเลิก');

      const updated = await stockRecallApi.update(target.id, {
        status: 'cancelled',
        remark: reason,
        cancelled_by: cancelledBy,
        cancelled_date: new Date().toISOString()
      });

      // 📝 AUDIT LOG: บันทึกการยกเลิกรายการ (สำคัญมาก)
      const auditLog = createAuditEntry({
        action_type: 'CANCEL',
        module_name: 'stock-recall',
        ref_no: recallNo,
        performed_by: currentUserName,
        reason: reason,
        changes: [{ field_name: 'status', field_label: 'สถานะ', old_value: 'pending', new_value: 'cancelled' }]
      });
      console.log('[AUDIT CANCEL]:', auditLog);

      setItems(prev => prev.map(item => item.id === target.id ? { ...item, ...updated } : item));
      Alert.success('ยกเลิกรายการเรียกคืนเรียบร้อย');
    } catch (err: any) {
      Alert.error('ไม่สามารถยกเลิกได้', err.message);
    } finally {
      setLoading(false);
    }
  }, [items, currentUserName]);

  const clearHistory = useCallback(async () => {
    const result = await Alert.confirm(
      'ล้างระบบสต็อกทั้งหมด?', 
      '⚠️ ข้อมูลรถและการทำรายการทั้งหมดในระบบ (รับเข้า, โอนย้าย, ต้นทุน, ซ่อม, เรียกคืน) จะถูกลบออกจากระบบอย่างถาวร ยกเว้นข้อมูลคลังและสาขา'
    );
    if (result.isConfirmed) {
      setLoading(true);
      try {
        await stockRecallApi.clearAll();
        setItems([]);
        Alert.success('ล้างประวัติทั้งหมดเรียบร้อยแล้ว');
      } catch (err: any) {
        Alert.error('ไม่สามารถล้างข้อมูลได้', err.message);
      } finally {
        setLoading(false);
      }
    }
  }, []);

  return {
    items,
    loading,
    error,
    clearError,
    fetchItems,
    addItem,
    updateItem,
    deleteItem,
    requestCancel,
    clearHistory
  };
};
