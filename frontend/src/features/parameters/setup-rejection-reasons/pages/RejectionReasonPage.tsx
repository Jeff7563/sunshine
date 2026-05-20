<<<<<<< HEAD
import { useEffect } from "react";
import { TbFileSad, TbList } from "react-icons/tb";
import FormInput from "../../shared/components/FormInput";
import FormSection from "../../shared/components/FormSection";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import IsActive from "../../shared/components/IsActive";
import DashboardMainTable from "../../../../components/DashboardMainTable";
import type { ColumnDefinition } from "../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../setup-product/shared/hooks/useSetupCrud";
import SetupFormActions from "../../setup-product/shared/components/SetupFormActions";
import ActionButtons from "../../shared/components/ActionButtons";
import type { RejectionReasonItem, RejectionReasonFormData } from "../types";
import { INITIAL_REJECTION_REASON_FORM } from "../../../../mocks";
import { useRejectionReason } from "../hooks/useRejectionReason";
import { rejectionReasonApi } from "../services/rejectionReasonApi";
import { Alert } from "@/utils/sweetalert";
=======
﻿import { useEffect } from 'react';
import { TbFileSad, TbList } from 'react-icons/tb';
import FormInput from '../../shared/components/FormInput';
import FormSection from '../../shared/components/FormSection';
import SetupPageHeader from '../../shared/components/SetupPageHeader';
import IsActive from '../../shared/components/IsActive';
import DashboardMainTable from '../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../components/DashboardMainTable';
import { useSetupCrud } from '../../setup-product/shared/hooks/useSetupCrud';
import SetupFormActions from '../../setup-product/shared/components/SetupFormActions';
import ActionButtons from '../../shared/components/ActionButtons';
import type { RejectionReasonItem, RejectionReasonFormData } from '../types';
import { useRejectionReason } from '../hooks/useRejectionReason';
import { rejectionReasonApi } from '../services/rejectionReasonApi';
import { Alert } from '@/utils/sweetalert';
>>>>>>> c210bc1da257681e17a68602b96640504cae594f

const RejectionReasonPage = () => {
  const { data: apiData, refetch } = useRejectionReason();

  const {
    setItems,
    editingId,
    showForm,
    formData,
    updateField,
    pagination,
    resetForm,
    handleEdit,
  } = useSetupCrud<RejectionReasonItem, RejectionReasonFormData>({
    initialData: apiData as any,
    initialForm: INITIAL_REJECTION_REASON_FORM as any,
    idField: "id",
    searchFields: ["reason_code", "name", "description"],
    toFormData: (item: RejectionReasonItem) => ({
      reason_code: item.reason_code ?? "",
      name: item.name,
      description: item.description ?? "",
      is_active: item.is_active ?? true,
    }),
    toItem: (form: RejectionReasonFormData, id: number) => ({
      id,
      ...form,
    }),
    validate: (form: RejectionReasonFormData) =>
      !form.name ? "กรุณากรอกชื่อเหตุผล" : null,
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบเหตุผลการปฏิเสธนี้?",
    entityLabel: "เหตุผลการปฏิเสธ",
  });

  // Sync items when API data changes
  useEffect(() => {
    if (apiData.length > 0) {
      setItems(apiData as any);
    }
  }, [apiData, setItems]);

  const onSave = async () => {
    if (!formData.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อเหตุผล");
      return;
    }

    try {
      if (editingId !== null) {
        await rejectionReasonApi.update(editingId, formData);
        Alert.success(
          "อัพเดตสำเร็จ",
          "ข้อมูลเหตุผลอาสาสมัครถูกอัพเดตเรียบร้อยแล้ว",
        );
      } else {
        await rejectionReasonApi.create(formData);
        Alert.success(
          "บันทึกสำเร็จ",
          "ข้อมูลเหตุผลอาสาสมัครถูกบันทึกเรียบร้อยแล้ว",
        );
      }
      resetForm();
      refetch();
    } catch (e) {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    }
  };

  const onDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบเหตุผลการปฏิเสธนี้?",
      "ยืนยันการลบ",
    );
    if (result.isConfirmed) {
      try {
        await rejectionReasonApi.delete(id);
        Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
        refetch();
      } catch (e) {
        Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบข้อมูลได้");
      }
    }
  };

  const columns: ColumnDefinition<RejectionReasonItem>[] = [
    {
      header: "รหัสเหตุผล",
      key: "reason_code",
      width: "15%",
      render: (item) => item.reason_code || "-",
    },
    {
      header: "ชื่อเหตุผล",
      key: "name",
      width: "30%",
    },
    {
      header: "คำอธิบาย",
      key: "description",
      width: "35%",
      render: (item) => item.description || "-",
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
      width: "120px",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => onDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="จัดการเหตุผลการปฏิเสธ"
        subtitle="จัดการข้อมูลเหตุผลสำหรับการปฏิเสธเอกสารหรือสถานะต่างๆ"
        icon={TbFileSad}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={
            editingId !== null
              ? "แก้ไขเหตุผลการปฏิเสธ"
              : "เพิ่มเหตุผลการปฏิเสธใหม่"
          }
          icon={TbFileSad}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="รหัสเหตุผล"
              placeholder="เช่น R001"
              value={formData.reason_code}
              onChange={(v) => updateField("reason_code", v as string)}
            />
            <FormInput
              label="ชื่อเหตุผล"
              placeholder="ระบุชื่อเหตุผลที่แสดงในระบบ"
              required
              value={formData.name}
              onChange={(v) => updateField("name", v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="คำอธิบาย / รายละเอียด"
                placeholder="ระบุรายละเอียดเพิ่มเติมของเหตุผลนี้"
                value={formData.description}
                type="textarea"
                rows={2}
                onChange={(v) => updateField("description", v as string)}
              />
            </div>
          </div>
          <div className="mt-4">
            <IsActive
              value={!!formData.is_active}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={onSave}
          />
        </FormSection>
      )}

      <DashboardMainTable<RejectionReasonItem>
        title="รายการเหตุผลการปฏิเสธ"
        subtitle="เหตุผลทั้งหมดที่บันทึกไว้"
        icon={TbList}
        columns={columns}
        data={pagination.pagedItems}
      />
    </div>
  );
};

export default RejectionReasonPage;
