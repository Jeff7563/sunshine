export interface ThaiIdReaderHealthStatus {
  reachable: boolean;
  httpStatus?: number;
  url?: string;
  message: string;
}

export interface ThaiIdReaderReadConfig {
  method: 'GET' | 'POST';
  body?: unknown;
}

export type ThaiIdReaderSource = 'http' | 'tauri';

export interface ThaiIdReaderCardPayload {
  idCard: string;
  prefix: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  gender: string;
  address: string;
  issuer: string;
  issuedDate: string;
  expiryDate: string;
  photoBase64?: string;
  source: ThaiIdReaderSource;
  raw: unknown;
}
