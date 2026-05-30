import { useState } from "react";
import { TbCamera } from "react-icons/tb";
import SectionHeader from "./SectionHeader";
import { ThaiIDCard } from "../../../../../components/data-display/ThaiIDCard";
import type {
  CustomerAddress,
  CustomerAddressOrderItem,
  CustomerAddressOrderKey,
} from "../types";

type CustomerProfileSidebarProps = {
  addresses: CustomerAddress[];
  addressOrder: CustomerAddressOrderItem[];
  onAddressOrderChange: (
    key: CustomerAddressOrderKey,
    addressId: number | null,
  ) => void;
  onOpenAddressCreate: (key?: CustomerAddressOrderKey) => void;
  // Optional: Pass ID card data from parent if available
  idCardData?: {
    idNumber: string;
    firstNameEN: string;
    lastNameEN: string;
    birthDateEN: string;
    religionEN: string;
    addressEN: string;
    issueDateEN: string;
    govOfficerEN: string;
    expiryDateEN: string;
    avatarUrl?: string;
  };
};

const CustomerProfileSidebar = ({
  idCardData,
}: CustomerProfileSidebarProps) => {
  // State สำหรับเก็บข้อมูลบัตรประจำตัวประชาชน
  // สามารถดึงมาจาก props, API, หรือ form input ได้
  const userData = {
    idNumber: idCardData?.idNumber || "",
    firstNameEN: idCardData?.firstNameEN || "",
    lastNameEN: idCardData?.lastNameEN || "",
    birthDateEN: idCardData?.birthDateEN || "",
    religionEN: idCardData?.religionEN || "",
    addressEN: idCardData?.addressEN || "",
    issueDateEN: idCardData?.issueDateEN || "",
    govOfficerEN: idCardData?.govOfficerEN || "",
    expiryDateEN: idCardData?.expiryDateEN || "",
    avatarUrl: idCardData?.avatarUrl || "", 
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <SectionHeader title="Thai National ID Card" icon={TbCamera} />
        <div className="bg-white p-3">
          <div className="flex justify-center overflow-hidden">
            <div className="transform  origin-top">
              <ThaiIDCard {...userData} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CustomerProfileSidebar;
