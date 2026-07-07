/**
 * Component: Overlay drag-and-drop นำเข้า Excel ทั้งหน้า
 *
 * หน้าที่:
 * - แสดง overlay เมื่อลากไฟล์ Excel เข้ามาในหน้า PriceSetup
 * - ส่งไฟล์ให้ parent ประมวลผล (parse + preview)
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx (onFileDropped → handleImportFile)
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TbUpload } from "react-icons/tb";

type ImportExcelDropOverlayProps = {
  onFileDropped: (file: File) => void | Promise<void>;
};

const isFileDrag = (evt: DragEvent) =>
  Array.from(evt.dataTransfer?.types ?? []).includes("Files");

export default function ImportExcelDropOverlay({
  onFileDropped,
}: ImportExcelDropOverlayProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepthRef = useRef(0);

  useEffect(() => {
    const onDragEnter = (evt: DragEvent) => {
      if (!isFileDrag(evt)) return;
      evt.preventDefault();
      dragDepthRef.current += 1;
      setIsDragging(true);
    };

    const onDragOver = (evt: DragEvent) => {
      if (!isFileDrag(evt)) return;
      evt.preventDefault();
    };

    const onDragLeave = (evt: DragEvent) => {
      if (!isFileDrag(evt)) return;
      evt.preventDefault();
      dragDepthRef.current -= 1;
      if (dragDepthRef.current <= 0) {
        dragDepthRef.current = 0;
        setIsDragging(false);
      }
    };

    const onDrop = (evt: DragEvent) => {
      if (!isFileDrag(evt)) return;
      evt.preventDefault();
      dragDepthRef.current = 0;
      setIsDragging(false);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);

    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  if (!isDragging || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center p-6"
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDrop={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragDepthRef.current = 0;
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (!file) return;
        await onFileDropped(file);
      }}
    >
      <div className="absolute inset-0 bg-neutral-900/20 backdrop-blur-sm" />
      <div className="relative w-full max-w-xl rounded-2xl border-2 border-dashed border-primary-400 bg-white/95 p-10 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-700 border border-primary-200">
          <TbUpload className="h-7 w-7" />
        </div>
        <div className="text-base font-semibold text-gray-900">
          วางไฟล์ Excel เพื่อ Import
        </div>
        <div className="mt-1 text-sm text-gray-500">รองรับไฟล์ .xlsx / .xls</div>
        <div className="mt-4 text-xs text-gray-400">
          ถ้าต้องการยกเลิก ให้ลากเมาส์ออกนอกหน้าต่าง หรือปล่อยไฟล์ไว้ที่อื่น
        </div>
      </div>
    </div>,
    document.body,
  );
}

