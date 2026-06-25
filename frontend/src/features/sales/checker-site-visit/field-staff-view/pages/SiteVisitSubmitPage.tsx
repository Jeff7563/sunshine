// ──────────────────────────────────────────────────────────────────────────────
// field-staff-view / pages / SiteVisitSubmitPage.tsx
// Menu 2 (Field Staff): บันทึกผลการลงพื้นที่ - Mobile/Tablet Friendly Form with Tabs for Buyer and Guarantor
// Features: Geolocation API, Photo Upload, GPS Auto-fetch, Tabs switcher
// ──────────────────────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  TbArrowLeft,
  TbClipboardCheck,
  TbCircleCheck,
  TbCircleX,
  TbSend,
  TbUser,
  TbUserCheck,
  TbUserPlus,
  TbEdit,
  TbPhone,
} from "react-icons/tb";
// Mock data removed - use API instead

const MOCK_TASKS: any[] = [];
import type { SiteVisitTask, VisitOutcome } from "../../types";
import { SectionTitle, BodyText } from "@/components/data-display/Typography";
import { Alert } from "@/utils/sweetalert";
import { useGeolocation, usePhotoUpload } from "../../hooks";
import { CaseSummaryCard, GPSCheckin, PhotoEvidence, OutcomeSelection } from "../components";
import { RiskBadge } from "../../components";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePresence } from "@/regionAPI/presence/hook";
import ActiveUserPresence from "@/components/data-display/ActiveUserPresence";

const MY_STAFF_ID = "EMP001";
const MY_STAFF_NAME = "สมศักดิ์ ดีงาม";

export default function SiteVisitSubmitPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const task: SiteVisitTask = location.state?.task ?? MOCK_TASKS[0];

  const { account } = useAuth();
  const currentUser = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim()
    : (localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน');
  const pageKey = typeof window !== 'undefined' ? window.location.pathname : 'checker-site-visit-submit';
  const { users: activeUsers, setMyStatus } = usePresence(
    currentUser,
    pageKey,
    account?.branch_name || 'Sunshine',
    account?.department || 'ไม่ระบุแผนก'
  );

  // ── Load task state (potentially updated) ──
  const [currentTask, setCurrentTask] = useState<SiteVisitTask>(() => {
    try {
      const raw = localStorage.getItem("checker:tasks");
      const saved: SiteVisitTask[] = raw ? JSON.parse(raw) : [];
      const found = saved.find((t) => t.id === task.id);
      return found || task;
    } catch {
      return task;
    }
  });

  // ── Active Tab ──
  const [activeTab, setActiveTab] = useState<"buyer" | "guarantor">("buyer");

  // ── Buyer Form States ──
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

  // ── Guarantor Form States ──
  const [isEditingGuarantor, setIsEditingGuarantor] = useState(false);
  const [gName, setGName] = useState(currentTask.guarantor?.name || "");
  const [gRelation, setGRelation] = useState(currentTask.guarantor?.relationship || "บิดา");
  const [gPhone, setGPhone] = useState(currentTask.guarantor?.phone || "");
  const [gAddress, setGAddress] = useState(currentTask.guarantor?.address || "");
  const [gIdCardNo, setGIdCardNo] = useState(currentTask.guarantor?.idCardNo || "");

  const [gvOutcome, setGvOutcome] = useState<VisitOutcome | null>(currentTask.guarantor?.visitOutcome || null);
  const [gvDate, setGvDate] = useState(currentTask.guarantor?.visitDate || (() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  })());
  const [gvNotes, setGvNotes] = useState(currentTask.guarantor?.visitNotes || "");
  const [gvPhotos, setGvPhotos] = useState<UploadedPhoto[]>(currentTask.guarantor?.visitPhotos || []);

  const guarantorGps = useGeolocation();

  useEffect(() => {
    if (submitting) {
      setMyStatus('saving');
    } else if (
      outcome !== null ||
      remarks.trim() !== "" ||
      photos.length > 0 ||
      isEditingGuarantor ||
      gName !== (currentTask.guarantor?.name || "") ||
      gPhone !== (currentTask.guarantor?.phone || "") ||
      gAddress !== (currentTask.guarantor?.address || "") ||
      gIdCardNo !== (currentTask.guarantor?.idCardNo || "") ||
      gvOutcome !== (currentTask.guarantor?.visitOutcome || null) ||
      gvNotes !== (currentTask.guarantor?.visitNotes || "")
    ) {
      setMyStatus('editing');
    } else {
      setMyStatus('viewing');
    }
  }, [
    submitting, outcome, remarks, photos, isEditingGuarantor,
    gName, gPhone, gAddress, gIdCardNo, gvOutcome, gvNotes,
    currentTask, setMyStatus
  ]);

  // ── Buyer Submit Handler ──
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
      taskId: currentTask.id,
      requestNo: currentTask.requestNo,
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
      const updatedTasks = tasks.map((t: any) =>
        t.id === currentTask.id ? { ...t, status: newStatus } : t
      );
      if (!tasks.some((t: any) => t.id === currentTask.id)) {
        updatedTasks.push({ ...currentTask, status: newStatus });
      }
      localStorage.setItem("checker:tasks", JSON.stringify(updatedTasks));
    } catch (e) {
      console.error("Failed to save site visit result", e);
    }

    setSubmitting(false);
    const isApproved = outcome === "approve";
    await Alert.success(
      isApproved ? "ลงพื้นที่สำเร็จ – อนุมัติ" : "ลงพื้นที่สำเร็จ – ไม่ผ่าน",
      isApproved
        ? `คำขอ ${currentTask.requestNo} ได้รับการอนุมัติ พร้อมดำเนินกระบวนการขายต่อ`
        : `คำขอ ${currentTask.requestNo} ไม่ผ่านการตรวจสอบ จะถูกส่งกลับเพื่อปรับปรุง`
    );
    navigate("/sales/checker-site-visit/my-tasks");
  };

  // ── Guarantor Profile Save Handler ──
  const handleSaveGuarantorProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gName.trim()) {
      Alert.warning("กรุณากรอกชื่อผู้ค้ำประกัน", "ระบุชื่อ-นามสกุลให้ครบถ้วน");
      return;
    }
    if (!gPhone.trim()) {
      Alert.warning("กรุณากรอกเบอร์โทรศัพท์", "ระบุเบอร์โทรศัพท์ผู้ค้ำประกัน");
      return;
    }
    if (!gAddress.trim()) {
      Alert.warning("กรุณากรอกที่อยู่ผู้ค้ำประกัน", "ระบุรายละเอียดที่อยู่ปัจจุบัน");
      return;
    }

    const updatedGuarantor = {
      name: gName,
      relationship: gRelation,
      phone: gPhone,
      address: gAddress,
      guarantorAddresses: currentTask.guarantor?.guarantorAddresses?.includes(gAddress)
        ? currentTask.guarantor.guarantorAddresses
        : [...(currentTask.guarantor?.guarantorAddresses || []), gAddress],
      idCardNo: gIdCardNo,
      visitStatus: currentTask.guarantor?.visitStatus || "Pending",
      visitOutcome: currentTask.guarantor?.visitOutcome,
      visitNotes: currentTask.guarantor?.visitNotes,
      visitDate: currentTask.guarantor?.visitDate,
      visitPhotos: currentTask.guarantor?.visitPhotos,
      visitGpsLat: currentTask.guarantor?.visitGpsLat,
      visitGpsLng: currentTask.guarantor?.visitGpsLng,
    };

    const updatedTask = {
      ...currentTask,
      guarantor: updatedGuarantor,
    };

    try {
      const tasksRaw = localStorage.getItem("checker:tasks");
      const tasks = tasksRaw ? JSON.parse(tasksRaw) : [];
      const updatedTasks = tasks.map((t: any) =>
        t.id === currentTask.id ? updatedTask : t
      );
      if (!tasks.some((t: any) => t.id === currentTask.id)) {
        updatedTasks.push(updatedTask);
      }
      localStorage.setItem("checker:tasks", JSON.stringify(updatedTasks));

      setCurrentTask(updatedTask);
      setIsEditingGuarantor(false);
      await Alert.success("บันทึกสำเร็จ", "อัปเดตข้อมูลผู้ค้ำประกันเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Failed to save guarantor profile", err);
    }
  };

  // ── Guarantor Visit Log Save Handler ──
  const handleSaveGuarantorVisit = async () => {
    if (!gvOutcome) {
      Alert.warning("กรุณาเลือกผลการลงพื้นที่ผู้ค้ำ", 'เลือก "อนุมัติ" หรือ "ไม่ผ่าน"');
      return;
    }
    if (!gvNotes.trim()) {
      Alert.warning("กรุณากรอกบันทึกการตรวจสอบ", "กรอกข้อแนะนำหรือบันทึกสภาพสถานที่ของผู้ค้ำ");
      return;
    }

    const updatedGuarantor = {
      ...currentTask.guarantor!,
      visitStatus: "Completed" as const,
      visitOutcome: gvOutcome,
      visitDate: gvDate,
      visitNotes: gvNotes,
      visitPhotos: gvPhotos,
      visitGpsLat: guarantorGps.lat || currentTask.guarantor?.visitGpsLat || null,
      visitGpsLng: guarantorGps.lng || currentTask.guarantor?.visitGpsLng || null,
    };

    const updatedTask = {
      ...currentTask,
      guarantor: updatedGuarantor,
    };

    try {
      const tasksRaw = localStorage.getItem("checker:tasks");
      const tasks = tasksRaw ? JSON.parse(tasksRaw) : [];
      const updatedTasks = tasks.map((t: any) =>
        t.id === currentTask.id ? updatedTask : t
      );
      if (!tasks.some((t: any) => t.id === currentTask.id)) {
        updatedTasks.push(updatedTask);
      }
      localStorage.setItem("checker:tasks", JSON.stringify(updatedTasks));

      setCurrentTask(updatedTask);
      await Alert.success("บันทึกสำเร็จ", "ข้อมูลการลงพื้นที่ของผู้ค้ำประกันได้รับการบันทึกแล้ว");
    } catch (err) {
      console.error("Failed to save guarantor visit", err);
    }
  };

  return (
    <div className="min-h-full pb-10 bg-white">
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
            {currentTask.requestNo} — {currentTask.customerName}
          </BodyText>
        </div>
        {activeUsers && activeUsers.length > 0 && (
          <ActiveUserPresence users={activeUsers} myId={String(account?.acc_id || '')} />
        )}
        <RiskBadge riskLevel={currentTask.riskLevel} />
      </div>

      {/* ── Tabs Navigation ── */}
      <div className="mt-6 px-4 sm:px-6 lg:px-8 flex">
        <button
          type="button"
          onClick={() => setActiveTab("buyer")}
          className={`flex items-center gap-2 py-3 px-6 border-b-2 text-sm font-semibold transition-all ${
            activeTab === "buyer"
              ? "border-primary-500 text-primary-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <TbUser size={18} />
          ลงพื้นที่คนซื้อ
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("guarantor")}
          className={`flex items-center gap-2 py-3 px-6 border-b-2 text-sm font-semibold transition-all relative ${
            activeTab === "guarantor"
              ? "border-primary-500 text-primary-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <TbUserCheck size={18} />
          ลงพื้นที่คนค้ำ
          
        </button>
      </div>

      <div className="w-full p-4 sm:p-6 lg:p-8">
        {activeTab === "buyer" ? (
          /* ── Buyer Tab ── */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Info, GPS, Outcome */}
            <div className="lg:col-span-7 space-y-5">
              <CaseSummaryCard task={currentTask} />

              {/* Buyer Multiple Address Selector */}
              {currentTask.buyerAddresses && currentTask.buyerAddresses.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-2">
                  <label className="block text-xs font-semibold text-gray-700">
                    เลือกที่อยู่คนซื้อสำหรับบันทึกผลการลงพื้นที่ ({currentTask.buyerAddresses.length} ที่อยู่)
                  </label>
                  <select
                    value={currentTask.address}
                    onChange={(e) => {
                      const newAddress = e.target.value;
                      const updatedTask = {
                        ...currentTask,
                        address: newAddress
                      };
                      setCurrentTask(updatedTask);
                      try {
                        const tasksRaw = localStorage.getItem("checker:tasks");
                        const tasks = tasksRaw ? JSON.parse(tasksRaw) : [];
                        const updatedTasks = tasks.map((t: any) => t.id === currentTask.id ? updatedTask : t);
                        if (!tasks.some((t: any) => t.id === currentTask.id)) {
                          updatedTasks.push(updatedTask);
                        }
                        localStorage.setItem("checker:tasks", JSON.stringify(updatedTasks));
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-250 bg-white outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 transition-all text-gray-800"
                  >
                    {currentTask.buyerAddresses.map((addr, idx) => (
                      <option key={idx} value={addr}>{addr}</option>
                    ))}
                  </select>
                </div>
              )}
              
              <GPSCheckin 
                lat={lat} 
                lng={lng} 
                loading={gpsLoading} 
                error={gpsError} 
                onCheckin={fetchGPS} 
              />

              {/* Visit Date */}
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

              {/* Submitted By */}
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

            {/* Right Column: Photos, Remarks, Submit */}
            <div className="lg:col-span-5 space-y-5">
              <PhotoEvidence 
                photos={photos} 
                onPhotoChange={handlePhotoChange} 
                onRemovePhoto={removePhoto} 
              />

              {/* Remarks */}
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

              {/* Submit Button */}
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
        ) : (
          /* ── Guarantor Tab ── */
          <div className="space-y-6">
            {!currentTask.guarantor ? (
              /* No Guarantor Link Card */
              <div className="flex flex-col items-center justify-center py-16 px-4 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/50 text-center max-w-xl mx-auto">
                <div className="p-4 bg-gray-100 rounded-full text-gray-400 mb-4">
                  <TbUserPlus size={36} />
                </div>
                <SectionTitle as="h3" className="text-base font-semibold text-gray-800 mb-1">
                  ไม่พบข้อมูลผู้ค้ำประกัน
                </SectionTitle>
                <BodyText className="text-xs text-gray-500 max-w-sm mb-5">
                  คำขอนี้ยังไม่ได้ผูกโปรไฟล์ผู้ค้ำประกันร่วมด้วย กรุณากรอกและเพิ่มข้อมูลคนค้ำเพื่อลงพื้นที่ตรวจสอบ
                </BodyText>
                <button
                  type="button"
                  onClick={() => setIsEditingGuarantor(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl shadow-md transition-all active:scale-95"
                >
                  <TbUserPlus size={18} />
                  เพิ่ม/เชื่อมโยงข้อมูลคนค้ำ
                </button>
              </div>
            ) : isEditingGuarantor ? (
              /* Editing/Adding Guarantor Profile Form */
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm max-w-2xl mx-auto">
                <div className="flex items-center gap-2 text-primary-600 pb-3 border-b border-gray-100 mb-4">
                  <TbUserPlus size={20} />
                  <SectionTitle as="h3" className="text-sm font-semibold">กรอกข้อมูลส่วนตัวผู้ค้ำประกัน</SectionTitle>
                </div>

                <form onSubmit={handleSaveGuarantorProfile} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        <span className="text-red-500 mr-0.5">*</span>ชื่อ-นามสกุล คนค้ำ
                      </label>
                      <input
                        type="text"
                        value={gName}
                        onChange={(e) => setGName(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 transition-all"
                        placeholder="กรอกชื่อ-นามสกุลจริง"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        <span className="text-red-500 mr-0.5">*</span>ความสัมพันธ์
                      </label>
                      <select
                        value={gRelation}
                        onChange={(e) => setGRelation(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 transition-all"
                      >
                        <option value="บิดา">บิดา</option>
                        <option value="มารดา">มารดา</option>
                        <option value="พี่น้อง">พี่น้อง</option>
                        <option value="คู่สมรส">คู่สมรส</option>
                        <option value="ญาติ">ญาติ</option>
                        <option value="เพื่อน">เพื่อน</option>
                        <option value="อื่นๆ">อื่นๆ</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        <span className="text-red-500 mr-0.5">*</span>เบอร์โทรศัพท์
                      </label>
                      <input
                        type="text"
                        value={gPhone}
                        onChange={(e) => setGPhone(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 transition-all"
                        placeholder="เบอร์โทรติดต่อผู้ค้ำ"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">เลขบัตรประชาชน (ไม่บังคับ)</label>
                      <input
                        type="text"
                        value={gIdCardNo}
                        onChange={(e) => setGIdCardNo(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 transition-all"
                        placeholder="ระบุเลขบัตรประชาชน 13 หลัก"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      <span className="text-red-500 mr-0.5">*</span>ที่อยู่ผู้ค้ำประกัน
                    </label>
                    <textarea
                      value={gAddress}
                      onChange={(e) => setGAddress(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 transition-all resize-none"
                      placeholder="ระบุเลขที่บ้าน ถนน ตำบล อำเภอ จังหวัด..."
                      required
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsEditingGuarantor(false)}
                      className="px-4 py-2 border border-gray-250 text-gray-600 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
                    >
                      บันทึกข้อมูลคนค้ำ
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* Display Guarantor Info and Field Visit Form with identical layout to Buyer's Form */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Personal profile and identical visit forms (GPS, Visit Date, Outcome) */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Guarantor Personal Profile Card */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <SectionTitle as="h3" className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                        <TbUserCheck size={18} className="text-primary-500" />
                        โปรไฟล์ผู้ค้ำประกัน
                      </SectionTitle>
                      <button
                        type="button"
                        onClick={() => setIsEditingGuarantor(true)}
                        className="inline-flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-semibold"
                      >
                        <TbEdit size={14} />
                        แก้ไข
                      </button>
                    </div>
                    
                    <div className="space-y-3 pt-2 border-t border-gray-105 text-xs text-gray-600">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="block text-[10px] text-gray-400 font-bold uppercase">ชื่อ-นามสกุล คนค้ำ</span>
                          <span className="text-sm font-semibold text-gray-900">{currentTask.guarantor.name}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-gray-400 font-bold uppercase">เบอร์โทรศัพท์</span>
                          <span className="text-sm font-medium text-gray-900 flex items-center gap-1 mt-0.5">
                            <TbPhone size={13} className="text-gray-400" />
                            {currentTask.guarantor.phone}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="block text-[10px] text-gray-400 font-bold uppercase">ความสัมพันธ์</span>
                          <span className="text-sm font-medium text-gray-900">{currentTask.guarantor.relationship}</span>
                        </div>
                        {currentTask.guarantor.idCardNo && (
                          <div>
                            <span className="block text-[10px] text-gray-400 font-bold uppercase">เลขบัตรประชาชน</span>
                            <span className="text-sm font-medium text-gray-900">{currentTask.guarantor.idCardNo}</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-bold uppercase">ที่อยู่ผู้ค้ำประกัน</span>
                        <span className="text-xs text-gray-700 leading-relaxed block mt-1 bg-gray-50 p-3 rounded-xl border border-gray-150">
                          {currentTask.guarantor.address}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Guarantor Multiple Address Selector */}
                  {currentTask.guarantor.guarantorAddresses && currentTask.guarantor.guarantorAddresses.length > 0 && (
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-2">
                      <label className="block text-xs font-semibold text-gray-700">
                        เลือกที่อยู่คนค้ำสำหรับบันทึกผลการลงพื้นที่ ({currentTask.guarantor.guarantorAddresses.length} ที่อยู่)
                      </label>
                      <select
                        value={currentTask.guarantor.address}
                        onChange={(e) => {
                          const newAddress = e.target.value;
                          const updatedTask = {
                            ...currentTask,
                            guarantor: {
                              ...currentTask.guarantor!,
                              address: newAddress
                            }
                          };
                          setCurrentTask(updatedTask);
                          try {
                            const tasksRaw = localStorage.getItem("checker:tasks");
                            const tasks = tasksRaw ? JSON.parse(tasksRaw) : [];
                            const updatedTasks = tasks.map((t: any) => t.id === currentTask.id ? updatedTask : t);
                            if (!tasks.some((t: any) => t.id === currentTask.id)) {
                              updatedTasks.push(updatedTask);
                            }
                            localStorage.setItem("checker:tasks", JSON.stringify(updatedTasks));
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-gray-250 bg-white outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 transition-all text-gray-800"
                      >
                        {currentTask.guarantor.guarantorAddresses.map((addr, idx) => (
                          <option key={idx} value={addr}>{addr}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Identical GPS Check-in for Guarantor */}
                  <GPSCheckin 
                    lat={(guarantorGps.lat ?? currentTask.guarantor.visitGpsLat) ?? null} 
                    lng={(guarantorGps.lng ?? currentTask.guarantor.visitGpsLng) ?? null} 
                    loading={guarantorGps.loading} 
                    error={guarantorGps.error} 
                    onCheckin={guarantorGps.fetchGPS} 
                  />

                  {/* Identical Visit Date for Guarantor */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                      <SectionTitle as="h2" className="text-sm text-gray-800">
                        <span className="text-red-500 mr-1">*</span>วันที่ลงพื้นที่คนค้ำ
                      </SectionTitle>
                      <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                        ระบุวันที่ลงพื้นที่จริงตรวจสอบคนค้ำ
                      </BodyText>
                    </div>
                    <div className="p-5">
                      <input
                        type="date"
                        value={gvDate}
                        onChange={(e) => setGvDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none text-sm font-normal transition-all"
                        required
                      />
                    </div>
                  </div>

                  {/* Identical Outcome Selection for Guarantor */}
                  <OutcomeSelection 
                    outcome={gvOutcome} 
                    onSelect={setGvOutcome} 
                  />

                  {/* Identical Submitted By info for Guarantor */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-medium text-sm">
                        {MY_STAFF_NAME.charAt(0)}
                      </div>
                      <div>
                        <BodyText as="p" className="text-[10px] uppercase tracking-widest text-gray-400">
                          ผู้บันทึกตรวจคนค้ำ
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

                {/* Right Column: Identical Photos, Remarks, and Submit for Guarantor */}
                <div className="lg:col-span-5 space-y-5">
                  {/* Identical Photo Evidence for Guarantor */}
                  <PhotoEvidence 
                    photos={gvPhotos} 
                    onPhotoChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      files.forEach((file) => {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          setGvPhotos((prev) => [
                            ...prev,
                            {
                              id: `${Date.now()}-${Math.random()}`,
                              url: ev.target?.result as string,
                              fileName: file.name,
                              takenAt: new Date().toISOString(),
                            },
                          ]);
                        };
                        reader.readAsDataURL(file);
                      });
                    }} 
                    onRemovePhoto={(id) => setGvPhotos((prev) => prev.filter((p) => p.id !== id))} 
                  />

                  {/* Identical Remarks for Guarantor */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                      <SectionTitle as="h2" className="text-sm text-gray-800">
                        <span className="text-red-500 mr-1">*</span>หมายเหตุคนค้ำ / บันทึกเพิ่มเติม
                      </SectionTitle>
                      <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                        รายละเอียดบันทึกตรวจคนค้ำประกอบการพิจารณา
                      </BodyText>
                    </div>
                    <div className="p-5">
                      <textarea
                        value={gvNotes}
                        onChange={(e) => setGvNotes(e.target.value)}
                        placeholder="กรอกรายละเอียดการลงพื้นที่ตรวจสอบคนค้ำ สภาพที่อยู่อาศัย หรือเหตุผลประกอบ..."
                        rows={4}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none text-sm font-normal transition-all resize-none leading-relaxed"
                        required
                      />
                      <BodyText as="p" className="text-xs text-gray-400 mt-1.5 text-right">
                        {gvNotes.length} ตัวอักษร
                      </BodyText>
                    </div>
                  </div>

                  {/* Identical Submit Button for Guarantor */}
                  <div className="sticky bottom-4 z-10 lg:relative lg:bottom-0 lg:z-0">
                    <button
                      type="button"
                      onClick={handleSaveGuarantorVisit}
                      disabled={!gvOutcome || !gvNotes.trim()}
                      className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-base font-medium shadow-xl transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed
                        ${
                          gvOutcome === "approve"
                            ? "bg-emerald-500 text-white shadow-emerald-200/70 hover:bg-emerald-600"
                            : gvOutcome === "disapprove"
                              ? "bg-red-500 text-white shadow-red-200/70 hover:bg-red-600"
                              : "bg-primary-500 text-white shadow-primary-200/70 hover:bg-primary-600"
                        }`}
                    >
                      {gvOutcome === "approve" ? (
                        <TbCircleCheck size={22} />
                      ) : gvOutcome === "disapprove" ? (
                        <TbCircleX size={22} />
                      ) : (
                        <TbSend size={22} />
                      )}
                      {gvOutcome === "approve"
                        ? "บันทึกผลคนค้ำ — อนุมัติ"
                        : gvOutcome === "disapprove"
                          ? "บันทึกผลคนค้ำ — ไม่ผ่าน"
                          : "บันทึกผลลงพื้นที่คนค้ำ"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
