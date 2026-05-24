import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '@core/services/cart/cart.service';
import { ApiService } from '@core/services/api/api.service';
import { AuthService } from '@core/services/auth/auth.service';
import { CartItem } from '@core/models/api.models';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  cart: CartItem[] = [];
  shippingAddress = '';
  paymentMethod = 'cash';
  message = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(
    private cartService: CartService,
    private api: ApiService,
    private auth: AuthService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.cartService.cart$.subscribe((items) => {
      this.cart = items ?? [];
      if (!this.cart.length) {
        this.router.navigate(['/cart']);
      }
    });
    this.cartService.initCart();
  }

  getTotal(): number {
    return this.cart.reduce((sum, i) => sum + (Number(i.subtotal) || 0), 0);
  }

  placeOrder(): void {
    const user = this.auth.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }
    if (!this.shippingAddress.trim()) {
      this.showMessage('Shipping address is required', 'error');
      return;
    }
    this.api.placeOrder(user.id, this.shippingAddress, this.paymentMethod).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          this.cartService.clearCart();
          if (isPlatformBrowser(this.platformId)) {
            sessionStorage.setItem('lastOrderId', String(res.order_id ?? ''));
          }
          this.router.navigate(['/thankyou']);
        } else {
          this.showMessage(res.message || 'Order failed', 'error');
        }
      },
      error: () => this.showMessage('Order failed', 'error'),
    });
  }

  showMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 4000);
  }
}
