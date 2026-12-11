import { supabase } from './supabase';
import type {
  Order,
  OrderStatus,
  OrderTest,
  OrderWithDetails,
  Patient,
  TestCatalogItem,
  TestParameter,
  LabResult,
} from './types';

export async function listTests(): Promise<TestCatalogItem[]> {
  const { data, error } = await supabase
    .from('test_catalog')
    .select('*')
    .order('category', { ascending: true })
    .order('name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function listPatients(): Promise<Patient[]> {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createPatient(p: {
  name: string;
  age: number;
  gender: Patient['gender'];
  phone?: string;
  address?: string;
  referred_by?: string;
}): Promise<Patient> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const labId = await nextPatientLabId();
    const { data, error } = await supabase
      .from('patients')
      .insert({
        ...p,
        phone: p.phone?.trim() || null,
        address: p.address?.trim() || null,
        referred_by: p.referred_by?.trim() || null,
        lab_id: labId,
      })
      .select()
      .single();

    if (!error) return data;

    // Two staff members can submit at the same time and receive the same
    // client-generated ID. Recalculate and retry on that unique constraint.
    if (error.code === '23505') continue;
    throw error;
  }

  throw new Error('Could not allocate a patient Lab ID. Please try again.');
}

async function nextPatientLabId(): Promise<string> {
  const { data, error } = await supabase
    .from('patients')
    .select('lab_id')
    .not('lab_id', 'is', null);
  if (error) throw error;

  let n = 0;
  for (const row of data ?? []) {
    const parsed = parseInt(row.lab_id.replace(/\D/g, ''), 10);
    if (!isNaN(parsed)) n = Math.max(n, parsed);
  }

  n += 1;
  return 'LAB-' + String(n).padStart(4, '0');
}

export async function nextOrderNo(): Promise<string> {
  const year = new Date().getFullYear();
  const { data, error } = await supabase
    .from('orders')
    .select('order_no')
    .ilike('order_no', `ORD-${year}-%`)
    .order('order_no', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  let n = 1;
  if (data?.order_no) {
    const parsed = parseInt(data.order_no.split('-')[2], 10);
    if (!isNaN(parsed)) n = parsed + 1;
  }
  return `ORD-${year}-${String(n).padStart(4, '0')}`;
}

export async function createOrder(input: {
  patient_id: string;
  test_ids: string[];
  notes?: string;
}): Promise<Order> {
  const orderNo = await nextOrderNo();
  const tests = await listTests();
  const selected = tests.filter((t) => input.test_ids.includes(t.id));
  const total = selected.reduce((s, t) => s + Number(t.price), 0);

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      order_no: orderNo,
      patient_id: input.patient_id,
      total_amount: total,
      notes: input.notes || null,
      status: 'pending',
    })
    .select()
    .single();
  if (orderError) throw orderError;

  const rows = selected.map((t) => ({
    order_id: order.id,
    test_id: t.id,
    price: t.price,
  }));
  const { error: otError } = await supabase.from('order_tests').insert(rows);
  if (otError) throw otError;

  return order;
}

export async function listOrders(): Promise<OrderWithDetails[]> {
  const { data: orders, error } = await supabase
    .from('orders')
    .select('*, patient:patients(*), tests:order_tests(*, test:test_catalog(*))')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (orders ?? []) as unknown as OrderWithDetails[];
}

export async function getOrder(orderId: string): Promise<OrderWithDetails | null> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, patient:patients(*), tests:order_tests(*, test:test_catalog(*))')
    .eq('id', orderId)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as OrderWithDetails) ?? null;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const { error } = await supabase
    .from('orders')
    .update({ status, completed_at: status === 'completed' ? new Date().toISOString() : null })
    .eq('id', orderId);
  if (error) throw error;
}

export async function getParametersForTests(testIds: string[]): Promise<TestParameter[]> {
  if (testIds.length === 0) return [];
  const { data, error } = await supabase
    .from('test_parameters')
    .select('*')
    .in('test_id', testIds)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getResultsForOrder(orderId: string): Promise<LabResult[]> {
  const { data, error } = await supabase
    .from('results')
    .select('*')
    .eq('order_id', orderId);
  if (error) throw error;
  return data ?? [];
}

export async function saveResults(
  orderId: string,
  entries: { parameter_id: string; value_text: string; flag: LabResult['flag'] }[]
): Promise<void> {
  if (entries.length === 0) return;
  const rows = entries.map((e) => ({ ...e, order_id: orderId }));
  const { error } = await supabase
    .from('results')
    .upsert(rows, { onConflict: 'order_id,parameter_id' });
  if (error) throw error;
}
