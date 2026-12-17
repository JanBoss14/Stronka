// Reconstructed from usage: the original file held only types, so the dev server shipped it
// empty. These interfaces mirror the FastAPI Pydantic models by hand: keep the two in sync.

export type OrderStatus = "nowe" | "w_realizacji" | "oczekuje_platnosci" | "zakonczone" | "anulowane";
export type InquiryStatus = "nowe" | "w_toku" | "zamkniete";
export type PaymentMethod = "bank_transfer" | "cash_on_delivery";
export type Role = "admin" | "customer";

export interface PackageIn {
  name: string;
  subtitle: string;
  description: string;
  price: number;
  features: string[];
  badge: string;
  is_popular: boolean;
  image_path: string | null;
  image_url: string | null;
  active: boolean;
  sort: number;
}

export interface Package extends PackageIn {
  id: string;
  created_at: string;
}

export interface OrderIn {
  package_id: string;
  company_name: string;
  nip: string;
  contact_name: string;
  email: string;
  phone: string;
  address: string;
  brief: string;
  payment_method: PaymentMethod;
  /** Version of the terms accepted with this order (SERVICE.termsVersion). Backend should persist it. */
  terms_version?: string;
  /** Explicit request to start before the 14-day withdrawal period ends (art. 21 ust. 2 u.p.k.). */
  early_performance_request?: boolean;
}

export interface Order extends OrderIn {
  id: string;
  number: string;
  package_name: string;
  price: number;
  status: OrderStatus;
  user_id?: string;
  created_at: string;
}

export interface InquiryIn {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface Inquiry extends InquiryIn {
  id: string;
  status: InquiryStatus;
  created_at: string;
}

export interface Me {
  user_id: string;
  email: string;
  name?: string | null;
  role: Role | string;
}

export interface UserRow {
  user_id: string;
  email: string;
  name?: string | null;
  role: string;
}

export interface UsersOut {
  users: UserRow[];
  roles: string[];
}

export interface UploadOut {
  storage_path: string;
}

export interface Stats {
  revenue: number;
  completed_revenue: number;
  avg_order: number;
  total_orders: number;
  inquiries_new: number;
  inquiries_total: number;
  customers: number;
  by_status: Partial<Record<OrderStatus, number>>;
  by_package: Record<string, number>;
  daily: { date: string; revenue: number }[];
}
