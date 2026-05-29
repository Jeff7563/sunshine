import { useState, useMemo, useRef, useEffect } from "react";
import { TbX, TbReceipt2 } from "react-icons/tb";
import { FaMoneyBillTransfer } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import { LookupInput } from '@/components';
import type { LookupColumn } from '@/components/forms/LookupModal';

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import { DashboardMainTable } from '@/components';
import { filterItems } from "../../../shared/utils/filterUtils";

import type { PaymentItemFormData, PaymentItemItem } from "../types";
import {
  MOCK_PAYMENT_CODES as PAYMENT_ITEM_CODE_LOOKUP_DATA,
  MOCK_CHART_OF_ACCOUNTS as CHART_OF_ACCOUNTS_DATA,
} from "@/mocks";
import type { ColumnDefinition } from '@/components';
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";

const getPaymentItemCodeDisplay = (code: string): string => {
  if (!code) return "";
  const selected = PAYMENT_ITEM_CODE_LOOKUP_DATA.find(
    (item) => item.code === code,
  );
  if (!selected) return code;
  return `${selected.code} - ${selected.name}`;
};

const getReceivingAccountDisplay = (code: string): string => {
  if (!code) return "";
  const selected = CHART_OF_ACCOUNTS_DATA.find(
    (item) => item.account_code === code,
  );
  if (!selected) return code;
  return `${selected.account_code} - ${selected.account_name}`;
};

const getPaymentAccountDisplay = (code: string): string => {
  if (!code) return "";
  const selected = CHART_OF_ACCOUNTS_DATA.find(
    (item) => item.account_code === code,
  );
  if (!selected) return code;
  return `${selected.account_code} - ${selected.account_name}`;
};

const getOtherReceivableAccountDisplay = (code: string): string => {
  if (!code) return "";
  const selected = CHART_OF_ACCOUNTS_DATA.find(
    (item) => item.account_code === code,
  );
  if (!selected) return code;
  return `${selected.account_code} - ${selected.account_name}`;
};

const emptyFormData: PaymentItemFormData = {
  payment_item_code: "",
  payment_item_name: "",
  receiving_account_code: "",
  receiving_account_name: "",
  payment_account_code: "",
  payment_account_name: "",
  other_receivable_account_code: "",
  other_receivable_account_name: "",
  wht_percentage: "",
  description: "",
  includes_vat: false,
  is_expense_side: false,
  show_paid_on_behalf_of_finance: false,
  is_registration_fee: false,
  is_active: true,
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const PaymentItemSetup = () => {
  const [items, setItems] = useState<PaymentItemItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<PaymentItemFormData>({
    ...emptyFormData,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const paymentItemCodeLookupColumns: LookupColumn[] = [
    { key: "code", label: "รหัสรายการ" },
    { key: "name", label: "ชื่อรายการ" },
    { key: "description", label: "รายละเอียด" },
  ];

  const receivingAccountLookupColumns: LookupColumn[] = [
    { key: "account_code", label: "รหัสบัญชี" },
    { key: "account_name", label: "ชื่อบัญชี" },
    { key: "account_type", label: "ประเภท" },
    { key: "account_group", label: "กลุ่มบัญชี" },
  ];

  const paymentAccountLookupColumns: LookupColumn[] = [
    { key: "account_code", label: "รหัสบัญชี" },
    { key: "account_name", label: "ชื่อบัญชี" },
    { key: "account_type", label: "ประเภท" },
    { key: "account_group", label: "กลุ่มบัญชี" },
  ];

  const otherReceivableAccountLookupColumns: LookupColumn[] = [
    { key: "account_code", label: "รหัสบัญชี" },
    { key: "account_name", label: "ชื่อบัญชี" },
    { key: "account_type", label: "ประเภท" },
    { key: "account_group", label: "กลุ่มบัญชี" },
  ];

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["payment_item_code", "payment_item_name"],
      }),
    [items, searchTerm],
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<PaymentItemItem>[] = [
    {
      header: "รหัสรายการชำระเงิน",
      key: "payment_item_code",
      width: "15%",
      render: (item) => (
        <span className="font-medium text-gray-900">
          {item.payment_item_code}
        </span>
      ),
    },
    {
      header: "ชื่อรายการ",
      key: "payment_item_name",
      width: "15%",
      render: (item) => (
        <span className="text-sm text-gray-700">{item.payment_item_name}</span>
      ),
    },
    {
      header: "บัญชีรับเงิน",
      key: "receiving_account_code",
      width: "15%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">
            {item.receiving_account_code}
          </div>
          <div className="text-xs text-gray-500">
            {item.receiving_account_name || "-"}
          </div>
        </div>
      ),
    },
    {
      header: "บัญชีจ่ายเงิน",
      key: "payment_account_code",
      width: "15%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">
            {item.payment_account_code}
          </div>
          <div className="text-xs text-gray-500">
            {item.payment_account_name || "-"}
          </div>
        </div>
      ),
    },
    {
      header: "WHT %",
      key: "wht_percentage",
      width: "8%",
      align: "center",
      render: (item) => (
        <span className="text-sm font-medium text-gray-700">
          {item.wht_percentage !== null ? `${item.wht_percentage}%` : "-"}
        </span>
      ),
    },
    {
      header: "VAT",
      key: "includes_vat",
      width: "8%",
      align: "center",
      render: (item) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.includes_vat
            ? "bg-green-100 text-green-800"
            : "bg-gray-100 text-gray-600"
            }`}
        >
          {item.includes_vat ? "ใช่" : "ไม่ใช่"}
        </span>
      ),
    },
    {
      header: "ค่าจดทะเบียน",
      key: "is_registration_fee",
      width: "10%",
      align: "center",
      render: (item) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.is_registration_fee
            ? "bg-blue-100 text-blue-800"
            : "bg-gray-100 text-gray-600"
            }`}
        >
          {item.is_registration_fee ? "ใช่" : "ไม่ใช่"}
        </span>
      ),
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            item.is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const validateForm = () => {
    if (
      !formData.payment_item_code.trim() ||
      !formData.payment_item_name.trim()
    ) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสและชื่อรายการชำระเงิน");
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData({ ...emptyFormData });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingId !== null) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...formData, id: editingId } : item,
          ),
        );
      } else {
        const newId =
          items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1;
        setItems((prev) => [...prev, { ...formData, id: newId }]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving payment item:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: PaymentItemItem) => {
    setEditingId(item.id);
    setFormData({
      payment_item_code: item.payment_item_code,
      payment_item_name: item.payment_item_name,
      receiving_account_code: item.receiving_account_code,
      receiving_account_name: item.receiving_account_name,
      payment_account_code: item.payment_account_code,
      payment_account_name: item.payment_account_name,
      other_receivable_account_code: item.other_receivable_account_code,
      other_receivable_account_name: item.other_receivable_account_name,
      wht_percentage: item.wht_percentage,
      description: item.description,
      includes_vat: item.includes_vat,
      is_expense_side: item.is_expense_side,
      show_paid_on_behalf_of_finance: item.show_paid_on_behalf_of_finance,
      is_registration_fee: item.is_registration_fee,
      is_active: item.is_active,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    setItems((prev) => prev.filter((item) => item.id !== id));
    await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
  };

  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหารหัสกลุ่ม, ชื่อกลุ่ม..."
      />
      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
      )}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <SetupPageHeader
        title="ชำระเงินค่า"
        subtitle="กำหนดค่าต่างๆ ที่เกี่ยวข้องกับรายการชำระเงิน"
        icon={FaMoneyBillTransfer}
      />

      {(showForm || editingId !== null) && (
        <div className="fixed inset-0 bg-gray-50 z-[60] flex flex-col w-screen h-screen overflow-hidden">
          <div className="flex-1 overflow-auto p-4 md:p-8 w-full max-w-7xl mx-auto">
            <FormSection
              ref={formSectionRef}
              title={
                editingId !== null
                  ? "แก้ไขข้อมูลรายการชำระเงิน"
                  : "เพิ่มรายการชำระเงินใหม่"
              }
              icon={TbReceipt2}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <LookupInput
                    label="รหัสค่าชำระ"
                    displayValue={getPaymentItemCodeDisplay(
                      formData.payment_item_code,
                    )}
                    placeholder="เลือกรหัสรายการ..."
                    value={formData.payment_item_code}
                    onChange={(value) =>
                      setFormData({ ...formData, payment_item_code: value })
                    }
                    onSelect={(item) => {
                      setFormData({
                        ...formData,
                        payment_item_code: String((item as any).code ?? ""),
                      });
                    }}
                    lookupColumns={paymentItemCodeLookupColumns}
                    lookupData={PAYMENT_ITEM_CODE_LOOKUP_DATA}
                    lookupTitle="เลือกรหัสรายการชำระเงิน"
                    required
                  />
                </div>
                <FormInput
                  label="ค่าชำระ"
                  placeholder="ระบุชื่อรายการ (เช่น Transfer Fee, Installation Fee)"
                  value={formData.payment_item_name}
                  onChange={(value) =>
                    setFormData({ ...formData, payment_item_name: String(value) })
                  }
                  required
                />
                <div>
                  <LookupInput
                    label="รหัสบัญชีรับ"
                    placeholder="เลือกบัญชีรับเงิน..."
                    value={formData.receiving_account_code}
                    displayValue={getReceivingAccountDisplay(
                      formData.receiving_account_code,
                    )}
                    onChange={(value) =>
                      setFormData({ ...formData, receiving_account_code: value })
                    }
                    onSelect={(item) => {
                      setFormData({
                        ...formData,
                        receiving_account_code: String(
                          (item as any).account_code ?? "",
                        ),
                        receiving_account_name: String(
                          (item as any).account_name ?? "",
                        ),
                      });
                    }}
                    lookupColumns={receivingAccountLookupColumns}
                    lookupData={CHART_OF_ACCOUNTS_DATA}
                    lookupTitle="เลือกบัญชีรับเงิน (Inbound GL)"
                  />
                </div>
                <div>
                  <LookupInput
                    label="รหัสบัญชีจ่าย"
                    placeholder="เลือกบัญชีจ่ายเงิน..."
                    value={formData.payment_account_code}
                    displayValue={getPaymentAccountDisplay(
                      formData.payment_account_code,
                    )}
                    onChange={(value) =>
                      setFormData({ ...formData, payment_account_code: value })
                    }
                    onSelect={(item) => {
                      setFormData({
                        ...formData,
                        payment_account_code: String(
                          (item as any).account_code ?? "",
                        ),
                        payment_account_name: String(
                          (item as any).account_name ?? "",
                        ),
                      });
                    }}
                    lookupColumns={paymentAccountLookupColumns}
                    lookupData={CHART_OF_ACCOUNTS_DATA}
                    lookupTitle="เลือกบัญชีจ่ายเงิน (Outbound GL)"
                  />
                </div>
                {/* ---------- Other Receivable Account ---------- */}
                <div>
                  <LookupInput
                    label="รหัสบัญชีลูกหนี้อื่น"
                    placeholder="เลือกบัญชีรับอื่นๆ..."
                    value={formData.other_receivable_account_code}
                    displayValue={getOtherReceivableAccountDisplay(
                      formData.other_receivable_account_code,
                    )}
                    onChange={(value) =>
                      setFormData({ ...formData, other_receivable_account_code: value })
                    }
                    onSelect={(item) => {
                      setFormData({
                        ...formData,
                        other_receivable_account_code: String((item as any).account_code ?? ""),
                        other_receivable_account_name: String((item as any).account_name ?? ""),
                      });
                    }}
                    lookupColumns={otherReceivableAccountLookupColumns}
                    lookupData={CHART_OF_ACCOUNTS_DATA}
                    lookupTitle="เลือกบัญชีลูกหนี้อื่น"
                  />
                </div>
                {/* ---------- WHT Percentage ---------- */}
                <FormInput
                  label="หัก ณ ที่จ่าย (%)"
                  placeholder="ระบุเปอร์เซ็นต์ (เช่น 1, 3, 5)"
                  value={formData.wht_percentage !== "" ? String(formData.wht_percentage) : ""}
                  onChange={(value) =>
                    setFormData({ ...formData, wht_percentage: value !== "" ? Number(value) : "" })
                  }
                  type="number"
                />
                {/* ---------- Description ---------- */}
                <div className="md:col-span-2 lg:col-span-3">
                  <FormInput
                    label="รายละเอียด"
                    placeholder="ระบุรายละเอียดเพิ่มเติม..."
                    value={formData.description}
                    onChange={(value) =>
                      setFormData({ ...formData, description: String(value) })
                    }
                    type="textarea"
                    rows={2}
                  />
                </div>
                {/* ---------- Conditions Checkboxes ---------- */}
                <div className="md:col-span-2 lg:col-span-3 flex flex-col gap-3">
                  <label className="block text-sm font-semibold text-gray-600">
                    เงื่อนไข
                  </label>
                  <div className="flex flex-wrap gap-6">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={!!formData.includes_vat}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            includes_vat: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm text-gray-700">มี VAT (รวมภาษี)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={!!formData.is_expense_side}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            is_expense_side: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm text-gray-700">เป็นฝั่งค่าใช้จ่าย</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={!!formData.show_paid_on_behalf_of_finance}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            show_paid_on_behalf_of_finance: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm text-gray-700">แสดงจ่ายแทนไฟแนนซ์</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={!!formData.is_registration_fee}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            is_registration_fee: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className="text-sm text-gray-700">เป็นค่าจดทะเบียน</span>
                    </label>
                  </div>
                </div>
                {/* ---------- Is Active Switch ---------- */}
                <div className="md:col-span-2 lg:col-span-3 flex items-center justify-start gap-3 mt-2">
                  <IsActive
                    value={!!formData.is_active}
                    onChange={(v) => setFormData({ ...formData, is_active: v })}
                  />
                </div>
              </div>

              {/* ---------- Form Actions ---------- */}
              <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
                <button
                  onClick={handleSubmit}
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving
                    ? "กำลังบันทึก..."
                    : editingId !== null
                      ? "บันทึกการแก้ไข"
                      : "บันทึกข้อมูล"}
                </button>
                <button
                  onClick={resetForm}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <TbX className="w-4 h-4" />
                  ยกเลิก
                </button>
              </div>
            </FormSection>
          </div>
        </div>
      )}

      {/* Main table stays behind the overlay */}
      <div className="flex-1 p-4">
        <DashboardMainTable
          title="รายการชำระค่า"
          subtitle={`${filteredItems.length} รายการ`}
          icon={TbReceipt2}
          columns={columns}
          data={paginatedItems}
          loading={false}
          headerActions={headerActions}
          pagination={{
            currentPage,
            totalItems: filteredItems.length,
            pageSize,
            onPageChange: setCurrentPage,
            onPageSizeChange: (size) => {
              setPageSize(size);
              setCurrentPage(1);
            },
            pageSizeOptions: PAGE_SIZE_OPTIONS,
          }}
        />
      </div>
    </div>
);
};

export default PaymentItemSetup;
