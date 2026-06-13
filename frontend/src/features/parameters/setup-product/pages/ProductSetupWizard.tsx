import { SectionTitle, BodyText } from '@/components';
import React, { useState } from "react";
import {
  FaPencil,
  FaSitemap,
  FaSwatchbook,
  FaPalette,
  FaGear,
  FaTableList,
  FaCheck,
  FaArrowLeft,
  FaXmark,
  FaMoneyBillWave,
  FaMoneyBillTrendUp,
} from "react-icons/fa6";

// Import existing feature components
import BrandSetup from "../product-brand/pages/BrandSetup";
import ModelSetup from "../product-model/pages/ModelSetup";
import StyleSetup from "../product-style/pages/StyleSetup";
import ColorSetup from "../product-color/pages/ColorSetup";
import SizeSetup from "../product-size/pages/SizeSetup";
import GradesSetup from "../product-grades/pages/GradesSetup";
import ProductSetup from "../product-type/pages/ProductSetup";
import ProductGroupPage from "../product-group";
import ConditionsSetup from "../product-conditions/pages/ConditionsSetup";
import VehicleSourcePage from "../product-vehicle-source/pages/vehicleSourcePage";
import TransmissionPage from "../setup-transmission/pages/TransmissionPage";
import PriceSetup from "../product-price/pages/PriceSetup";
import StandardPriceChange from "../product-standard-price/pages/StandardPriceChange";

type StepId =
  | "type-setup"
  | "brand-setup"
  | "model-setup"
  | "style-setup"
  | "color-setup"
  | "size-setup"
  | "grade-setup"
  | "group-setup"
  | "conditions-setup"
  | "vehicle-source-setup"
  | "transmission-setup"
  | "price-setup"
  | "price-change-setup";

interface StepConfig {
  id: StepId;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ElementType;
  group: "Specifications" | "Attributes" | "Pricing";
}

const STEP_SEQUENCE: StepConfig[] = [
  {
    id: "type-setup",
    title: "ประเภทสินค้า",
    subtitle: "จัดการประเภทสินค้า รถ อะไหล่ ของแถม",
    badge: "ประเภท",
    icon: FaGear,
    group: "Specifications",
  },
  {
    id: "brand-setup",
    title: "เพิ่มข้อมูลแบรนด์หลัก",
    subtitle:
      "ตั้งค่าชื่อแบรนด์บริษัทผู้ผลิต และประเทศต้นกำเนิดที่ถูกต้องทางการค้า",
    badge: "แบรนด์",
    icon: FaPencil,
    group: "Specifications",
  },
  {
    id: "model-setup",
    title: "เพิ่มข้อมูลรุ่นย่อย",
    subtitle:
      "จับคู่อยู่ภายใต้แบรนด์บริษัทหลัก เพื่ออำนวยความสะดวกในสัญญาสั่งผลิต",
    badge: "รุ่นย่อย",
    icon: FaSitemap,
    group: "Specifications",
  },
  {
    id: "style-setup",
    title: "เพิ่มข้อมูลประเภทโครงสร้างรูปทรง",
    subtitle: "ตั้งค่าชื่อเครื่องหมายทางการค้า รหัสระบุ และสัญชาติผู้ผลิต",
    badge: "รูปทรง",
    icon: FaSwatchbook,
    group: "Specifications",
  },
  {
    id: "color-setup",
    title: "เพิ่มข้อมูลสีพ่นภายนอกและโค้ดสี",
    subtitle: "บันทึกประวัติค่าเฉดสี Hex และชื่อสีจำหน่ายเฉพาะในโรงงาน",
    badge: "สี",
    icon: FaPalette,
    group: "Attributes",
  },
  {
    id: "size-setup",
    title: "เพิ่มข้อมูลขนาดกระบอกสูบภายนอก",
    subtitle: "ตั้งค่ารหัสขนาดเครื่องยนต์หรือขอบล้อรวมถึงระยะมิติตัวรถ",
    badge: "ขนาด",
    icon: FaGear,
    group: "Attributes",
  },
  {
    id: "grade-setup",
    title: "เพิ่มเกรดยานยนต์และมาตรฐาน",
    subtitle:
      "กำหนดคลาสรุ่นท็อป ตัวเลือกเกรดมาตรฐาน เพื่อกำหนดโครงสร้างราคาขาย",
    badge: "เกรด",
    icon: FaTableList,
    group: "Attributes",
  },
  {
    id: "group-setup",
    title: "กลุ่มสินค้า",
    subtitle: "จัดการข้อมูลกลุ่มสินค้าหลัก",
    badge: "กลุ่มสินค้า",
    icon: FaTableList,
    group: "Attributes",
  },
  {
    id: "conditions-setup",
    title: "เงื่อนไขสินค้า",
    subtitle: "จัดการเงื่อนไขการรับประกันและการขาย",
    badge: "เงื่อนไข",
    icon: FaTableList,
    group: "Attributes",
  },
  {
    id: "vehicle-source-setup",
    title: "แหล่งที่มาของรถ",
    subtitle: "จัดการข้อมูลแหล่งที่มาของรถยนต์",
    badge: "แหล่งที่มา",
    icon: FaTableList,
    group: "Attributes",
  },
  {
    id: "transmission-setup",
    title: "เกียร์/ออโต้",
    subtitle: "จัดการข้อมูลระบบเกียร์/ออโต้",
    badge: "ระบบส่งกำลัง",
    icon: FaGear,
    group: "Attributes",
  },
  {
    id: "price-setup",
    title: "ตั้งค่าราคามาตรฐาน",
    subtitle: "จัดการข้อมูลการตั้งค่าราคามาตรฐานสินค้า",
    badge: "ราคา",
    icon: FaMoneyBillWave,
    group: "Pricing",
  },
  {
    id: "price-change-setup",
    title: "เปลี่ยนราคามาตรฐาน",
    subtitle: "บันทึกการเปลี่ยนราคามาตรฐาน",
    badge: "เปลี่ยนราคา",
    icon: FaMoneyBillTrendUp,
    group: "Pricing",
  },
];

const ProductSetupWizard: React.FC = () => {
  const [activeStepId, setActiveStepId] = useState<StepId>("type-setup");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const activeStep =
    STEP_SEQUENCE.find((s) => s.id === activeStepId) || STEP_SEQUENCE[0];
  const activeIndex = STEP_SEQUENCE.findIndex((s) => s.id === activeStepId);

  const handleNext = () => {
    if (activeIndex !== -1 && activeIndex < STEP_SEQUENCE.length - 1) {
      setActiveStepId(STEP_SEQUENCE[activeIndex + 1]!.id);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveStepId(STEP_SEQUENCE[activeIndex - 1]!.id);
    }
  };

  const renderActiveForm = (isModal: boolean = false) => {
    const props = {
      hideTable: !isModal,
      hideForm: isModal && false,
    };

    switch (activeStepId) {
      case "brand-setup":
        return <BrandSetup {...props} />;
      case "model-setup":
        return <ModelSetup {...props} />;
      case "style-setup":
        return <StyleSetup {...props} />;
      case "type-setup":
        return <ProductSetup {...props} />;
      case "color-setup":
        return <ColorSetup {...props} />;
      case "size-setup":
        return <SizeSetup {...props} />;
      case "grade-setup":
        return <GradesSetup {...props} />;
      case "group-setup":
        return <ProductGroupPage {...props} />;
      case "conditions-setup":
        return <ConditionsSetup {...props} />;
      case "vehicle-source-setup":
        return <VehicleSourcePage {...props} />;
      case "transmission-setup":
        return <TransmissionPage {...props} />;
      case "price-setup":
        return <PriceSetup {...props} isWizard={true} />;
      case "price-change-setup":
        return <StandardPriceChange {...props} isWizard={true} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen  text-neutralTrue-900 antialiased font-sans pb-12">
      {/* Top Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-neutralTrue-100 py-4 px-6 flex justify-between items-center shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary-500/10">
            P
          </div>
          <div>
            <SectionTitle as="span" className="font-bold text-neutralTrue-800 tracking-wide text-lg block leading-tight">
              Setup-สินค้า
            </SectionTitle>
            <BodyText as="p" className="text-[10px] text-primary-500 uppercase font-medium tracking-widest mt-0.5">
              Product Master
            </BodyText>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Left Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-neutralTrue-100 overflow-hidden">
            <nav className="space-y-1">
              {[
                { id: "Specifications", label: "ข้อมูลหลัก" },
                { id: "Attributes", label: "คุณลักษณะ" },
                { id: "Pricing", label: "ข้อมูลราคา" },
              ].map((group) => (
                <div key={group.id} className="mb-5">
                  <BodyText as="p" className="text-[11px] font-medium text-neutralTrue-400 uppercase mb-2.5 ml-1 tracking-wider">
                    {group.label}
                  </BodyText>
                  <div className="space-y-1">
                    {STEP_SEQUENCE.filter((s) => s.group === group.id).map(
                      (step) => {
                        const isActive = activeStepId === step.id;
                        const isCompleted =
                          STEP_SEQUENCE.findIndex((s) => s.id === step.id) <
                          activeIndex;

                        return (
                          <button
                            key={step.id}
                            onClick={() => setActiveStepId(step.id)}
                            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 group relative ${
                              isActive
                                ? "bg-primary-50 text-primary-500 font-bold border border-primary-100/50 shadow-sm"
                                : "text-neutralTrue-600 hover:bg-neutralTrue-50 hover:text-neutralTrue-900"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 text-[12px] font-black ${
                                  isActive
                                    ? "bg-white border-2 border-primary-500 text-primary-500 ring-4 ring-primary-50"
                                    : isCompleted
                                      ? "bg-primary-500 text-white"
                                      : "bg-white border-2 border-neutralTrue-200 text-neutralTrue-400"
                                }`}
                              >
                                {isCompleted ? (
                                  <FaCheck className="w-3 h-3" />
                                ) : (
                                  STEP_SEQUENCE.indexOf(step) + 1
                                )}
                              </div>
                              <BodyText as="span" className="text-[13.5px] tracking-wide truncate">
                                {step.title}
                              </BodyText>
                            </div>
                            {isActive && (
                              <div className="w-1.5 h-1.5 rounded-full bg-primary-500 shadow-sm shadow-primary-500/60 shrink-0 ml-2"></div>
                            )}
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-[32px] p-6 md:p-8 shadow-sm border border-neutralTrue-100 min-h-[600px] relative overflow-hidden flex flex-col justify-between">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary-50/40 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

            <div>
              {/* Content Header */}
              <div className="relative flex justify-end sm:flex-row sm:items-start gap-4 ">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center justify-center gap-2 bg-white hover:bg-primary-50 border border-neutralTrue-200 hover:border-primary-200 text-neutralTrue-700 hover:text-primary-500 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm active:scale-95 whitespace-nowrap self-start"
                >
                  <FaTableList className="w-3.5 h-3.5" />
                  <span>ดูรายการข้อมูลปัจจุบัน</span>
                </button>
              </div>

              {/* Dynamic Form Content */}
              <div className="mt-8 w-full relative z-10">
                {renderActiveForm(false)}
              </div>
            </div>

            {/* Footer Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 mt-12 border-t border-neutralTrue-100 relative z-10">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  className="text-xs font-bold text-neutralTrue-400 hover:text-neutralTrue-600 transition-colors uppercase tracking-wider py-2 px-1"
                >
                  รีเซ็ตข้อมูล
                </button>

                {activeIndex > 0 && (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="flex items-center gap-2 text-xs font-bold text-neutralTrue-600 hover:text-neutralTrue-900 transition-all duration-200 py-2.5 px-4 border border-neutralTrue-200 rounded-xl hover:bg-neutralTrue-50 active:scale-95"
                  >
                    <FaArrowLeft className="w-3.5 h-3.5" />
                    <span>ย้อนกลับ</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all duration-200 shadow-md shadow-primary-500/10 active:scale-95"
                >
                  {activeIndex === STEP_SEQUENCE.length - 1 ? (
                    <>
                      <FaCheck className="w-3.5 h-3.5" />
                      <span>เสร็จสิ้น</span>
                    </>
                  ) : (
                    <>
                      <FaCheck className="w-3.5 h-3.5" />
                      <span>บันทึกและถัดไป</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modal for View Data */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-neutralTrue-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-4xl overflow-hidden shadow-2xl border border-neutralTrue-100 flex flex-col max-h-[90vh]">
            <div className="bg-neutralTrue-50/60 px-6 py-4 border-b border-neutralTrue-100 flex items-center justify-between shrink-0">
              <div>
                <SectionTitle as="h3" className="font-bold text-neutralTrue-800 text-lg tracking-tight">
                  รายการข้อมูล {activeStep?.title}
                </SectionTitle>
                <p className="text-xs text-neutralTrue-400 font-medium mt-0.5">
                  แสดงข้อมูลรายการปัจจุบันที่จัดเก็บแล้วในระบบ
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-white border border-neutralTrue-200 hover:bg-neutralTrue-100 flex items-center justify-center text-neutralTrue-400 hover:text-neutralTrue-800 transition-all shadow-sm"
              >
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto bg-white flex-1">
              <div className="wizard-modal-container">
                {renderActiveForm(true)}
              </div>
            </div>

            <div className="bg-neutralTrue-50/60 px-6 py-4 border-t border-neutralTrue-100 flex justify-end shrink-0">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-neutralTrue-800 text-white font-bold text-xs hover:bg-neutralTrue-900 transition-all shadow-sm active:scale-95"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductSetupWizard;
