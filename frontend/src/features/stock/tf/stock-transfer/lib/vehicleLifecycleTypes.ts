import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';

export type VehicleLifecycleStage =
  | 'receive'
  | 'cost'
  | 'repair'
  | 'transfer'
  | 'recall'
  | 'approval';

export type VehicleLifecycleEventKind =
  | 'receive'
  | 'cost'
  | 'repair'
  | 'transfer_created'
  | 'transfer_approved'
  | 'transfer_rejected'
  | 'transfer_received'
  | 'recall_created'
  | 'recall_completed'
  | 'recall_cancelled'
  | 'audit';

export type VehicleLifecycleEventStatus =
  | 'completed'
  | 'pending'
  | 'in_progress'
  | 'cancelled'
  | 'rejected'
  | 'info';

export interface VehicleLifecycleDetail {
  label: string;
  value: string;
}

export type VehicleLifecycleDetailType =
  | 'receive'
  | 'cost'
  | 'repair'
  | 'transfer'
  | 'recall';

/**
 * Phase 4E (2026-07):
 * ฝั่ง frontend เก็บ pointer กลับไปยัง payload ของโมดูลต้นทางแบบเบา ๆ
 * เพื่อให้ timeline สามารถเปิด popup จริงของ receive/cost/repair/transfer/recall ได้
 *
 * ส่วนนี้ถูกเพิ่มตอนทำ 4E เพราะหน้า inquiry ต้องกดจาก timeline แล้วเปิด
 * รายละเอียดจริงของแต่ละโมดูลได้เลย โดยยังไม่ต้องรอ lifecycle API กลาง
 */
export interface VehicleLifecycleDetailRef {
  type: VehicleLifecycleDetailType; // เพิ่มใช้บอกว่า event นี้มาจากโมดูลไหน
  sourceId?: string | number; // เพิ่มใช้เป็น id อ้างอิงกลับไปยังเอกสารต้นทาง
  documentNo?: string; // เพิ่มใช้แสดงเลขเอกสารและตรวจซ้ำ event เดิม
  payload?: unknown; // เพิ่มใช้ส่ง payload จริงให้ popup read-only ของโมดูลนั้น
}

export interface TransferHistoryRecord {
  id: string;
  transfer_no: string;
  transfer_date: string;
  type: string;
  from: string;
  to: string;
  user: string;
  status: string;
  receive_date?: string;
  approval_status?: string;
}

export interface VehicleLifecycleEvent {
  id: string;
  kind: VehicleLifecycleEventKind;
  stage: VehicleLifecycleStage;
  status: VehicleLifecycleEventStatus;
  title: string;
  description?: string;
  date?: string;
  actor?: string;
  documentNo?: string;
  details: VehicleLifecycleDetail[];
  detailRef?: VehicleLifecycleDetailRef;
}

export interface VehicleLifecycleStep {
  key: VehicleLifecycleStage;
  label: string;
  status: 'completed' | 'current' | 'pending' | 'rejected';
  description: string;
}

export interface VehicleLifecycleMetrics {
  transferCount: number;
  completedTransferCount: number;
  pendingTransferCount: number;
  approvalCompletedCount: number;
  rejectionCount: number;
  recallCount: number;
  eventCount: number;
}

export interface VehicleLifecycleSnapshot extends MasterVehicle {
  sub_model: string;
  lifecycle_status_label: string;
  transfer_status_label: string;
  approval_status_label: string;
  last_activity_date?: string;
}

export interface VehicleLifecycleResult {
  vehicle: VehicleLifecycleSnapshot;
  transferHistory: TransferHistoryRecord[];
  events: VehicleLifecycleEvent[];
  steps: VehicleLifecycleStep[];
  metrics: VehicleLifecycleMetrics;
}

