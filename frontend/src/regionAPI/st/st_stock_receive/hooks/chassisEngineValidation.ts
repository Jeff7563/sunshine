import { useState, useEffect, useCallback } from 'react';
import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';
import type { ReceiveVehicleItem, StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';

export type DuplicateStatus = 'duplicate-unsold' | 'duplicate-sold' | null;

interface ChassisEngineValidationProps {
  vehicleForm: { chassis_no: string; engine_no: string };
  vehicleList: ReceiveVehicleItem[];
  editingVehicleId: number | null;
  masterVehicles: MasterVehicle[];
  editingId: number | null;
  formDataReceiveId: string;
  allItems: StockReceiveItem[];
}

interface ChassisEngineValidationReturn {
  chassisStatus: DuplicateStatus;
  setChassisStatus: React.Dispatch<React.SetStateAction<DuplicateStatus>>;
  engineStatus: DuplicateStatus;
  setEngineStatus: React.Dispatch<React.SetStateAction<DuplicateStatus>>;
  handleChassisBlur: () => void;
  handleEngineBlur: () => void;
  getAutoFillDataFromMaster: (chassis: string) => Partial<{
    brand: string;
    model_desc: string;
    sub_model: string;
    color: string;
    engine_no: string;
  }> | null;
}

/** Chassis/engine duplicate checks — used by ReceiveFormContainer only */
export function useChassisEngineValidation({
  vehicleForm,
  vehicleList,
  editingVehicleId,
  masterVehicles,
  editingId,
  formDataReceiveId,
  allItems,
}: ChassisEngineValidationProps): ChassisEngineValidationReturn {
  const [chassisStatus, setChassisStatus] = useState<DuplicateStatus>(null);
  const [engineStatus, setEngineStatus] = useState<DuplicateStatus>(null);

  const checkDuplicateInCurrentList = useCallback(
    (value: string, field: 'chassis_no' | 'engine_no'): boolean =>
      vehicleList.some((v) => v.id !== editingVehicleId && v[field].toUpperCase() === value),
    [vehicleList, editingVehicleId],
  );

  const checkDuplicateInMaster = useCallback(
    (value: string, field: 'chassis_no' | 'engine_no') => {
      const existing = masterVehicles.find((v: MasterVehicle) =>
        field === 'chassis_no'
          ? v.chassis_no.toUpperCase() === value
          : v.engine_no?.toUpperCase() === value,
      );

      if (!existing) return null;

      const isOwnVehicle = editingId && existing.receive_id === formDataReceiveId;
      if (isOwnVehicle) return null;

      const assocBill = allItems.find((item) => item.receive_id === existing.receive_id);
      if (assocBill?.status === 'cancelled') return null;

      return { existing, isSold: !!existing.contract_no };
    },
    [masterVehicles, editingId, formDataReceiveId, allItems],
  );

  useEffect(() => {
    const chassis = (vehicleForm.chassis_no || '').trim().toUpperCase();
    if (!chassis) {
      setChassisStatus(null);
      return;
    }
    if (checkDuplicateInCurrentList(chassis, 'chassis_no')) {
      setChassisStatus('duplicate-unsold');
      return;
    }
    const masterCheck = checkDuplicateInMaster(chassis, 'chassis_no');
    if (!masterCheck) {
      setChassisStatus(null);
    } else {
      setChassisStatus(masterCheck.isSold ? 'duplicate-sold' : 'duplicate-unsold');
    }
  }, [vehicleForm.chassis_no, checkDuplicateInCurrentList, checkDuplicateInMaster]);

  useEffect(() => {
    const engine = (vehicleForm.engine_no || '').trim().toUpperCase();
    if (!engine) {
      setEngineStatus(null);
      return;
    }
    if (checkDuplicateInCurrentList(engine, 'engine_no')) {
      setEngineStatus('duplicate-unsold');
      return;
    }
    const masterCheck = checkDuplicateInMaster(engine, 'engine_no');
    if (!masterCheck) {
      setEngineStatus(null);
    } else {
      setEngineStatus(masterCheck.isSold ? 'duplicate-sold' : 'duplicate-unsold');
    }
  }, [vehicleForm.engine_no, checkDuplicateInCurrentList, checkDuplicateInMaster]);

  const handleChassisBlur = () => {
    const chassis = vehicleForm.chassis_no.trim().toUpperCase();
    if (!chassis) {
      setChassisStatus(null);
      return;
    }
    if (checkDuplicateInCurrentList(chassis, 'chassis_no')) {
      setChassisStatus('duplicate-unsold');
      return;
    }
    const masterCheck = checkDuplicateInMaster(chassis, 'chassis_no');
    if (!masterCheck) {
      setChassisStatus(null);
    } else if (!masterCheck.isSold) {
      setChassisStatus('duplicate-unsold');
    } else {
      setChassisStatus('duplicate-sold');
    }
  };

  const handleEngineBlur = () => {
    const engine = vehicleForm.engine_no.trim().toUpperCase();
    if (!engine) {
      setEngineStatus(null);
      return;
    }
    if (checkDuplicateInCurrentList(engine, 'engine_no')) {
      setEngineStatus('duplicate-unsold');
      return;
    }
    const masterCheck = checkDuplicateInMaster(engine, 'engine_no');
    if (!masterCheck) {
      setEngineStatus(null);
    } else if (!masterCheck.isSold) {
      setEngineStatus('duplicate-unsold');
    } else {
      setEngineStatus('duplicate-sold');
    }
  };

  const getAutoFillDataFromMaster = (chassis: string) => {
    const existing = masterVehicles.find(
      (v: MasterVehicle) => v.chassis_no.toUpperCase() === chassis.toUpperCase(),
    );
    if (!existing || !existing.contract_no) return null;
    return {
      brand: existing.brand_name || '',
      model_desc: existing.model_name || '',
      sub_model: existing.sub_model || '',
      color: existing.color_name || '',
      engine_no: existing.engine_no || '',
    };
  };

  return {
    chassisStatus,
    setChassisStatus,
    engineStatus,
    setEngineStatus,
    handleChassisBlur,
    handleEngineBlur,
    getAutoFillDataFromMaster,
  };
}
