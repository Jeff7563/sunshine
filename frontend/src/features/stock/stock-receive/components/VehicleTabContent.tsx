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
  onExport: () => void;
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
  onExport,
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
        <div className="flex items-center gap-4">
          <button 
            type="button" 
            onClick={onExport} 
            className="px-4 py-2 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-all flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            Export Excel/CSV
          </button>
          <div className="text-xs text-gray-400">
            {vehicleList.length > 0 ? `${vehicleList.length} รายการ` : 'ยังไม่มีรายการ'}
          </div>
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
