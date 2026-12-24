export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  category: string;
  package_quantity: number;
  egg_size: string | null;
  stock_quantity: number;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface StoreSettings {
  id: boolean;
  store_name: string;
  contact_phone: string | null;
  contact_email: string | null;
  business_address: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  working_hours: string | null;
  minimum_order: number;
  free_delivery_threshold: number | null;
  default_delivery_fee: number;
  updated_at?: string;
}

export interface DeliveryZone {
  id: string;
  zone_name: string;
  city: string;
  delivery_fee: number;
  minimum_order: number;
  is_active: boolean;
}

export type OrderStatus =
  | "new" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Нова нарачка",
  confirmed: "Потврдена",
  preparing: "Се подготвува",
  out_for_delivery: "Испратена на достава",
  delivered: "Доставена",
  cancelled: "Откажана",
};

export type PaymentStatus = "unpaid" | "paid" | "refunded";
export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Неплатено",
  paid: "Платено",
  refunded: "Вратено",
};

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_city: string;
  delivery_address: string;
  apartment_details: string | null;
  delivery_notes: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  currency: string;
  payment_method: string;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
  line_total: number;
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: "customer" | "admin";
  created_at: string;
  updated_at: string;
}
