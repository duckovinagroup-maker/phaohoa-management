import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type UserRole = 'admin' | 'warehouse' | 'sales'

export interface Profile {
  id: string
  full_name: string
  role: UserRole
  phone?: string
}

export interface Product {
  id: number
  code: string
  name: string
  category_id: number
  unit: string
  cost_price: number
  sell_price: number
  stock_quantity: number
  min_stock: number
  image_url?: string
  description?: string
  is_active: boolean
  categories?: { name: string }
}

export interface Order {
  id: number
  order_code: string
  customer_name: string
  customer_phone?: string
  status: 'new' | 'processing' | 'completed' | 'cancelled'
  payment_method: 'cash' | 'transfer'
  total_amount: number
  discount: number
  final_amount: number
  note?: string
  created_at: string
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  product_name: string
  quantity: number
  unit_price: number
  total_price: number
}
