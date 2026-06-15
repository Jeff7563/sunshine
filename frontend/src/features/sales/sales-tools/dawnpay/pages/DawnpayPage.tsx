import { useState } from "react";
import { FaFileInvoice, FaXmark, FaCheck } from "react-icons/fa6";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import FormSection from "@/features/parameters/shared/components/FormSection";
import LookupInput from "@/components/forms/LookupInput";
import type { LookupColumn } from "@/components/forms/LookupModal";
import { Alert } from "@/utils/sweetalert";
import type { DawnpayContract, DawnpayFormData } from "../types";

const INITIAL_DAWNPAY_FORM: DawnpayFormData = {
  contract_number: "",
};

const lookupColumns: LookupColumn[] = [
  { key: "contract_number", label: "เลขที่สัญญา" },
  { key: "customer_code", label: "รหัสลูกค้า" },
  { key: "customer_name", label: "ชื่อลูกค้า" },
  { key: "customer_surname", label: "สกุลลูกค้า" },
  { key: "chassis_number", label: "เลขตัวถัง" },
  { key: "booking_number", label: "เลขใบจอง" },
  { key: "registration_number", label: "เลขทะเบียน" },
];

// --- Component ----------------------------------------------------------------

const DawnpayPage = () => {
  const [formData, setFormData] =
    useState<DawnpayFormData>(INITIAL_DAWNPAY_FORM);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // Mock data for lookup - replace with actual API call
  const lookupData: DawnpayContract[] = [
    {
      id: 1,
      contract_number: "CT2024001",
      customer_code: "C001",
      customer_name: "สมชาย",
      customer_surname: "ใจดี",
      chassis_number: "CH001",
      booking_number: "BK001",
      registration_number: "กข1234",
      amount: 15000,
      status: "active",
    },
    {
      id: 2,
      contract_number: "CT2024002",
      customer_code: "C002",
      customer_name: "วิภาวี",
      customer_surname: "สุขใจ",
      chassis_number: "CH002",
      booking_number: "BK002",
      registration_number: "กค5678",
      amount: 25000,
      status: "active",
    },
    {
      id: 3,
      contract_number: "CT2024003",
      customer_code: "C003",
      customer_name: "นาย",
      customer_surname: "ประยุทธ์",
      chassis_number: "CH003",
      booking_number: "BK003",
      registration_number: "กง9012",
      amount: 30000,
      status: "pending",
    },
  ];

  const getContractDisplay = (contractNumber: string) => {
    if (!contractNumber) return "";
    const selected = lookupData.find(
      (item) => item.contract_number === contractNumber,
    );
    if (!selected) return contractNumber;
    return `${selected.contract_number} - ${selected.customer_name}`;
  };

  const updateField = <K extends keyof DawnpayFormData>(
    key: K,
    value: DawnpayFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleProcess = async () => {
    if (!formData.contract_number) {
      Alert.warning("กรุณาระบุข้อมูล", "กรุณากรอกเลขที่สัญญา");
      return;
    }

    
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);
          Alert.close();
          Alert.success("สำเร็จ", "ดำเนินการยกเลิกใบเสร็จเรียบร้อยแล้ว");
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  const handleClose = () => {
    setFormData(INITIAL_DAWNPAY_FORM);
    setProgress(0);
    setIsProcessing(false);
  };

  const getProgressText = () => {
    if (isProcessing) return "กำลังดำเนินการ...";
    if (progress > 0) return "เสร็จสิ้น";
    return "รอดำเนินการ";
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="Dawnpay กรณียกเลิกใบเสร็จ"
        subtitle="จัดการการยกเลิกใบเสร็จ Dawnpay"
        icon={FaFileInvoice}
      />

      {/* Main Form Card */}
      <FormSection
        id="form-section"
        title="กรอกข้อมูลสัญญา"
        icon={FaFileInvoice}
      >
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Contract Number Input with Lookup */}
          <LookupInput
            label="เลขที่สัญญา"
            placeholder="เช่น CT2024001"
            value={formData.contract_number}
            displayValue={getContractDisplay(formData.contract_number)}
            onChange={(value) => updateField("contract_number", value)}
            onSelect={(item) =>
              updateField("contract_number", String((item.contract_number as string) || ""))
            }
            lookupColumns={lookupColumns}
            lookupData={lookupData as unknown as Record<string, unknown>[]}
            lookupTitle="ค้นหาเลขที่สัญญา"
            required
            lazy={false}
            selectOnRowClick={true}
          />

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-gray-600">
                {getProgressText()}
              </span>
              <span className="font-semibold text-gray-600">{progress}%</span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ease-out rounded-full ${
                  progress === 100 ? "bg-green-500" : "bg-primary-500"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isProcessing}
              className="px-8 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-gray-200"
            >
              <div className="flex items-center gap-2">
                <FaXmark size={16} />
                <span>ยกเลิก</span>
              </div>
            </button>
            <button
              type="button"
              onClick={handleProcess}
              disabled={
                !formData.contract_number || isProcessing || progress === 100
              }
              className={`px-8 py-2.5 rounded-xl text-sm font-semibold shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center gap-2 ${
                !formData.contract_number || isProcessing || progress === 100
                  ? "bg-gray-200 text-gray-500 border border-gray-200"
                  : "bg-primary-500 text-white shadow-primary-200 border border-primary-400 hover:bg-primary-600 hover:border-primary-500"
              }`}
            >
              <FaCheck size={16} />
              <span>ตกลง</span>
            </button>
          </div>
        </div>
      </FormSection>
    </div>
  );
};

export default DawnpayPage;
