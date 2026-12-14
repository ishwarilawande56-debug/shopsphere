import type { CartTotals } from "@/types/cart";
import type {
  Address,
  CustomerInfo,
  DeliveryMethodId,
} from "@/types/checkout";

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "shipped"
  | "out-for-delivery"
  | "delivered";

export type PaymentMethodId = "mock-card" | "mock-upi" | "mock-cod";

export interface OrderItem {
  productId: number;
  title: string;
  thumbnail: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  placedAt: string;
  status: OrderStatus;
  statusTimes: Partial<Record<OrderStatus, string>>;
  items: OrderItem[];
  customer: CustomerInfo;
  address: Address;
  deliveryId: DeliveryMethodId;
  deliveryLabel: string;
  deliveryEta: string;
  paymentMethod: PaymentMethodId;
  couponCode: string | null;
  totals: CartTotals;
}