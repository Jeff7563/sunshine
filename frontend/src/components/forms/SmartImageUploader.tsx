import React, { useRef, useState, useEffect } from 'react';
import { TbPhoto, TbUpload, TbX, TbCrop, TbCheck, TbRefresh, TbRotateClockwise } from 'react-icons/tb';
import { useOpenCV } from '../../hooks/useOpenCV';
import { useCardDetector } from '../../hooks/useCardDetector';
import { ManualCropModal } from './ManualCropModal';
import Button from './Button';
import { toast } from 'sonner';
import Swal from 'sweetalert2';

interface SmartImageUploaderProps {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
  required?: boolean;
  readOnly?: boolean;
  enableSmartCrop?: boolean;
}

type UploaderState = 'idle' | 'processing' | 'auto_preview' | 'manual' | 'confirmed';

export const SmartImageUploader = ({
  label,
  value,
  onChange,
  required,
  readOnly,
  enableSmartCrop = true
}: SmartImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<UploaderState>(value ? 'confirmed' : 'idle');
  
  const [originalImage, setOriginalImage] = useState<string>('');
  const [autoCroppedImage, setAutoCroppedImage] = useState<string>('');
  
  const { cvReady, cv } = useOpenCV();
  const { detectCard, perspectiveWarp } = useCardDetector(cvReady, cv);

  // Sync state if value changes externally
  useEffect(() => {
    if (value && state === 'idle') {
      setState('confirmed');
    } else if (!value && state === 'confirmed') {
      setState('idle');
    }
  }, [value, state]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileExt = file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN';
    if (file.type === 'image/heic' || file.type === 'image/heif' || fileExt === 'HEIC' || fileExt === 'HEIF') {
      Swal.fire({
        icon: 'error',
        title: 'ไฟล์ไม่รองรับ',
        text: `ไม่รองรับไฟล์ .${fileExt} รองรับเฉพาะ .JPG, .PNG และ .PDF`,
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#f97316'
      });
      e.target.value = "";
      return;
    }
    
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setOriginalImage(dataUrl);
      
      if (!enableSmartCrop) {
         onChange(dataUrl);
         setState('confirmed');
         return;
      }
      
      // Attempt Smart Crop
      setState('processing');
      processImage(dataUrl);
    };
    reader.onerror = () => {
      toast.error("เกิดข้อผิดพลาดในการอ่านไฟล์");
      setState('idle');
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const processImage = (dataUrl: string) => {
    if (!cvReady || !cv) {
       toast.warning("OpenCV ยังไม่พร้อม ใช้งาน Manual Crop");
       setState('manual');
       return;
    }

    const img = new Image();
    img.onload = () => {
      // Small delay to allow UI to show processing state
      setTimeout(() => {
        const corners = detectCard(img);
        if (corners) {
            const cropped = perspectiveWarp(img, corners);
            if (cropped) {
                setAutoCroppedImage(cropped);
                setState('auto_preview');
                toast.success("ตรวจพบบัตรอัตโนมัติ");
                return;
            }
        }
        
        // Fallback
        toast.error("ไม่สามารถหาขอบบัตรได้ กรุณา Crop เอง");
        setState('manual');
      }, 50);
    };
    img.onerror = () => {
        Swal.fire({
          icon: 'error',
          title: 'รูปภาพมีปัญหา',
          text: 'ไม่สามารถอ่านไฟล์ภาพนี้ได้ อาจเป็นไฟล์ที่ไม่รองรับหรือไฟล์เสีย กรุณาลองใช้รูปอื่น',
          confirmButtonText: 'ตกลง',
          confirmButtonColor: '#f97316'
        });
        setState('idle');
    };
    img.src = dataUrl;
  };

  const handlePreview = () => {
    if (!value) return;
    
    if (value.startsWith('data:image/') || value.match(/\.(jpeg|jpg|gif|png|webp)$/i)) {
        // Calculate approximate size
        let sizeKb = 0;
        if (value.startsWith('data:image/')) {
            const base64str = value.split(',')[1];
            if (base64str) {
                sizeKb = Math.round((base64str.length * 3) / 4 / 1024);
            }
        }
        
        // Load image to get dimensions
        const img = new Image();
        img.onload = () => {
            const width = img.width;
            const height = img.height;
            
            Swal.fire({
                html: `
                    <div class="flex flex-col md:flex-row w-full h-full min-h-[60vh] max-h-[85vh] text-left overflow-hidden bg-white rounded-2xl shadow-2xl">
                        <!-- Left: Image -->
                        <div class="flex-[2] bg-gray-900 flex items-center justify-center p-4 relative min-h-[300px]">
                            <img src="${value}" class="max-w-full max-h-[80vh] object-contain shadow-[0_10px_30px_rgba(0,0,0,0.5)] rounded-lg border border-white/10" />
                        </div>
                        <!-- Right: Details -->
                        <div class="flex-1 bg-white p-6 pt-12 border-l border-gray-200 flex flex-col shrink-0 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                            <h3 class="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-blue-500" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
                                   <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                                   <path d="M15 8h.01"></path>
                                   <path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z"></path>
                                   <path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5"></path>
                                   <path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3"></path>
                                </svg>
                                รายละเอียดไฟล์ภาพ
                            </h3>
                            
                            <div class="space-y-4">
                                <div class="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <div class="text-xs text-gray-500 font-medium mb-1">สถานะ</div>
                                    <div class="text-sm font-semibold text-green-600 flex items-center gap-1.5">
                                        <div class="w-2 h-2 rounded-full bg-green-500"></div>
                                        อัปโหลดเรียบร้อยแล้ว
                                    </div>
                                </div>

                                <div class="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <div class="text-xs text-gray-500 font-medium mb-1">วันที่ทำรายการ</div>
                                    <div class="text-sm font-semibold text-gray-800">
                                        ${new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })} 
                                        เวลา ${new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
                                    </div>
                                </div>

                                <div class="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <div class="text-xs text-gray-500 font-medium mb-1">ขนาดไฟล์ (โดยประมาณ)</div>
                                    <div class="text-sm font-semibold text-gray-800">${sizeKb > 0 ? sizeKb.toLocaleString() + ' KB' : 'ไม่ทราบ'}</div>
                                </div>

                                <div class="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <div class="text-xs text-gray-500 font-medium mb-1">ความละเอียด (Resolution)</div>
                                    <div class="text-sm font-semibold text-gray-800">${width} x ${height} px</div>
                                </div>

                                <div class="bg-blue-50 p-4 rounded-xl border border-blue-100 mt-4">
                                    <div class="text-xs text-blue-600 font-medium mb-1">ความปลอดภัยข้อมูล (Security)</div>
                                    <div class="text-xs text-blue-800 leading-relaxed">
                                        เอกสารชุดนี้ได้รับการประมวลผลบนเครื่องของคุณ (Local Processing) ไม่มีการบันทึกภาพต้นฉบับไปยังเซิร์ฟเวอร์โดยตรง
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `,
                showConfirmButton: false,
                showCloseButton: true,
                width: '1000px',
                padding: '0',
                background: 'transparent',
                backdrop: `rgba(15, 23, 42, 0.7)`,
                customClass: {
                    popup: '!p-0 !bg-transparent border-none',
                    htmlContainer: '!m-0 !p-0',
                    closeButton: '!text-gray-400 hover:!text-red-500 !bg-white hover:!bg-red-50 !rounded-full !w-10 !h-10 !text-3xl !top-3 !right-3 transition-all shadow-md z-[9999] focus:!outline-none border border-gray-200'
                }
            });
        };
        img.src = value;
    } else {
        window.open(value, '_blank');
    }
  };

  const handleRotate = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(90 * Math.PI / 180);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      setAutoCroppedImage(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.src = autoCroppedImage;
  };

  return (
    <div className="space-y-1.5 border border-gray-200 rounded-lg p-4 bg-gray-50/50">
      <label className="block text-sm font-semibold text-gray-700 leading-tight">
        {label} {required && <span className="text-red-500">*จำเป็น</span>}
      </label>
      
      {state === 'processing' && (
         <div className="flex items-center gap-3 p-4 bg-blue-50 text-blue-700 rounded-lg animate-pulse">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="font-semibold text-sm">กำลังวิเคราะห์ภาพ...</span>
         </div>
      )}

      {state === 'auto_preview' && (
         <div className="flex flex-col gap-3 p-3 bg-white border border-green-200 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full">✓ ตรวจพบบัตรอัตโนมัติ</span>
            </div>
            <img src={autoCroppedImage} alt="Auto Cropped" className="max-h-40 object-contain rounded border border-gray-200 mx-auto" />
            <div className="flex gap-2 justify-end mt-2">
                <button
                    type="button"
                    onClick={() => setState('manual')}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition-all"
                >
                    <TbCrop className="w-4 h-4" />
                    Crop เอง
                </button>
                <button
                    type="button"
                    onClick={handleRotate}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold hover:bg-blue-100 transition-all"
                >
                    <TbRotateClockwise className="w-4 h-4" />
                    หมุนรูป
                </button>
                <button
                    type="button"
                    onClick={() => {
                        onChange(autoCroppedImage);
                        setState('confirmed');
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-green-500 text-white text-xs font-semibold hover:bg-green-600 transition-all"
                >
                    <TbCheck className="w-4 h-4" />
                    ยืนยัน
                </button>
            </div>
         </div>
      )}

      {(state === 'idle' || state === 'confirmed') && (
        <div className="flex items-center gap-2 mt-2">
            <button
                type="button"
                onClick={value ? handlePreview : undefined}
                className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all ${
                    value
                    ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100 cursor-pointer group"
                    : "border-gray-200 bg-gray-50 text-gray-400 cursor-default"
                }`}
                title={value ? "คลิกเพื่อดูรูป" : ""}
            >
                <TbPhoto className="w-4 h-4 shrink-0" />
                <span className="truncate flex-1 text-left font-medium">
                    {value ? "ดูรูปภาพที่อัปโหลด" : "ยังไม่มีไฟล์"}
                </span>
                {value && (
                    <span className="text-[10px] bg-green-200/50 text-green-700 px-2 py-0.5 rounded-md font-bold group-hover:bg-green-200 transition-colors">
                        คลิกเพื่อดู
                    </span>
                )}
            </button>

            {!readOnly && (
            <>
                <Button
                    onClick={() => inputRef.current?.click()}
                    variant="primary"
                    size="sm"
                    icon={value ? TbRefresh : TbUpload}
                    title={value ? "เปลี่ยนไฟล์ใหม่" : "เลือกไฟล์"}
                >
                    {value ? 'เปลี่ยนรูป' : 'อัปโหลด'}
                </Button>

                {value && (
                <Button
                    onClick={() => {
                        onChange("");
                        setState('idle');
                    }}
                    variant="danger"
                    size="sm"
                    icon={TbX}
                    title="ลบ"
                    className="!px-2 hover:!bg-red-500 hover:!text-white hover:!border-red-500"
                />
                )}
            </>
            )}
        </div>
      )}

      {state === 'manual' && (
         <ManualCropModal
            imageSrc={originalImage}
            perspectiveWarp={perspectiveWarp}
            detectCard={detectCard}
            onConfirm={(croppedDataUrl) => {
                onChange(croppedDataUrl);
                setState('confirmed');
            }}
            onCancel={() => {
                setState('idle');
                if (inputRef.current) inputRef.current.value = "";
            }}
         />
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
};
