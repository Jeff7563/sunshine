import { useState, useRef, useEffect, type ReactNode } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  TbBox,
  TbBuildingFactory2,
  TbPackage,
  TbChevronDown,
  TbChevronRight,
  TbMapPin,
  TbGift,
  TbFileText,
} from "react-icons/tb";
import type { IconType } from "react-icons";

interface SubMenuItem {
  path?: string;
  label: string;
  children?: SubMenuItem[];
}

interface NavMenuItem {
  id: string;
  label: string;
  icon: IconType;
  children?: SubMenuItem[];
  path?: string;
}

const parametersMenuItems: NavMenuItem[] = [
  {
    id: "product-setup",
    label: "Setup สินค้า",
    icon: TbBox,
    children: [
      { path: "/parameters/setup-product/pages/ProductSetupWizard", label: 'ประกอบสินค้า' },
      {
        label: "ข้อมูลหลัก",
        children: [
          { path: "/parameters/setup-product/product-type", label: "ประเภทสินค้า" },
          { path: "/parameters/setup-product/product-group", label: "กลุ่มสินค้า" },
          { path: "/parameters/setup-product/brand", label: "ยี่ห้อสินค้า" },
          { path: "/parameters/setup-product/model", label: "รุ่นสินค้าหลัก" },
          { path: "/parameters/setup-product/sub-model", label: "รุ่นสินค้าย่อย" },
        ],
      },
      {
        label: "คุณลักษณะ",
        children: [
          { path: "/parameters/setup-product/style", label: "แบบสินค้า" },
          { path: "/parameters/setup-product/color", label: "สี" },
          { path: "/parameters/setup-product/size", label: "ขนาด" },
          { path: "/parameters/setup-product/conditions", label: "สภาพสินค้า" },
          { path: "/parameters/setup-product/grades", label: "เกรดสินค้า" },
          {
            path: "/parameters/setup-product/transmission",
            label: "ระบบเกียร์/ออโต้",
          },
          {
            path: "/parameters/setup-product/vehicle-source",
            label: "แหล่งที่มาของรถ",
          },
        ],
      },
      {
        label: "ราคา",
        children: [
          { path: "/parameters/setup-product/price", label: "ราคามาตรฐาน" },
          {
            path: "/parameters/setup-product/standard-price-change",
            label: "การเปลี่ยนราคามาตรฐาน",
          },
          
        ],
      },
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
      { path: "/parameters/setup-rejection-reasons", label: "เหตุผล" },
    ],
  },
  {
    id: "document-setup",
    label: "จักการเอกสาร",
    icon: TbFileText,
    children: [
      { path: "/parameters/setup-document/setup-document", label: "จัดการเอกสาร" },
      { path: "/parameters/setup-document/setup-number", label: "เลขที่เอกสาร" },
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
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLUListElement>(null);
  const [visibleCount, setVisibleCount] = useState(parametersMenuItems.length);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        // ปรับสมการให้แม่นยำขึ้น (เมนูเฉลี่ยกว้างประมาณ 105px - 110px)
        // ถ้าความกว้างพอสำหรับ 10 เมนู (ประมาณ 1150px) ก็ให้โชว์ครบหมดโดยไม่มีปุ่มเพิ่มเติม
        // บังคับให้ขนาดอ้างอิงความกว้างเผื่อไว้ที่ 125px ต่อเมนู เพื่อความปลอดภัยไม่ให้เมนูล้น
        const estimatedItemWidth = 125; 
        const max = Math.floor(width / estimatedItemWidth);
        setVisibleCount(max >= parametersMenuItems.length ? parametersMenuItems.length : Math.max(1, max - 1));
      }
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const isSubMenuActive = (menu: SubMenuItem): boolean => {
    if (menu.path && menu.path !== "#") return location.pathname === menu.path;
    return menu.children?.some(isSubMenuActive) ?? false;
  };

  const isMenuActive = (item: NavMenuItem) => {
    if (item.path) return location.pathname === item.path;
    return item.children?.some(isSubMenuActive) ?? false;
  };

  const renderDropdownItems = (items: SubMenuItem[], level = 0, openLeft = false): ReactNode => {
    return items.map((child, index) => {
      const hasNestedChildren = !!child.children?.length;
      const isActive = isSubMenuActive(child);
      const key = child.path
        ? `${child.path}-${level}-${index}`
        : `${child.label}-${level}-${index}`;

      const levelConfig = {
        group: level === 0 ? "group/sub0" : level === 1 ? "group/sub1" : "group/sub2",
        hover: level === 0 ? "group-hover/sub0:block" : level === 1 ? "group-hover/sub1:block" : "group-hover/sub2:block",
        dot: level === 0 ? "group-hover/sub0:bg-orange-400" : level === 1 ? "group-hover/sub1:bg-orange-400" : "group-hover/sub2:bg-orange-400",
        chevron: level === 0 ? `group-hover/sub0:text-orange-500 ${openLeft ? 'group-hover/sub0:-translate-x-0.5' : 'group-hover/sub0:translate-x-0.5'}` :
                 level === 1 ? `group-hover/sub1:text-orange-500 ${openLeft ? 'group-hover/sub1:-translate-x-0.5' : 'group-hover/sub1:translate-x-0.5'}` :
                 `group-hover/sub2:text-orange-500 ${openLeft ? 'group-hover/sub2:-translate-x-0.5' : 'group-hover/sub2:translate-x-0.5'}`
      };

      if (hasNestedChildren) {
        return (
          <div key={key} className={`relative ${levelConfig.group}`}>
            <div
              className={`flex items-center justify-between gap-3 py-2.5 text-sm transition-all duration-200 cursor-default ${
                level > 0 ? "px-7" : "px-4"
              } ${isActive ? "bg-orange-50 text-orange-700 font-semibold" : "text-gray-700 hover:bg-orange-50 hover:text-orange-700"}`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-orange-400" : `bg-gray-300 ${levelConfig.dot}`}`} />
                {child.label}
              </span>
              <TbChevronRight className={`w-3.5 h-3.5 text-gray-400 transition-transform ${openLeft ? 'rotate-180' : ''} ${levelConfig.chevron}`} />
            </div>

            <div className={`absolute ${openLeft ? 'right-full pr-1' : 'left-full pl-1'} top-0 z-[60] hidden ${levelConfig.hover}`}>
              <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-1 w-max">
                {renderDropdownItems(child.children!, level + 1, openLeft)}
              </div>
            </div>
          </div>
        );
      }

      if (!child.path || child.path === "#") {
        return (
          <span
            key={key}
            className={`flex items-center gap-2 py-2.5 text-sm transition-all duration-200 whitespace-nowrap pr-8 ${
              level > 0 ? "px-7" : "px-4"
            } text-gray-600 hover:bg-orange-50 hover:text-orange-700 group/item`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-orange-400" : "bg-gray-300 group-hover/item:bg-orange-400"}`} />
            {child.label}
          </span>
        );
      }

      return (
        <Link
          key={key}
          to={child.path || "#"}
          onClick={() => setHoveredMenu(null)}
          className={`flex items-center gap-2 py-2.5 text-sm transition-all duration-200 ${
            level > 0 ? "px-7" : "px-4"
          } ${
            isActive ? "bg-orange-50 text-orange-700 font-semibold" : "text-gray-600 hover:bg-orange-50 hover:text-orange-700"
          } group/link`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-orange-400" : "bg-gray-300 group-hover/link:bg-orange-400"}`} />
          {child.label}
        </Link>
      );
    });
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
    <div className="space-y-6 relative">
      <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 mx-8 mt-6 mb-4 relative z-[40]">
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

          <ul ref={containerRef} className="flex items-center flex-1 px-2 min-w-0">
            {parametersMenuItems.slice(0, visibleCount).map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(item);
              const hasChildren = item.children && item.children.length > 0;

              return (
                <li
                  key={item.id}
                  onMouseEnter={() =>
                    hasChildren ? handleMenuEnter(item.id) : undefined
                  }
                  onMouseLeave={hasChildren ? handleMenuLeave : undefined}
                  className="relative z-50"
                >
                  {hasChildren ? (
                    <div
                      className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative cursor-default
                        ${
                          active
                            ? "text-orange-600"
                            : "text-gray-500 hover:text-gray-900"
                        }`}
                    >
                      <Icon
                        className={`w-[18px] h-[18px] flex-shrink-0 ${
                          active ? "text-orange-500" : "text-gray-400 group-hover:text-gray-600"
                        }`}
                      />
                      <span>{item.label}</span>
                      <TbChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          hoveredMenu === item.id
                            ? "rotate-180 text-orange-500"
                            : "text-gray-300"
                        }`}
                      />
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-500 rounded-full" />
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path!}
                      className={`flex items-center gap-1.5 px-3 py-3 transition-all duration-200 text-sm font-medium whitespace-nowrap group relative
                        ${
                          active
                            ? "text-orange-600"
                            : "text-gray-500 hover:text-gray-900"
                        }`}
                    >
                      <Icon
                        className={`w-[18px] h-[18px] flex-shrink-0 ${
                          active ? "text-orange-500" : "text-gray-400 group-hover:text-gray-600"
                        }`}
                      />
                      <span>{item.label}</span>
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-500 rounded-full" />
                      )}
                    </Link>
                  )}

                  {hasChildren && hoveredMenu === item.id && (
                    <div
                      ref={dropdownRef}
                      role="presentation"
                      onMouseEnter={handleDropdownEnter}
                      onMouseLeave={handleDropdownLeave}
                      onKeyDown={() => {}}
                      className="absolute top-full left-0 z-[100] pt-1"
                    >
                      <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-2 w-max overflow-visible">
                        <div className="px-4 py-2 border-b border-gray-50">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                            {item.label}
                          </p>
                        </div>
                        <div className="py-1">
                          {renderDropdownItems(item.children!)}
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}

            {/* ปุ่ม "เพิ่มเติม ▾" สำหรับเมนูที่ล้นจอ */}
            {visibleCount < parametersMenuItems.length && (
              <li
                onMouseEnter={() => handleMenuEnter('more-dropdown')}
                onMouseLeave={handleMenuLeave}
                className="relative z-50 ml-auto"
              >
                <div
                  className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative cursor-default
                    ${
                      parametersMenuItems.slice(visibleCount).some(isMenuActive)
                        ? "text-orange-600"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                >
                  <span className="font-bold">เพิ่มเติม</span>
                  <TbChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      hoveredMenu === 'more-dropdown'
                        ? "rotate-180 text-orange-500"
                        : "text-gray-300"
                    }`}
                  />
                  {parametersMenuItems.slice(visibleCount).some(isMenuActive) && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-500 rounded-full" />
                  )}
                </div>

                {hoveredMenu === 'more-dropdown' && (
                  <div
                    ref={dropdownRef}
                    role="presentation"
                    onMouseEnter={handleDropdownEnter}
                    onMouseLeave={handleDropdownLeave}
                    onKeyDown={() => {}}
                    className="absolute top-full right-0 z-[100] pt-1"
                  >
                    <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-2 w-max overflow-visible">
                      <div className="py-1">
                        {renderDropdownItems(
                          parametersMenuItems.slice(visibleCount).map(m => ({
                            label: m.label,
                            path: m.path,
                            children: m.children
                          })),
                          0,
                          true // openLeft = true
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </li>
            )}
          </ul>
        </div>
      </nav>

      <div className="relative z-0 min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default TabNavigation;
