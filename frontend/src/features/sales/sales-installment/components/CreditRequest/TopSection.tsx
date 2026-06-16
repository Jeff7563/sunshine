import { FormField as Field, InputField, LookupField, } from "@/components/forms";
import DatePicker from "@/components/forms/DatePicker";
import { Button, SectionTitle } from '@/components';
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
    "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white";

  return (
    <fieldset disabled={readOnly} className={`p-8 pb-4 flex flex-col gap-6 shrink-0 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: ID Card and Address */}
        <div className="lg:col-span-8 relative space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-indigo-100/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-100/80 text-indigo-600 rounded-xl shadow-inner">
                  <TbIdBadge size={22} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-indigo-900 tracking-tight">ข้อมูลผู้ซื้อ (ตามบัตรประชาชน)</h3>
                  <p className="text-xs text-indigo-600/70 mt-0.5">เสียบบัตรประชาชนเพื่ออ่านข้อมูล</p>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={TbIdBadge}
                className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all shadow-sm"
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

            <div className="grid grid-cols-12 gap-5">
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

            <div className="grid grid-cols-12 gap-5">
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

            <div className="grid grid-cols-12 gap-5">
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

            <div className="grid grid-cols-12 gap-5 pt-2 border-t border-indigo-50/50">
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
        <div className="lg:col-span-4 space-y-5 lg:border-l lg:border-slate-100 lg:pl-6">
          <h4 className="text-base font-bold text-slate-800 tracking-tight pb-3 border-b border-slate-100">ข้อมูลคำขอสินเชื่อ</h4>
          
          <div className="grid grid-cols-2 gap-5">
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

          <div className="grid grid-cols-2 gap-5">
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
              className={`${inputCls} font-medium h-[46px] ${formData.approvalStatus === "R" ? "text-red-600 bg-red-50 border-red-200" : "text-primary-700 bg-primary-50 border-primary-200"}`}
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
