import { SectionTitle } from "@/components";
import { createPortal } from "react-dom";
import { FaXmark } from "react-icons/fa6";
import { TbMapPin } from "react-icons/tb";
import { FormSection } from "@/components/forms/FormLayout";
import { FormField as Field, InputField, Button } from "@/components/forms";
import { LookupModal } from "../../../../stock/components";

type AgentModalsProps = {
  modalStates: Record<string, boolean>;
  setModalOpen: (name: string, open: boolean) => void;
  setField: (key: string, value: unknown) => void;
  formData: any;
  branchLookupData: any[];
  customerLookupData: any[];
  prefixLookupData: any[];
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
  customerLookupData,
  prefixLookupData,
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
          { key: "branch_code", label: "รหัสสาขา" },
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
        open={!!modalStates.customerModalOpen}
        title="เลือกลูกค้า"
        columns={[
          { key: "customerCode", label: "รหัสลูกค้า" },
          { key: "customerName", label: "ชื่อลูกค้า" },
        ]}
        data={customerLookupData}
        onClose={close("customerModalOpen")}
        onSelect={(row: any) => {
          setField("customerId", String(row.customerCode ?? ""));
          setField("customerCode", String(row.customerCode ?? ""));
          setField("customerName", String(row.customerName ?? ""));
          setModalOpen("customerModalOpen", false);
        }}
      />
      <LookupModal
        open={!!modalStates.prefixModalOpen}
        title="เลือกคำนำหน้า"
        columns={[{ key: "prefix", label: "คำนำหน้า" }]}
        data={prefixLookupData}
        onClose={close("prefixModalOpen")}
        onSelect={(row: any) => {
          setField("prefix", String(row.prefix ?? ""));
          setModalOpen("prefixModalOpen", false);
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

      {!!modalStates.customerAddressModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-gray-950/80 backdrop-blur-md"
              onClick={close("customerAddressModalOpen")}
            />
            <div className="relative z-10 w-full max-w-[800px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-primary-500 shrink-0">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-gray-900 rounded-lg border border-gray-800">
                    <TbMapPin className="text-primary-500" size={24} />
                  </div>
                  <div>
                    <SectionTitle
                      as="h3"
                      className="text-xl font-semibold text-white tracking-tight"
                    >
                      ที่อยู่ลูกค้า
                    </SectionTitle>
                    <p className="text-sm font-semibold text-gray-400 mt-0.5">
                      แก้ไขรายละเอียดที่อยู่และข้อมูลติดต่อ
                    </p>
                  </div>
                </div>
                <button
                  onClick={close("customerAddressModalOpen")}
                  className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-white hover:bg-gray-900 rounded-xl transition-colors"
                >
                  <FaXmark size={20} />
                </button>
              </div>

              <div className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-gray-50/50">
                <div className="space-y-6">
                  <FormSection title="ข้อมูลหลัก" cols={1} showDivider={false}>
                    <div className="grid grid-cols-3 gap-5">
                      <Field label="รหัสลูกค้า" colSpan={1}>
                        <InputField
                          value={
                            formData.customerCode || formData.customerId || ""
                          }
                          disabled
                          placeholder="รหัสลูกค้า"
                        />
                      </Field>
                      <div className="col-span-2 grid grid-cols-3 gap-5">
                        <Field label="คำนำหน้า">
                          <InputField
                            value={formData.prefix || ""}
                            disabled
                            placeholder="คำนำหน้า"
                          />
                        </Field>
                        <Field label="ชื่อ">
                          <InputField
                            value={formData.firstName || ""}
                            disabled
                            placeholder="ชื่อ"
                          />
                        </Field>
                        <Field label="นามสกุล">
                          <InputField
                            value={formData.lastName || ""}
                            disabled
                            placeholder="นามสกุล"
                          />
                        </Field>
                      </div>
                    </div>
                  </FormSection>

                  <FormSection title="ข้อมูลที่อยู่" cols={1}>
                    <div className="grid grid-cols-3 gap-5">
                      <Field label="บ้านเลขที่ / หมู่">
                        <InputField
                          value={formData.addressNo || ""}
                          onChange={(e) =>
                            setField("addressNo", e.target.value)
                          }
                          placeholder="บ้านเลขที่ / หมู่"
                        />
                      </Field>
                      <Field label="หมู่บ้าน / ซอย" colSpan={2}>
                        <InputField
                          value={formData.village || ""}
                          onChange={(e) => setField("village", e.target.value)}
                          placeholder="หมู่บ้าน / ซอย"
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 mt-5">
                      <Field label="ถนน">
                        <InputField
                          value={formData.street || ""}
                          onChange={(e) => setField("street", e.target.value)}
                          placeholder="ถนน"
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-2 gap-5 mt-5">
                      <Field label="ตำบล / แขวง">
                        <InputField
                          value={formData.subdistrict || ""}
                          onChange={(e) =>
                            setField("subdistrict", e.target.value)
                          }
                          placeholder="ตำบล / แขวง"
                        />
                      </Field>
                      <Field label="อำเภอ / เขต">
                        <InputField
                          value={formData.district || ""}
                          onChange={(e) =>
                            setField("district", e.target.value)
                          }
                          placeholder="อำเภอ / เขต"
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-2 gap-5 mt-5">
                      <Field label="จังหวัด">
                        <InputField
                          value={formData.province || ""}
                          onChange={(e) =>
                            setField("province", e.target.value)
                          }
                          placeholder="จังหวัด"
                        />
                      </Field>
                      <div className="grid grid-cols-2 gap-5">
                        <Field label="รหัสไปรษณีย์">
                          <InputField
                            value={formData.zipcode || ""}
                            onChange={(e) =>
                              setField("zipcode", e.target.value)
                            }
                            placeholder="รหัสไปรษณีย์"
                          />
                        </Field>
                        <Field label="โทรศัพท์">
                          <InputField
                            value={formData.telephone || ""}
                            onChange={(e) =>
                              setField("telephone", e.target.value)
                            }
                            placeholder="โทรศัพท์"
                          />
                        </Field>
                      </div>
                    </div>
                  </FormSection>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 bg-white flex items-center justify-between shrink-0">
                <Button variant="outline" size="md">
                  รูปภาพ
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={close("customerAddressModalOpen")}
                >
                  ตกลง
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
