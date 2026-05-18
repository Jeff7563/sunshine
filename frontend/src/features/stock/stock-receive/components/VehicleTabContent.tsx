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
  onChassisBlur?: () => void;
  chassisStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
  onEngineBlur?: () => void;
  engineStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
  isReadOnly?: boolean;
};

const VehicleTabContent = ({
  receiveCondition,
  vehicleForm, setVehicleForm, vehicleList, editingVehicleId,
  onOpenBrandModal, onOpenModelModal, onOpenColorModal, onOpenStorageModal,
  onAddVehicle, onEditVehicle, onDeleteVehicle, onCancelEditVehicle,
  onChassisBlur, chassisStatus,
  onEngineBlur, engineStatus,
  isReadOnly = false,
}: Props & { isReadOnly?: boolean }) => {
  return (
    <div className="bg-transparent flex flex-col gap-2">
      {!isReadOnly && (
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
          onChassisBlur={onChassisBlur}
          chassisStatus={chassisStatus}
          onEngineBlur={onEngineBlur}
          engineStatus={engineStatus}
        />
      )}

      <div className={`${isReadOnly ? 'mt-0' : 'mt-8'}`}>
        <div className="flex items-center gap-3 mb-6 px-4">
          <div className="p-2 bg-gray-100 rounded-xl text-gray-400">
            <TbInfoCircle size={20} />
          </div>
          <div>
            <h4 className="text-base font-semibold text-gray-700">รายการรถที่บันทึกไว้</h4>
            <p className="text-sm text-gray-400 font-semibold tracking-tight">รายการรถทั้งหมดที่อยู่ในเอกสารรับบิลฉบับนี้</p>
          </div>
        </div>

        <VehicleListTable
          vehicleList={vehicleList}
          editingVehicleId={editingVehicleId}
          onEditVehicle={!isReadOnly ? onEditVehicle : () => { }}
          onDeleteVehicle={!isReadOnly ? onDeleteVehicle : () => { }}
          isReadOnly={isReadOnly}
          defaultCondition={receiveCondition}
        />
      </div>
    </div>
  );
};

export default VehicleTabContent;
