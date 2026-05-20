<<<<<<< HEAD
import { useEffect, useMemo, useState, useRef } from "react";
import { TbPlus, TbX, TbBook2 } from "react-icons/tb";
import { FaBuildingColumns } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import LookupInput from "../../../../../components/LookupInput";
import type { LookupColumn } from "../../../../../components/LookupModal";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { passbookApi } from "../services/passbookApi";
import type { DepositAccountFormData, DepositAccount } from "../types";
import {
  MOCK_BANKS as BANK_LOOKUP_DATA,
  MOCK_CHART_OF_ACCOUNTS as CHART_OF_ACCOUNTS_DATA,
} from "@/mocks";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
=======
﻿import { useEffect, useMemo, useState, useRef } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX, TbBook2 } from 'react-icons/tb';
import { FaBuildingColumns } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';
import LookupInput from '../../../../../components/LookupInput';
import type { LookupColumn } from '../../../../../components/LookupModal';

import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { filterItems } from '../../../shared/utils/filterUtils';
import { passbookApi } from '../services/passbookApi';
import type { DepositAccountFormData, DepositAccount } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
>>>>>>> c210bc1da257681e17a68602b96640504cae594f

const defaultFormData: DepositAccountFormData = {
  account_number: "",
  bank_code: "",
  bank_name: "",
  description: "",
  account_code: "",
  account_name: "",
  notes: "",
  is_active: true,
};

// Bank lookup columns for LookupModal
const bankLookupColumns: LookupColumn[] = [
  { key: "bank_code", label: "รหัสธนาคาร" },
  { key: "bank_name", label: "ชื่อธนาคาร" },
];

// Chart of Accounts lookup columns
const chartOfAccountsLookupColumns: LookupColumn[] = [
  { key: "account_code", label: "รหัสบัญชี" },
  { key: "account_name", label: "ชื่อบัญชี" },
  { key: "account_group", label: "กลุ่มบัญชี" },
];

// PassBook lookup columns for existing accounts
const passbookLookupColumns: LookupColumn[] = [
  { key: "account_number", label: "เลขที่บัญชี" },
  { key: "bank_name", label: "ธนาคาร" },
  { key: "description", label: "ชื่อบัญชี" },
];

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const PassBookPage = () => {
  const [items, setItems] = useState<DepositAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<DepositAccountFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: [
          "account_number",
          "bank_name",
          "description",
          "account_code",
        ],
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

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await passbookApi.getAll();
      // Map API response to include id field for DashboardMainTable compatibility
      const mappedData = data.map((item: any) => ({
        ...item,
        id: item.passbook_id,
      }));
      setItems(mappedData);
    } catch (err) {
      console.error("Error fetching deposit accounts:", err);
      await Alert.error(
        "ไม่สามารถโหลดข้อมูลได้",
        err instanceof Error ? err.message : "ไม่สามารถดึงข้อมูลบัญชีนำฝากได้",
      );
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDefinition<DepositAccount>[] = [
    {
      header: "เลขที่บัญชี",
      key: "account_number",
      width: "18%",
      render: (item) => (
        <span className="font-medium text-gray-900">{item.account_number}</span>
      ),
    },
    {
      header: "ธนาคาร",
      key: "bank_name",
      width: "15%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">{item.bank_name}</div>
          <div className="text-xs text-gray-500">{item.bank_code || "-"}</div>
        </div>
      ),
    },
    {
      header: "ชื่อบัญชี",
      key: "description",
      width: "20%",
      render: (item) => (
        <span className="text-sm text-gray-700">{item.description || "-"}</span>
      ),
    },
    {
      header: "รหัสบัญชี",
      key: "account_code",
      width: "20%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">
            {item.account_code || "-"}
          </div>
          <div className="text-xs text-gray-500">{item.account_name || ""}</div>
        </div>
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
      width: "15%",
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
      !formData.account_number.trim() ||
      !formData.bank_code.trim() ||
      !formData.description.trim()
    ) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกเลขที่บัญชี ธนาคาร และชื่อบัญชี",
      );
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await passbookApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? { ...updated, id: updated.passbook_id }
              : item,
          ),
        );
      } else {
        const created = await passbookApi.create(formData);
        setItems((prev) => [...prev, { ...created, id: created.passbook_id }]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving deposit account:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลบัญชีนำฝากได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: DepositAccount) => {
    setEditingId(item.id);
    setFormData({
      account_number: item.account_number,
      bank_code: item.bank_code,
      bank_name: item.bank_name,
      description: item.description,
      account_code: item.account_code,
      account_name: item.account_name,
      notes: item.notes ?? "",
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const payload: DepositAccountFormData = {
      account_number: item.account_number,
      bank_code: item.bank_code,
      bank_name: item.bank_name,
      description: item.description,
      account_code: item.account_code,
      account_name: item.account_name,
      notes: item.notes ?? "",
      is_active: value,
    };

    try {
      const updated = await passbookApi.update(item.passbook_id, payload);
      setItems((prev) =>
        prev.map((it) =>
          it.id === id ? { ...updated, id: updated.passbook_id } : it,
        ),
      );
      await Alert.success("อัพเดตสถานะ", "สถานะถูกอัพเดตเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error toggling active:", err);
      await Alert.error(
        "อัพเดตสถานะไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถอัพเดตสถานะได้",
      );
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      await passbookApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting deposit account:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลบัญชีนำฝากได้",
      );
    }
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          เพิ่มข้อมูล
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหาเลขที่บัญชี, ธนาคาร, ชื่อบัญชี..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สมุดบัญชีนำฝาก"
        subtitle="Setup รหัสบัญชีนำฝาก - จัดการข้อมูลบัญชีนำฝากเงิน"
        icon={FaBuildingColumns}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId !== null ? "แก้ไขบัญชีนำฝาก" : "เพิ่มบัญชีนำฝากใหม่"}
          icon={TbBook2}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Account Number with Lookup */}
            <LookupInput
              label="เลขที่บัญชี"
              placeholder="เช่น 123-4-56789-0"
              value={formData.account_number}
              displayValue={formData.account_number}
              onChange={(value) =>
                setFormData({ ...formData, account_number: value })
              }
              onSelect={(item) => {
                const selectedItem = item as unknown as DepositAccount;
                setFormData({
                  ...formData,
                  account_number: String(selectedItem.account_number ?? ""),
                  bank_code: String(selectedItem.bank_code ?? ""),
                  bank_name: String(selectedItem.bank_name ?? ""),
                  description: String(selectedItem.description ?? ""),
                  account_code: String(selectedItem.account_code ?? ""),
                  account_name: String(selectedItem.account_name ?? ""),
                });
              }}
              lookupColumns={passbookLookupColumns}
              lookupData={items as unknown as Record<string, unknown>[]}
              lookupTitle="ค้นหาบัญชีนำฝาก"
              required
            />

            {/* Bank with Lookup */}
            <LookupInput
              label="ธนาคาร"
              placeholder="เลือกธนาคาร..."
              value={formData.bank_code}
              displayKey="bank_name"
              onChange={(value) =>
                setFormData({ ...formData, bank_code: value })
              }
              onSelect={(item) => {
                setFormData({
                  ...formData,
                  bank_code: String(
                    (item as unknown as (typeof BANK_LOOKUP_DATA)[0])
                      .bank_code ?? "",
                  ),
                  bank_name: String(
                    (item as unknown as (typeof BANK_LOOKUP_DATA)[0])
                      .bank_name ?? "",
                  ),
                });
              }}
              lookupColumns={bankLookupColumns}
              lookupData={
                BANK_LOOKUP_DATA as unknown as Record<string, unknown>[]
              }
              lookupTitle="ค้นหาธนาคาร"
              required
            />

            {/* Description/Account Name */}
            <FormInput
              label="ชื่อบัญชี"
              placeholder="เช่น บัญชีออมทรัพย์ - สาขาเซ็นทรัลพลาซา"
              value={formData.description}
              onChange={(value) =>
                setFormData({ ...formData, description: String(value) })
              }
              required
            />

            {/* Account Code with Lookup - Chart of Accounts */}
            <LookupInput
              label="รหัสบัญชี"
              placeholder="เลือกรหัสบัญชี..."
              value={formData.account_code}
              displayKey="account_name"
              onChange={(value) =>
                setFormData({ ...formData, account_code: value })
              }
              onSelect={(item) => {
                setFormData({
                  ...formData,
                  account_code: String(
                    (item as unknown as (typeof CHART_OF_ACCOUNTS_DATA)[0])
                      .account_code ?? "",
                  ),
                  account_name: String(
                    (item as unknown as (typeof CHART_OF_ACCOUNTS_DATA)[0])
                      .account_name ?? "",
                  ),
                });
              }}
              lookupColumns={chartOfAccountsLookupColumns}
              lookupData={
                CHART_OF_ACCOUNTS_DATA as unknown as Record<string, unknown>[]
              }
              lookupTitle="ค้นหารหัสบัญชี "
            />

            {/* Notes - Text Area */}
            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ"
                placeholder="รายละเอียดเพิ่มเติม..."
                type="textarea"
                rows={4}
                value={formData.notes || ""}
                onChange={(value) =>
                  setFormData({ ...formData, notes: String(value) })
                }
              />
            </div>

            {/* Active Status */}
            <div className="flex items-center">
              <IsActive
                value={Boolean(formData.is_active ?? true)}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
      )}

      <DashboardMainTable
        title="รายการบัญชีนำฝาก"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaBuildingColumns}
        columns={columns}
        data={paginatedItems}
        loading={loading}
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
  );
};

export default PassBookPage;
