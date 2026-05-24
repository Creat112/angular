/** Re-exports unified API service and models for admin feature imports. */
export { ApiService } from '../api/api.service';
export type {
  User,
  Product,
  ProductVariant,
  CartItem,
  Order,
  OrderItem,
  Coupon,
  Adjustment,
} from '@core/models/api.models';
