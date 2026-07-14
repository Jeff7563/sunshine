import { LookupField } from "../../../../stock/components";
import { inputCls } from "../../../components/SalesUI";
import { NumField } from "../../../components";
import { CustomerSection } from "./CustomerSection";
import { PaymentSection } from "./PaymentSection";
import { AgentModals } from "./AgentModals";
import { SectionTitle } from "@/components";
import { FormField as Field } from "@/components/forms";

export const SalesAgentForm = ({
  formData,
  setField,
  modalStates,
  setModalOpen,
  lookups,
  activeBranches,
}: any) => {
  return (
    <>
      <div className="space-y-0">
        <CustomerSection
          formData={formData}
          setField={setField}
          setModalOpen={setModalOpen}
          activeBranches={activeBranches}
        />
        <PaymentSection formData={formData} setField={setField} />

        <div className="space-y-6 pt-2">
          <div>
            <SectionTitle as="h3" className="text-sm font-bold text-gray-900">
              บันทึกเพิ่มเติม
            </SectionTitle>
            <p className="text-xs text-gray-500 mt-1">
              ข้อมูลเพิ่มเติมเกี่ยวกับการขาย หรือหมายเหตุอื่นๆ
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
            <Field label="ยอดเงินตามใบลดหนี้">
              <NumField
                value={formData.creditNoteAmount ?? 0}
                onChange={(val) => setField("creditNoteAmount", val)}
              />
            </Field>
            <Field label="กิจกรรมการขาย">
              <LookupField
                label=""
                value={formData.salesActivity ?? ""}
                placeholder="เลือกกิจกรรมการขาย"
                onClick={() => setModalOpen("salesActivityModalOpen", true)}
              />
            </Field>
            <Field label="ผู้แนะนำการซื้อ">
              <LookupField
                label=""
                value={formData.referrer ?? ""}
                placeholder="เลือกผู้แนะนำการซื้อ"
                onClick={() => setModalOpen("referrerModalOpen", true)}
              />
            </Field>
            <div className="sm:col-span-2 lg:col-span-3">
              <Field label="หมายเหตุอื่นๆ">
                <textarea
                  className={`${inputCls} h-32 resize-none py-3`}
                  placeholder="หมายเหตุอื่นๆ..."
                  value={formData.otherNotes ?? ""}
                  onChange={(e) => setField("otherNotes", e.target.value)}
                />
              </Field>
            </div>
          </div>
        </div>
      </div>

      <AgentModals
        modalStates={modalStates}
        setModalOpen={setModalOpen}
        setField={setField}
        formData={formData}
        {...lookups}
      />
    </>
  );
};
