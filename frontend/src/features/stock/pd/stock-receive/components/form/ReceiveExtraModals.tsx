import { ModalFrame } from '@/components/ui/Modal';
import VendorPage from '@/features/parameters/setup-company/vendor-companies/pages/VendorPage';
import VehicleListTable from './VehicleListTable';
import type { ReceiveVehicleItem } from '@/regionAPI/st/st_stock_receive/types';

interface ReceiveExtraModalsProps {
  isNewCreditorModalOpen: boolean;
  onCloseNewCreditor: () => void;
  isVehicleListModalOpen: boolean;
  onCloseVehicleList: () => void;
  vehicleList: ReceiveVehicleItem[];
  editingVehicleId: number | null;
  onEditVehicle: (v: ReceiveVehicleItem) => void;
  onDeleteVehicle: (id: number) => void;
  isReadOnly: boolean;
}

/** modal เสริมของฟอร์มรับสินค้า: ตั้งค่าเจ้าหนี้ใหม่ + รายการรับรถทั้งหมด */
export default function ReceiveExtraModals({
  isNewCreditorModalOpen,
  onCloseNewCreditor,
  isVehicleListModalOpen,
  onCloseVehicleList,
  vehicleList,
  editingVehicleId,
  onEditVehicle,
  onDeleteVehicle,
  isReadOnly,
}: ReceiveExtraModalsProps) {
  return (
    <>
      {isNewCreditorModalOpen && (
        <ModalFrame
          onClose={onCloseNewCreditor}
          title="จัดการข้อมูลเจ้าหนี้ (Creditor Setup)"
          maxWidth="6xl"
        >
          <div className="w-full flex flex-col p-4 sm:p-6 overflow-x-hidden">
            <VendorPage />
          </div>
        </ModalFrame>
      )}

      {isVehicleListModalOpen && (
        <ModalFrame title="รายการรับรถ" maxWidth="8xl" onClose={onCloseVehicleList} flexBody={true}>
          <div className="flex-1 flex flex-col -mt-4 p-1 min-h-0">
            <VehicleListTable
              vehicleList={vehicleList}
              editingVehicleId={editingVehicleId}
              onEditVehicle={onEditVehicle}
              onDeleteVehicle={onDeleteVehicle}
              isReadOnly={isReadOnly}
              isModal={true}
            />
          </div>
        </ModalFrame>
      )}
    </>
  );
}
