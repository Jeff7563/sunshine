import { TbCheck,  TbUser, TbMap2, TbCar } from "react-icons/tb";
import type { CustomerProfileTab } from "../types";

interface Step {
  id: CustomerProfileTab | "save";
  number: number;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const STEPS: Step[] = [
  {
    id: "history",
    number: 1,
    label: "ประวัติลูกค้า",
    icon: <TbUser size={20} />,
    description: "ข้อมูลส่วนตัวลูกค้า",
  },
  {
    id: "address",
    number: 2,
    label: "ที่อยู่ลูกค้า",
    icon: <TbMap2 size={20} />,
    description: "จัดการข้อมูลที่อยู่",
  },
  {
    id: "salesInfo",
    number: 3,
    label: "ข้อมูลการขาย",
    icon: <TbCar size={20} />,
    description: "ระดับการขายและเครดิต",
  },
  {
    id: "preview",
    number: 4,
    label: "ตรวจสอบข้อมูล",
    icon: <TbCheck size={20} />,
    description: "ตรวจสอบก่อนบันทึก",
  },
];

interface CustomerProfileStepperProps {
  activeTab: CustomerProfileTab;
  onStepClick: (step: Step) => void;
  completedSteps?: Set<CustomerProfileTab>;
  showSalesLevel?: boolean;
}

const CustomerProfileStepper = ({
  activeTab,
  onStepClick,
  completedSteps = new Set(),
  showSalesLevel = true,
}: CustomerProfileStepperProps) => {
  const getStepStatus = (step: Step): "completed" | "current" | "pending" => {
    if (step.id === activeTab) return "current";
    if (completedSteps.has(step.id as CustomerProfileTab)) return "completed";
    return "pending";
  };

  const handleStepClick = (step: Step) => {
    onStepClick(step);
  };

  const currentSteps = showSalesLevel ? STEPS : STEPS.filter(s => s.id !== "salesInfo");

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
      <div className="p-6">
        <div className="flex items-center justify-between">
          {currentSteps.map((step, index) => {
            const status = getStepStatus(step);
            const isLast = index === currentSteps.length - 1;

            return (
              <div key={step.id} className="flex items-center flex-1">
                {/* Step Button */}
                <button
                  type="button"
                  onClick={() => handleStepClick(step)}
                  className={`group flex flex-col items-center gap-2 flex-1 transition-all ${
                    status === "current"
                      ? "cursor-pointer"
                      : "cursor-pointer hover:scale-105"
                  }`}
                >
                  {/* Step Circle */}
                  <div
                    className={`relative flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-200 ${
                      status === "completed"
                        ? "bg-green-500 border-green-500 text-white"
                        : status === "current"
                        ? "bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-200/60"
                        : "bg-white border-gray-300 text-gray-400 group-hover:border-primary-300"
                    }`}
                  >
                    {status === "completed" ? (
                      <TbCheck size={20} strokeWidth={3} />
                    ) : (
                      <span className="text-sm font-bold">{index + 1}</span>
                    )}
                  </div>

                  {/* Step Labels */}
                  <div className="text-center">
                    <p
                      className={`text-sm font-semibold transition-colors ${
                        status === "current"
                          ? "text-primary-600"
                          : status === "completed"
                          ? "text-green-600"
                          : "text-gray-500 group-hover:text-gray-700"
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-xs text-gray-400">{step.description}</p>
                  </div>
                </button>

                {/* Connector Line */}
                {!isLast && (
                  <div className="flex items-center justify-center px-2">
                    <div
                      className={`h-0.5 w-12 transition-all duration-200 ${
                        index < currentSteps.length - 1 &&
                        (status === "completed" ||
                          (status === "current" &&
                            currentSteps[index + 1]?.id !== "save"))
                          ? "bg-primary-500"
                          : "bg-gray-200"
                      }`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CustomerProfileStepper;
