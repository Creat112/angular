import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ApiService } from '../api/api.service';
import { AuthService } from '../auth/auth.service';
import { ApiResponse, CartItem } from '@core/models/api.models';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private api: ApiService,
    private auth: AuthService,
  ) {
    if (isPlatformBrowser(this.platformId) && this.auth.isLoggedIn()) {
      this.initCart();
    }
  }

  initCart(): void {
    const user = this.auth.getCurrentUser();
    if (!user) {
      this.cartSubject.next([]);
      return;
    }

    this.api.getCart(user.id).subscribe({
      next: (res) => {
        this.cartSubject.next(res.status === 'success' ? res.items ?? [] : []);
      },
      error: () => this.cartSubject.next([]),
    });
  }

  addToCart(
    product: {
      id?: number;
      product_id?: number;
      selectedColor?: { id?: number; name?: string };
    },
    quantity = 1,
  ): Observable<ApiResponse> {
    const user = this.auth.getCurrentUser();
    const productId = product.product_id ?? product.id;
    const variantId = product.selectedColor?.id;

    if (!user || !productId || !variantId) {
      return new Observable((sub) => {
        sub.next({ status: 'error', message: 'Please select a color variant' });
        sub.complete();
      });
    }

    return this.api.addToCart(user.id, productId, variantId, quantity).pipe(
      tap((res) => {
        if (res.status === 'success') {
          this.initCart();
        }
      }),
    );
  }

  removeItem(item: CartItem): void {
    const user = this.auth.getCurrentUser();
    if (!user) return;

    const updated = this.cartSubject.value.filter(
      (i) => !(i.product_id === item.product_id && i.variant_id === item.variant_id),
    );
    this.cartSubject.next(updated);

    this.api.removeFromCart(user.id, item.product_id, item.variant_id).subscribe({
      error: () => this.initCart(),
    });
  }

  updateItemQuantity(
    productId: number,
    variantId: number,
    quantity: number,
  ): Observable<ApiResponse> {
    const user = this.auth.getCurrentUser();
    if (!user) {
      return new Observable((sub) => {
        sub.next({ status: 'error', message: 'Not logged in' });
        sub.complete();
      });
    }

    return this.api.updateCartItem(user.id, productId, variantId, quantity).pipe(
      tap((res) => {
        if (res.status === 'success') {
          this.initCart();
        } else {
          this.initCart();
        }
      }),
    );
  }

  clearCart(): void {
    const user = this.auth.getCurrentUser();
    if (!user) return;

    this.cartSubject.next([]);
    this.api.clearCart(user.id).subscribe({
      error: () => this.initCart(),
    });
  }

  getCartLength(): number {
    return this.cartSubject.value.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }
}
