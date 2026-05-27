import { ogWhereworkAPI } from './og_wherework';
import { ogZoneAPI } from './og_zone';
import { ogProvinceAPI } from './og_province';
import { ogBranchAPI } from './og_branch';
import type { OgWhereworkRecord } from './og_wherework';
import type { OgZoneRecord } from './og_zone';
import type { OgProvinceRecord } from './og_province';
import type { OgBranchRecord } from './og_branch';

export interface OgCascadeSelection {
  wherework_id?: number;
  zone_id?: number;
  province_id?: number;
  branch_status?: number;
}

export interface OgCascadeData {
  whereworks: OgWhereworkRecord[];
  zones: OgZoneRecord[];
  provinces: OgProvinceRecord[];
  branches: OgBranchRecord[];
}

const listBranches = (selection: OgCascadeSelection): Promise<OgBranchRecord[]> => {
  return ogBranchAPI.listByCascade({
    wherework_id: selection.wherework_id,
    zone_id: selection.zone_id,
    province_id: selection.province_id,
    branch_status: selection.branch_status,
  });
};

export const ogCascadeHelper = {
  // Initial load for dropdown sources and branch list.
  init: async (selection: OgCascadeSelection = {}): Promise<OgCascadeData> => {
    const whereworks = await ogWhereworkAPI.list();

    const zones = selection.wherework_id
      ? await ogZoneAPI.list({ wherework_id: selection.wherework_id })
      : [];

    const provinces = selection.wherework_id && selection.zone_id
      ? await ogProvinceAPI.list({
          wherework_id: selection.wherework_id,
          zone_id: selection.zone_id,
        })
      : [];

    const branches = await listBranches(selection);

    return { whereworks, zones, provinces, branches };
  },

  // Use when wherework is changed.
  onWhereworkChange: async (
    wherework_id?: number,
    branch_status?: number
  ): Promise<Pick<OgCascadeData, 'zones' | 'provinces' | 'branches'>> => {
    if (!wherework_id) {
      const branches = await listBranches({ branch_status });
      return { zones: [], provinces: [], branches };
    }

    const [zones, branches] = await Promise.all([
      ogZoneAPI.list({ wherework_id }),
      listBranches({ wherework_id, branch_status }),
    ]);

    return { zones, provinces: [], branches };
  },

  // Use when zone is changed.
  onZoneChange: async (
    wherework_id: number | undefined,
    zone_id?: number,
    branch_status?: number
  ): Promise<Pick<OgCascadeData, 'provinces' | 'branches'>> => {
    if (!wherework_id || !zone_id) {
      const branches = await listBranches({ wherework_id, branch_status });
      return { provinces: [], branches };
    }

    const [provinces, branches] = await Promise.all([
      ogProvinceAPI.list({ wherework_id, zone_id }),
      listBranches({ wherework_id, zone_id, branch_status }),
    ]);

    return { provinces, branches };
  },

  // Use when province is changed.
  onProvinceChange: async (
    selection: OgCascadeSelection
  ): Promise<Pick<OgCascadeData, 'branches'>> => {
    const branches = await listBranches(selection);
    return { branches };
  },
};
