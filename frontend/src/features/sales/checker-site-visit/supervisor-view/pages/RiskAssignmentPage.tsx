// ──────────────────────────────────────────────────────────────────────────────
// supervisor-view / pages / RiskAssignmentPage.tsx
// Menu 2 (Supervisor): ประเมินความเสี่ยง & มอบหมายงาน
// ──────────────────────────────────────────────────────────────────────────────
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  TbShieldCheck,
  TbShieldExclamation,
  TbUsers,
  TbCheck,
  TbArrowLeft,
  TbBuildingStore,
  TbCalendar,
  TbMapPin,
  TbPhone,
  TbCurrencyBaht,
  TbAlertTriangle,
} from "react-icons/tb";
import type { RiskLevel, ProductSalesRequest } from "../../types";
import { MOCK_REQUESTS, MOCK_STAFF } from "../../mockData";
import {
  PageTitle,
  SectionTitle,
  BodyText,
} from "@/components/data-display/Typography";
import { Alert } from "@/utils/sweetalert";
import { formatDate } from "@/utils/format";

export default function RiskAssignmentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const request: ProductSalesRequest =
    location.state?.request ?? MOCK_REQUESTS[0];

  const [riskLevel, setRiskLevel] = useState<RiskLevel | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const eligibleStaff = MOCK_STAFF.filter((s) => {
    if (!riskLevel) return false;
    return s.role === 'checker' && s.available;
  });

  const eligibleBranches = Array.from(new Set(MOCK_STAFF.filter(s => s.role === 'branch_staff').map(s => s.branch)));

  const handleRiskChange = (level: RiskLevel) => {
    setRiskLevel(level);
    setSelectedStaffId("");
  };

  const handleConfirm = async () => {
    if (!riskLevel) {
      Alert.warning("กรุณาเลือกระดับความเสี่ยง", "");
      return;
    }
    if (!selectedStaffId) {
      Alert.warning(riskLevel === 'low' ? 'กรุณาเลือกสาขา' : 'กรุณาเลือกพนักงาน', riskLevel === 'low' ? 'เลือกสาขาที่จะมอบหมายงาน' : 'เลือกพนักงานที่จะมอบหมายงาน');
      return;
    }
    setSaving(true);
    
    let assignId = '';
    let assignName = '';

    if (riskLevel === 'low') {
      assignId = `BR-${selectedStaffId}`;
      assignName = selectedStaffId;
    } else {
      const staff = MOCK_STAFF.find((s) => s.id === selectedStaffId)!;
      assignId = staff.id;
      assignName = `${staff.name} (Checker)`;
    }

    try {
      const raw = localStorage.getItem("checker:requests");
      const list: ProductSalesRequest[] = raw ? JSON.parse(raw) : MOCK_REQUESTS;
      const updated = list.map((r) =>
        r.id === request.id
          ? {
              ...r,
              status: "pending_visit" as const,
              riskLevel,
              assignedTo: assignId,
              assignedToName: assignName,
              assignedDate: new Date().toISOString().split("T")[0],
            }
          : r,
      );
      localStorage.setItem("checker:requests", JSON.stringify(updated));
      const tasksRaw = localStorage.getItem("checker:tasks");
      const tasks = tasksRaw ? JSON.parse(tasksRaw) : [];
      tasks.push({
        ...request,
        status: "pending_visit",
        riskLevel,
        assignedTo: assignId,
        assignedToName: assignName,
        assignedDate: new Date().toISOString().split("T")[0],
      });
      localStorage.setItem("checker:tasks", JSON.stringify(tasks));
    } catch {
      /* ignore */
    }
    setSaving(false);
    await Alert.success(
      "มอบหมายงานสำเร็จ",
      `มอบหมายงาน ${request.requestNo} ให้กับ ${assignName} เรียบร้อยแล้ว\nสถานะ: รอลงพื้นที่`,
    );
    navigate("/sales/checker-site-visit/pending-review");
  };

  const riskConfig = {
    low: { label: 'ความเสี่ยงต่ำ', icon: TbShieldCheck, color: 'border-yellow-400 bg-yellow-50 text-yellow-700', badge: 'bg-yellow-100 text-yellow-700 border-yellow-200', ring: 'ring-yellow-500/30', staffType: 'สาขา' },
    high: { label: 'ความเสี่ยงสูง', icon: TbShieldExclamation, color: 'border-red-400 bg-red-50 text-red-700', badge: 'bg-red-100 text-red-700 border-red-200', ring: 'ring-red-500/30', staffType: 'Checker' },
  };

  return (
    <div className="space-y-6 p-6 lg:p-8 bg-white min-h-full">
      {/* ── Header ── */}
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm font-normal text-gray-500 hover:text-gray-900 transition-colors"
        >
          <TbArrowLeft size={18} />
          ย้อนกลับ
        </button>
        <BodyText as="span" className="text-gray-300">
          /
        </BodyText>
        {/* PageTitle default font-bold — thinner than the previous font-black headings */}
        <PageTitle as="h1" className="text-xl text-gray-900">
          ประเมินความเสี่ยง &amp; มอบหมายงาน
        </PageTitle>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* ── Case Detail Card ── */}
        <div className="xl:col-span-1">
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden sticky top-4">
            <div className="bg-gradient-to-br from-primary-600 to-primary-700 px-6 py-5 text-white">
              <div className="flex items-center gap-2 mb-1">
                <TbBuildingStore size={18} className="opacity-80" />
                <BodyText
                  as="span"
                  className="text-xs font-medium uppercase tracking-widest opacity-80 text-white"
                >
                  รายละเอียดคำขอ
                </BodyText>
              </div>
              {/* SectionTitle default font-semibold — thinner than font-black */}
              <SectionTitle
                as="p"
                className="text-2xl text-white tracking-tight"
              >
                {request.requestNo}
              </SectionTitle>
              <BodyText as="p" className="text-sm text-white opacity-80 mt-1">
                {formatDate(request.requestDate)}
              </BodyText>
            </div>

            <div className="p-5 space-y-4">
              <InfoRow
                icon={<TbBuildingStore size={16} />}
                label="ลูกค้า / ร้านค้า"
              >
                <div>
                  <BodyText
                    as="p"
                    className="font-medium text-gray-900 text-sm"
                  >
                    {request.customerName}
                  </BodyText>
                  <BodyText as="p" className="text-xs text-gray-500">
                    {request.shopName}
                  </BodyText>
                </div>
              </InfoRow>

              <InfoRow icon={<TbMapPin size={16} />} label="ที่อยู่">
                <BodyText
                  as="p"
                  className="text-sm text-gray-700 leading-relaxed"
                >
                  {request.address}
                </BodyText>
              </InfoRow>

              <InfoRow icon={<TbPhone size={16} />} label="เบอร์โทร">
                <BodyText as="p" className="text-sm text-gray-700">
                  {request.phone}
                </BodyText>
              </InfoRow>

              <InfoRow icon={<TbCurrencyBaht size={16} />} label="วงเงิน">
                <BodyText
                  as="p"
                  className="text-base font-medium text-primary-600"
                >
                  ฿{request.requestAmount.toLocaleString()}
                </BodyText>
              </InfoRow>

              <InfoRow icon={<TbCalendar size={16} />} label="สาขา">
                <BodyText as="p" className="text-sm text-gray-700">
                  {request.branch}
                </BodyText>
              </InfoRow>

              <div className="pt-2 border-t border-gray-100">
                <BodyText
                  as="p"
                  className="text-xs uppercase tracking-widest text-gray-400 mb-1"
                >
                  ประเภทผลิตภัณฑ์
                </BodyText>
                <BodyText as="p" className="text-sm font-medium text-gray-700">
                  {request.productType}
                </BodyText>
              </div>
            </div>
          </div>
        </div>

        {/* ── Risk + Assignment Panel ── */}
        <div className="xl:col-span-2 space-y-6">
          {/* Risk Level Selection */}
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              {/* SectionTitle default font-semibold — step headers don't need to be bold */}
              <SectionTitle as="h2" className="text-base text-gray-800">
                ขั้นตอนที่ 1 — เลือกระดับความเสี่ยง
              </SectionTitle>
              <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                ระบบจะเลือกประเภทพนักงานให้อัตโนมัติตามระดับความเสี่ยง
              </BodyText>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(["low", "high"] as RiskLevel[]).map((level) => {
                const cfg = riskConfig[level];
                const Icon = cfg.icon;
                const selected = riskLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handleRiskChange(level)}
                    className={`relative flex flex-col items-start gap-3 p-5 rounded-2xl border-2 text-left transition-all duration-200 active:scale-[0.98]
                      ${selected ? `${cfg.color} ${cfg.ring} ring-4 shadow-md` : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"}`}
                  >
                    {selected && (
                      <span className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-white/80 shadow-sm">
                        <TbCheck size={14} className="text-emerald-600" />
                      </span>
                    )}
                    <Icon
                      size={28}
                      className={selected ? "" : "text-gray-400"}
                    />
                    <div>
                      <SectionTitle
                        as="p"
                        className={`text-base ${selected ? "" : "text-gray-700"}`}
                      >
                        {cfg.label}
                      </SectionTitle>
                    </div>
                    <span
                      className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full border ${selected ? cfg.badge : "bg-gray-100 text-gray-500 border-gray-200"}`}
                    >
                      {cfg.staffType}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Staff Assignment */}
          <div
            className={`rounded-2xl border shadow-sm overflow-hidden transition-all duration-300 ${riskLevel ? "border-gray-200 bg-white" : "border-gray-100 bg-gray-50 opacity-60"}`}
          >
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <SectionTitle as="h2" className="text-base text-gray-800">
                ขั้นตอนที่ 2 — เลือกผู้รับผิดชอบ
              </SectionTitle>
              <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                {riskLevel === 'low' ? 'เลือกสาขาที่จะรับผิดชอบการลงพื้นที่' : riskLevel === 'high' ? 'เลือกพนักงาน (Checker) ที่จะรับผิดชอบการลงพื้นที่' : 'กรุณาเลือกระดับความเสี่ยงก่อน'}
              </BodyText>
            </div>
            <div className="p-6">
              {!riskLevel ? (
                <div className="flex items-center gap-3 text-gray-400 py-4">
                  <TbAlertTriangle size={20} />
                  <BodyText as="p" className="text-sm">
                    กรุณาเลือกระดับความเสี่ยงในขั้นตอนที่ 1 ก่อน
                  </BodyText>
                </div>
              ) : riskLevel === 'low' ? (
                eligibleBranches.length === 0 ? (
                  <div className="flex items-center gap-3 text-red-500 py-4">
                    <TbAlertTriangle size={20} />
                    <BodyText as="p" className="text-sm text-red-500">ไม่มีสาขาที่รองรับ</BodyText>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {eligibleBranches.map((branch) => {
                      const selected = selectedStaffId === branch;
                      return (
                        <button
                          key={branch}
                          type="button"
                          onClick={() => setSelectedStaffId(branch)}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all active:scale-[0.99]
                            ${selected ? 'border-primary-400 bg-primary-50 shadow-md shadow-primary-100/50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
                        >
                          <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-medium
                            ${selected ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                            <TbBuildingStore size={20} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <SectionTitle as="p" className={`text-sm ${selected ? 'text-primary-700' : 'text-gray-800'}`}>
                              {branch}
                            </SectionTitle>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border bg-blue-50 text-blue-600 border-blue-200">
                              สาขา
                            </span>
                            {selected && (
                              <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                                <TbCheck size={12} className="text-white" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )
              ) : eligibleStaff.length === 0 ? (
                <div className="flex items-center gap-3 text-red-500 py-4">
                  <TbAlertTriangle size={20} />
                  <BodyText as="p" className="text-sm text-red-500">
                    ไม่มีพนักงานว่างในประเภทนี้
                  </BodyText>
                </div>
              ) : (
                <div className="space-y-3">
                  {eligibleStaff.map((staff) => {
                    const selected = selectedStaffId === staff.id;
                    return (
                      <button
                        key={staff.id}
                        type="button"
                        onClick={() => setSelectedStaffId(staff.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all active:scale-[0.99]
                          ${selected ? "border-primary-400 bg-primary-50 shadow-md shadow-primary-100/50" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"}`}
                      >
                        <div
                          className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm
                          ${selected ? "bg-primary-500 text-white" : "bg-gray-200 text-gray-600"}`}
                        >
                          {staff.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <SectionTitle
                            as="p"
                            className={`text-sm ${selected ? "text-primary-700" : "text-gray-800"}`}
                          >
                            {staff.name}
                          </SectionTitle>
                          <BodyText
                            as="p"
                            className="text-xs text-gray-500 mt-0.5"
                          >
                            {staff.branch}
                          </BodyText>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-medium px-2 py-0.5 rounded-full border
                            ${staff.role === "checker" ? "bg-purple-50 text-purple-600 border-purple-200" : "bg-blue-50 text-blue-600 border-blue-200"}`}
                          >
                            {staff.role === "checker"
                              ? "Checker"
                              : "Branch Staff"}
                          </span>
                          {selected && (
                            <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                              <TbCheck size={12} className="text-white" />
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Confirm Button */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-gray-200 bg-white text-sm font-normal text-gray-600 hover:bg-gray-50 transition-all active:scale-95"
            >
              <TbArrowLeft size={16} />
              ย้อนกลับ
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={saving || !riskLevel || !selectedStaffId}
              className="inline-flex items-center gap-2 px-8 py-2.5 rounded-xl bg-primary-500 text-sm font-medium text-white shadow-lg shadow-primary-200/50 hover:bg-primary-600 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <TbUsers size={16} />
              )}
              ยืนยันมอบหมายงาน
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Helper Component ──────────────────────────────────────────────────────────
function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 mt-0.5 text-gray-400">{icon}</div>
      <div>
        <BodyText
          as="p"
          className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
        >
          {label}
        </BodyText>
        {children}
      </div>
    </div>
  );
}
