import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '@core/services/cart/cart.service';
import { BehaviorSubject, Subscription } from 'rxjs';
import { CartItem } from '@core/models/api.models';
import { resolveImageUrl, resolveImageList } from '@core/utils/image.util';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit, OnDestroy {
  cart: CartItem[] = [];
  message$ = new BehaviorSubject<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);

  private messageTimeout: ReturnType<typeof setTimeout> | undefined;
  private cartSubscription?: Subscription;

  constructor(
    private cartService: CartService,
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}

  ngOnInit() {
    this.cartSubscription = this.cartService.cart$.subscribe((cartData) => {
      this.cart = cartData || [];
      this.cdr.detectChanges();
    });
    this.cartService.initCart();
  }

  ngOnDestroy() {
    this.cartSubscription?.unsubscribe();
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
  }

  remove(item: CartItem) {
    this.cartService.removeItem(item);
    this.showMessage(`${item.name} removed from cart`, 'success');
  }

  clearCart() {
    this.cartService.clearCart();
    this.showMessage('Cart cleared successfully', 'success');
  }

  showMessage(msg: string, type: 'success' | 'error') {
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
    this.message$.next({ text: msg, type });
    this.messageTimeout = setTimeout(() => this.message$.next(null), 3000);
  }

  increaseQuantity(item: CartItem) {
    const max = item.stock ?? 999;
    const qty = (item.quantity || 1) + 1;
    if (qty > max) {
      this.showMessage(`Only ${max} available in stock`, 'error');
      return;
    }
    this.cartService.updateItemQuantity(item.product_id, item.variant_id, qty).subscribe((res) => {
      if (res.status !== 'success') {
        this.showMessage(res.message || 'Could not update quantity', 'error');
      }
      this.cdr.detectChanges();
    });
  }

  decreaseQuantity(item: CartItem) {
    if ((item.quantity || 1) > 1) {
      this.cartService
        .updateItemQuantity(item.product_id, item.variant_id, item.quantity - 1)
        .subscribe(() => this.cdr.detectChanges());
    } else {
      this.remove(item);
    }
  }

  getDiscountAmount(): number {
    return Math.round(
      this.cart.reduce((total, item) => {
        const originalPrice = Number(item.originalPrice) || Number(item.price);
        const currentPrice = Number(item.price);
        const quantity = Number(item.quantity) || 1;
        return total + (originalPrice - currentPrice) * quantity;
      }, 0),
    );
  }

  getSubtotal(): number {
    return Math.round(
      this.cart.reduce((total, item) => {
        const price = Number(item.subtotal) / Number(item.quantity) || Number(item.price);
        const quantity = Number(item.quantity) || 1;
        return total + price * quantity;
      }, 0),
    );
  }

  getTotal(): number {
    return Math.round(this.getSubtotal() - this.getDiscountAmount());
  }

  proceedToCheckout() {
    if (this.cart?.length > 0) {
      this.router.navigate(['/checkout']);
    } else {
      this.showMessage('Your cart is empty', 'error');
    }
  }

  itemImage(item: CartItem): string {
    const fromVariant = resolveImageList(item.variant_image);
    if (fromVariant[0]) {
      return fromVariant[0];
    }
    return resolveImageUrl(item.product_image);
  }
}
