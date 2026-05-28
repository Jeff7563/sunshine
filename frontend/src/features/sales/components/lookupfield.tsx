// ไฟล์: lookupfield.tsx
// คำอธิบาย: ฟิลด์ค้นหา/เลือกแบบเลื่อนลง (lookup)
// - เปิด dropdown แบบ modal เล็ก ๆ ให้ค้นหาและเลือกค่าได้จากรายการ

import { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa6';
import { inputCls } from './mrr_styles.ts';

interface LookupFieldProps {
    value: string;
    placeholder: string;
    options: string[];
    onSelect: (value: string) => void;
}

export function LookupField({ value, placeholder, options, onSelect }: LookupFieldProps) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    const filtered = options.filter(o => o.toLowerCase().includes(q.toLowerCase()));

    return (
        <div className="relative">
            <div
                onClick={() => { setOpen(v => !v); setQ(''); }}
                className={`${inputCls} flex items-center justify-between cursor-pointer`}
            >
                <span className={value ? 'text-gray-800' : 'text-gray-400'}>{value || placeholder}</span>
                <FaChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
            </div>

            {open && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                    <div className="absolute top-full mt-1 left-0 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
                        <div className="p-2 border-b border-gray-100">
                            <input
                                autoFocus
                                className="w-full h-8 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-accent-400"
                                placeholder="ค้นหา..."
                                value={q}
                                onChange={e => setQ(e.target.value)}
                            />
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                            {filtered.length === 0
                                ? <p className="px-4 py-3 text-sm text-gray-400 text-center">ไม่พบข้อมูล</p>
                                : filtered.map(o => (
                                    <div
                                        key={o}
                                        className="px-4 py-2.5 text-sm text-gray-700 hover:bg-accent-50 hover:text-accent-700 cursor-pointer transition-colors"
                                        onClick={() => { onSelect(o); setOpen(false); }}
                                    >
                                        {o}
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}