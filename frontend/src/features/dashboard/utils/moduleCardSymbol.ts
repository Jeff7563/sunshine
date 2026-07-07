import {
  ArrowLeftRight,
  Award,
  Banknote,
  BarChart3,
  Box,
  Boxes,
  Building2,
  Calculator,
  Car,
  CheckCircle,
  ClipboardCheck,
  Crown,
  FileSearch,
  FileText,
  Gift,
  Globe,
  Layers,
  LayoutGrid,
  NotebookPen,
  Package,
  PackagePlus,
  Palette,
  Receipt,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  Tag,
  Truck,
  Users,
  Wallet,
  Warehouse,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

type SymbolRule = {
  test: RegExp;
  icon: LucideIcon;
};

const PATH_RULES: SymbolRule[] = [
  { test: /\/rbac\b/, icon: Shield },
  { test: /\/ceo\b/, icon: Crown },
  { test: /audit-log|\/audit\b/, icon: ClipboardCheck },
  { test: /\/stock\/transfer/, icon: ArrowLeftRight },
  { test: /\/stock\/receive/, icon: PackagePlus },
  { test: /\/stock\/repair/, icon: Wrench },
  { test: /\/premiums/, icon: Gift },
  { test: /\/sales/, icon: ShoppingCart },
  { test: /\/inquiry/, icon: Search },
  { test: /\/parameters/, icon: Settings },
  { test: /credit-note/, icon: Receipt },
  { test: /\/finance|setup-finance/, icon: Wallet },
  { test: /\/report/, icon: BarChart3 },
  { test: /\/stock/, icon: Package },
  { test: /setup-company|setup-branch/, icon: Building2 },
  { test: /setup-web/, icon: Globe },
  { test: /setup-document/, icon: FileText },
  { test: /setup-product/, icon: Box },
  { test: /setup-gift/, icon: Gift },
  { test: /system-status/, icon: SlidersHorizontal },
];

const TEXT_RULES: SymbolRule[] = [
  { test: /ceo/, icon: Crown },
  { test: /สิทธิ์|permission|rbac/, icon: Shield },
  { test: /ตรวจสอบ|audit|รายงานตรวจ/, icon: ClipboardCheck },
  { test: /โอนย้าย|โอน|transfer/, icon: ArrowLeftRight },
  { test: /รับเข้า|รับสินค้า|receive/, icon: PackagePlus },
  { test: /ซ่อม|repair/, icon: Wrench },
  { test: /ต้นทุน|cost/, icon: Calculator },
  { test: /รถ|vehicle|motor/, icon: Car },
  { test: /สต็อก|สต๊อก|stock|คลัง|warehouse/, icon: Warehouse },
  { test: /ขาย|sales|ใบเสนอ|quotation|จอง|booking/, icon: ShoppingCart },
  { test: /ของแถม|พรีเมี่ยม|premium|gift|อะไหล่/, icon: Gift },
  { test: /การเงิน|finance|ชำระ|cashier|ลูกหนี้/, icon: Banknote },
  { test: /ลูกค้า|customer/, icon: Users },
  { test: /เอกสาร|document|ใบกำกับ|invoice|ภาษี/, icon: FileText },
  { test: /รายงาน|report/, icon: BarChart3 },
  { test: /บันทึก|record/, icon: NotebookPen },
  { test: /อนุมัติ|approve/, icon: CheckCircle },
  { test: /ส่งคืน|คืน|return/, icon: RotateCcw },
  { test: /สอบถาม|inquiry|ค้นหา/, icon: FileSearch },
  { test: /ประกอบ|assemble/, icon: Layers },
  { test: /ประเภท|type/, icon: Boxes },
  { test: /กลุ่ม|group/, icon: Tag },
  { test: /ยี่ห้อ|brand/, icon: Tag },
  { test: /สี|color/, icon: Palette },
  { test: /เกรด|grade|คะแนน|scoring/, icon: Star },
  { test: /รางวัล|award/, icon: Award },
  { test: /เว็บ|web/, icon: Globe },
  { test: /สาขา|branch/, icon: Building2 },
  { test: /บริษัท|company/, icon: Building2 },
  { test: /สินค้า|product/, icon: Box },
  { test: /จัดส่ง|delivery|truck/, icon: Truck },
  { test: /ปรับ|adjust|ตั้งค่า|setup|parameter/, icon: Settings },
];

const ROOT_RULES: SymbolRule[] = [
  { test: /parameters/i, icon: Settings },
  { test: /premiums|ของแถม/i, icon: Gift },
  { test: /sales|ขาย/i, icon: ShoppingCart },
  { test: /stock|สต็อก|สต๊อก/i, icon: Package },
  { test: /finance|การเงิน/i, icon: Wallet },
  { test: /rbac|สิทธิ์/i, icon: Shield },
  { test: /ceo/i, icon: Crown },
  { test: /audit|ตรวจสอบ/i, icon: ClipboardCheck },
];

function matchRules(value: string, rules: SymbolRule[]): LucideIcon | null {
  for (const rule of rules) {
    if (rule.test.test(value)) return rule.icon;
  }
  return null;
}

export function resolveModuleCardSymbol(
  name: string,
  path: string,
  rootName?: string,
): LucideIcon {
  const pathHit = matchRules(path.toLowerCase(), PATH_RULES);
  if (pathHit) return pathHit;

  const text = `${name} ${rootName ?? ''}`.toLowerCase();
  const textHit = matchRules(text, TEXT_RULES);
  if (textHit) return textHit;

  if (rootName) {
    const rootHit = matchRules(rootName, ROOT_RULES);
    if (rootHit) return rootHit;
  }

  return LayoutGrid;
}
