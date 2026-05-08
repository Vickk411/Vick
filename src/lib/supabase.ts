import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials are missing. Please provide VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
);

export type UserRole = 'admin' | 'staff';
export type ServiceStatus = 'pending' | 'in_progress' | 'completed';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  created_at: string;
}

export interface Bike {
  id: string;
  name: string;
  brand: string | null;
  model: string | null;
  price: number;
  stock: number;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  category: string | null;
  price: number;
  stock: number;
  created_at: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  created_at: string;
}

export interface Service {
  id: string;
  client_id: string;
  bike_id: string;
  description: string | null;
  status: ServiceStatus;
  cost: number | null;
  created_at: string;
}

export interface Order {
  id: string;
  client_id: string;
  user_id: string;
  total: number;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
}
