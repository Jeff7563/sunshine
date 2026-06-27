export interface DawnpayContract {
  id: number;
  contract_number: string;
  customer_code?: string;
  customer_name: string;
  customer_surname?: string;
  chassis_number?: string;
  booking_number?: string;
  registration_number?: string;
  amount?: number;
  status?: string;
}

export interface DawnpayFormData {
  contract_number: string;
}

export interface DawnpayProcessResponse {
  success: boolean;
  message: string;
  data?: unknown;
}
