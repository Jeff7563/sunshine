import { stStockCostAPI } from '@/regionAPI/st/st_stock_cost/api';
import type { StockCostItem } from '@/regionAPI/st/st_stock_cost/types';
import { stStockRecallAPI } from '@/regionAPI/st/st_stock_recall/api';
import type { RecallHistoryItem } from '@/regionAPI/st/st_stock_recall/types';
import { stStockReceiveAPI } from '@/regionAPI/st/st_stock_receive/api';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import { stStockRepairAPI } from '@/regionAPI/st/st_stock_repair/api';
import type { StockRepairItem } from '@/regionAPI/st/st_stock_repair/types';
import { stStockReportAPI, type StockChassisHistoryEntry } from '@/regionAPI/st/st_stock_report/api';
import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';
import { stStockTransferAPI } from '@/regionAPI/st/st_stock_transfer/api';
import type { StockTransferItem, TransferStatus } from '@/regionAPI/st/st_stock_transfer/types';
import type {
  TransferHistoryRecord,
  VehicleLifecycleDetail,
  VehicleLifecycleEvent,
  VehicleLifecycleEventKind,
  VehicleLifecycleEventStatus,
  VehicleLifecycleMetrics,
  VehicleLifecycleResult,
  VehicleLifecycleSnapshot,
  VehicleLifecycleStage,
  VehicleLifecycleStep,
} from './vehicleLifecycleTypes';

interface SearchVehicleLifecycleParams {
  query: string;
  vehicles: MasterVehicle[];
}

interface FrontendLifecycleSourceData {
  receives: StockReceiveItem[];
  costs: StockCostItem[];
  repairs: StockRepairItem[];
  recalls: RecallHistoryItem[];
  transfers: StockTransferItem[];
}

/**
 * Phase 4E (2026-07):
 * adapter ตัวนี้เป็นชั้นรวมข้อมูล lifecycle ชั่วคราวฝั่ง frontend
 * ปัจจุบันเรายังเรียก backend chassis-history report อยู่ แต่ก็ยังต้องดึงเอกสารจริง
 * ของแต่ละโมดูลมา merge เพิ่ม เพื่อให้ผู้ใช้เปิด popup ต้นทางได้ตรง ๆ
 *
 * ส่วนนี้ถูกเพิ่มตอนทำ 4E เพราะหน้า Transfer Inquiry > ไทม์ไลน์ดำเนินงาน
 * ต้องการทั้งสรุปเหตุการณ์ และ payload จริงสำหรับ popup รายละเอียดของแต่ละโมดูล
 */
const lifecycleCache = new Map<string, VehicleLifecycleResult>();

const STAGE_LABELS: Record<VehicleLifecycleStage, string> = {
  receive: 'รับรถ',
  cost: 'ต้นทุน',
  repair: 'ซ่อม',
  transfer: 'โอนย้าย',
  recall: 'เรียกเก็บ',
  approval: 'อนุมัติ',
};

const TRANSFER_TYPE_LABELS: Record<string, string> = {
  branch: 'โอนต่างสาขา',
  warehouse: 'โอนย้ายคลัง',
  receiving: 'รับโอน',
  approval: 'อนุมัติการโอน',
};

const EVENT_TITLES: Record<VehicleLifecycleEventKind, string> = {
  receive: 'รับรถเข้าสต็อก',
  cost: 'บันทึกต้นทุนรถ',
  repair: 'บันทึกงานซ่อมรถ',
  transfer_created: 'สร้างเอกสารโอนย้าย',
  transfer_approved: 'อนุมัติเอกสารโอนย้าย',
  transfer_rejected: 'ปฏิเสธเอกสารโอนย้าย',
  transfer_received: 'รับรถจากการโอนย้าย',
  recall_created: 'สร้างใบเรียกเก็บ',
  recall_completed: 'ดำเนินการเรียกเก็บเสร็จสิ้น',
  recall_cancelled: 'ยกเลิกใบเรียกเก็บ',
  audit: 'บันทึกเหตุการณ์เพิ่มเติม',
};

const normalizeDate = (value?: string | null): string | undefined => {
  if (!value) return undefined;
  return value.includes('T') ? (value.split('T')[0] ?? value) : value;
};

const compareDateDesc = (a?: string, b?: string) => {
  const left = normalizeDate(a) || '';
  const right = normalizeDate(b) || '';
  return right.localeCompare(left);
};

const firstText = (...values: Array<string | number | null | undefined>) => {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return '';
};

const makeDetails = (...details: Array<VehicleLifecycleDetail | null>) =>
  details.filter((detail): detail is VehicleLifecycleDetail => Boolean(detail && detail.value));

const makeDetail = (label: string, value?: string | number | null): VehicleLifecycleDetail | null => {
  const text = firstText(value);
  return text ? { label, value: text } : null;
};

const createEvent = (event: VehicleLifecycleEvent): VehicleLifecycleEvent => ({
  ...event,
  date: normalizeDate(event.date),
});

const getTransferTypeLabel = (type?: string) => {
  const key = firstText(type).toLowerCase();
  return TRANSFER_TYPE_LABELS[key] || 'โอนย้ายรถ';
};

const getTransferStatusLabel = (status?: TransferStatus | string) => {
  switch (status) {
    case 'pending':
      return 'รออนุมัติ';
    case 'approved':
      return 'อนุมัติแล้ว';
    case 'received':
      return 'รับโอนแล้ว';
    case 'completed':
      return 'ดำเนินการเสร็จสิ้น';
    case 'cancelled':
      return 'ปฏิเสธ/ยกเลิก';
    default:
      return firstText(status) || '-';
  }
};

const getApprovalStatusLabel = (history: TransferHistoryRecord[]) => {
  const latest = [...history].sort((a, b) => compareDateDesc(a.receive_date || a.transfer_date, b.receive_date || b.transfer_date))[0];
  if (!latest) return 'ยังไม่มีรายการอนุมัติ';
  return getTransferStatusLabel(latest.status);
};

const getLifecycleStatusLabel = (events: VehicleLifecycleEvent[]) => {
  const latest = [...events].sort((a, b) => compareDateDesc(a.date, b.date))[0];
  return latest?.title || 'ยังไม่พบประวัติการดำเนินงาน';
};

const resolveMatch = (query: string, vehicles: MasterVehicle[]) => {
  const normalizedQuery = query.trim().toUpperCase();
  if (!normalizedQuery) return null;
  return vehicles.find((vehicle) =>
    vehicle.chassis_no.toUpperCase().includes(normalizedQuery) ||
    vehicle.contract_no?.toUpperCase().includes(normalizedQuery),
  ) || null;
};

const mapReceiveStatus = (status?: StockReceiveItem['status']): VehicleLifecycleEventStatus => {
  switch (status) {
    case 'received':
      return 'completed';
    case 'pending':
      return 'pending';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'info';
  }
};

const mapCostStatus = (status?: StockCostItem['status']): VehicleLifecycleEventStatus => {
  switch (status) {
    case 'recorded':
      return 'completed';
    case 'pending':
      return 'pending';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'info';
  }
};

const mapRepairStatus = (status?: StockRepairItem['current_status']): VehicleLifecycleEventStatus => {
  switch (status) {
    case 'completed':
      return 'completed';
    case 'repairing':
      return 'in_progress';
    case 'pending':
      return 'pending';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'info';
  }
};

const mapRecallStatus = (status?: RecallHistoryItem['status']): VehicleLifecycleEventStatus => {
  switch (status) {
    case 'completed':
    case 'branch_acknowledged':
      return 'completed';
    case 'pending':
    case 'hq_requested':
      return 'pending';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'info';
  }
};

const filterTransfersByChassis = (transfers: StockTransferItem[], chassisNo: string) =>
  transfers.filter((item) => item.vehicles.some((vehicle) => vehicle.chassis_no === chassisNo));

const buildTransferHistory = (transfers: StockTransferItem[]): TransferHistoryRecord[] => {
  return [...transfers]
    .sort((a, b) => compareDateDesc(a.receive_date || a.approved_date || a.transfer_date, b.receive_date || b.approved_date || b.transfer_date))
    .map((item) => ({
      id: String(item.id),
      transfer_no: item.transfer_no,
      transfer_date: normalizeDate(item.transfer_date) || '',
      type: item.transfer_type,
      from: firstText(item.from_branch_name, item.from_warehouse_name) || '-',
      to: firstText(item.to_branch_name, item.to_warehouse_name) || '-',
      user: firstText(item.transfer_staff_id, item.created_by) || '-',
      status: item.status,
      receive_date: normalizeDate(item.receive_date),
      approval_status: getTransferStatusLabel(item.status),
    }));
};

const buildFrontendEvents = (
  vehicle: MasterVehicle,
  { receives, costs, repairs, recalls, transfers }: FrontendLifecycleSourceData,
): VehicleLifecycleEvent[] => {
  const chassisNo = vehicle.chassis_no;
  const receiveDocs = receives.filter((item) => item.vehicles.some((entry) => entry.chassis_no === chassisNo));
  const costDocs = costs.filter((item) => item.vehicles.some((entry) => entry.chassis_no === chassisNo));
  const repairDocs = repairs.filter((item) => item.chassis_no === chassisNo);
  const recallDocs = recalls.filter((item) => item.vehicles?.some((entry) => entry.chassis_no === chassisNo));
  const transferDocs = filterTransfersByChassis(transfers, chassisNo);

  const events: VehicleLifecycleEvent[] = [];

  receiveDocs.forEach((item) => {
    events.push(createEvent({
      id: `receive-${item.id}`,
      kind: 'receive',
      stage: 'receive',
      status: mapReceiveStatus(item.status),
      title: EVENT_TITLES.receive,
      description: firstText(item.branch_name, item.warehouse_name)
        ? `รับเข้าที่ ${firstText(item.branch_name)} / ${firstText(item.warehouse_name)}`
        : undefined,
      date: item.receive_date,
      actor: firstText(item.created_by),
      documentNo: item.receive_id,
      detailRef: {
        type: 'receive',
        sourceId: item.id,
        documentNo: item.receive_id,
        payload: item,
      },
      details: makeDetails(
        makeDetail('เลขที่รับ', item.receive_id),
        makeDetail('สาขา', item.branch_name),
        makeDetail('คลัง', item.warehouse_name),
        makeDetail('สถานะ', item.status),
      ),
    }));
  });

  costDocs.forEach((item) => {
    events.push(createEvent({
      id: `cost-${item.id}`,
      kind: 'cost',
      stage: 'cost',
      status: mapCostStatus(item.status),
      title: EVENT_TITLES.cost,
      description: item.note || undefined,
      date: item.record_date,
      actor: firstText(item.created_by, item.receiver_id),
      documentNo: item.cost_code,
      detailRef: {
        type: 'cost',
        sourceId: item.id,
        documentNo: item.cost_code,
        payload: item,
      },
      details: makeDetails(
        makeDetail('เลขที่ต้นทุน', item.cost_code),
        makeDetail('อ้างอิงใบรับ', item.receive_ref_no),
        makeDetail('รวมภาษี', item.total_amount_inc_tax ? `${item.total_amount_inc_tax.toLocaleString('th-TH')} บาท` : ''),
        makeDetail('สถานะ', item.status),
      ),
    }));
  });

  repairDocs.forEach((item) => {
    const totalRepair = item.repair_items.reduce((sum, line) => sum + (line.total_inc_vat || 0), 0);
    events.push(createEvent({
      id: `repair-${item.id}`,
      kind: 'repair',
      stage: 'repair',
      status: mapRepairStatus(item.current_status),
      title: EVENT_TITLES.repair,
      description: firstText(item.job_no, item.contract_no) ? `อ้างอิงงาน ${firstText(item.job_no, item.contract_no)}` : undefined,
      date: item.record_date,
      actor: firstText(item.staff_name, item.staff_id, item.created_by),
      documentNo: item.record_no,
      detailRef: {
        type: 'repair',
        sourceId: item.id,
        documentNo: item.record_no,
        payload: item,
      },
      details: makeDetails(
        makeDetail('เลขที่บันทึก', item.record_no),
        makeDetail('สถานะ', item.current_status),
        makeDetail('เกรดรถ', item.vehicle_grade),
        makeDetail('ยอดซ่อมรวม', totalRepair ? `${totalRepair.toLocaleString('th-TH')} บาท` : ''),
      ),
    }));
  });

  transferDocs.forEach((item) => {
    const transferLabel = getTransferTypeLabel(item.transfer_type);
    const commonDetails = makeDetails(
      makeDetail('ต้นทาง', firstText(item.from_branch_name, item.from_warehouse_name)),
      makeDetail('ปลายทาง', firstText(item.to_branch_name, item.to_warehouse_name)),
      makeDetail('ประเภท', transferLabel),
      makeDetail('สถานะ', getTransferStatusLabel(item.status)),
    );

    events.push(createEvent({
      id: `transfer-created-${item.id}`,
      kind: 'transfer_created',
      stage: 'transfer',
      status: 'completed',
      title: EVENT_TITLES.transfer_created,
      description: `${transferLabel} จาก ${firstText(item.from_branch_name, item.from_warehouse_name) || '-'} ไป ${firstText(item.to_branch_name, item.to_warehouse_name) || '-'}`,
      date: item.transfer_date,
      actor: firstText(item.transfer_staff_id, item.created_by),
      documentNo: item.transfer_no,
      detailRef: {
        type: 'transfer',
        sourceId: item.id,
        documentNo: item.transfer_no,
        payload: item,
      },
      details: commonDetails,
    }));

    if (item.status === 'cancelled') {
      events.push(createEvent({
        id: `transfer-rejected-${item.id}`,
        kind: 'transfer_rejected',
        stage: 'approval',
        status: 'rejected',
        title: EVENT_TITLES.transfer_rejected,
        description: item.remark || 'เอกสารถูกปฏิเสธหรือยกเลิก',
        date: item.cancelled_date || item.approved_date || item.transfer_date,
        actor: firstText(item.cancelled_by, item.approver_id),
        documentNo: item.transfer_no,
        detailRef: {
          type: 'transfer',
          sourceId: item.id,
          documentNo: item.transfer_no,
          payload: item,
        },
        details: makeDetails(
          makeDetail('เลขที่เอกสาร', item.transfer_no),
          makeDetail('ผู้อนุมัติ/ปฏิเสธ', firstText(item.approver_id, item.cancelled_by)),
          makeDetail('หมายเหตุ', item.remark),
        ),
      }));
    } else if (item.status === 'pending') {
      events.push(createEvent({
        id: `transfer-pending-${item.id}`,
        kind: 'transfer_approved',
        stage: 'approval',
        status: 'pending',
        title: 'รออนุมัติเอกสารโอนย้าย',
        description: transferLabel,
        date: item.transfer_date,
        actor: firstText(item.transfer_staff_id, item.created_by),
        documentNo: item.transfer_no,
        detailRef: {
          type: 'transfer',
          sourceId: item.id,
          documentNo: item.transfer_no,
          payload: item,
        },
        details: makeDetails(
          makeDetail('เลขที่เอกสาร', item.transfer_no),
          makeDetail('ปลายทาง', firstText(item.to_branch_name, item.to_warehouse_name)),
        ),
      }));
    } else {
      events.push(createEvent({
        id: `transfer-approved-${item.id}`,
        kind: 'transfer_approved',
        stage: 'approval',
        status: 'completed',
        title: EVENT_TITLES.transfer_approved,
        description: transferLabel,
        date: item.approved_date || item.transfer_date,
        actor: firstText(item.approver_id),
        documentNo: item.transfer_no,
        detailRef: {
          type: 'transfer',
          sourceId: item.id,
          documentNo: item.transfer_no,
          payload: item,
        },
        details: makeDetails(
          makeDetail('เลขที่เอกสาร', item.transfer_no),
          makeDetail('ผู้อนุมัติ', item.approver_id),
          makeDetail('สถานะ', getTransferStatusLabel(item.status)),
        ),
      }));
    }

    if (item.receive_date || item.status === 'received' || item.status === 'completed') {
      events.push(createEvent({
        id: `transfer-received-${item.id}`,
        kind: 'transfer_received',
        stage: 'transfer',
        status: 'completed',
        title: EVENT_TITLES.transfer_received,
        description: firstText(item.to_branch_name, item.to_warehouse_name)
          ? `ปลายทางรับรถแล้วที่ ${firstText(item.to_branch_name, item.to_warehouse_name)}`
          : undefined,
        date: item.receive_date || item.approved_date || item.transfer_date,
        actor: firstText(item.receiver_staff_id),
        documentNo: item.transfer_no,
        detailRef: {
          type: 'transfer',
          sourceId: item.id,
          documentNo: item.transfer_no,
          payload: item,
        },
        details: makeDetails(
          makeDetail('เลขที่เอกสาร', item.transfer_no),
          makeDetail('ผู้รับโอน', item.receiver_staff_id),
          makeDetail('วันที่รับโอน', normalizeDate(item.receive_date)),
        ),
      }));
    }
  });

  recallDocs.forEach((item) => {
    events.push(createEvent({
      id: `recall-created-${item.id}`,
      kind: 'recall_created',
      stage: 'recall',
      status: mapRecallStatus(item.status),
      title: EVENT_TITLES.recall_created,
      description: item.remark || undefined,
      date: item.recall_date,
      actor: firstText(item.created_by),
      documentNo: item.recall_no,
      detailRef: {
        type: 'recall',
        sourceId: item.id,
        documentNo: item.recall_no,
        payload: item,
      },
      details: makeDetails(
        makeDetail('เลขที่ใบเรียกเก็บ', item.recall_no),
        makeDetail('สาขา', item.from_branch_name),
        makeDetail('สถานะ', item.status),
      ),
    }));

    if (item.processed_date && item.status !== 'cancelled') {
      events.push(createEvent({
        id: `recall-completed-${item.id}`,
        kind: 'recall_completed',
        stage: 'recall',
        status: 'completed',
        title: EVENT_TITLES.recall_completed,
        description: item.remark || undefined,
        date: item.processed_date,
        actor: firstText(item.created_by),
        documentNo: item.recall_no,
        detailRef: {
          type: 'recall',
          sourceId: item.id,
          documentNo: item.recall_no,
          payload: item,
        },
        details: makeDetails(
          makeDetail('เลขที่ใบเรียกเก็บ', item.recall_no),
          makeDetail('วันที่ดำเนินการ', normalizeDate(item.processed_date)),
        ),
      }));
    }

    if (item.status === 'cancelled') {
      events.push(createEvent({
        id: `recall-cancelled-${item.id}`,
        kind: 'recall_cancelled',
        stage: 'recall',
        status: 'cancelled',
        title: EVENT_TITLES.recall_cancelled,
        description: item.remark || undefined,
        date: item.cancelled_date || item.recall_date,
        actor: firstText(item.cancelled_by, item.created_by),
        documentNo: item.recall_no,
        detailRef: {
          type: 'recall',
          sourceId: item.id,
          documentNo: item.recall_no,
          payload: item,
        },
        details: makeDetails(
          makeDetail('เลขที่ใบเรียกเก็บ', item.recall_no),
          makeDetail('ผู้ยกเลิก', item.cancelled_by),
          makeDetail('วันที่ยกเลิก', normalizeDate(item.cancelled_date)),
        ),
      }));
    }
  });

  return events.sort((a, b) => compareDateDesc(a.date, b.date));
};

const mapBackendStatus = (token: string): VehicleLifecycleEventStatus => {
  if (token.includes('reject')) return 'rejected';
  if (token.includes('cancel')) return 'cancelled';
  if (token.includes('pending') || token.includes('wait')) return 'pending';
  if (token.includes('progress')) return 'in_progress';
  if (token.includes('complete') || token.includes('approve') || token.includes('receive')) return 'completed';
  return 'info';
};

const resolveBackendEventKind = (entry: StockChassisHistoryEntry): VehicleLifecycleEventKind => {
  const token = [
    entry.event_type,
    entry.eventType,
    entry.type,
    entry.stage,
    entry.module_name,
    entry.moduleName,
    entry.status,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (token.includes('transfer') && token.includes('receive')) return 'transfer_received';
  if (token.includes('receive')) return 'receive';
  if (token.includes('cost')) return 'cost';
  if (token.includes('repair')) return 'repair';
  if (token.includes('recall') && token.includes('cancel')) return 'recall_cancelled';
  if (token.includes('recall') && (token.includes('complete') || token.includes('done'))) return 'recall_completed';
  if (token.includes('recall')) return 'recall_created';
  if (token.includes('reject') || token.includes('cancel')) return 'transfer_rejected';
  if (token.includes('approve')) return 'transfer_approved';
  if (token.includes('transfer')) return 'transfer_created';
  return 'audit';
};

const resolveBackendStage = (kind: VehicleLifecycleEventKind): VehicleLifecycleStage => {
  switch (kind) {
    case 'receive':
      return 'receive';
    case 'cost':
      return 'cost';
    case 'repair':
      return 'repair';
    case 'recall_created':
    case 'recall_completed':
    case 'recall_cancelled':
      return 'recall';
    case 'transfer_approved':
    case 'transfer_rejected':
      return 'approval';
    default:
      return 'transfer';
  }
};

const extractBackendDate = (entry: StockChassisHistoryEntry) =>
  normalizeDate(
    firstText(
      entry.event_date,
      entry.eventDate,
      entry.transfer_date,
      entry.approved_date,
      entry.receive_date,
      entry.recall_date,
      entry.record_date,
      entry.date,
      entry.created_date,
      entry.created_at,
    ),
  );

export const mapBackendChassisHistoryToLifecycleEvents = (
  entries: StockChassisHistoryEntry[],
): VehicleLifecycleEvent[] => {
  return entries
    .map((entry, index) => {
      const kind = resolveBackendEventKind(entry);
      const stage = resolveBackendStage(kind);
      const statusToken = [
        entry.status,
        entry.event_type,
        entry.eventType,
        entry.type,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return createEvent({
        id: `backend-${entry.id ?? index}`,
        kind,
        stage,
        status: mapBackendStatus(statusToken),
        title: firstText(entry.title, EVENT_TITLES[kind]),
        description: firstText(entry.description, entry.note, entry.remark) || undefined,
        date: extractBackendDate(entry),
        actor: firstText(entry.performed_by, entry.performedBy, entry.created_by),
        documentNo: firstText(entry.doc_no, entry.docNo, entry.ref_no, entry.refNo) || undefined,
        details: makeDetails(
          makeDetail('เลขที่เอกสาร', firstText(entry.doc_no, entry.docNo, entry.ref_no, entry.refNo)),
          makeDetail('ต้นทาง', firstText(entry.from_branch_name, entry.from_warehouse_name)),
          makeDetail('ปลายทาง', firstText(entry.to_branch_name, entry.to_warehouse_name)),
          makeDetail('จำนวนเงิน', entry.total_amount_inc_tax ?? entry.amount),
          makeDetail('สถานะ', entry.status),
        ),
      });
    })
    .filter((event) => Boolean(event.date || event.documentNo || event.description))
    .sort((a, b) => compareDateDesc(a.date, b.date));
};

const dedupeEvents = (events: VehicleLifecycleEvent[]) => {
  const mapped = new Map<string, VehicleLifecycleEvent>();
  events.forEach((event) => {
    const key = [
      event.kind,
      normalizeDate(event.date),
      event.documentNo,
      event.title,
    ].join('|');
    const existing = mapped.get(key);
    if (!existing) {
      mapped.set(key, event);
      return;
    }

    const existingWeight =
      (existing.detailRef ? 4 : 0) +
      (existing.details.length > 0 ? 2 : 0) +
      (existing.description ? 1 : 0);
    const nextWeight =
      (event.detailRef ? 4 : 0) +
      (event.details.length > 0 ? 2 : 0) +
      (event.description ? 1 : 0);

    if (nextWeight > existingWeight) {
      mapped.set(key, event);
    }
  });
  return Array.from(mapped.values());
};

const buildSteps = (events: VehicleLifecycleEvent[]): VehicleLifecycleStep[] => {
  const sortedByDate = [...events].sort((a, b) => compareDateDesc(a.date, b.date));
  return (Object.keys(STAGE_LABELS) as VehicleLifecycleStage[]).map((stage) => {
    const latestStageEvent = sortedByDate.find((event) => event.stage === stage);
    if (!latestStageEvent) {
      return {
        key: stage,
        label: STAGE_LABELS[stage],
        status: 'pending',
        description: `ยังไม่มีรายการ${STAGE_LABELS[stage]}`,
      };
    }

    if (latestStageEvent.status === 'completed') {
      return {
        key: stage,
        label: STAGE_LABELS[stage],
        status: 'completed',
        description: latestStageEvent.title,
      };
    }

    if (latestStageEvent.status === 'rejected' || latestStageEvent.status === 'cancelled') {
      return {
        key: stage,
        label: STAGE_LABELS[stage],
        status: 'rejected',
        description: latestStageEvent.title,
      };
    }

    return {
      key: stage,
      label: STAGE_LABELS[stage],
      status: 'current',
      description: latestStageEvent.title,
    };
  });
};

const buildMetrics = (events: VehicleLifecycleEvent[], history: TransferHistoryRecord[]): VehicleLifecycleMetrics => ({
  transferCount: history.length,
  completedTransferCount: history.filter((item) => item.status === 'received' || item.status === 'completed').length,
  pendingTransferCount: history.filter((item) => item.status === 'pending').length,
  approvalCompletedCount: events.filter((event) => event.kind === 'transfer_approved' && event.status === 'completed').length,
  rejectionCount: events.filter((event) => event.kind === 'transfer_rejected').length,
  recallCount: events.filter((event) => event.stage === 'recall').length,
  eventCount: events.length,
});

const buildSnapshot = (
  vehicle: MasterVehicle,
  events: VehicleLifecycleEvent[],
  history: TransferHistoryRecord[],
): VehicleLifecycleSnapshot => ({
  ...vehicle,
  sub_model: vehicle.sub_model || 'Standard',
  lifecycle_status_label: getLifecycleStatusLabel(events),
  transfer_status_label: history[0] ? getTransferStatusLabel(history[0].status) : (vehicle.transfer_no ? 'มีประวัติการโอนย้าย' : 'ยังไม่มีประวัติการโอนย้าย'),
  approval_status_label: getApprovalStatusLabel(history),
  last_activity_date: [...events].sort((a, b) => compareDateDesc(a.date, b.date))[0]?.date,
});

const fetchFrontendSourceData = async (): Promise<FrontendLifecycleSourceData> => {
  // เพิ่มใน 4E: ดึงเอกสารจริงของแต่ละโมดูลมาใช้ประกอบ timeline และ popup รายละเอียด
  const [receives, costs, repairsRaw, recalls, transfers] = await Promise.all([
    stStockReceiveAPI.getAll(),
    stStockCostAPI.getAll(),
    stStockRepairAPI.getAll(),
    stStockRecallAPI.getAll(),
    stStockTransferAPI.getAll(),
  ]);

  return {
    receives,
    costs,
    repairs: (repairsRaw || []) as StockRepairItem[],
    recalls,
    transfers,
  };
};

const assembleResult = (
  vehicle: MasterVehicle,
  events: VehicleLifecycleEvent[],
  sourceData: FrontendLifecycleSourceData,
): VehicleLifecycleResult => {
  const transferHistory = buildTransferHistory(filterTransfersByChassis(sourceData.transfers, vehicle.chassis_no));
  const mergedEvents = dedupeEvents(events).sort((a, b) => compareDateDesc(a.date, b.date));
  const steps = buildSteps(mergedEvents);
  const metrics = buildMetrics(mergedEvents, transferHistory);

  return {
    vehicle: buildSnapshot(vehicle, mergedEvents, transferHistory),
    transferHistory,
    events: mergedEvents,
    steps,
    metrics,
  };
};

export const searchVehicleLifecycle = async ({
  query,
  vehicles,
}: SearchVehicleLifecycleParams): Promise<VehicleLifecycleResult | null> => {
  const matchedVehicle = resolveMatch(query, vehicles);
  if (!matchedVehicle) {
    return null;
  }

  const cacheKey = matchedVehicle.chassis_no;
  if (lifecycleCache.has(cacheKey)) {
    return lifecycleCache.get(cacheKey) || null;
  }

  try {
    const [backendHistory, sourceData] = await Promise.all([
      stStockReportAPI.getChassisHistory(matchedVehicle.chassis_no).catch(() => []), // เพิ่มใน 4E ใช้เป็นข้อมูลสรุปเหตุการณ์จาก report กลาง
      fetchFrontendSourceData(), // เพิ่มใน 4E ใช้เติม payload จริงเพื่อเปิด popup ต้นทางได้
    ]);

    const frontendEvents = buildFrontendEvents(matchedVehicle, sourceData);
    const backendEvents = mapBackendChassisHistoryToLifecycleEvents(backendHistory);
    const mergedEvents = backendEvents.length > 0
      ? dedupeEvents([...backendEvents, ...frontendEvents])
      : frontendEvents;

    const result = assembleResult(matchedVehicle, mergedEvents, sourceData);

    lifecycleCache.set(cacheKey, result);
    return result;
  } catch (error) {
    throw error;
  }
};

export const clearVehicleLifecycleCache = () => {
  lifecycleCache.clear();
};

