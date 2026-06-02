import { TbCamera, TbUserScan } from "react-icons/tb";
import SectionHeader from "./SectionHeader";
import { ThaiIDCard } from "../../../../../components/data-display/ThaiIDCard";
import type { ThaiReaderServiceStatus } from "@/features/sales/customer/services/thaiIdCardApi";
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
    idNumber: string | number | null;
    firstNameEN: string;
    lastNameEN: string;
    birthDateEN: string;
    addressEN: string;
    issueDateEN: string;
    govOfficerEN: string;
    expiryDateEN: string;
    avatarUrl?: string;
  };
  onCheckReaderStatus?: () => void;
  onReadThaiIdCard?: () => void;
  readingCard?: boolean;
  checkingReaderStatus?: boolean;
  readerStatus?: ThaiReaderServiceStatus | null;
  showReaderActions?: boolean;
  disabled?: boolean;
};

const CustomerProfileSidebar = ({
  idCardData,
  onCheckReaderStatus,
  onReadThaiIdCard,
  readingCard,
  checkingReaderStatus,
  readerStatus,
  showReaderActions = false,
  disabled,
}: CustomerProfileSidebarProps) => {
  // State สำหรับเก็บข้อมูลบัตรประจำตัวประชาชน
  // สามารถดึงมาจาก props, API, หรือ form input ได้
  const userData = {
    idNumber: idCardData?.idNumber ?? "",
    firstNameEN: idCardData?.firstNameEN || "",
    lastNameEN: idCardData?.lastNameEN || "",
    birthDateEN: idCardData?.birthDateEN || "",
    addressEN: idCardData?.addressEN || "",
    issueDateEN: idCardData?.issueDateEN || "",
    govOfficerEN: idCardData?.govOfficerEN || "",
    expiryDateEN: idCardData?.expiryDateEN || "",
    avatarUrl: idCardData?.avatarUrl || "", 
  };

  const readerStatusClass = readerStatus
    ? readerStatus.reachable
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-amber-200 bg-amber-50 text-amber-700"
    : "border-gray-200 bg-gray-50 text-gray-500";

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <SectionHeader
          title="Thai National ID Card"
          icon={TbCamera}
          actions={
            showReaderActions ? (
              <>
                <button
                  type="button"
                  onClick={onCheckReaderStatus}
                  disabled={disabled || checkingReaderStatus || !onCheckReaderStatus}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-all hover:border-sky-300 hover:bg-sky-100 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
                  title="ตรวจสถานะเครื่องอ่านบัตร"
                >
                  {checkingReaderStatus ? "กำลังตรวจ..." : "ตรวจสถานะเครื่องอ่าน"}
                </button>
                <button
                  type="button"
                  onClick={onReadThaiIdCard}
                  disabled={disabled || readingCard || !onReadThaiIdCard}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 transition-all hover:border-orange-300 hover:bg-orange-100 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
                  title="อ่านข้อมูลจากบัตรประชาชน"
                >
                  <TbUserScan size={14} />
                  <span>{readingCard ? "กำลังอ่าน..." : "อ่านบัตรประชาชน"}</span>
                </button>
              </>
            ) : null
          }
        />
        <div className="bg-white p-3">
          {showReaderActions ? (
            <div className={`mb-3 rounded-xl border px-3 py-2 text-xs ${readerStatusClass}`}>
              {readerStatus ? readerStatus.message : "ยังไม่ได้ตรวจสถานะเครื่องอ่าน"}
            </div>
          ) : null}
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
