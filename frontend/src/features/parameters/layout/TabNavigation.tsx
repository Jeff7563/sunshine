import { useState, useRef, useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  TbBox,
  TbBuildingFactory2,
  TbPackage,
  TbChevronDown,
  TbMapPin,
  TbGift,
  TbFileText,
} from "react-icons/tb";

interface SubMenuItem {
  path: string;
  label: string;
}

interface NavMenuItem {
  id: string;
  label: string;
  icon?: typeof TbBox;
  children?: SubMenuItem[];
  path?: string;
}

const parametersMenuItems: NavMenuItem[] = [
  {
    id: "product-setup",
    label: "Setup สินค้า",
    icon: TbBox,
    children: [
      { path: "/parameters/setup-product/product-type", label: "ประเภทสินค้า" },
      { path: "/parameters/setup-product/brand", label: "ยี่ห้อสินค้า" },
      { path: "/parameters/setup-product/model", label: "รุ่นสินค้าหลัก" },
      { path: "/parameters/setup-product/sub-model", label: "รุ่นสินค้าย่อย" },
      { path: "/parameters/setup-product/style", label: "แบบสินค้า" },
      { path: "/parameters/setup-product/color", label: "สี" },
      { path: "/parameters/setup-product/size", label: "ขนาด" },
      { path: "/parameters/setup-product/conditions", label: "สภาพสินค้า" },
      { path: "/parameters/setup-product/grades", label: "เกรดสินค้า" },
      { path: "/parameters/setup-product/price", label: "ราคามาตรฐาน" },
      {
        path: "/parameters/setup-product/standard-price-change",
        label: "การเปลี่ยนราคามาตรฐาน",
      },
      {
        path: "/parameters/setup-product/transmission",
        label: "ระบบเกียร์/ออโต้",
      },
      {
        path: "/parameters/setup-product/vehicle-source",
        label: "แหล่งที่มาของรถ",
      },
      { path: "/parameters/setup-product/product-group", label: "กลุ่มสินค้า" },
    ],
  },
  {
    id: "company-setup",
    label: "Setup บริษัท",
    icon: TbBuildingFactory2,
    children: [
      {
        path: "/parameters/setup-company/setup-company-profile",
        label: "ข้อมูลบริษัท",
      },
      {
        path: "/parameters/setup-company/insurance-companies",
        label: "บริษัทประกันภัย",
      },
      {
        path: "/parameters/setup-company/finance-companies",
        label: "บริษัทไฟแนนซ์",
      },

      {
        path: "/parameters/setup-company/vendor-companies",
        label: "บริษัทเจ้าหนี้",
      },
      // {
      //   path: "/parameters/setup-company/creditor-profiles",
      //   label: "ประวัติเจ้าหนี้",
      // },
      {
        path: "/parameters/setup-company/name-prefixes",
        label: "คำนำหน้าชื่อ",
      },
      {
        path: "/parameters/setup-company/customer-groups",
        label: "กลุ่มลูกค้า",
      },
      {
        path: "/parameters/setup-company/customer-grades",
        label: "เกรดลูกค้า",
      },
    ],
  },
  {
    id: "finance-setup",
    label: "Setup การเงิน",
    icon: TbPackage,
    children: [
      {
        path: "/parameters/setup-finance/payment-type",
        label: "ประเภทการชำระเงิน",
      },
      {
        path: "/parameters/setup-finance/payment-items",
        label: "ชำระเงินค่า",
      },
      { path: "/parameters/setup-finance/bank", label: "ธนาคาร" },
      { path: "/parameters/setup-finance/passbook", label: "สมุดบัญชีนำฝาก" },
      {
        path: "/parameters/setup-finance/returned-check-reasons",
        label: "รหัสการคืนเช็ค",
      },
      {
        path: "/parameters/setup-finance/cashier",
        label: "เครื่องเก็บเงิน แคชเชียร์",
      },
    ],
  },

  {
    id: "Organization-setup",
    label: "Setup องค์กร",
    icon: TbMapPin,
    children: [
      { path: "/parameters/setup-organization/branch", label: "สาขา" },
      { path: "/parameters/setup-organization/warehouse", label: "คลังสินค้า" },
      { path: "/parameters/setup-organization/departments", label: "แผนก" },
      { path: "/parameters/setup-organization/employees", label: "พนักงาน" },
      {
        path: "/parameters/setup-organization/company-license",
        label: "บริษัทลิขสิทธิ์",
      },
    ],
  },

  {
    id: "account-setup",
    label: "Setup Scoring",
    icon: TbPackage,
    children: [
      { path: "/parameters/setup-scoring/careers", label: "อาชีพ" },
      {
        path: "/parameters/setup-scoring/income-ranges",
        label: "แฟ้มช่วงรายได้และคะแนน",
      },
      {
        path: "/parameters/setup-scoring/age-ranges",
        label: "แฟ้มช่วงอายุและคะแนน",
      },
      {
        path: "/parameters/setup-scoring/marital-statuses",
        label: "สถานภาพสมรสและคะแนน",
      },
      {
        path: "/parameters/setup-scoring/collaterals",
        label: "หลักทรัพย์และคะแนน",
      },
      {
        path: "/parameters/setup-scoring/activities",
        label: "กิจกรรมและคะแนน",
      },
      {
        path: "/parameters/setup-scoring/residential-types",
        label: "ลักษณะที่อยู่อาศัย",
      },
    ],
  },

  {
    id: "sell-setup",
    label: "Setup ขาย",
    icon: TbPackage,
    children: [
      {
        path: "/parameters/setup-sell/customer-profile",
        label: "ข้อมูลลูกค้า",
      },
      { path: "/parameters/setup-sell/nationality", label: "สัญชาติ" },
      {
        path: "/parameters/setup-sell/residential-types",
        label: "ลักษณะที่อยู่อาศัย",
      },
      {
        path: "/parameters/setup-sell/identification-cards",
        label: "บัตรประจำตัว",
      },
      { path: "/parameters/setup-sell/campaigns", label: "แคมเปญ" },
      { path: "/parameters/setup-sell/contract-statuses", label: "สถานะสัญญา" },
      { path: "/parameters/setup-sell/collection-zones", label: "โซนตามหนี้" },
      {
        path: "/parameters/setup-sell/setup-other-work",
        label: "งานนอก + ของแถมอื่น ๆ",
      },
      {
        path: "/parameters/setup-sell/setup-expense-entries",
        label: "ค่าใช้จ่าย",
      },
      {
        path: "/parameters/setup-sell/setup-document-attachments",
        label: "เอกสารแนบ",
      },
      {
        path: "/parameters/setup-sell/setup-commission",
        label: "ค่าคอมมิชชัน",
      },
      { path: "/parameters/setup-sell/setup-down-payment", label: "เงินดาวน์" },
      {
        path: "/parameters/setup-sell/setup-sales-types",
        label: "ประเภทการขาย",
      },
    ],
  },
  {
    id: "system-setup", 
    label: "Setup ระบบ",
    icon: TbPackage,
    children: [
      { path: "/parameters/setup-system/setup-unit", label: "หน่วยนับ" },
      {
        path: "/parameters/setup-system/setup-vat",
        label: "ภาษีมูลค่าเพิ่ม (VAT)",
      },
      {
        path: "/parameters/setup-system/setup-damaged-part",
        label: "ของเสื่อม/อาการชำรุด",
      },
      {path: "/parameters/setup-rejection-reasons", label: "เหตุผล" },
    ],
  },
  {
    id: "document-setup",
    label: "จักการเอกสาร",
    icon: TbFileText,
    children: [
      {path: "/parameters/setup-document/setup-document", label: "จัดการเอกสาร"},
      {path: "/parameters/setup-document/setup-number", label: "เลขที่เอกสาร"},
    ],
  },
  {
    id: "gift-setup",
    label: "Setup ของแถม",
    icon: TbGift,
    children: [
      { path: "/parameters/setup-gift/gift-stock", label: "สต็อกของแถม" },
      {
        path: "/parameters/setup-gift/product-master-list",
        label: "แฟ้มสินค้าหลัก",
      },
      {
        path: "/parameters/setup-gift/branch-product-master",
        label: "แฟ้มสินค้าเฉพาะสาขาที่ระบุ",
      },
      {
        path: "/parameters/setup-gift/return-type",
        label: "ประเภทการคืนของแถม",
      },
    ],
  },
  {
    id: "all-status-setup",
    label: "Setup สถานะต่าง ๆ",
    icon: TbPackage,
    children: [
      {
        path: "/parameters/setup-all-status/transfer-status",
        label: "สถานะการโอนย้าย",
      },
      { path: "/parameters/setup-product/status", label: "สถานะสินค้า" },
      {
        path: "/parameters/setup-all-status/document-status",
        label: "สถานะเอกสาร",
      },
      {
        path: "/parameters/setup-all-status/new-sales-status",
        label: "สถานะบันทึกการขายใหม่",
      },
      {
        path: "/parameters/setup-all-status/backorder-premium-status",
        label: "สถานะของแถมที่ค้างจ่าย",
      },
      {
        path: "/parameters/setup-all-status/master-promotion-status",
        label: "สถานะโปรโมชั่นหลัก",
      },
    ],
  },
];

const TabNavigation = () => {
  const location = useLocation();
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const menuRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isMenuActive = (item: NavMenuItem) => {
    if (item.path) return location.pathname === item.path;
    return (
      item.children?.some((child) =>
        location.pathname.startsWith(child.path),
      ) ?? false
    );
  };

  const handleMenuEnter = (id: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoveredMenu(id);
  };

  const handleMenuLeave = () => {
    timeoutRef.current = setTimeout(() => setHoveredMenu(null), 150);
  };

  const handleDropdownEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const handleDropdownLeave = () => {
    timeoutRef.current = setTimeout(() => setHoveredMenu(null), 150);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="space-y-6">
      <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 relative z-[40] mx-8 mt-6 mb-4 w-full">
        <div className="flex items-center">
          <div className="flex items-center gap-3 px-6 py-3 border-r border-gray-100 bg-gray-950 text-white rounded-l-2xl group transition-all w-48 shrink-0">
            <div className="w-1 h-5 bg-orange-500 rounded-full group-hover:h-6 transition-all shrink-0" />
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="font-bold text-sm truncate tracking-tight uppercase">
                {parametersMenuItems.find(isMenuActive)?.label ||
                  "จัดการพารามิเตอร์"}
              </h3>
            </div>
          </div>

          {/* Menu Items */}
          <ul className="flex items-center flex-1 px-2">
            {parametersMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(item);
              const hasChildren = item.children && item.children.length > 0;

              return (
                <li
                  key={item.id}
                  ref={(el) => {
                    menuRefs.current[item.id] = el;
                  }}
                  onMouseEnter={() =>
                    hasChildren ? handleMenuEnter(item.id) : undefined
                  }
                  onMouseLeave={hasChildren ? handleMenuLeave : undefined}
                  className="relative flex-1 flex justify-center basis-0"
                >
                  {hasChildren ? (
                    <div
                      className={`flex items-center gap-1.5 px-3 py-3 cursor-pointer transition-all text-[13.5px] font-semibold whitespace-nowrap group relative
                        ${active ? "text-orange-600" : "text-gray-400 hover:text-gray-900"}`}
                    >
                      {Icon && (
                        <Icon
                          className={`w-[18px] h-[18px] flex-shrink-0 ${active ? "text-orange-500" : "text-gray-300 group-hover:text-gray-500"}`}
                        />
                      )}
                      <span>{item.label}</span>
                      <TbChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${hoveredMenu === item.id ? "rotate-180 text-orange-500" : "text-gray-300"}`}
                      />
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-500 rounded-full" />
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path!}
                      className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative
                        ${active ? "text-orange-600" : "text-gray-400 hover:text-gray-900"}`}
                    >
                      {Icon && (
                        <Icon
                          className={`w-[18px] h-[18px] flex-shrink-0 ${active ? "text-orange-500" : "text-gray-300 group-hover:text-gray-500"}`}
                        />
                      )}
                      <span>{item.label}</span>
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-500 rounded-full" />
                      )}
                    </Link>
                  )}

                  {/* Dropdown */}
                  {hasChildren && hoveredMenu === item.id && (
                    <div
                      ref={dropdownRef}
                      onMouseEnter={handleDropdownEnter}
                      onMouseLeave={handleDropdownLeave}
                      className="absolute top-full left-0 z-50 pt-1"
                    >
                      <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-2 min-w-[200px] overflow-hidden">
                        <div className="px-4 py-2 border-b border-gray-50">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                            {item.label}
                          </p>
                        </div>
                        <div className="py-1">
                          {item.children!.map((child) => {
                            const isActive = location.pathname === child.path;
                            return (
                              <Link
                                key={child.path}
                                to={child.path}
                                onClick={() => setHoveredMenu(null)}
                                className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-all duration-150
                                  ${
                                    isActive
                                      ? "bg-orange-50 text-orange-700 font-semibold"
                                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                  }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-orange-400" : "bg-gray-300"}`}
                                />
                                {child.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="min-w-0 relative z-[30]">
        <Outlet />
      </div>
    </div>
  );
};

export default TabNavigation;
