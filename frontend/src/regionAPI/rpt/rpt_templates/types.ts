import type { ReportWorkspaceSchema } from '@/regionAPI/report-builder/types/schema';

// ── Folder ────────────────────────────────────────────────────────────────────

export interface RptFolderRecord {
  id: number;
  companyOsId: number | null;
  parentId: number | null;
  name: string;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RptFolderUpsertPayload {
  name: string;
  parentId?: number | null;
}

// ── Template ──────────────────────────────────────────────────────────────────

export interface RptTemplateSummary {
  id: number;
  companyOsId: number | null;
  folderId: number | null;
  name: string;
  description: string | null;
  thumbnailUrl: string | null;
  isPublic: boolean;
  pageCount: number;
  tags: string[];
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RptTemplateRecord extends RptTemplateSummary {
  workspaceSchema: ReportWorkspaceSchema;
}

export interface RptTemplateUpsertPayload {
  name: string;
  description?: string | null;
  folderId?: number | null;
  thumbnailUrl?: string | null;
  isPublic?: boolean;
  workspaceSchema: ReportWorkspaceSchema;
  tags?: string[];
}

export interface RptListQuery {
  folderId?: number;
  tag?: string;
}
