export interface CollectionZoneFormData {
  zone_code: string;
  zone_name: string;
  tambon: string;
  amphoe: string;
  province: string;
  is_active?: boolean;
}

export interface CollectionZoneResult extends CollectionZoneFormData {
  id: number;
}

export type CollectionZoneItem = CollectionZoneResult;
