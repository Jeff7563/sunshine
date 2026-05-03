import { Dispatch, SetStateAction } from 'react';
import { TbInfoCircle } from 'react-icons/tb';
import type { ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';
import VehicleFormSections from './VehicleFormSections';
import VehicleListTable from './VehicleListTable';

type Props = {
  receiveCondition: string;
  vehicleForm: ReceiveVehicleFormData;
  setVehicleForm: Dispatch<SetStateAction<ReceiveVehicleFormData>>;
  vehicleList: ReceiveVehicleItem[];
  editingVehicleId: number | null;
  onOpenBrandModal: () => void;
  onOpenModelModal: () => void;
  onOpenColorModal: () => void;
  onOpenStorageModal: () => void;
  onAddVehicle: () => void;
  onEditVehicle: (v: ReceiveVehicleItem) => void;
  onDeleteVehicle: (id: number) => void;
  onCancelEditVehicle: () => void;
};

const VehicleTabContent = ({
  receiveCondition,
  vehicleForm, setVehicleForm, vehicleList, editingVehicleId,
  onOpenBrandModal, onOpenModelModal, onOpenColorModal, onOpenStorageModal,
  onAddVehicle, onEditVehicle, onDeleteVehicle, onCancelEditVehicle,
}: Props) => {
  return (
    <div className="bg-transparent flex flex-col gap-2">
      <div className="flex items-center justify-between mb-2 border-b border-gray-200 pb-2">
        <h3 className="text-lg font-semibold text-gray-800 border-l-4 border-accent-500 pl-3">ระบุรายละเอียดรถยนต์รายคัน</h3>
      </div>

      <VehicleFormSections
        condition={receiveCondition}
        vehicleForm={vehicleForm}
        setVehicleForm={setVehicleForm}
        editingVehicleId={editingVehicleId}
        inputClass=""
        productTypes={[]}
        onOpenBrandModal={onOpenBrandModal}
        onOpenModelModal={onOpenModelModal}
        onOpenColorModal={onOpenColorModal}
        onOpenStorageModal={onOpenStorageModal}
        onAddVehicle={onAddVehicle}
        onCancelEditVehicle={onCancelEditVehicle}
      />

      <div className="mt-8">
        <div className="flex items-center gap-3 mb-6 px-4">
          <div className="p-2 bg-gray-100 rounded-xl text-gray-400">
            <TbInfoCircle size={20} />
          </div>
          <div>
            <h4 className="text-base font-semibold text-gray-700">รายการรถที่เตรียมบันทึก</h4>
            <p className="text-xs text-gray-400 font-medium tracking-tight">ตรวจสอบความถูกต้องของเลขตัวถังและเลขเครื่องยนต์ก่อนบันทึกจริง</p>
          </div>
        </div>
        
        <VehicleListTable
          vehicleList={vehicleList}
          editingVehicleId={editingVehicleId}
          onEditVehicle={onEditVehicle}
          onDeleteVehicle={onDeleteVehicle}
        />
      </div>
    </div>
  );
};

export default VehicleTabContent;
