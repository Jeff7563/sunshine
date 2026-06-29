import { TbCamera, TbUserScan } from "react-icons/tb";
import { useRef, useState, useEffect } from "react";
import SectionHeader from "./SectionHeader";
import { ThaiIDCard } from "@/components/data-display/ThaiIDCard";
import type { ThaiReaderServiceStatus } from "@/features/sales/customer/services/thaiIdCardApi";

type CustomerProfileSidebarProps = {
  idCardData?: {
    idNumber: string | number | null;
    cardType?: string;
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        const newScale = Math.min(width / 800, 1);
        setScale(newScale);
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const userData = {
    idNumber: idCardData?.idNumber ?? "",
    cardType: idCardData?.cardType ?? "",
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
      ? "border-primary-200 bg-primary-50 text-primary-700"
      : "border-amber-200 bg-amber-50 text-amber-700"
    : "border-gray-200 bg-gray-50 text-gray-500";

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden bg-white">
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
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 transition-all hover:border-primary-300 hover:bg-primary-100 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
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
          <div ref={containerRef} className="w-full flex justify-center overflow-hidden" style={{ height: `${504 * scale}px` }}>
            <div 
              style={{
                width: "800px",
                height: "504px",
                transform: `scale(${scale})`,
                transformOrigin: "top center",
              }}
              className="flex-shrink-0"
            >
              <ThaiIDCard {...userData} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CustomerProfileSidebar;
