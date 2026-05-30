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
  const [userData] = useState({
    idNumber: idCardData?.idNumber || "1234567890123",
    firstNameEN: idCardData?.firstNameEN || "SOMCHAI",
    lastNameEN: idCardData?.lastNameEN || "DEEJAI",
    birthDateEN: idCardData?.birthDateEN || "22 OCT 1995",
    religionEN: idCardData?.religionEN || "BUDDHISM",
    addressEN:
      idCardData?.addressEN ||
      "99/1 MOO 4, KHOK SA-AT SUB-DISTRICT, MUEANG DISTRICT, SAKON NAKHON 47000",
    issueDateEN: idCardData?.issueDateEN || "12 MAR 2024",
    govOfficerEN: idCardData?.govOfficerEN || "SAKON NAKHON O.",
    expiryDateEN: idCardData?.expiryDateEN || "11 MAR 2033",
    avatarUrl: idCardData?.avatarUrl || "", // ใส่ URL รูปจริงได้เลย
  });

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
