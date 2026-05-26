

export const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
export const readOnlyCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';
export const labelCls = 'text-sm font-bold text-gray-700 block mb-1';



export const generateMockBookingCode = (existingCodes: string[]) => {
    const year = new Date().getFullYear();
    const prefix = `BK-${year}-`;
    const used = new Set(existingCodes.filter(Boolean));

    const currentYearSeq = existingCodes
        .map((code) => {
            const match = code.match(new RegExp(`^BK-${year}-(\\d{4})$`));
            return match ? Number(match[1]) : 0;
        })
        .filter((seq) => Number.isFinite(seq));

    let nextSeq = (currentYearSeq.length ? Math.max(...currentYearSeq) : 0) + 1;
    let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;

    while (used.has(candidate)) {
        nextSeq += 1;
        candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
    }

    return candidate;
};
