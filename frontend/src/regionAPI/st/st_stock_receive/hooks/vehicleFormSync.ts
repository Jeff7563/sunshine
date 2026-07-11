import { useEffect, useRef } from 'react';
import type {
  StockReceiveFormData,
  ReceiveVehicleFormData,
  ReceiveVehicleItem,
} from '@/regionAPI/st/st_stock_receive/types';

interface Warehouse {
  id: number;
  warehouse_code?: string;
  warehouse_name?: string;
}

interface VehicleFormSyncProps {
  formData: StockReceiveFormData;
  vehicleForm: ReceiveVehicleFormData;
  setVehicleForm: React.Dispatch<React.SetStateAction<ReceiveVehicleFormData>>;
  vehicleList: ReceiveVehicleItem[];
  setVehicleList: React.Dispatch<React.SetStateAction<ReceiveVehicleItem[]>>;
  editingVehicleId: number | null;
  isFormOpen: boolean;
  warehouses: Warehouse[];
}

/** Header ↔ vehicle row sync effects — used by ReceiveFormContainer only */
export function useVehicleFormSync({
  formData,
  vehicleForm,
  setVehicleForm,
  vehicleList,
  setVehicleList,
  editingVehicleId,
  isFormOpen,
  warehouses,
}: VehicleFormSyncProps) {
  const lastSyncedHeaderRef = useRef({
    invoice_no: undefined as string | undefined,
    invoice_date: undefined as string | undefined,
    invoice_issuer_name: undefined as string | undefined,
  });

  useEffect(() => {
    if (!isFormOpen) {
      lastSyncedHeaderRef.current = {
        invoice_no: undefined,
        invoice_date: undefined,
        invoice_issuer_name: undefined,
      };
    }
  }, [isFormOpen]);

  useEffect(() => {
    const invNo = (formData.invoice_no || '').trim();
    const invDate = formData.invoice_date || '';
    const invIssuer = formData.invoice_issuer_name || '';

    if (lastSyncedHeaderRef.current.invoice_no === undefined) {
      lastSyncedHeaderRef.current = {
        invoice_no: invNo,
        invoice_date: invDate,
        invoice_issuer_name: invIssuer,
      };
      return;
    }

    const hasHeaderChanged =
      lastSyncedHeaderRef.current.invoice_no !== invNo ||
      lastSyncedHeaderRef.current.invoice_date !== invDate ||
      lastSyncedHeaderRef.current.invoice_issuer_name !== invIssuer;

    if (hasHeaderChanged) {
      if (vehicleList.length > 0 && !editingVehicleId) {
        setVehicleList((prev) =>
          prev.map((v) => ({
            ...v,
            invoice_no: invNo,
            invoice_date: invDate,
            invoice_issuer_name: invIssuer,
          })),
        );
      }

      setVehicleForm((prev) => ({
        ...prev,
        invoice_no: invNo,
        invoice_date: invDate,
        invoice_issuer_name: invIssuer,
      }));

      lastSyncedHeaderRef.current = {
        invoice_no: invNo,
        invoice_date: invDate,
        invoice_issuer_name: invIssuer,
      };
    }
  }, [
    formData.invoice_no,
    formData.invoice_date,
    formData.invoice_issuer_name,
    editingVehicleId,
    vehicleList.length,
    setVehicleForm,
    setVehicleList,
  ]);

  useEffect(() => {
    if (!formData.warehouse_id) return;
    const selectedWarehouse = warehouses.find((w) => w.id === formData.warehouse_id);
    const defaultLocation = selectedWarehouse
      ? selectedWarehouse.warehouse_code || selectedWarehouse.warehouse_name
      : '';
    if (!defaultLocation) return;

    if (vehicleList.length > 0 && !editingVehicleId) {
      setVehicleList((prev) =>
        prev.map((v) => ({
          ...v,
          location: defaultLocation || v.location,
        })),
      );
    }

    setVehicleForm((prev) => ({
      ...prev,
      location: defaultLocation || prev.location,
    }));
  }, [formData.warehouse_id, warehouses, editingVehicleId, vehicleList.length, setVehicleForm, setVehicleList]);

  useEffect(() => {
    if (formData.receive_date) {
      const receiveDate = new Date(formData.receive_date);
      if (Number.isNaN(receiveDate.getTime())) return;
      const today = new Date();
      receiveDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);
      const diffDays = Math.max(
        0,
        Math.floor((today.getTime() - receiveDate.getTime()) / (1000 * 60 * 60 * 24)),
      );
      if (vehicleForm.aging_days !== diffDays) {
        setVehicleForm((prev) => ({ ...prev, aging_days: diffDays }));
      }
    }
  }, [formData.receive_date, vehicleForm.aging_days, setVehicleForm]);

  useEffect(() => {
    if (!editingVehicleId && formData.source_from) {
      setVehicleForm((prev) => ({ ...prev, source_from: formData.source_from || 'พร้อมขาย' }));
    }
  }, [formData.source_from, editingVehicleId, setVehicleForm]);

  useEffect(() => {
    if (!editingVehicleId) {
      setVehicleForm((prev) => ({
        ...prev,
        vehicle_source: formData.vehicle_source || prev.vehicle_source,
        incoming_condition: formData.incoming_condition || prev.incoming_condition,
        outgoing_grade: formData.outgoing_grade || prev.outgoing_grade,
      }));
    }
  }, [
    formData.vehicle_source,
    formData.incoming_condition,
    formData.outgoing_grade,
    editingVehicleId,
    setVehicleForm,
  ]);

  useEffect(() => {
    if (formData.source_from === 'พร้อมขาย') {
      if (vehicleForm.stock_status !== 'พร้อมขาย') {
        setVehicleForm((prev) => ({ ...prev, stock_status: 'พร้อมขาย' }));
      }
      return;
    }

    if (vehicleForm.current_status && vehicleForm.current_status !== '') {
      if (vehicleForm.stock_status !== 'Ready for Sale') {
        setVehicleForm((prev) => ({ ...prev, stock_status: 'Ready for Sale' }));
      }
    } else if (vehicleForm.stock_status !== 'In Stock') {
      setVehicleForm((prev) => ({ ...prev, stock_status: 'In Stock' }));
    }
  }, [vehicleForm.current_status, formData.source_from, vehicleForm.stock_status, setVehicleForm]);
}
