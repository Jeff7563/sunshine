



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
