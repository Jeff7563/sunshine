import React from 'react';
import { FormField as Field, SectionTitle } from '@/components';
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
      {/* ── Tab 7: เอกสาร ── */}
      <div className="space-y-4 pt-4 border-t border-slate-100 first:border-0 first:pt-0">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
          <TbFile className="text-slate-500" size={20} />
          เอกสารทำสัญญา
        </SectionTitle>
        <div className="py-8 text-center text-gray-400">
          <TbFile className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p className="text-sm">อยู่ระหว่างการพัฒนา</p>
        </div>
      </div>
    </>
  );
};