import { LookupField } from "../../../../stock/components";
import { inputCls } from "../../../components/SalesUI";
import { NumField } from "../../../components";
import { CustomerSection } from "./CustomerSection";
import { PaymentSection } from "./PaymentSection";
import { AgentModals } from "./AgentModals";
import { FormField as Field } from "@/components/forms";

export const SalesAgentForm = ({
  formData,
  setField,
  modalStates,
  setModalOpen,
  lookups,
  activeBranches,
  hasCustomer,
  navigate,
  onNewCustomerClick,
  customerLookupData,
}: any) => {
  return (
    <>
      <div className="space-y-0">
        <CustomerSection
          formData={formData}
          setField={setField}
          setModalOpen={setModalOpen}
          activeBranches={activeBranches}
          hasCustomer={hasCustomer}
          navigate={navigate}
          onNewCustomerClick={onNewCustomerClick}
          customerLookupData={customerLookupData}
        />
        <PaymentSection formData={formData} setField={setField} />

        <div className="space-y-4 pt-6 border-t border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
            <Field label="ยอดเงินตามใบลดหนี้">
              <NumField
                value={formData.creditNoteAmount ?? 0}
                onChange={(val) => setField("creditNoteAmount", val)}
              />
            </Field>
            <Field label="กิจกรรมการขาย">
              <LookupField
                value={formData.salesActivity ?? ""}
                placeholder="เลือกกิจกรรมการขาย"
                onClick={() => setModalOpen("salesActivityModalOpen", true)}
              />
            </Field>
            <Field label="ผู้แนะนำการซื้อ">
              <LookupField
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
