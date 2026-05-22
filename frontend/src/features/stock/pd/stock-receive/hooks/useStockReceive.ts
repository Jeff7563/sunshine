import { useState, useCallback } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData } from '../types';
import { stockReceiveApi } from '../services/receiveApi';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { Alert } from '@/utils/sweetalert';
import { createAuditEntry } from '@/features/stock/utils/auditLogger';

/**
 * 🎣 USE STOCK RECEIVE HOOK
 * จัดการข้อมูลการรับรถเข้าสต็อก เชื่อมต่อกับ API Service
 * พร้อมระบบบันทึก Audit Logging เพื่อความปลอดภัย (Phase 9)
 */
export const useStockReceive = () => {
  const { account } = useAuth()!;
  
  // 📑 Main State
  const [items, setItems] = useState<StockReceiveItem[]>([]);
  const [allItems, setAllItems] = useState<StockReceiveItem[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize: 10
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { bulkUpsertVehicles, deleteVehicle } = useVehicleMaster(); // 🚀 ใช้ระบบบันทึกและลบข้อมูลรถใน Master
  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'แอดมินระบบ';

  /**
   * 📡 Fetch Items จาก API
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

      // ✂️ Simulate Pagination
      const startIndex = (page - 1) * limit;
      const paginatedData = filtered.slice(startIndex, startIndex + limit);

      setItems(paginatedData);
      setPagination({
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
        currentPage: page,
        pageSize: limit
      });
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถโหลดข้อมูลได้');
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลใบรับรถได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  /**
   * ➕ บันทึกรายการรับรถใหม่
   */
  const addItem = useCallback(async (data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    setLoading(true);
    try {
      const payload = { ...data, vehicles: vehicleList };
      const newItem = await stockReceiveApi.create(payload);

      // 🛡️ SECURITY: บันทึก Audit Log เมื่อมีการรับรถใหม่เข้าสต็อก
      createAuditEntry({
        action_type: 'CREATE',
        module_name: 'stock-receive',
        ref_no: data.receive_id,
        performed_by: userName,
        reason: `รับรถเข้าสต็อกใหม่จากผู้ขาย รหัสใบรับ: ${data.receive_id} จำนวน ${vehicleList.length} รายการ`,
      });

      // 🔗 Sync with Master Vehicle (Bulk Upsert for stability and performance)
      const masterVehicles = newItem.vehicles.map(v => ({
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand_name: v.brand,
        model_name: v.model_desc,
        sub_model: v.sub_model,
        color_name: v.color,
        engine_size: Number(v.engine_size),
        manufacture_year: v.manufacture_year,
        license_plate: v.license_plate,
        condition: v.condition, 
        type_code: v.type_code,
        branch_id: data.branch_id,
        warehouse_id: data.warehouse_id,
        stock_status: data.status === 'received' ? 'พร้อมขาย' : 'In Stock',
        receive_id: data.receive_id,
        receive_date: data.receive_date,
        sale_price_vat: v.sale_price_vat,
        created_by: userName,
      }));

      await bulkUpsertVehicles(masterVehicles as any);

      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('บันทึกการรับรถสำเร็จ');
      return newItem;
    } catch (err: any) {
      Alert.error('ไม่สามารถบันทึกได้', err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchItems, pagination.currentPage, pagination.pageSize, bulkUpsertVehicles, userName]);

  /**
   * 📝 อัปเดตข้อมูลใบรับรถ
   */
  const updateItem = useCallback(async (id: number | string, data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    setLoading(true);
    try {
      const payload = { ...data, vehicles: vehicleList };
      const updated = await stockReceiveApi.update(id, payload);

      // 🛡️ SECURITY: บันทึก Audit Log เมื่อมีการแก้ไขข้อมูลใบรับรถ
      createAuditEntry({
        action_type: 'UPDATE',
        module_name: 'stock-receive',
        ref_no: data.receive_id,
        performed_by: userName,
        reason: `แก้ไขข้อมูลใบรับรถ เลขที่: ${data.receive_id}`,
      });
      
      // 🔗 Sync with Master Vehicle (Bulk Upsert for stability and performance)
      const masterVehicles = updated.vehicles.map(v => ({
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand_name: v.brand,
        model_name: v.model_desc,
        sub_model: v.sub_model,
        color_name: v.color,
        engine_size: Number(v.engine_size),
        manufacture_year: v.manufacture_year,
        license_plate: v.license_plate,
        condition: v.condition, 
        type_code: v.type_code,
        branch_id: data.branch_id,
        warehouse_id: data.warehouse_id,
        stock_status: data.status === 'received' ? 'พร้อมขาย' : 'In Stock',
        receive_id: data.receive_id,
        receive_date: data.receive_date,
        sale_price_vat: v.sale_price_vat,
      }));

      await bulkUpsertVehicles(masterVehicles as any);

      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('แก้ไขข้อมูลสำเร็จ');
      return updated;
    } catch (err: any) {
      Alert.error('ไม่สามารถอัปเดตได้', err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchItems, pagination.currentPage, pagination.pageSize, bulkUpsertVehicles, userName]);

  /**
   * 🚫 ยกเลิกใบรับรถ
   */
  const requestCancel = useCallback(async (id: number | string, reason: string) => {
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

      // ❌ ลบข้อมูลรถใน Master Vehicle list เพื่อคืนเลขตัวถัง/เลขเครื่องกลับเข้าระบบให้สามารถนำมาใช้งานใหม่ได้
      if (current.vehicles && current.vehicles.length > 0) {
        for (const v of current.vehicles) {
          await deleteVehicle(v.chassis_no);
        }
      }

      // 🛡️ SECURITY: บันทึก Audit Log เมื่อมีการยกเลิกใบรับรถ
      createAuditEntry({
        action_type: 'CANCEL',
        module_name: 'stock-receive',
        ref_no: String(id),
        performed_by: userName,
        reason: `ยกเลิกใบรับรถ เนื่องจาก: ${reason}`,
      });

      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('ยกเลิกเอกสารเรียบร้อย');
    } catch (err: any) {
      Alert.error('ไม่สามารถยกเลิกได้', err.message);
    } finally {
      setLoading(false);
    }
  }, [account, fetchItems, pagination.currentPage, pagination.pageSize, userName, deleteVehicle]);

  /**
   * 🧾 อัปเดตข้อมูลใบกำกับภาษีรถ
   */
  const updateInvoices = useCallback(async (receiveId: string, vehiclesWithInvoices: any[]) => {
    setLoading(true);
    try {
      const current = await stockReceiveApi.getById(receiveId);
      
      // 1. อัปเดตข้อมูลรถรายคัน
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

      // 2. 🛡️ อัปเดต "หัวบิล" (Header) ด้วยเลขใบกำกับล่าสุดเสมอ เพื่อให้สอดคล้องกัน
      const sampleUpdate = vehiclesWithInvoices.find(uv => uv.invoice_no);
      const updatedHeader = {
        ...current,
        invoice_no: sampleUpdate?.invoice_no || current.invoice_no || '',
        invoice_date: sampleUpdate?.invoice_date || current.invoice_date || '',
        invoice_issuer_name: sampleUpdate?.invoice_issuer_name || current.invoice_issuer_name || '',
        vehicles: updatedVehicles
      };

      await stockReceiveApi.update(receiveId, updatedHeader as any);

      // 3. 🚀 🔑 สำคัญ: ซิงค์ข้อมูลเข้า Master Vehicle เพื่อให้โมดูลอื่น (เช่น ต้นทุน) เห็นข้อมูลด้วย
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
      Alert.error('ไม่สามารถอัปเดตข้อมูลภาษีได้', err.message);
    } finally {
      setLoading(false);
    }
  }, [account, fetchItems, bulkUpsertVehicles]);

  /**
   * 🗑️ ลบรายการใบรับรถ
   */
  const deleteItem = useCallback(async (id: number | string) => {
    try {
      const current = await stockReceiveApi.getById(id);
      await stockReceiveApi.delete(id);

      // ❌ ลบข้อมูลรถใน Master Vehicle list เมื่อลบเอกสารใบรับรถแบบถาวร
      if (current.vehicles && current.vehicles.length > 0) {
        for (const v of current.vehicles) {
          await deleteVehicle(v.chassis_no);
        }
      }

      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('ลบรายการสำเร็จ');
    } catch (err: any) {
      Alert.error('ไม่สามารถลบได้', err.message);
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
