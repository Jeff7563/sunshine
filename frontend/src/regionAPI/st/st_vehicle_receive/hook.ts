import { useState, useCallback } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type {
  StockReceiveItem,
  StockReceiveFormData,
  ReceiveVehicleFormData,
  ReceiveVehicleItem,
} from '@/features/stock/pd/stock-receive/types';
import { stVehicleReceiveAPI } from './api';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { Alert } from '@/utils/sweetalert';
import { createAuditEntry } from '@/features/stock/utils/auditLogger';
import type { StockStatus } from '@/features/stock/types';

export const useStockReceive = () => {
  const { account } = useAuth()!;

  // Main State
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
  const { upsertVehicle, bulkUpsertVehicles, deleteVehicle } = useVehicleMaster();
  const empId = account?.acc_user || account?.acc_id || '';
  const fullName = account?.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account?.display_name || account?.acc_user || 'User');
  const userName = account ? `[${empId}] ${fullName}` : 'แอดมินระบบ';

  /**
   * Fetch Items (Simulated Server-side Pagination & Filtering)
   */
  const fetchItems = useCallback(async (status?: string, page = 1, limit = 10) => {
    setLoading(true);
    setError(null);
    try {
      const allData = await stVehicleReceiveAPI.getAll();
      setAllItems(allData);

      let filtered = [...allData];
      if (status && status !== 'all') {
        filtered = filtered.filter(i => i.status === status);
      }

      const startIndex = (page - 1) * limit;
      const paginatedData = filtered.slice(startIndex, startIndex + limit);

      setItems(filtered);

      setPagination({
        data: paginatedData,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
        currentPage: page,
        pageSize: limit
      });
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลได้');
    } finally {
      setLoading(false);
    }
  }, []);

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

      // Sync with Master Vehicle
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
          stock_status: (data.status === 'received' ? 'พร้อมขาย' : 'In Stock') as StockStatus,
          receive_id: data.receive_id,
          receive_date: data.receive_date,
          sale_price_vat: v.sale_price_vat,
        });
      });

      const newItem = {
        ...data,
        id: Math.floor(Math.random() * 1000000), // Note: API will return the real ID
        created_by: account?.acc_user || 'system',
        created_date: now,
        vehicles,
      };

      await stVehicleReceiveAPI.create(newItem as any);

      Alert.success('บันทึกการรับรถสำเร็จ');
      await fetchItems();
      return newItem;
    } catch (err) {
      Alert.error('ไม่สามารถบันทึกได้');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [account, upsertVehicle, fetchItems]);

  const updateItem = useCallback(async (id: number, data: StockReceiveFormData, vehicleList: ReceiveVehicleFormData[]) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        vehicles: vehicleList.map((v, idx) => ({ ...v, id: (v as any).id ?? Date.now() + idx }))
      };
      await stVehicleReceiveAPI.update(id, payload as any);

      Alert.success('แก้ไขข้อมูลสำเร็จ');
      await fetchItems();
    } catch (err) {
      Alert.error('ไม่สามารถอัปเดตได้');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchItems]);

  const requestCancel = useCallback(async (id: number, reason: string) => {
    setLoading(true);
    try {
      const current = await stVehicleReceiveAPI.getById(id);
      const payload = {
        ...current,
        status: 'cancelled',
        cancel_reason: reason,
        cancelled_by: account?.acc_user || 'system',
        cancelled_date: new Date().toISOString()
      };

      await stVehicleReceiveAPI.update(id, payload as any);

      // ลบข้อมูลรถจาก Master Vehicle list เมื่อยกเลิกตัวถัง/เลขเครื่องกลับเข้าระบบให้สามารถนำมาใช้ทางใหม่ได้
      if (current.vehicles && current.vehicles.length > 0) {
        for (const v of current.vehicles) {
          await deleteVehicle(v.chassis_no);
        }
      }

      // SECURITY: บันทึก Audit Log เมื่อมีการยกเลิกใบรับรถ
      createAuditEntry({
        action_type: 'CANCEL',
        module_name: 'stock-receive',
        ref_no: String(id),
        performed_by: userName,
        reason: `ยกเลิกใบรับรถ เหตุผล: ${reason}`,
      });

      await fetchItems(undefined, pagination.currentPage, pagination.pageSize);
      Alert.success('ยกเลิกเอกสารเรียบร้อย');
    } catch (err) {
      Alert.error('ไม่สามารถยกเลิกได้');

    } finally {
      setLoading(false);
    }
  }, [account, fetchItems, pagination.currentPage, pagination.pageSize, userName, deleteVehicle]);

  /**
   * อัปเดตข้อมูลใบกำกับภาษีรถ
   */
  const updateInvoices = useCallback(async (receiveId: string, vehiclesWithInvoices: any[]) => {
    setLoading(true);
    try {
      const current = await stVehicleReceiveAPI.getById(receiveId);

      // 1. อัปเดตข้อมูลรายคัน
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

      // 2. อัปเดต "หัวบิล" (Header) ด้วยค่าตัวอย่างสุดเสมอ เพื่อให้สอดคล้องกัน
      const sampleUpdate = vehiclesWithInvoices.find(uv => uv.invoice_no);
      const updatedHeader = {
        ...current,
        invoice_no: sampleUpdate?.invoice_no || current.invoice_no || '',
        invoice_date: sampleUpdate?.invoice_date || current.invoice_date || '',
        invoice_issuer_name: sampleUpdate?.invoice_issuer_name || current.invoice_issuer_name || '',
        vehicles: updatedVehicles
      };

      await stVehicleReceiveAPI.update(receiveId, updatedHeader as any);

      // 3. ซิงก์ข้อมูลเข้า Master Vehicle เพื่อให้เห็นข้อมูลอื่น (เช่น ต้นทุน) เห็นข้อมูลด้วย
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
   * ลบรายการใบรับรถ
   */
  const deleteItem = useCallback(async (id: number | string) => {
    try {
      const current = await stVehicleReceiveAPI.getById(id);
      await stVehicleReceiveAPI.delete(id);

      // ลบข้อมูลรถใน Master Vehicle list เมื่อลบเอกสารใบรับรถนั้นทาวร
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
