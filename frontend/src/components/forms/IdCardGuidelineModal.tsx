import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { TbX, TbCheck, TbAlertTriangle } from 'react-icons/tb';

interface IdCardGuidelineModalProps {
    isOpen: boolean;
    onClose: () => void;
    onProceed: () => void;
}

const BaseIdCardSvg = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 400 250" className={`w-full h-full shadow-sm rounded-lg ${className}`} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d0e8f2" />
                <stop offset="100%" stopColor="#a3cce0" />
            </linearGradient>
            <linearGradient id="chip" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f6e05e" />
                <stop offset="100%" stopColor="#d69e2e" />
            </linearGradient>
        </defs>
        {/* Card Background */}
        <rect width="400" height="250" rx="15" fill="url(#bg)" />
        
        {/* White Pattern Area */}
        <rect x="0" y="80" width="400" height="130" fill="white" opacity="0.6" />
        
        {/* Logo Placeholder (Garuda) */}
        <circle cx="50" cy="40" r="25" fill="white" />
        <circle cx="50" cy="40" r="20" fill="#e8c37d" opacity="0.8" />
        
        {/* Headers */}
        <text x="90" y="35" fontFamily="sans-serif" fontSize="18" fill="#1a365d" fontWeight="bold">Thai National ID Card</text>
        <text x="90" y="55" fontFamily="sans-serif" fontSize="14" fill="#2b6cb0" fontWeight="600">Identification Number</text>
        <text x="240" y="55" fontFamily="sans-serif" fontSize="14" fill="#1a365d" fontWeight="bold">1 2345 67890 12 3</text>
        
        {/* Smart Chip */}
        <rect x="30" y="90" width="50" height="40" rx="6" fill="url(#chip)" />
        <path d="M42 90 V130 M68 90 V130 M30 102 H80 M30 118 H80" stroke="#b7791f" strokeWidth="1" opacity="0.4"/>
        
        {/* Name Fields */}
        <text x="100" y="105" fontFamily="sans-serif" fontSize="12" fill="#2b6cb0" fontWeight="bold">Name</text>
        <rect x="145" y="97" width="100" height="8" fill="#4a5568" rx="4" opacity="0.7"/>
        
        <text x="100" y="125" fontFamily="sans-serif" fontSize="12" fill="#2b6cb0" fontWeight="bold">Last Name</text>
        <rect x="175" y="117" width="100" height="8" fill="#4a5568" rx="4" opacity="0.7"/>
        
        <text x="100" y="145" fontFamily="sans-serif" fontSize="12" fill="#2b6cb0" fontWeight="bold">Date of Birth</text>
        <rect x="185" y="137" width="70" height="8" fill="#4a5568" rx="4" opacity="0.7"/>
        
        {/* Address */}
        <text x="30" y="175" fontFamily="sans-serif" fontSize="10" fill="#2d3748" fontWeight="bold">Address</text>
        <rect x="80" y="169" width="170" height="6" fill="#4a5568" rx="3" opacity="0.6"/>
        <rect x="30" y="183" width="140" height="6" fill="#4a5568" rx="3" opacity="0.6"/>
        
        {/* Dates at bottom */}
        <text x="30" y="215" fontFamily="sans-serif" fontSize="10" fill="#2b6cb0" fontWeight="bold">Date of Issue</text>
        <rect x="30" y="225" width="60" height="6" fill="#4a5568" rx="3" opacity="0.6"/>
        
        <text x="210" y="215" fontFamily="sans-serif" fontSize="10" fill="#2b6cb0" fontWeight="bold">Date of Expiry</text>
        <rect x="210" y="225" width="60" height="6" fill="#4a5568" rx="3" opacity="0.6"/>
        
        {/* Photo Holder */}
        <rect x="290" y="85" width="85" height="110" fill="#e2e8f0" rx="4" />
        <circle cx="332" cy="120" r="18" fill="#a0aec0" />
        <path d="M302 195 Q332 140 362 195" fill="#a0aec0" />
    </svg>
);

export const IdCardGuidelineModal: React.FC<IdCardGuidelineModalProps> = ({ isOpen, onClose, onProceed }) => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!isOpen || !mounted) return null;

    const guidelines = [
        {
            title: "บัตรแบบชัดๆ และอยู่ในกรอบ",
            desc: "สามารถอ่านข้อความบนบัตรได้อย่างชัดเจน ไม่มีอะไรมาบัง",
            valid: true,
            imageClass: "", // ปกติ
            overlay: null
        },
        {
            title: "บัตรที่มีแสงสะท้อนหรือโฮโลแกรมบัง",
            desc: "แสงแฟลชหรือแสงไฟสะท้อนบังข้อความสำคัญบนหน้าบัตร",
            valid: false,
            imageClass: "",
            overlay: (
                <>
                    <div className="absolute inset-0 z-20 pointer-events-none" style={{ background: 'radial-gradient(circle at 60% 50%, rgba(255,255,255,1) 5%, rgba(255,255,255,0.9) 20%, transparent 60%)' }} />
                    <div className="absolute inset-0 z-20 pointer-events-none" style={{ background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.8) 0%, transparent 40%)' }} />
                </>
            )
        },
        {
            title: "บัตรเบลอ หรือไม่โฟกัส",
            desc: "กล้องไม่โฟกัส ทำให้ตัวอักษรเบลอและระบบอ่านไม่ได้",
            valid: false,
            imageClass: "blur-[3px] scale-105", // เบลอและซูมนิดนึงเพื่อกันขอบขาว
            overlay: null
        },
        {
            title: "บัตรเอียง หรือตกขอบ",
            desc: "ภาพบัตรเอียงมากเกินไป หรือถ่ายมาไม่ครบทั้งใบ",
            valid: false,
            imageClass: "scale-125 translate-x-4 translate-y-4 -rotate-12 skew-x-12", // เอียงและตกขอบ
            overlay: null
        }
    ];

    const modalContent = (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <TbAlertTriangle className="text-orange-500 w-6 h-6" />
                            ข้อแนะนำในการถ่ายรูปบัตรประชาชน
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">เพื่อให้ระบบอ่านข้อมูลได้อย่างถูกต้องแม่นยำ กรุณาหลีกเลี่ยงข้อผิดพลาดเหล่านี้</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <TbX className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {guidelines.map((guide) => (
                            <div key={guide.title} className={`relative flex flex-col items-center p-4 rounded-xl border-2 transition-all ${guide.valid ? 'border-green-200 bg-green-50/30' : 'border-red-200 bg-red-50/30'}`}>
                                
                                {/* Status Icon */}
                                <div className={`absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center rounded-full shadow-md text-white font-bold z-10 ${guide.valid ? 'bg-green-500' : 'bg-red-500'}`}>
                                    {guide.valid ? <TbCheck className="w-5 h-5" /> : <TbX className="w-5 h-5" />}
                                </div>

                                {/* Image with CSS Effects */}
                                <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 mb-4 shadow-inner border border-gray-200/50 flex items-center justify-center p-3">
                                    <div className="relative w-full h-full flex items-center justify-center">
                                        <div className={`w-[90%] transition-transform duration-300 ${guide.imageClass}`}>
                                            <BaseIdCardSvg />
                                        </div>
                                        {/* แสงแฟลช หรือ Overlay อื่นๆ */}
                                        {guide.overlay}
                                    </div>
                                </div>

                                {/* Text */}
                                <h4 className={`text-sm font-bold text-center mb-2 ${guide.valid ? 'text-green-700' : 'text-red-700'}`}>
                                    {guide.title}
                                </h4>
                                <p className="text-[11px] text-center text-gray-600 leading-relaxed">
                                    {guide.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 text-sm font-semibold text-gray-600 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:text-gray-800 transition-colors"
                    >
                        ยกเลิก
                    </button>
                    <button
                        onClick={() => {
                            onClose();
                            onProceed();
                        }}
                        className="px-6 py-2.5 text-sm font-semibold text-white bg-orange-500 rounded-xl hover:bg-orange-600 shadow-sm hover:shadow-md transition-all active:scale-95 flex items-center gap-2"
                    >
                        เข้าใจแล้ว, อัปโหลดบัตร
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
};
