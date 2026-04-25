import { FaArrowLeft, FaCheck } from 'react-icons/fa6';
import type { Dispatch, SetStateAction } from 'react';
import type { ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';
import VehicleFormSections from './VehicleFormSections';
import VehicleListTable from './VehicleListTable';

type Props = {
  receiveCondition: string;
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
  receiveCondition,
  vehicleForm, setVehicleForm, vehicleList, editingVehicleId,
  onOpenBrandModal, onOpenModelModal, onOpenColorModal, onOpenStorageModal,
  onAddVehicle, onEditVehicle, onDeleteVehicle, onCancelEditVehicle,
}: Props) => {
  return (
    <div className="bg-gray-50 p-6 flex flex-col gap-2">
      <div className="flex items-center justify-between mb-2 border-b border-gray-200 pb-2">
        <h3 className="text-lg font-bold text-gray-800 border-l-4 border-accent-500 pl-3">รายการเลขถังรถยนต์</h3>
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

      <VehicleListTable
        vehicleList={vehicleList}
        editingVehicleId={editingVehicleId}
        onEditVehicle={onEditVehicle}
        onDeleteVehicle={onDeleteVehicle}
      />
    </div>
  );
};

export default VehicleTabContent;
