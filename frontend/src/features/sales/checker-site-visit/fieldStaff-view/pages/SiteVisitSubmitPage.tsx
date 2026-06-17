// ──────────────────────────────────────────────────────────────────────────────
// fieldStaff-view / pages / SiteVisitSubmitPage.tsx
// Menu 2 (Field Staff): บันทึกผลการลงพื้นที่ - Mobile/Tablet Friendly Form
// Features: Geolocation API, Photo Upload, GPS Auto-fetch
// ──────────────────────────────────────────────────────────────────────────────
import { useState, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  TbArrowLeft,
  TbMapPin,
  TbCamera,
  TbCheck,
  TbCurrentLocation,
  TbAlertTriangle,
  TbShieldCheck,
  TbShieldExclamation,
  TbClipboardCheck,
  TbCircleCheck,
  TbCircleX,
  TbBuildingStore,
  TbCalendar,
  TbSend,
  TbPhoto,
  TbTrash,
} from "react-icons/tb";
import { MOCK_TASKS } from "../../mockData";
import type { SiteVisitTask, VisitOutcome, UploadedPhoto } from "../../types";
import { SectionTitle, BodyText } from "@/components/data-display/Typography";
import { Alert } from "@/utils/sweetalert";
import { formatDate } from "@/utils/format";

const MY_STAFF_ID = "EMP001";
const MY_STAFF_NAME = "สมศักดิ์ ดีงาม";

export default function SiteVisitSubmitPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const task: SiteVisitTask = location.state?.task ?? MOCK_TASKS[0];

  const [outcome, setOutcome] = useState<VisitOutcome | null>(null);
  const [remarks, setRemarks] = useState("");
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [gpsLat, setGpsLat] = useState<number | null>(null);
  const [gpsLng, setGpsLng] = useState<number | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchGPS = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError("อุปกรณ์นี้ไม่รองรับ Geolocation");
      return;
    }
    setGpsLoading(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLat(pos.coords.latitude);
        setGpsLng(pos.coords.longitude);
        setGpsLoading(false);
      },
      (err) => {
        setGpsError(`ไม่สามารถดึงตำแหน่งได้: ${err.message}`);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) =>
        setPhotos((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            url: ev.target?.result as string,
            fileName: file.name,
            takenAt: new Date().toISOString(),
          },
        ]);
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleRemovePhoto = (id: string) =>
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  const handleCheckin = () => fetchGPS();

  const handleSubmit = async () => {
    if (!outcome) {
      Alert.warning(
        "กรุณาเลือกผลการลงพื้นที่",
        'เลือก "อนุมัติ" หรือ "ไม่ผ่าน"',
      );
      return;
    }
    if (!remarks.trim()) {
      Alert.warning("กรุณากรอกหมายเหตุ", "กรอกรายละเอียดประกอบการตัดสินใจ");
      return;
    }
    setSubmitting(true);
    const newStatus =
      outcome === "approve" ? "visit_approved" : "visit_rejected";
    const result = {
      id: Date.now(),
      taskId: task.id,
      requestNo: task.requestNo,
      outcome,
      remarks,
      photos,
      gpsLat,
      gpsLng,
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
            t.id === task.id ? { ...t, status: newStatus } : t,
          ),
        ),
      );
    } catch {
      /* ignore */
    }
    setSubmitting(false);
    const isApproved = outcome === "approve";
    await Alert.success(
      isApproved
        ? "✅ ลงพื้นที่สำเร็จ – อนุมัติ"
        : "⛔ ลงพื้นที่สำเร็จ – ไม่ผ่าน",
      isApproved
        ? `คำขอ ${task.requestNo} ได้รับการอนุมัติ พร้อมดำเนินกระบวนการขายต่อ`
        : `คำขอ ${task.requestNo} ไม่ผ่านการตรวจสอบ จะถูกส่งกลับเพื่อปรับปรุง`,
    );
    navigate("/sales/checker-site-visit/my-tasks");
  };

  const riskCfg =
    task.riskLevel === "high"
      ? {
          icon: <TbShieldExclamation size={14} />,
          cls: "bg-red-50 text-red-600 border-red-200",
          label: "ความเสี่ยงสูง",
        }
      : {
          icon: <TbShieldCheck size={14} />,
          cls: "bg-yellow-50 text-yellow-600 border-yellow-200",
          label: "ความเสี่ยงต่ำ",
        };

  return (
    <div className="min-h-full pb-10">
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
        <span
          className={`flex-shrink-0 inline-flex items-center gap-1 text-[15px] font-normal px-2 py-0.5 rounded-full border ${riskCfg.cls}`}
        >
          {riskCfg.icon}
          {riskCfg.label}
        </span>
      </div>

      <div className="w-full p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ── Left Column: Info, GPS, Outcome, Submitted By ── */}
          <div className="lg:col-span-7 space-y-5">
            {/* ── Case Summary Card ── */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-5 py-4 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <TbBuildingStore size={16} className="opacity-80" />
                  <BodyText
                    as="span"
                    className="text-xs font-normal uppercase tracking-widest opacity-80 text-white"
                  >
                    ข้อมูลคำขอ
                  </BodyText>
                </div>
                {/* SectionTitle default font-semibold — thinner than font-black */}
                <SectionTitle as="p" className="text-xl text-white">
                  {task.requestNo}
                </SectionTitle>
              </div>
              <div className="p-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div>
                  <BodyText
                    as="p"
                    className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
                  >
                    ลูกค้า
                  </BodyText>
                  <BodyText as="p" className="font-medium text-gray-900">
                    {task.customerName}
                  </BodyText>
                </div>
                <div>
                  <BodyText
                    as="p"
                    className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
                  >
                    ร้านค้า
                  </BodyText>
                  <BodyText as="p" className="font-medium text-gray-900">
                    {task.shopName}
                  </BodyText>
                </div>
                <div className="col-span-2">
                  <BodyText
                    as="p"
                    className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
                  >
                    ที่อยู่
                  </BodyText>
                  <BodyText as="p" className="text-gray-700 leading-relaxed">
                    {task.address}
                  </BodyText>
                  {task.lat && task.lng && (
                    <a
                      href={`https://maps.google.com/?q=${task.lat},${task.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary-500 hover:underline mt-0.5 block"
                    >
                      📍 เปิดใน Google Maps
                    </a>
                  )}
                </div>
                <div>
                  <BodyText
                    as="p"
                    className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
                  >
                    วงเงิน
                  </BodyText>
                  <BodyText as="p" className="font-medium text-emerald-600">
                    ฿{task.requestAmount.toLocaleString()}
                  </BodyText>
                </div>
                <div>
                  <BodyText
                    as="p"
                    className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5"
                  >
                    วันที่มอบหมาย
                  </BodyText>
                  <BodyText
                    as="p"
                    className="text-gray-700 flex items-center gap-1"
                  >
                    <TbCalendar size={12} />
                    {formatDate(task.assignedDate)}
                  </BodyText>
                </div>
              </div>
            </div>

            {/* ── GPS Check-in ── */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                <div>
                  <SectionTitle as="h2" className="text-sm text-gray-800">
                    📍 ตำแหน่ง GPS (Check-in)
                  </SectionTitle>
                  <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                    ระบบจะดึงตำแหน่งจากอุปกรณ์อัตโนมัติ
                  </BodyText>
                </div>
                <button
                  type="button"
                  onClick={handleCheckin}
                  disabled={gpsLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-50 border border-primary-200 text-xs font-normal text-primary-600 hover:bg-primary-100 transition-all active:scale-95 disabled:opacity-50"
                >
                  {gpsLoading ? (
                    <span className="w-3.5 h-3.5 border-2 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
                  ) : (
                    <TbCurrentLocation size={14} />
                  )}
                  {gpsLoading ? "กำลังดึง..." : "Check-in"}
                </button>
              </div>
              <div className="p-5">
                {gpsError && (
                  <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 mb-3">
                    <TbAlertTriangle
                      size={14}
                      className="flex-shrink-0 mt-0.5"
                    />
                    <BodyText as="p" className="text-xs text-red-600">
                      {gpsError}
                    </BodyText>
                  </div>
                )}
                {gpsLat && gpsLng ? (
                  <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                      <TbMapPin size={16} className="text-emerald-600" />
                    </div>
                    <div>
                      <BodyText
                        as="p"
                        className="text-xs font-medium text-emerald-700"
                      >
                        ตำแหน่งที่บันทึก
                      </BodyText>
                      <BodyText
                        as="p"
                        className="text-xs text-emerald-600 font-mono mt-0.5"
                      >
                        Lat: {gpsLat.toFixed(6)} | Lng: {gpsLng.toFixed(6)}
                      </BodyText>
                    </div>
                    <div className="ml-auto">
                      <TbCheck size={18} className="text-emerald-500" />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-gray-400 text-sm">
                    <TbMapPin size={16} />
                    <BodyText as="p" className="text-sm text-gray-400">
                      ยังไม่ได้ดึงตำแหน่ง — กด Check-in เพื่อบันทึก GPS
                    </BodyText>
                  </div>
                )}
              </div>
            </div>

            {/* ── Outcome Selection ── */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <SectionTitle as="h2" className="text-sm text-gray-800">
                  <span className="text-red-500 mr-1">*</span>ผลการลงพื้นที่
                </SectionTitle>
              </div>
              <div className="p-5 grid grid-cols-2 gap-3">
                {/* Approve */}
                <button
                  type="button"
                  onClick={() => setOutcome("approve")}
                  className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all active:scale-95
                    ${outcome === "approve" ? "border-emerald-400 bg-emerald-50 shadow-md shadow-emerald-100/60" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"}`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${outcome === "approve" ? "bg-emerald-500 text-white" : "bg-gray-100 text-gray-400"}`}
                  >
                    <TbCircleCheck size={24} />
                  </div>
                  <div className="text-center">
                    <SectionTitle
                      as="p"
                      className={`text-sm ${outcome === "approve" ? "text-emerald-700" : "text-gray-700"}`}
                    >
                      อนุมัติ
                    </SectionTitle>
                  </div>
                </button>
                {/* Disapprove */}
                <button
                  type="button"
                  onClick={() => setOutcome("disapprove")}
                  className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all active:scale-95
                    ${outcome === "disapprove" ? "border-red-400 bg-red-50 shadow-md shadow-red-100/60" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"}`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${outcome === "disapprove" ? "bg-red-500 text-white" : "bg-gray-100 text-gray-400"}`}
                  >
                    <TbCircleX size={24} />
                  </div>
                  <div className="text-center">
                    <SectionTitle
                      as="p"
                      className={`text-sm ${outcome === "disapprove" ? "text-red-700" : "text-gray-700"}`}
                    >
                      ไม่ผ่าน
                    </SectionTitle>
                  </div>
                </button>
              </div>
            </div>

            {/* ── Submitted By ── */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-medium text-sm">
                  {MY_STAFF_NAME.charAt(0)}
                </div>
                <div>
                  <BodyText
                    as="p"
                    className="text-[10px] uppercase tracking-widest text-gray-400"
                  >
                    ผู้บันทึก
                  </BodyText>
                  <BodyText
                    as="p"
                    className="text-sm font-medium text-gray-900"
                  >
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

         
          <div className="lg:col-span-5 space-y-5">
          
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <SectionTitle as="h2" className="text-sm text-gray-800">
                  หลักฐานภาพถ่าย
                </SectionTitle>
                <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                  อัปโหลดรูปภาพหลักฐานการลงตรวจพื้นที่
                </BodyText>
              </div>
              <div className="p-5 space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    fileInputRef.current?.click();
                  }}
                  className="w-full flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed border-primary-200 bg-primary-50/40 hover:bg-primary-50 hover:border-primary-400 transition-all active:scale-[0.99] cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                    <TbCamera size={24} className="text-primary-600" />
                  </div>
                  <div className="text-center">
                    <SectionTitle as="p" className="text-sm text-primary-700">
                      คลิกเพื่ออัปโหลดรูปภาพ
                    </SectionTitle>
                    <BodyText
                      as="p"
                      className="text-xs text-primary-500 mt-0.5"
                    >
                      รองรับไฟล์ภาพประเภท JPG, PNG, HEIC
                    </BodyText>
                  </div>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  capture="environment"
                  onChange={handlePhotoChange}
                  className="hidden"
                />

                {photos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group"
                      >
                        <img
                          src={photo.url}
                          alt={photo.fileName}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photo.id)}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                        >
                          <TbTrash size={12} />
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-1.5">
                          <p className="text-[8px] text-white truncate font-normal">
                            {photo.fileName}
                          </p>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-primary-300 hover:text-primary-500 transition-colors"
                    >
                      <TbPhoto size={20} />
                      <BodyText as="span" className="text-[10px] text-gray-400">
                        เพิ่มรูป
                      </BodyText>
                    </button>
                  </div>
                )}
                {photos.length > 0 && (
                  <BodyText
                    as="p"
                    className="text-xs text-gray-500 text-center"
                  >
                    อัปโหลดแล้ว {photos.length} รูปภาพ
                  </BodyText>
                )}
              </div>
            </div>

            {/* ── Remarks ── */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <SectionTitle as="h2" className="text-sm text-gray-800">
                  <span className="text-red-500 mr-1">*</span>หมายเหตุ /
                  บันทึกเพิ่มเติม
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
                <BodyText
                  as="p"
                  className="text-xs text-gray-400 mt-1.5 text-right"
                >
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
