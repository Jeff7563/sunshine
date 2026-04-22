import type { Dispatch, SetStateAction } from 'react';
import { FaPrint, FaFloppyDisk, FaXmark } from 'react-icons/fa6';
import { TbFileDescription } from 'react-icons/tb';
import type { ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';
import VehicleFormSections from './VehicleFormSections';
import VehicleListTable from './VehicleListTable';

type Props = {
  vehicleForm: ReceiveVehicleFormData;
  setVehicleForm: Dispatch<SetStateAction<ReceiveVehicleFormData>>;
  vehicleList: ReceiveVehicleItem[];
  editingVehicleId: number | null;
  editingId: number | null;
  inputClass: string;
  productTypes: string[];
  onOpenBrandModal: () => void;
  onOpenModelModal: () => void;
  onOpenColorModal: () => void;
  onOpenReceiverModal: () => void;
  onOpenStorageModal: () => void;
  onAddVehicle: () => void;
  onEditVehicle: (vehicle: ReceiveVehicleItem) => void;
  onDeleteVehicle: (id: number) => void;
  onCancelEditVehicle: () => void;
  onBackToReceive: () => void;
  onCancelForm: () => void;
  onSubmit: () => void;
};

const VehicleTabContent = ({
  vehicleForm,
  setVehicleForm,
  vehicleList,
  editingVehicleId,
  editingId,
  inputClass,
  productTypes,
  onOpenBrandModal,
  onOpenModelModal,
  onOpenColorModal,
  onOpenReceiverModal,
  onOpenStorageModal,
  onAddVehicle,
  onEditVehicle,
  onDeleteVehicle,
  onCancelEditVehicle,
  onBackToReceive,
  onCancelForm,
  onSubmit,
}: Props) => {
  return (
    <div className="space-y-5 bg-gray-50/60 p-6">
      <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
        <div>
          <h4 className="flex items-center gap-2 text-sm font-bold text-gray-800">
            <TbFileDescription className="h-4 w-4 text-accent-500" />รายการเลขถัง
          </h4>
          <p className="mt-1 text-xs text-gray-400">บันทึกข้อมูลตัวรถ, การรับเข้า และตรวจสอบรายการที่เพิ่มแล้วในแท็บเดียว</p>
        </div>
        <div className="text-xs text-gray-400">
          {vehicleList.length > 0 ? `${vehicleList.length} รายการ` : 'ยังไม่มีรายการ'}
        </div>
      </div>

      <VehicleFormSections
        vehicleForm={vehicleForm}
        setVehicleForm={setVehicleForm}
        editingVehicleId={editingVehicleId}
        inputClass={inputClass}
        productTypes={productTypes}
        onOpenBrandModal={onOpenBrandModal}
        onOpenModelModal={onOpenModelModal}
        onOpenColorModal={onOpenColorModal}
        onOpenReceiverModal={onOpenReceiverModal}
        onOpenStorageModal={onOpenStorageModal}
        onAddVehicle={onAddVehicle}
        onCancelEditVehicle={onCancelEditVehicle}
      />

      <VehicleListTable
        vehicleList={vehicleList}
        editingVehicleId={editingVehicleId}
        onEditVehicle={onEditVehicle}
        onDeleteVehicle={onDeleteVehicle}
      />

      <div className="flex items-center justify-between border-t pt-6">
        <button onClick={onBackToReceive}
          className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
          ← กลับไปเลขที่รับรถ
        </button>
        <div className="flex gap-3">
          <button onClick={onCancelForm}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
            <FaXmark className="w-3 h-3" />ยกเลิก
          </button>
          <button onClick={() => window.print()}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-2">
            <FaPrint className="w-3 h-3" />พิมพ์ใบตรวจรับ
          </button>
          <button onClick={onSubmit}
            className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
            <FaFloppyDisk className="w-3 h-3" />{editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VehicleTabContent;
