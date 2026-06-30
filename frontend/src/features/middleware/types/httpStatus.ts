export type StatusClass = '1xx' | '2xx' | '3xx' | '4xx' | '5xx';

export type StatusFlag = 'webdav' | 'deprecated' | 'reserved' | 'easter-egg';

export type StatusLocale = 'th' | 'en';

export interface HttpStatusCode {
  code: number;
  name: string;
  descriptionTh: string;
  descriptionEn: string;
  class: StatusClass;
  flags?: StatusFlag[];
}

export interface StatusClassMeta {
  class: StatusClass;
  range: string;
  labelEn: string;
  labelTh: string;
  summaryEn: string;
  summaryTh: string;
}
