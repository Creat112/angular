export interface ApiResponse<T = unknown> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
  user?: User;
  items?: CartItem[];
  total?: number;
  order_id?: number;
  results?: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface ProductVariant {
  id?: number;
  name: string;
  code: string;
  /** @deprecated use images */
  image?: string;
  images?: string[];
  stock?: number;
  originalPrice?: number;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  image: string;
  category?: string;
  stock?: number;
  in_stock?: boolean;
  created_at?: string;
  colors?: ProductVariant[];
  discount?: number;
  originalPrice?: number;
  discountPercentage?: number;
  enabled?: boolean;
}

export interface CartItem {
  cart_id: number;
  quantity: number;
  product_id: number;
  name: string;
  price: number;
  product_image: string;
  variant_id: number;
  color: string;
  color_code: string;
  variant_image: string;
  subtotal: number;
  stock?: number;
  originalPrice?: number;
}

export interface OrderItem {
  name: string;
  productImage: string;
  colorName: string;
  color_code: string;
  variantImage: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  user_id: number;
  total: number;
  status: string;
  shipping_address: string;
  payment_method: string;
  created_at: string;
  user_name: string;
  user_email: string;
  customer?: {
    fullName: string;
    email: string;
    phone: string;
  };
  shipping?: {
    address: string;
    city: string;
    governorate: string;
  };
  items?: OrderItem[];
}

export interface Coupon {
  id: number;
  code: string;
  type: 'free_shipping' | 'fixed' | 'percentage';
  value: number;
  active: number;
}

export interface Adjustment {
  id: number;
  amount: number;
  description: string;
  created_at: string;
}

