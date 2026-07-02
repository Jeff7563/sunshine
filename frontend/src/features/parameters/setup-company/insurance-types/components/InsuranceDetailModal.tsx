import ModalFrame from "@/components/ui/Modal/ModalFrame";
import { formatDateDMY } from '@/utils/core/format';
import type { OgSetInsurverseCompanyRecord } from "@/regionAPI/og/og_set_insurverse_company/types";
import { formatInsuranceDuration } from '@/regionAPI/ins/ins_insurance_types/utils/insuranceDuration';
import DetailField from "./DetailField";

interface InsuranceDetailModalProps {
  item: OgSetInsurverseCompanyRecord;
  onClose: () => void;
}

const InsuranceDetailModal = ({ item, onClose }: InsuranceDetailModalProps) => (
  <ModalFrame
    title="รายละเอียดข้อมูลประกันภัย"
    onClose={onClose}
    subtitle={`${item.insurance_type_code ?? "-"} - ${item.insurance_type_name ?? "-"}`}
  >
    <div className="space-y-6">
      <section>
        <h4 className="text-sm font-semibold text-slate-700 mb-3">
          ประเภทประกัน
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DetailField label="รหัสประเภท">
            {item.insurance_type_code ?? "-"}
          </DetailField>
          <DetailField label="ชื่อประเภท">
            {item.insurance_type_name ?? "-"}
          </DetailField>
        </div>
      </section>

      <section>
        <h4 className="text-sm font-semibold text-slate-700 mb-3">
          บริษัทประกัน
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DetailField label="รหัสบริษัท">
            {item.insurverse_company_code}
          </DetailField>
          <DetailField label="ชื่อบริษัท">
            {item.insurverse_company_name}
          </DetailField>
          <DetailField label="เลขประจำตัวภาษี">
            {item.insurverse_tax_id || "-"}
          </DetailField>
          <DetailField label="เบอร์โทรศัพท์">
            {item.insurverse_phone_number1 || "-"}
          </DetailField>
          <DetailField label="ที่อยู่">
            {item.insurverse_address_line1 || "-"}
          </DetailField>
          <DetailField label="คอมมิชชันประกันภัย %">
            {item.insurverse_commission_insurance_pct ?? "-"}
          </DetailField>
        </div>
      </section>

      <section>
        <h4 className="text-sm font-semibold text-slate-700 mb-3">
          ยี่ห้อและรุ่น
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DetailField label="ยี่ห้อ">{item.brand_name || "-"}</DetailField>
          <DetailField label="รุ่น">{item.submodel_name || "-"}</DetailField>
        </div>
      </section>

      <section>
        <h4 className="text-sm font-semibold text-slate-700 mb-3">
          ระยะเวลาและสถานะ
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DetailField label="ระยะเวลาประกัน">
            {formatInsuranceDuration(item)}
          </DetailField>
          <DetailField label="วันเปิดใช้">
            {formatDateDMY(item.insurance_activation_date)}
          </DetailField>
          <DetailField label="วันหมดอายุ">
            {formatDateDMY(item.insurance_expiry_date)}
          </DetailField>
          <DetailField label="สถานะ">
            <span
              className={
                item.insurverse_is_active !== false
                  ? "text-green-600"
                  : "text-red-600"
              }
            >
              {item.insurverse_is_active !== false ? "เปิด" : "ปิด"}
            </span>
          </DetailField>
          <DetailField label="หมายเหตุ">
            {item.insurverse_remark || "-"}
          </DetailField>
        </div>
      </section>
    </div>
  </ModalFrame>
);

export default InsuranceDetailModal;
