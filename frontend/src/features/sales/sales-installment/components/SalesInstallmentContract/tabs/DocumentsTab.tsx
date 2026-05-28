import React from 'react';
import { FormField as Field } from '@/components';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbUser, TbGift, TbCar, TbFile, TbFile3D, TbBuildingBank } from 'react-icons/tb';

export const DocumentsTab = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  modals, setModal, emptyAccessory
}: any) => {
  return (
    <>
      <CollapsibleSection title="เอกสารทำสัญญา" subtitle="รายการเอกสารที่เกี่ยวข้อง" icon={<TbFile className="w-4 h-4" />} defaultOpen>
        <div className="py-8 text-center text-gray-400">
          <TbFile className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p className="text-sm">อยู่ระหว่างการพัฒนา</p>
        </div>
      </CollapsibleSection>
    </>
  );
};