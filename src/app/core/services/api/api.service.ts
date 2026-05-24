import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '@env/environment';
import {
  Adjustment,
  ApiResponse,
  CartItem,
  Coupon,
  Order,
  Product,
  User,
} from '@core/models/api.models';
import { AuthService } from '../auth/auth.service';
import { Product as StoreProduct } from '@core/models/product.model';
import { normalizeProducts } from '@core/utils/product.util';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly baseUrl = environment.APIUrl;

  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  get currentUser(): User | null {
    return this.auth.getCurrentUser();
  }

  isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  // ===================== AUTH =====================

  login(email: string, password: string): Observable<ApiResponse<{ user: User }>> {
    return this.http
      .post<ApiResponse<{ user: User }>>(`${this.baseUrl}login.php`, { email, password })
      .pipe(
        tap((res) => {
          if (res.status === 'success' && res.user) {
            this.auth.login(res.user as User);
          }
        }),
      );
  }

  register(name: string, email: string, password: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}addUser.php`, { name, email, password });
  }

  logout(): void {
    this.auth.logout();
  }

  // Legacy object-style login for existing components
  loginPayload(data: { email: string; password: string }): Observable<ApiResponse<{ user: User }>> {
    return this.login(data.email, data.password);
  }

  addUser(user: { name: string; email: string; password: string }): Observable<ApiResponse> {
    return this.register(user.name, user.email, user.password);
  }

  // ===================== PRODUCTS =====================

  getProducts(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.baseUrl}getProducts.php`);
  }

  getProductsList(): Observable<Product[]> {
    return this.getProducts().pipe(
      map((res) =>
        res.status === 'success' && res.data
          ? normalizeProducts(res.data as unknown as StoreProduct[])
          : [],
      ),
    );
  }

  addProduct(product: Partial<Product> & { colors?: Product['colors'] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}addProduct.php`, product);
  }

  updateProduct(product: Partial<Product> & { colors?: Product['colors'] }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}updateProduct.php`, product);
  }

  deleteProduct(productId: number): Observable<ApiResponse> {
    return this.http.request<ApiResponse>('delete', `${this.baseUrl}deleteProduct.php`, {
      body: { product_id: productId },
    });
  }

  // ===================== CART =====================

  getCart(userId: number): Observable<{ status: string; items: CartItem[]; total: number }> {
    return this.http.get<{ status: string; items: CartItem[]; total: number }>(
      `${this.baseUrl}getCart.php?user_id=${userId}`,
    );
  }

  addToCart(
    userId: number,
    productId: number,
    variantId: number,
    quantity = 1,
  ): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}addToCart.php`, {
      user_id: userId,
      product_id: productId,
      variant_id: variantId,
      quantity,
    });
  }

  updateCartItem(
    userId: number,
    productId: number,
    variantId: number,
    quantity: number,
  ): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}updateCart.php`, {
      user_id: userId,
      product_id: productId,
      variant_id: variantId,
      quantity,
    });
  }

  removeFromCart(
    userId: number,
    productId: number,
    variantId: number,
  ): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}removeFromCart.php`, {
      user_id: userId,
      product_id: productId,
      variant_id: variantId,
    });
  }

  clearCart(userId: number): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}clearCart.php`, { user_id: userId });
  }

  // ===================== ORDERS =====================

  placeOrder(
    userId: number,
    shippingAddress: string,
    paymentMethod: string,
  ): Observable<ApiResponse<{ order_id: number; total: number }>> {
    return this.http.post<ApiResponse<{ order_id: number; total: number }>>(
      `${this.baseUrl}placeOrder.php`,
      {
        user_id: userId,
        shipping_address: shippingAddress,
        payment_method: paymentMethod,
      },
    );
  }

  getOrders(): Observable<Order[]> {
    return this.http
      .get<ApiResponse<Order[]>>(`${this.baseUrl}getOrders.php`)
      .pipe(map((res) => (res.status === 'success' ? res.data ?? [] : [])));
  }

  updateOrderStatus(orderId: number, status: string): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}updateOrderStatus.php`, {
      order_id: orderId,
      status,
    });
  }

  deleteOrder(orderId: number): Observable<ApiResponse> {
    return this.http.request<ApiResponse>('delete', `${this.baseUrl}deleteOrder.php`, {
      body: { order_id: orderId },
    });
  }

  trackOrder(query: string): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(
      `${this.baseUrl}trackOrder.php?query=${encodeURIComponent(query)}`,
    );
  }

  clearOldOrders(period: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}clearOldOrders.php`, { period });
  }

  // ===================== COUPONS =====================

  getCoupons(): Observable<ApiResponse<Coupon[]>> {
    return this.http.get<ApiResponse<Coupon[]>>(`${this.baseUrl}getCoupons.php`);
  }

  getCouponsList(): Observable<Coupon[]> {
    return this.getCoupons().pipe(map((res) => (res.status === 'success' ? res.data ?? [] : [])));
  }

  addCoupon(coupon: { code: string; type: string; value: number }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}addCoupon.php`, coupon);
  }

  deleteCoupon(couponId: number): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}deleteCoupon.php`, { id: couponId });
  }

  // ===================== ADMIN =====================

  getAdjustments(): Observable<Adjustment[]> {
    return this.http
      .get<ApiResponse<Adjustment[]>>(`${this.baseUrl}getAdjustments.php`)
      .pipe(map((res) => (res.status === 'success' ? res.data ?? [] : [])));
  }

  addAdjustment(amount: number, description: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}addAdjustment.php`, { amount, description });
  }

  getDashboardStats(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>(`${this.baseUrl}dashboard.php`);
  }
}

/** @deprecated Use ApiService */
export { ApiService as APIService };
