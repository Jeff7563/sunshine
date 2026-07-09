import React, { useMemo } from "react";
import { createPortal } from "react-dom";
import { TbBuildingSkyscraper, TbCar, TbCheck, TbMap2, TbUser, TbX } from "react-icons/tb";
import type { CustomerAddress, CustomerEntityTab, CustomerProfileForm } from '@/regionAPI/ctm/ctm_customers/uiTypes';
import { useAuth } from "@/regionAPI/auth/useAuth";

type PreviewAddresses = Record<string, CustomerAddress | null | undefined>;

export type CustomerProfilePreviewData = {
  __type: "customerProfilePreview";
  entityTab: CustomerEntityTab;
  form: CustomerProfileForm;
  addresses: PreviewAddresses;
  showSalesLevel?: boolean;
  salesInfo?: Record<string, unknown>;
};

export interface CustomerProfileConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  data: any;
}

const valueText = (v: unknown) => {
  const s = String(v ?? "").trim();
  return s ? s : "-";
};

const formatAddress = (addr: CustomerAddress) => {
  const line1 = [
    addr.houseNo,
    addr.village ? `หมู่บ้าน ${addr.village}` : "",
    addr.soi ? `ซอย ${addr.soi}` : "",
    addr.road ? `ถนน ${addr.road}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const line2 = `ต.${valueText(addr.tambonName)} อ.${valueText(addr.amphurName)} จ.${valueText(addr.provinceName)} ${valueText(addr.zipCode)}`;

  return { line1: line1 || "-", line2 };
};

const Section = ({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  children: React.ReactNode;
}) => (
  <section className="rounded-2xl border border-neutral-200 bg-white overflow-hidden">
    <div className="flex items-center gap-3 px-6 py-4 bg-neutral-50 border-b border-neutral-200">
      <div className="w-9 h-9 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
        <Icon size={18} />
      </div>
      <div className="text-sm font-bold text-neutral-900">{title}</div>
    </div>
    <div className="p-6">{children}</div>
  </section>
);

const FieldGrid = ({ items }: { items: Array<{ label: string; value: unknown }> }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
    {items.map((it) => (
      <div key={it.label} className="flex flex-col gap-1">
        <div className="text-xs font-semibold text-neutral-500">{it.label}</div>
        <div className="text-sm font-semibold text-neutral-900">{valueText(it.value)}</div>
      </div>
    ))}
  </div>
);

const CustomerProfileConfirmModal: React.FC<CustomerProfileConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  data,
}) => {
  const { account } = useAuth();
  const preview: CustomerProfilePreviewData | null =
    data && data.__type === "customerProfilePreview" ? (data as CustomerProfilePreviewData) : null;

  const entityTab = preview?.entityTab;
  const form = preview?.form;
  const addresses = preview?.addresses ?? {};
  const salesInfo = (preview?.salesInfo ?? {}) as Record<string, unknown>;
  const showSalesLevel = Boolean(preview?.showSalesLevel);

  const basicItems = useMemo(() => {
    if (!form) return [];
    if (entityTab === "IND") {
      return [
        { label: "รหัสลูกค้า", value: form.customerCode },
        { label: "ชื่อ-นามสกุล", value: form.fullName },
        { label: "เลขบัตรประชาชน", value: form.cardNumber },
        { label: "วันเกิด", value: form.birthday },
        { label: "สัญชาติ", value: form.nationality },
        { label: "กลุ่มลูกค้า", value: form.customerGroup },
        { label: "เกรดลูกค้า", value: form.customerGrade },
        { label: "เบอร์โทรศัพท์", value: form.phone },
        { label: "อีเมล", value: form.email },
      ];
    }

    return [
      { label: "รหัสลูกค้า", value: form.customerCode },
      { label: "ชื่อบริษัท/องค์กร", value: form.fullName },
      { label: "เลขประจำตัวผู้เสียภาษี", value: form.taxId },
      { label: "ชื่อผู้บริหาร/ผู้ติดต่อ", value: form.directorName },
      { label: "ผู้ติดต่อ", value: form.contactPerson },
      { label: "ประเภทธุรกิจ", value: form.companyType },
      { label: "กลุ่มลูกค้า", value: form.customerGroup },
      { label: "เกรดลูกค้า", value: form.customerGrade },
      { label: "เบอร์โทรศัพท์", value: form.phone },
      { label: "อีเมล", value: form.email },
    ];
  }, [entityTab, form]);

  const salesItems = useMemo(() => {
    const items = [
      { label: "สถานะ", value: salesInfo.status },
      { label: "ตรวจสอบวงเงินก่อนขาย", value: salesInfo.limitCheck },
      { label: "เขตการขาย", value: salesInfo.salesZone },
      { label: "% ส่วนลด", value: salesInfo.discountPercent },
      { label: "เครดิต (วัน)", value: salesInfo.creditDays },
      { label: "จำนวนที่ค้างชำระ", value: salesInfo.outstandingAmount },
      { label: "งานอดิเรก", value: salesInfo.hobby },
      { label: "วันขายล่าสุด", value: salesInfo.lastSaleDate },
      { label: "วงเงินเครดิต", value: salesInfo.creditLimit },
      { label: "วงเงินคงเหลือ", value: salesInfo.creditBalance },
      { label: "Mail จดหมาย", value: typeof salesInfo.mailLetter === "boolean" ? (salesInfo.mailLetter ? "ใช่" : "ไม่ใช่") : salesInfo.mailLetter },
    ];

    // If no salesInfo provided, keep the section but show '-' everywhere.
    if (Object.keys(salesInfo).length === 0) {
      return items.map((it) => ({ ...it, value: "-" }));
    }
    return items;
  }, [salesInfo, showSalesLevel]);

  const companyDisplayName = useMemo(() => {
    const companyFromAccount = account?.companies?.find(
      (c) => c.company_os_id === account?.company_os_id,
    )?.company_os_name;

    if (companyFromAccount) return companyFromAccount;

    if (typeof window !== "undefined") {
      const storedCompanyName = localStorage.getItem("browserTitle");
      if (storedCompanyName) return storedCompanyName;
    }

    return null;
  }, [account]);

  if (!isOpen) return null;

  const addressEntries = Object.entries(addresses).filter(([, v]) => Boolean(v)) as Array<
    [string, CustomerAddress]
  >;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-neutral-900/30 backdrop-blur-sm" onClick={onClose} />

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl overflow-hidden relative z-10 flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        <div className="p-6 text-center relative border-b border-neutral-100">
          <h3 className="text-xl font-semibold text-neutral-900 tracking-tight">
            ตรวจสอบข้อมูลลูกค้า
          </h3>
          <p className="text-sm text-neutral-500 mt-1.5">
            แสดงตัวอย่างข้อมูลที่กำลังจะบันทึก (แบ่งตามหมวด)
          </p>
          <button
            onClick={onClose}
            type="button"
            className="absolute top-6 right-6 p-1.5 hover:bg-neutral-100 rounded-full transition-colors text-neutral-400 hover:text-neutral-600"
          >
            <TbX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 bg-neutral-50">
          <div className="space-y-5">
            <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-5 flex items-center gap-4">
              <div className="rounded-xl bg-neutral-900 text-white p-2.5 shadow-sm">
                <TbBuildingSkyscraper className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-neutral-500 tracking-wide">
                  บริษัทที่กำลังบันทึก
                </div>
                <div className="text-base font-bold text-neutral-900 mt-0.5">
                  {companyDisplayName || "-"}
                </div>
              </div>
            </div>

            <Section icon={TbUser} title="ข้อมูลพื้นฐาน">
              <FieldGrid items={basicItems} />
            </Section>

            <Section icon={TbMap2} title="ข้อมูลที่อยู่">
              {addressEntries.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addressEntries.map(([label, addr]) => {
                    const f = formatAddress(addr);
                    return (
                      <div key={label} className="rounded-2xl border border-neutral-200 bg-white p-5">
                        <div className="text-xs font-bold text-primary-600 uppercase tracking-widest mb-2">
                          {label}
                        </div>
                        <div className="text-sm font-semibold text-neutral-900 leading-relaxed">
                          {f.line1}
                          <br />
                          {f.line2}
                        </div>
                        {String(addr.phone ?? "").trim() ? (
                          <div className="text-xs text-neutral-500 mt-2 font-medium">
                            โทร: {addr.phone}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center rounded-2xl border border-dashed border-neutral-300 bg-white">
                  <div className="text-sm text-neutral-500 font-semibold">ไม่มีข้อมูลที่อยู่</div>
                </div>
              )}
            </Section>

            <Section icon={TbCar} title="ข้อมูลการขายและเครดิต">
              <FieldGrid items={salesItems} />
            </Section>
          </div>
        </div>

        <div className="p-6 border-t border-neutral-100 flex items-center justify-center gap-4 bg-white">
          <button
            onClick={onClose}
            type="button"
            className="px-8 py-2.5 text-sm font-semibold text-neutral-600 hover:text-black hover:bg-neutral-50 border border-neutral-300 rounded-xl transition-all active:scale-98 min-w-[140px]"
          >
            กลับไปแก้ไข
          </button>
          <button
            onClick={onConfirm}
            type="button"
            className="px-8 py-2.5 bg-primary-500 hover:bg-primary-600 [color:var(--color-primary-text,#fff)] rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-98 shadow-md min-w-[160px]"
          >
            <TbCheck className="w-4 h-4" />
            ยืนยันการบันทึก
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default CustomerProfileConfirmModal;

