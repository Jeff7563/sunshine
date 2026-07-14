import { LookupModal } from "../../../../stock/components";
import { CustomerDetailModal } from "@/components";

type AgentModalsProps = {
  modalStates: Record<string, boolean>;
  setModalOpen: (name: string, open: boolean) => void;
  setField: (key: string, value: unknown) => void;
  formData: any;
  branchLookupData: any[];
  bookingLookupData: any[];
  quotationLookupData: any[];
  paymentMethodLookupData: any[];
  salespersonLookupData: any[];
  salesActivityLookupData: any[];
  referrerLookupData: any[];
};

export const AgentModals = ({
  modalStates,
  setModalOpen,
  setField,
  formData,
  branchLookupData,
  bookingLookupData,
  quotationLookupData,
  paymentMethodLookupData,
  salespersonLookupData,
  salesActivityLookupData,
  referrerLookupData,
}: AgentModalsProps) => {
  const close = (name: string) => () => setModalOpen(name, false);

  return (
    <>
      <LookupModal
        open={!!modalStates.branchModalOpen}
        title="เลือกสาขา"
        columns={[
          { key: "branch_code", label: "รหัสสาขา", width: "30%" },
          { key: "branch_name", label: "ชื่อสาขา" },
        ]}
        data={branchLookupData}
        onClose={close("branchModalOpen")}
        onSelect={(row: any) => {
          setField("branch_id", Number(row.id ?? 0));
          setModalOpen("branchModalOpen", false);
        }}
      />
      <LookupModal
        open={!!modalStates.bookingModalOpen}
        title="เลือกใบจอง"
        columns={[{ key: "bookingNo", label: "เลขที่ใบจอง" }]}
        data={bookingLookupData}
        onClose={close("bookingModalOpen")}
        onSelect={(row: any) => {
          setField("bookingNo", String(row.bookingNo ?? ""));
          setModalOpen("bookingModalOpen", false);
        }}
      />
      <LookupModal
        open={!!modalStates.quotationModalOpen}
        title="เลือกใบเสนอราคา"
        columns={[{ key: "quotationNo", label: "เลขที่ใบเสนอราคา" }]}
        data={quotationLookupData}
        onClose={close("quotationModalOpen")}
        onSelect={(row: any) => {
          setField("quotationNo", String(row.quotationNo ?? ""));
          setModalOpen("quotationModalOpen", false);
        }}
      />
      <LookupModal
        open={!!modalStates.paymentMethodModalOpen}
        title="เลือกวิธีการชำระเงิน"
        columns={[{ key: "paymentMethod", label: "วิธีการชำระเงิน" }]}
        data={paymentMethodLookupData}
        onClose={close("paymentMethodModalOpen")}
        onSelect={(row: any) => {
          setField("paymentMethod", String(row.paymentMethod ?? ""));
          setModalOpen("paymentMethodModalOpen", false);
        }}
      />
      <LookupModal
        open={!!modalStates.salespersonModalOpen}
        title="เลือกพนักงานขาย"
        columns={[{ key: "salespersonId", label: "รหัสพนักงานขาย" }]}
        data={salespersonLookupData}
        onClose={close("salespersonModalOpen")}
        onSelect={(row: any) => {
          setField("salespersonId", String(row.salespersonId ?? ""));
          setModalOpen("salespersonModalOpen", false);
        }}
      />
      <LookupModal
        open={!!modalStates.salesActivityModalOpen}
        title="เลือกกิจกรรมการขาย"
        columns={[{ key: "salesActivity", label: "กิจกรรมการขาย" }]}
        data={salesActivityLookupData}
        onClose={close("salesActivityModalOpen")}
        onSelect={(row: any) => {
          setField("salesActivity", String(row.salesActivity ?? ""));
          setModalOpen("salesActivityModalOpen", false);
        }}
      />
      <LookupModal
        open={!!modalStates.referrerModalOpen}
        title="เลือกผู้แนะนำการซื้อ"
        columns={[{ key: "referrer", label: "ผู้แนะนำการซื้อ" }]}
        data={referrerLookupData}
        onClose={close("referrerModalOpen")}
        onSelect={(row: any) => {
          setField("referrer", String(row.referrer ?? ""));
          setModalOpen("referrerModalOpen", false);
        }}
      />

      <CustomerDetailModal
        isOpen={!!modalStates.customerDetailModalOpen}
        onClose={close("customerDetailModalOpen")}
        formData={formData}
      />
    </>
  );
};
