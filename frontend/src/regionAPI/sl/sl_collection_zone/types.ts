export interface SlCollectionZoneFormData {
  zone_code: string;
  zone_name: string;
  tambon: string;
  amphoe: string;
  province: string;
  is_active?: boolean;
}

export interface SlCollectionZoneRecord extends SlCollectionZoneFormData {
  id: number;
}

export type CollectionZoneFormData = SlCollectionZoneFormData;
export type CollectionZoneItem = SlCollectionZoneRecord;
export type CollectionZoneResult = SlCollectionZoneRecord;
