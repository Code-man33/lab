export type Gender = 'male' | 'female' | 'other';
export type OrderStatus = 'pending' | 'sample_collected' | 'in_progress' | 'completed';
export type ResultFlag = 'normal' | 'low' | 'high' | 'abnormal';

export interface Patient {
  id: string;
  lab_id: string;
  name: string;
  age: number;
  gender: Gender;
  phone: string | null;
  address: string | null;
  referred_by: string | null;
  created_at: string;
}

export interface TestCatalogItem {
  id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  sample_type: string;
}

export interface TestParameter {
  id: string;
  test_id: string;
  name: string;
  unit: string;
  ref_male: string | null;
  ref_female: string | null;
  ref_general: string | null;
  sort_order: number;
}

export interface Order {
  id: string;
  order_no: string;
  patient_id: string;
  status: OrderStatus;
  total_amount: number;
  notes: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface OrderTest {
  id: string;
  order_id: string;
  test_id: string;
  price: number;
}

export interface LabResult {
  id: string;
  order_id: string;
  parameter_id: string;
  value_text: string | null;
  flag: ResultFlag | null;
}

export interface OrderWithDetails extends Order {
  patient: Patient;
  tests: (OrderTest & { test: TestCatalogItem })[];
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  sample_collected: 'Sample Collected',
  in_progress: 'In Progress',
  completed: 'Completed',
};
