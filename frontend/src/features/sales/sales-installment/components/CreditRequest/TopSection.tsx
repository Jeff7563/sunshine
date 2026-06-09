import {
  FormField as Field,
  InputField,
  LookupField,
} from "@/components/forms";
import DatePicker from "@/components/forms/DatePicker";
import { Button } from "@/components";
import { TbIdBadge } from "react-icons/tb";

export const TopSection = ({ formState, setModalOpen, readOnly, isHirePurchase, isFinance }: any) => {
  const { formData, setField } = formState;

  const statusOptions = [
    { value: "O", label: "O = เปิดใบคำขอ" },
    { value: "W", label: "W = รอพิจารณา" },
    { value: "L", label: "L = กำลังพิจารณาสินเชื่อ" },
    { value: "Y", label: "Y = อนุมัติสินเชื่อ(ผ่านร้าน)" },
    { value: "F", label: "F = อนุมัติสินเชื่อ(ส่งไฟแนนซ์)" },
    { value: "R", label: "R = รอแก้ไขเปลี่ยนเงื่อน" },
    { value: "N", label: "N = ไม่อนุมัติ" },
    { value: "C", label: "C = ยกเลิกใบคำขอ" },
    { value: "A", label: "A = ทำสัญญาแล้ว" },
  ];

  const requestTypeOptions = [
    { value: "cash", label: "สด" },
    { value: "finance", label: "ไฟแนนซ์" },
    { value: "credit", label: "ขายเชื่อ" },
  ];

  const inputCls =
    "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white";

  return (
    <fieldset disabled={readOnly} className={`bg-white px-8 pt-6 pb-4 border-b border-gray-100 flex flex-col gap-6 shrink-0 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: ID Card and Address */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <TbIdBadge className="text-orange-500" size={18} />
              ข้อมูลผู้ซื้อ (ตามบัตรประชาชน)
            </h3>
            <Button
              variant="primary"
              size="sm"
              icon={TbIdBadge}
              onClick={async () => {
                const { Alert } = await import('@/utils/sweetalert');
                const thaiIdCardApi = (await import('@/features/sales/customer/services/thaiIdCardApi')).default;
                
                Alert.loading("กำลังอ่านบัตรประชาชน", "กรุณาเสียบบัตรค้างไว้จนกว่าระบบจะอ่านเสร็จ");
                try {
                  const card = await thaiIdCardApi.readCard();
                  setField("idCard", card.idCard || '');
                  setField("prefix", card.prefix || '');
                  setField("firstName", card.firstName || '');
                  setField("lastName", card.lastName || '');
                  setField("address", card.address || '');
                  Alert.close();
                  await Alert.success("อ่านบัตรประชาชนสำเร็จ", "ระบบดึงข้อมูลจากบัตรมาใส่ในฟอร์มแล้ว");
                } catch (err: any) {
                  Alert.close();
                  await Alert.error("อ่านบัตรประชาชนไม่สำเร็จ", err?.message || "เกิดข้อผิดพลาด");
                }
              }}
            >
              อ่านบัตรประชาชน
            </Button>
          </div>

          {(isHirePurchase || isFinance) && (
            <div className="grid grid-cols-12 gap-4">
              <Field
                label="บริษัท"
                className="col-span-12 md:col-span-12"
                required
              >
                <InputField
                  hideLabel
                  value={formData.company || ""}
                  onChange={(e) => setField("company", e.target.value)}
                  placeholder="ระบุบริษัท"
                />
              </Field>
            </div>
          )}

          <div className="grid grid-cols-12 gap-4">
            <Field
              label="เลขบัตรประชาชน"
              className="col-span-12 md:col-span-4"
              required
            >
              <InputField
                hideLabel
                value={formData.idCard || ""}
                onChange={(e) => setField("idCard", e.target.value)}
              />
            </Field>
            <Field
              label="คำนำหน้า"
              className="col-span-12 md:col-span-2"
              required
            >
              <LookupField
                label=""
                value={formData.prefix}
                placeholder="เลือก"
                onClick={() => setModalOpen?.("prefix", true)}
              />
            </Field>
            <Field label="ชื่อ" className="col-span-12 md:col-span-3" required>
              <InputField
                hideLabel
                value={formData.firstName || ""}
                onChange={(e) => setField("firstName", e.target.value)}
              />
            </Field>
            <Field
              label="นามสกุล"
              className="col-span-12 md:col-span-3"
              required
            >
              <InputField
                hideLabel
                value={formData.lastName || ""}
                onChange={(e) => setField("lastName", e.target.value)}
              />
            </Field>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <Field
              label="ที่อยู่ตามบัตร"
              className="col-span-12 md:col-span-12"
              required
            >
              <InputField
                hideLabel
                value={formData.address || ""}
                onChange={(e) => setField("address", e.target.value)}
              />
            </Field>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <Field
              label="เบอร์โทร 1"
              className="col-span-12 md:col-span-4"
              required
            >
              <InputField
                hideLabel
                value={formData.tel1 || ""}
                onChange={(e) => setField("tel1", e.target.value)}
              />
            </Field>
            <Field label="เบอร์โทร 2" className="col-span-12 md:col-span-4">
              <InputField
                hideLabel
                value={formData.tel2 || ""}
                onChange={(e) => setField("tel2", e.target.value)}
              />
            </Field>
            <Field label="เบอร์โทร 3" className="col-span-12 md:col-span-4">
              <InputField
                hideLabel
                value={formData.tel3 || ""}
                onChange={(e) => setField("tel3", e.target.value)}
              />
            </Field>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <Field
              label="สถานภาพ"
              className="col-span-12 md:col-span-3"
              required
            >
              <select
                className={inputCls}
                value={formData.maritalStatus || ""}
                onChange={(e) => setField("maritalStatus", e.target.value)}
              >
                <option value="">เลือก...</option>
                <option value="single">โสด</option>
                <option value="married">สมรส</option>
                <option value="divorced">หย่าร้าง</option>
                <option value="widowed">หม้าย</option>
              </select>
            </Field>
            {formData.maritalStatus === "married" && (
              <>
                <Field
                  label="ชื่อคู่สมรส"
                  className="col-span-12 md:col-span-3"
                >
                  <InputField
                    hideLabel
                    value={formData.spouseFirstName || ""}
                    onChange={(e) =>
                      setField("spouseFirstName", e.target.value)
                    }
                  />
                </Field>
                <Field
                  label="นามสกุลคู่สมรส"
                  className="col-span-12 md:col-span-3"
                >
                  <InputField
                    hideLabel
                    value={formData.spouseLastName || ""}
                    onChange={(e) => setField("spouseLastName", e.target.value)}
                  />
                </Field>
                <Field
                  label="เบอร์โทรคู่สมรส"
                  className="col-span-12 md:col-span-3"
                >
                  <InputField
                    hideLabel
                    value={formData.spouseTel || ""}
                    onChange={(e) => setField("spouseTel", e.target.value)}
                  />
                </Field>
              </>
            )}
          </div>
        </div>

        {/* Right Column: Request Info & Status */}
        <div className="lg:col-span-4 space-y-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
        <div className="grid grid-cols-2 gap-4">
          <Field label="สาขา" required>
            <LookupField
              label=""
              value={formData.branch}
              placeholder="เลือกสาขา"
              onClick={() => setModalOpen?.("branch", true)}
            />
          </Field>
          <Field label="พนักงานขาย" required>
            <LookupField
              label=""
              value={formData.salesperson}
              placeholder="พนักงานขาย"
              onClick={() => setModalOpen?.("salesperson", true)}
            />
          </Field>
        </div>

        {(isHirePurchase || isFinance) && (
          <Field label="บริษัท" required>
            <LookupField
              label=""
              value={formData.company}
              placeholder="เลือกบริษัท"
              onClick={() => setModalOpen?.("company", true)}
            />
          </Field>
        )}

        {isFinance && (
          <Field label="บริษัทไฟแนนซ์" required>
            <LookupField
              label=""
              value={formData.financeCompany}
              placeholder="เลือกไฟแนนซ์"
              onClick={() => setModalOpen?.("financeCompany", true)}
            />
          </Field>
        )}

        <div className="grid grid-cols-2 gap-4">
            <Field label="เลขที่ใบคำขอ">
              <InputField
                hideLabel
                value={formData.creditRequestNo || ""}
                onChange={(e) => setField("creditRequestNo", e.target.value)}
              />
            </Field>

            <Field label="วันที่สร้างใบคำขอ" required>
              <DatePicker
                value={formData.requestDate}
                onChange={(val) => setField("requestDate", val)}
              />
            </Field>
          </div>

          <Field label="ผลพิจารณา" required>
            <select
              className={`${inputCls} ${formData.approvalStatus === "R" ? "text-red-600 font-bold" : ""}`}
              value={formData.approvalStatus || "O"}
              onChange={(e) => setField("approvalStatus", e.target.value)}
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>
    </fieldset>
  );
};
