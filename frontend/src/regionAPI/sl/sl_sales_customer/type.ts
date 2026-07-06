// types for Customer feature
// คำอธิบาย: นิยามชนิดข้อมูลของฟอร์มและรายการลูกค้า
export interface CustomerFormData {
  customer_code: string;
  registered_date: string;
  branch_id: number;
  branch_name: string;
  prefix: string;
  first_name: string;
  last_name: string;
  nickname: string;
  id_card: string;
  birth_date: string;
  age: number;
  phone: string;
  email: string;
  gender: string;
  occupation: string;
  profile_image: string;
  id_card_type: string;
  // address
  address_no: string;
  moo: string;
  village: string;
  soi: string;
  road: string;
  sub_district: string;
  district: string;
  province: string;
  postal_code: string;
  // crm
  customer_type: string;
  customer_group: string;
  credit_limit: number;
  salesperson_code: string;
  referral_code: string;
  line_id: string;
  facebook: string;
  remark: string;
  // other
  debtor_code: string;
  id_card_number: string;
  id_card_issued_by: string;
  id_card_issued_date: string;
  id_card_expiry_date: string;
  nationality: string;
  occupation_code: string;
  occupation_name: string;
  workplace: string;
  membership_number: string;
  monthly_income: number;
  special_income: number;
  status: string;
  credit_term: number;
  fax: string;
  contact_person: string;
  max_points: number;
  approved_points: number;
  points_earned: number;
  //
  address_seq: number;
  subdistrict_code: string;
  subdistrict: string;
  district_code: string;
  province_code: string;
  address_remark: string;
  marital_status: string;
  education_level: string;
  number_of_children: number;
  email1: string;
  email2: string;
  driving_license_number: string;
  family_income: number;
  residence_code: string;
  residence_name: string;
  job_position: string;
  spouse_birth_date: string;
  child1_birth_date: string;
  child2_birth_date: string;
  child3_birth_date: string;
  child4_birth_date: string;
  customer_grade: string;
  //
  spouse_prefix: string;
  spouse_name: string;
  spouse_last_name: string;
  spouse_id_card: string;
  interested_car_brand: string;
  interested_car_model: string;
  interested_car_variant: string;
  interested_car_color: string;
  interested_car_interior_color: string;
  interested_car_roof_color: string;
  interested_car_booking_date: string;
  interested_car_purchase_date: string;
  interested_car_accessories: string;
  interested_car_remark: string;
}

export interface CustomerItem extends CustomerFormData {
  id: number;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at?: string;
}
