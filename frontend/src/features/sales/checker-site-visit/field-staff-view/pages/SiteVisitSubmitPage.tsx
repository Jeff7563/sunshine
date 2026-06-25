// ──────────────────────────────────────────────────────────────────────────────
// field-staff-view / pages / SiteVisitSubmitPage.tsx
// Menu 2 (Field Staff): บันทึกผลการลงพื้นที่ - Mobile/Tablet Friendly Form
// Features: Geolocation API, Photo Upload, GPS Auto-fetch
// ──────────────────────────────────────────────────────────────────────────────
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  TbArrowLeft,
  TbClipboardCheck,
  TbCircleCheck,
  TbCircleX,
  TbSend,
} from "react-icons/tb";
// Mock data removed - use API instead

const MOCK_TASKS: any[] = [];
import type { SiteVisitTask, VisitOutcome } from "../../types";
import { SectionTitle, BodyText } from "@/components/data-display/Typography";
import { Alert } from "@/utils/sweetalert";
import { useGeolocation, usePhotoUpload } from "../../hooks";
import { CaseSummaryCard, GPSCheckin, PhotoEvidence, OutcomeSelection } from "../components";
import { RiskBadge } from "../../components";

const MY_STAFF_ID = "EMP001";
const MY_STAFF_NAME = "สมศักดิ์ ดีงาม";

export default function SiteVisitSubmitPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const task: SiteVisitTask = location.state?.task ?? MOCK_TASKS[0];

  const [outcome, setOutcome] = useState<VisitOutcome | null>(null);
  const [remarks, setRemarks] = useState("");
  const [visitDate, setVisitDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const [submitting, setSubmitting] = useState(false);

  const { lat, lng, error: gpsError, loading: gpsLoading, fetchGPS } = useGeolocation();
  const { photos, handlePhotoChange, removePhoto } = usePhotoUpload();

  const handleSubmit = async () => {
    if (!outcome) {
      Alert.warning("กรุณาเลือกผลการลงพื้นที่", 'เลือก "อนุมัติ" หรือ "ไม่ผ่าน"');
      return;
    }
    if (!remarks.trim()) {
      Alert.warning("กรุณากรอกหมายเหตุ", "กรอกรายละเอียดประกอบการตัดสินใจ");
      return;
    }
    setSubmitting(true);
    
    const newStatus = outcome === "approve" ? "visit_approved" : "visit_rejected";
    const result = {
      id: Date.now(),
      taskId: task.id,
      requestNo: task.requestNo,
      outcome,
      remarks,
      visitDate,
      photos,
      gpsLat: lat,
      gpsLng: lng,
      submittedBy: MY_STAFF_NAME,
      submittedDate: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem("checker:results");
      const results = raw ? JSON.parse(raw) : [];
      results.push(result);
      localStorage.setItem("checker:results", JSON.stringify(results));

      const tasksRaw = localStorage.getItem("checker:tasks");
      const tasks = tasksRaw ? JSON.parse(tasksRaw) : [];
      localStorage.setItem(
        "checker:tasks",
        JSON.stringify(
          tasks.map((t: any) =>
            t.id === task.id ? { ...t, status: newStatus } : t
          )
        )
      );
    } catch (e) {
      console.error("Failed to save site visit result", e);
    }

    setSubmitting(false);
    const isApproved = outcome === "approve";
    await Alert.success(
      isApproved ? "✅ ลงพื้นที่สำเร็จ – อนุมัติ" : "⛔ ลงพื้นที่สำเร็จ – ไม่ผ่าน",
      isApproved
        ? `คำขอ ${task.requestNo} ได้รับการอนุมัติ พร้อมดำเนินกระบวนการขายต่อ`
        : `คำขอ ${task.requestNo} ไม่ผ่านการตรวจสอบ จะถูกส่งกลับเพื่อปรับปรุง`
    );
    navigate("/sales/checker-site-visit/my-tasks");
  };

  return (
    <div className="min-h-full pb-10">
      {/* ── Sticky Header ── */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm px-4 py-3 sm:px-6 lg:px-8 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
        >
          <TbArrowLeft size={20} className="text-gray-600" />
        </button>
        <div className="flex-1 min-w-0">
          <SectionTitle as="p" className="text-sm text-gray-900 truncate">
            บันทึกผลการลงพื้นที่
          </SectionTitle>
          <BodyText as="p" className="text-xs text-gray-500 truncate">
            {task.requestNo} — {task.customerName}
          </BodyText>
        </div>
        <RiskBadge riskLevel={task.riskLevel} />
      </div>

      <div className="w-full p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ── Left Column: Info, GPS, Outcome ── */}
          <div className="lg:col-span-7 space-y-5">
            <CaseSummaryCard task={task} />
            
            <GPSCheckin 
              lat={lat} 
              lng={lng} 
              loading={gpsLoading} 
              error={gpsError} 
              onCheckin={fetchGPS} 
            />

            {/* ── Visit Date ── */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <SectionTitle as="h2" className="text-sm text-gray-800">
                  <span className="text-red-500 mr-1">*</span>วันที่ลงพื้นที่
                </SectionTitle>
                <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                  ระบุวันที่ลงพื้นที่จริง
                </BodyText>
              </div>
              <div className="p-5">
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none text-sm font-normal transition-all"
                  required
                />
              </div>
            </div>

            <OutcomeSelection 
              outcome={outcome} 
              onSelect={setOutcome} 
            />

            {/* ── Submitted By ── */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-medium text-sm">
                  {MY_STAFF_NAME.charAt(0)}
                </div>
                <div>
                  <BodyText as="p" className="text-[10px] uppercase tracking-widest text-gray-400">
                    ผู้บันทึก
                  </BodyText>
                  <BodyText as="p" className="text-sm font-medium text-gray-900">
                    {MY_STAFF_NAME}
                  </BodyText>
                  <BodyText as="p" className="text-xs text-gray-500">
                    ID: {MY_STAFF_ID} | {new Date().toLocaleString("th-TH")}
                  </BodyText>
                </div>
                <div className="ml-auto">
                  <TbClipboardCheck size={20} className="text-gray-300" />
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Column: Photos, Remarks, Submit ── */}
          <div className="lg:col-span-5 space-y-5">
            <PhotoEvidence 
              photos={photos} 
              onPhotoChange={handlePhotoChange} 
              onRemovePhoto={removePhoto} 
            />

            {/* ── Remarks ── */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <SectionTitle as="h2" className="text-sm text-gray-800">
                  <span className="text-red-500 mr-1">*</span>หมายเหตุ / บันทึกเพิ่มเติม
                </SectionTitle>
                <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                  รายละเอียดประกอบการพิจารณา
                </BodyText>
              </div>
              <div className="p-5">
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="กรอกรายละเอียดการลงพื้นที่ สภาพร้าน ข้อสังเกต หรือเหตุผลประกอบการตัดสินใจ..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none text-sm font-normal transition-all resize-none leading-relaxed"
                />
                <BodyText as="p" className="text-xs text-gray-400 mt-1.5 text-right">
                  {remarks.length} ตัวอักษร
                </BodyText>
              </div>
            </div>

            {/* ── Submit Button ── */}
            <div className="sticky bottom-4 z-10 lg:relative lg:bottom-0 lg:z-0">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !outcome || !remarks.trim()}
                className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-base font-medium shadow-xl transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed
                  ${
                    outcome === "approve"
                      ? "bg-emerald-500 text-white shadow-emerald-200/70 hover:bg-emerald-600"
                      : outcome === "disapprove"
                        ? "bg-red-500 text-white shadow-red-200/70 hover:bg-red-600"
                        : "bg-primary-500 text-white shadow-primary-200/70 hover:bg-primary-600"
                  }`}
              >
                {submitting ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : outcome === "approve" ? (
                  <TbCircleCheck size={22} />
                ) : outcome === "disapprove" ? (
                  <TbCircleX size={22} />
                ) : (
                  <TbSend size={22} />
                )}
                {submitting
                  ? "กำลังบันทึก..."
                  : outcome === "approve"
                    ? "บันทึก & ส่ง — อนุมัติ"
                    : outcome === "disapprove"
                      ? "บันทึก & ส่ง — ไม่ผ่าน"
                      : "บันทึก & ส่งผล"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
