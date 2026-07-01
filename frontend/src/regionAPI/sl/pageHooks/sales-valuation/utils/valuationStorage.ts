export const VALUATION_REQUESTS_KEY = 'sales:valuation-requests';
export const VALUATION_RECORDS_KEY = 'sales:valuation-records';

export function loadValuationRequests(): any[] {
  try {
    const raw = localStorage.getItem(VALUATION_REQUESTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function loadValuationRecords(): any[] {
  try {
    const raw = localStorage.getItem(VALUATION_RECORDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveValuationRequest(payload: any, editingId?: number | null) {
  const items = loadValuationRequests();
  const normalized = {
    ...payload,
    vehicleModel: payload.vehicleModel || `${payload.brand || ''} ${payload.model || ''}`.trim(),
    status: payload.status || 'รอการประเมิน',
  };
  if (editingId) {
    const next = items.map((item) => (item.id === editingId ? { ...item, ...normalized, id: editingId } : item));
    localStorage.setItem(VALUATION_REQUESTS_KEY, JSON.stringify(next));
    return next;
  }
  const next = [{ id: Date.now(), ...normalized }, ...items];
  localStorage.setItem(VALUATION_REQUESTS_KEY, JSON.stringify(next));
  return next;
}

export function saveValuationRecord(payload: any, editingId?: number | null) {
  const items = loadValuationRecords();
  const normalized = {
    ...payload,
    vehicleModel: payload.vehicleModel || `${payload.brand || ''} ${payload.model || ''}`.trim(),
  };
  if (editingId) {
    const next = items.map((item) => (item.id === editingId ? { ...item, ...normalized, id: editingId } : item));
    localStorage.setItem(VALUATION_RECORDS_KEY, JSON.stringify(next));
    syncRequestFromRecord(normalized);
    return next;
  }
  const next = [{ id: Date.now(), ...normalized }, ...items];
  localStorage.setItem(VALUATION_RECORDS_KEY, JSON.stringify(next));
  syncRequestFromRecord(normalized);
  return next;
}

/** อัปเดตสถานะ/ราคาในใบคำขอเมื่อบันทึกผลประเมิน */
export function syncRequestFromRecord(record: any) {
  if (!record.requestNo) return;
  const requests = loadValuationRequests();
  const next = requests.map((req) => {
    if (req.requestNo !== record.requestNo) return req;
    const isRejected = record.status === 'ไม่ผ่านการประเมิน';
    return {
      ...req,
      status: isRejected ? 'ไม่ผ่านการประเมิน' : 'ประเมินแล้ว',
      evaluatedPrice: isRejected ? '0' : record.evaluatedPrice || '0',
    };
  });
  localStorage.setItem(VALUATION_REQUESTS_KEY, JSON.stringify(next));
}

export function deleteValuationItem(docType: string, id: number) {
  if (docType === 'บันทึกขอประเมินราคารถ') {
    const next = loadValuationRequests().filter((item) => item.id !== id);
    localStorage.setItem(VALUATION_REQUESTS_KEY, JSON.stringify(next));
    return next;
  }
  if (docType === 'บันทึกประเมินราคารถ') {
    const next = loadValuationRecords().filter((item) => item.id !== id);
    localStorage.setItem(VALUATION_RECORDS_KEY, JSON.stringify(next));
    return next;
  }
  return [];
}

export function getRequestPrice(requestNo: string, records: any[]): string | undefined {
  const match = records.find((r) => r.requestNo === requestNo && r.evaluatedPrice);
  return match?.evaluatedPrice;
}
