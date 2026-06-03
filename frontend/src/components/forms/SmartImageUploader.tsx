import React, { useRef, useState, useEffect } from 'react';
import { TbPhoto, TbUpload, TbX, TbCrop, TbCheck, TbRefresh, TbRotateClockwise } from 'react-icons/tb';
import { useOpenCV } from '../../hooks/useOpenCV';
import { useCardDetector } from '../../hooks/useCardDetector';
import { ManualCropModal } from './ManualCropModal';
import Button from './Button';
import { toast } from 'sonner';
import Swal from 'sweetalert2';
import Tesseract from 'tesseract.js';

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

  const handleProcessSuccess = (cropped: string) => {
      setAutoCroppedImage(cropped);
      setState('auto_preview');
      toast.success("ตรวจพบบัตรอัตโนมัติ");
  };

  const handleProcessFallback = () => {
      Swal.fire({
          icon: 'warning',
          title: 'ไม่สามารถค้นหาขอบบัตรได้',
          html: 'ระบบไม่สามารถจับขอบบัตรอัตโนมัติได้ อาจเกิดจาก<br/><b>"พื้นหลังมีลวดลายมากเกินไป"</b> หรือ <b>"สีกลืนกับบัตร"</b><br/><br/>กรุณาใช้เครื่องมือตีกรอบด้วยตัวเองในหน้าถัดไป',
          confirmButtonText: 'รับทราบ',
          confirmButtonColor: '#f97316'
      }).then(() => {
          setState('manual');
      });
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
                handleProcessSuccess(cropped);
                return;
            }
        }
        handleProcessFallback();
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
    
    if (value.startsWith('data:image/') || /\.(jpeg|jpg|gif|png|webp)$/i.exec(value)) {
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
                        <div class="flex-[2] bg-gray-100 flex items-center justify-center p-4 relative min-h-[300px]">
                            <img src="${value}" class="max-w-full max-h-[80vh] object-contain shadow-[0_10px_30px_rgba(0,0,0,0.15)] rounded-lg border border-gray-200" />
                        </div>
                        <!-- Right: Details -->
                        <div class="flex-1 bg-white flex flex-col shrink-0 border-l border-gray-200">
                            <!-- Tabs Header -->
                            <div class="flex border-b border-gray-200 pt-4 px-2">
                                <button id="swal-tab-info" class="flex-1 pb-3 pt-2 text-sm font-semibold text-blue-600 border-b-2 border-blue-600 transition-colors flex items-center justify-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path><path d="M10 9H8"></path><path d="M16 13H8"></path><path d="M16 17H8"></path></svg>
                                    ข้อมูลไฟล์
                                </button>
                                <button id="swal-tab-ocr" class="flex-1 pb-3 pt-2 text-sm font-semibold text-gray-500 border-b-2 border-transparent hover:text-gray-700 transition-colors flex items-center justify-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"></path><path d="M17 3h2a2 2 0 0 1 2 2v2"></path><path d="M21 17v2a2 2 0 0 1-2 2h-2"></path><path d="M7 21H5a2 2 0 0 1-2-2v-2"></path><rect x="7" y="7" width="10" height="10" rx="1"></rect></svg>
                                    สแกนข้อความ
                                </button>
                            </div>
                            
                            <!-- Tabs Content -->
                            <div class="flex-1 p-6 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                                <!-- Tab 1: Info -->
                                <div id="swal-content-info" class="space-y-4">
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

                                <!-- Tab 2: OCR -->
                                <div id="swal-content-ocr" class="hidden flex flex-col h-full min-h-[300px]">
                                    <div class="flex items-center justify-between mb-4">
                                        <div class="text-sm text-gray-700 font-semibold">ดึงข้อความจากภาพ (OCR)</div>
                                        <button id="swal-btn-ocr" class="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"></path><path d="M17 3h2a2 2 0 0 1 2 2v2"></path><path d="M21 17v2a2 2 0 0 1-2 2h-2"></path><path d="M7 21H5a2 2 0 0 1-2-2v-2"></path><rect x="7" y="7" width="10" height="10" rx="1"></rect></svg>
                                            เริ่มสแกนข้อความ
                                        </button>
                                    </div>
                                    
                                    <div class="flex-1 bg-gray-50 rounded-xl border border-gray-200 p-4 flex flex-col relative">
                                        <div id="swal-ocr-empty" class="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="mb-2 opacity-50"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                                            <span class="text-sm font-medium">กดปุ่มเพื่อเริ่มดึงข้อความ</span>
                                        </div>

                                        <div id="swal-ocr-loading" class="hidden absolute inset-0 flex flex-col items-center justify-center bg-white/80 rounded-xl z-10 backdrop-blur-sm">
                                            <svg class="animate-spin h-8 w-8 text-blue-600 mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                            <div class="text-sm font-semibold text-blue-700">กำลังสแกน... <span id="swal-ocr-progress">0%</span></div>
                                        </div>

                                        <div id="swal-ocr-result" class="hidden w-full h-full text-xs text-gray-800 overflow-y-auto whitespace-pre-line leading-relaxed font-mono relative z-20">
                                        </div>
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
                },
                didOpen: () => {
                    // Tabs Logic
                    const tabInfo = document.getElementById('swal-tab-info');
                    const tabOcr = document.getElementById('swal-tab-ocr');
                    const contentInfo = document.getElementById('swal-content-info');
                    const contentOcr = document.getElementById('swal-content-ocr');
                    
                    if (tabInfo && tabOcr && contentInfo && contentOcr) {
                        tabInfo.addEventListener('click', () => {
                            tabInfo.classList.replace('text-gray-500', 'text-blue-600');
                            tabInfo.classList.replace('border-transparent', 'border-blue-600');
                            tabOcr.classList.replace('text-blue-600', 'text-gray-500');
                            tabOcr.classList.replace('border-blue-600', 'border-transparent');
                            contentInfo.classList.remove('hidden');
                            contentOcr.classList.add('hidden');
                        });
                        tabOcr.addEventListener('click', () => {
                            tabOcr.classList.replace('text-gray-500', 'text-blue-600');
                            tabOcr.classList.replace('border-transparent', 'border-blue-600');
                            tabInfo.classList.replace('text-blue-600', 'text-gray-500');
                            tabInfo.classList.replace('border-blue-600', 'border-transparent');
                            contentOcr.classList.remove('hidden');
                            contentInfo.classList.add('hidden');
                            contentOcr.classList.add('flex');
                        });
                    }

                    // OCR Logic
                    const btn = document.getElementById('swal-btn-ocr');
                    const emptyState = document.getElementById('swal-ocr-empty');
                    const resultContainer = document.getElementById('swal-ocr-result');
                    const loadingContainer = document.getElementById('swal-ocr-loading');
                    const progressText = document.getElementById('swal-ocr-progress');
                    
                    if (btn && resultContainer && loadingContainer && progressText) {
                        btn.addEventListener('click', async () => {
                            btn.classList.add('hidden');
                            if (emptyState) emptyState.classList.add('hidden');
                            loadingContainer.classList.remove('hidden');
                            resultContainer.classList.add('hidden');
                            progressText.innerText = '0%';
                            
                            try {
                                // Pre-process image to remove background noise (watermarks)
                                const canvas = document.createElement('canvas');
                                const ctx = canvas.getContext('2d');
                                const imgForOcr = new Image();
                                imgForOcr.onload = async () => {
                                    canvas.width = imgForOcr.width;
                                    canvas.height = imgForOcr.height;
                                    if (ctx) {
                                        ctx.filter = 'grayscale(100%) contrast(250%) brightness(120%)';
                                        ctx.drawImage(imgForOcr, 0, 0);
                                    }
                                    const processedImage = canvas.toDataURL('image/jpeg', 0.9);

                                    try {
                                        const ret = await Tesseract.recognize(
                                            processedImage,
                                            'tha+eng',
                                            { logger: m => {
                                                if (m.status === 'recognizing text' && progressText) {
                                                    progressText.innerText = Math.round(m.progress * 100) + '%';
                                                } else if (m.status === 'loading tesseract core' || m.status === 'loading language traineddata') {
                                                    progressText.innerText = 'โหลดข้อมูล...';
                                                }
                                            }}
                                        );
                                        
                                        // Clean up noise characters
                                        let rawText = ret.data.text.replace(/[\|\[\]\{\}\=\_\~\^\`\\]/g, '');

                                        const extractedData = {
                                            idNumber: '-',
                                            thaiName: '-',
                                            engName: '-',
                                            dob: '-'
                                        };

                                        // 1. Extract ID Number (13 digits)
                                        const textNoSpaces = rawText.replace(/\s+/g, '');
                                        const idMatch = textNoSpaces.match(/[0-9]{13}/);
                                        if (idMatch) {
                                            const id = idMatch[0];
                                            extractedData.idNumber = `${id.substring(0,1)}-${id.substring(1,5)}-${id.substring(5,10)}-${id.substring(10,12)}-${id.substring(12,13)}`;
                                        }

                                        // 2. Extract Thai Name
                                        const nameThMatch = rawText.match(/(?:นาย|นาง|นางสาว|ชื่อตัวและชื่อสกุล\s*(?:นาย|นาง|นางสาว)?)\s*([ก-๙]+)\s+([ก-๙]+)/);
                                        if (nameThMatch) {
                                            extractedData.thaiName = `${nameThMatch[1]} ${nameThMatch[2]}`;
                                        }

                                        // 3. Extract English Name
                                        const engNameMatch = rawText.match(/(?:Mr\.|Mrs\.|Miss|Name\s*(?:Mr\.|Mrs\.|Miss)?)\s*([A-Za-z]+)/i);
                                        const engLastNameMatch = rawText.match(/Last\s*name\s*([A-Za-z]+)/i);
                                        if (engNameMatch && engLastNameMatch) {
                                            extractedData.engName = `${engNameMatch[1]} ${engLastNameMatch[1]}`;
                                        }

                                        // 4. Extract Date of Birth
                                        const dobMatch = rawText.match(/(?:เกิดวันที่|Date of Birth)\s*(\d{1,2}\s*[ก-๙]+\s*\d{4}|\d{1,2}\s*[A-Za-z]+\s*\d{4})/i);
                                        if (dobMatch) {
                                            extractedData.dob = dobMatch[1];
                                        }

                                        const structuredHtml = `
                                            <div class="space-y-3">
                                                <div class="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                                                    <div class="text-[10px] text-blue-600 font-semibold mb-1 uppercase tracking-wider flex items-center justify-between">
                                                        <span>เลขประจำตัวประชาชน (ID Number)</span>
                                                        ${extractedData.idNumber !== '-' ? '<svg class="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>' : ''}
                                                    </div>
                                                    <div class="text-sm font-bold text-gray-800 font-mono tracking-wide">${extractedData.idNumber}</div>
                                                </div>
                                                
                                                <div class="grid grid-cols-2 gap-3">
                                                    <div class="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                                                        <div class="text-[10px] text-gray-500 font-semibold mb-1 uppercase tracking-wider">ชื่อภาษาไทย</div>
                                                        <div class="text-sm font-medium text-gray-800">${extractedData.thaiName}</div>
                                                    </div>
                                                    
                                                    <div class="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                                                        <div class="text-[10px] text-gray-500 font-semibold mb-1 uppercase tracking-wider">English Name</div>
                                                        <div class="text-sm font-medium text-gray-800">${extractedData.engName}</div>
                                                    </div>
                                                </div>
                                                
                                                <div class="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                                                    <div class="text-[10px] text-gray-500 font-semibold mb-1 uppercase tracking-wider">วันเกิด (Date of Birth)</div>
                                                    <div class="text-sm font-medium text-gray-800">${extractedData.dob}</div>
                                                </div>
                                                
                                                <div class="mt-4 pt-4 border-t border-gray-100">
                                                    <details class="group">
                                                        <summary class="text-[11px] text-gray-400 font-medium cursor-pointer hover:text-blue-600 transition-colors list-none flex items-center gap-1.5 select-none">
                                                            <svg class="w-3 h-3 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                                                            ดูข้อความดิบ (Raw OCR Text)
                                                        </summary>
                                                        <div class="mt-3 text-[10px] text-gray-400 whitespace-pre-line leading-relaxed font-mono bg-gray-50 p-3 rounded-lg border border-gray-100 max-h-32 overflow-y-auto">
                                                            ${rawText.split('\\n').filter(l => l.trim().length > 2).join('\\n')}
                                                        </div>
                                                    </details>
                                                </div>
                                            </div>
                                        `;

                                        loadingContainer.classList.add('hidden');
                                        resultContainer.classList.remove('hidden');
                                        resultContainer.innerHTML = structuredHtml;
                                        btn.classList.remove('hidden');
                                        btn.innerHTML = `
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"></path><path d="M3 12a9 9 0 0 1 15-6.7L21 8"></path><path d="M3 22v-6h6"></path><path d="M21 12a9 9 0 0 1-15 6.7L3 16"></path></svg>
                                            สแกนอีกครั้ง
                                        `;
                                    } catch (err) {
                                        console.error('OCR Error:', err);
                                        loadingContainer.classList.add('hidden');
                                        btn.classList.remove('hidden');
                                        resultContainer.classList.remove('hidden');
                                        resultContainer.innerHTML = '<span class="text-red-500 font-semibold">เกิดข้อผิดพลาดในการสแกนข้อความ กรุณาลองใหม่อีกครั้ง</span>';
                                    }
                                };
                                imgForOcr.src = value;
                            } catch (err) {
                                console.error('OCR Error:', err);
                                loadingContainer.classList.add('hidden');
                                btn.classList.remove('hidden');
                                resultContainer.classList.remove('hidden');
                                resultContainer.innerHTML = '<span class="text-red-500 font-semibold">เกิดข้อผิดพลาดในการสแกนข้อความ กรุณาลองใหม่อีกครั้ง</span>';
                            }
                        });
                    }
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
