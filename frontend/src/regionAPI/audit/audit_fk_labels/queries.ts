// RegionAPI: Hook layer
// File: audit/audit_fk_labels/queries.ts
// Purpose: แปลงค่า FK id ใน audit log เป็นชื่อ โดยดึงตาราง lookup ต้นทาง "เฉพาะที่โผล่ใน log จริง"
// ทะเบียนนี้ key ด้วยชื่อ field ใน audit changes — เพิ่ม field ใหม่ = เพิ่ม entry เดียว
import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { requestJson } from '../../shared';
import { ogPrefixesCompanyAPI } from '../../og/og_prefixes_company/api';
import { ogVendorTypesAPI } from '../../og/og_vendor_types/api';
import { ogVendorPaymentTypesAPI } from '../../og/og_vendor_payment_types/api';
import { ogBranchAPI } from '../../og/og_branch/api';
import { ogCompanyAPI } from '../../og/og_company/api';
import { ogZoneAPI } from '../../og/og_zone/api';
import { ogProvinceAPI } from '../../og/og_province/api';
import { BkBankCompanyAPI } from '../../bk/bk_bank_company/api';
import { ctmPrefixAPI } from '../../ctm/ctm_prefix/api';
import type { OgVendorCompanyTypesRecord } from '../../og/og_vendor_company_types/types';

type LabelEntry = [id: string, label: string];

interface FkSource {
  /** ตาราง lookup เดียวใช้ร่วมได้หลาย field — queryKey เดียวกันจะถูก dedupe โดย react-query */
  queryKey: string;
  fetch: () => Promise<LabelEntry[]>;
}

const unwrap = <T,>(res: unknown): T[] => {
  const payload = res && typeof res === 'object' && 'data' in (res as object)
    ? (res as { data?: T[] }).data
    : res;
  return Array.isArray(payload) ? payload : [];
};

const fetchVendorCompanyTypes = async (): Promise<LabelEntry[]> => {
  const res = await requestJson<unknown>(
    '/api/og-vendor-company-types',
    { method: 'GET' },
    'Failed to fetch vendor company types',
  );
  return unwrap<OgVendorCompanyTypesRecord>(res).map((r) => [String(r.id), r.name]);
};

// field ใน audit log → ตารางต้นทาง + วิธีอ่าน id/ชื่อ
// ใส่เฉพาะ field ที่ชี้ตารางเดียวแน่ๆ — ชื่อกำกวม (เช่น type_id เฉยๆ) ห้ามใส่ เดี๋ยวแปลผิดตาราง
const FK_SOURCES: Record<string, FkSource> = {
  og_prefixes_company_id: {
    queryKey: 'og_prefixes_company',
    fetch: async () => (await ogPrefixesCompanyAPI.listPrefixesCompany())
      .map((r) => [String(r.og_prefixes_company_id), r.prefix_name]),
  },
  og_vendor_company_types_id: { queryKey: 'og_vendor_company_types', fetch: fetchVendorCompanyTypes },
  og_vendor_company_types_ids: { queryKey: 'og_vendor_company_types', fetch: fetchVendorCompanyTypes },
  og_vendor_types_id: {
    queryKey: 'og_vendor_types',
    fetch: async () => (await ogVendorTypesAPI.list()).map((r) => [String(r.id), r.name]),
  },
  og_vendor_payment_types_id: {
    queryKey: 'og_vendor_payment_types',
    fetch: async () => (await ogVendorPaymentTypesAPI.list()).map((r) => [String(r.id), r.name]),
  },
  bank_id: {
    queryKey: 'bk_bank_company',
    fetch: async () => (await BkBankCompanyAPI.listBkBankCompany())
      .map((r) => [String(r.bk_bank_company_id ?? ''), r.bank_company_name]),
  },
  og_branch_id: {
    queryKey: 'og_branch',
    fetch: async () => (await ogBranchAPI.list()).map((r) => [String(r.og_branch_id), r.og_branch_name]),
  },
  company_os_id: {
    queryKey: 'og_company',
    fetch: async () => (await ogCompanyAPI.list())
      .map((r) => [String(r.company_os_id ?? r.id ?? ''), r.company_os_name]),
  },
  zone_id: {
    queryKey: 'og_zone',
    fetch: async () => (await ogZoneAPI.list()).map((r) => [String(r.zone_id), r.zone_name]),
  },
  province_id: {
    queryKey: 'og_province',
    fetch: async () => (await ogProvinceAPI.list()).map((r) => [String(r.province_id), r.province_name]),
  },
  ctm_prefix_id: {
    queryKey: 'ctm_prefix',
    fetch: async () => (await ctmPrefixAPI.listPrefixes()).map((r) => [String(r.id), r.name]),
  },
};

/** field ไหนแปลงได้บ้าง — ใช้กรองก่อนยิง query */
export const canResolveFkField = (fieldName: string): boolean => fieldName in FK_SOURCES;

/**
 * รับรายชื่อ field FK ที่เจอใน log ปัจจุบัน แล้วดึงเฉพาะตาราง lookup ที่เกี่ยว
 * คืน resolve(field, id) → ชื่อ | null (ตารางยังไม่โหลด/ไม่รู้จัก = null ให้โชว์ id ดิบ)
 */
export const useAuditFkLabels = (fieldNames: string[]) => {
  // ยุบ field ที่ชี้ตารางเดียวกันให้เหลือ query เดียว และเรียงให้ queryKey เสถียร
  const sources = [...new Map(
    fieldNames
      .filter(canResolveFkField)
      .map((f) => FK_SOURCES[f]!)
      .map((s) => [s.queryKey, s] as const),
  ).values()].sort((a, b) => a.queryKey.localeCompare(b.queryKey));

  const results = useQueries({
    queries: sources.map((s) => ({
      queryKey: ['auditFkLabels', s.queryKey],
      queryFn: s.fetch,
      staleTime: 5 * 60_000,
      retry: 1,
    })),
  });

  // identity ของ resolve ต้องนิ่งจนกว่าข้อมูล lookup จะเปลี่ยน — ให้ caller ใส่ใน useMemo deps ได้
  const dataKey = results.map((r) => (r.data ? r.dataUpdatedAt : 0)).join(',');
  const keysKey = sources.map((s) => s.queryKey).join(',');
  const resolve = useMemo(() => {
    const tables = new Map<string, Map<string, string>>();
    sources.forEach((s, i) => {
      const entries = results[i]?.data;
      if (entries) tables.set(s.queryKey, new Map(entries));
    });
    return (fieldName: string, id: string): string | null => {
      const src = FK_SOURCES[fieldName];
      if (!src) return null;
      return tables.get(src.queryKey)?.get(id) ?? null;
    };
    // sources/results ถูกแทนด้วย key ที่สรุปเนื้อหาแล้ว — ใส่ object ตรงๆ จะเปลี่ยน identity ทุก render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataKey, keysKey]);

  return { resolve };
};
