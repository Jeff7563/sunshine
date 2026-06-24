import { type Dispatch, type SetStateAction } from 'react';
import type { ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';
import VehicleFormSections from './VehicleFormSections';
import VehicleListTable from './VehicleListTable';

type Props = {
  receiveCondition: string;
  vehicleForm: ReceiveVehicleFormData;
  setVehicleForm: Dispatch<SetStateAction<ReceiveVehicleFormData>>;
  vehicleList: ReceiveVehicleItem[];
  editingVehicleId: number | null;
  brands?: any[];
  models?: any[];
  colors?: any[];
  storages?: any[];
  onOpenBrandModal: () => void;
  onOpenModelModal: () => void;
  onOpenColorModal: () => void;
  onOpenStorageModal: () => void;
  onOpenInvoiceIssuerModal: () => void;
  onAddVehicle: () => void;
  onEditVehicle: (v: ReceiveVehicleItem) => void;
  onDeleteVehicle: (id: number) => void;
  onCancelEditVehicle: () => void;
  onChassisBlur?: () => void;
  chassisStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
  onEngineBlur?: () => void;
  engineStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
  isReadOnly?: boolean;
  activeTab?: 'vehicle_form' | 'vehicle_list';
};

const VehicleTabContent = ({
  receiveCondition,
  vehicleForm, setVehicleForm, vehicleList, editingVehicleId,
  brands, models, colors, storages,
  onOpenBrandModal, onOpenModelModal, onOpenColorModal, onOpenStorageModal, onOpenInvoiceIssuerModal,
  onAddVehicle, onEditVehicle, onDeleteVehicle, onCancelEditVehicle,
  onChassisBlur, chassisStatus,
  onEngineBlur, engineStatus,
  isReadOnly = false,
  activeTab
}: Props) => {
  return (
    <div className="bg-transparent flex flex-col gap-2">
      {!isReadOnly && (
        <VehicleFormSections
          condition={receiveCondition}
          vehicleForm={vehicleForm}
          setVehicleForm={setVehicleForm}
          editingVehicleId={editingVehicleId}
          brands={brands} models={models} colors={colors} storages={storages}
          onOpenBrandModal={onOpenBrandModal}
          onOpenModelModal={onOpenModelModal}
          onOpenColorModal={onOpenColorModal}
          onOpenStorageModal={onOpenStorageModal}
          onOpenInvoiceIssuerModal={onOpenInvoiceIssuerModal}
          onAddVehicle={onAddVehicle}
          onCancelEditVehicle={onCancelEditVehicle}
          onChassisBlur={onChassisBlur}
          chassisStatus={chassisStatus}
          onEngineBlur={onEngineBlur}
          engineStatus={engineStatus}
          onOpenVehicleList={() => setIsListModalOpen(true)}
          vehicleListCount={vehicleList.length}
        />
      )}

      {isReadOnly && (
        <div className="mt-0">
          <VehicleListTable
            vehicleList={vehicleList}
            editingVehicleId={editingVehicleId}
            onEditVehicle={() => { }}
            onDeleteVehicle={() => { }}
            isReadOnly={isReadOnly}
          />
        </div>
      )}
    </div>
  );
};

export default VehicleTabContent;
