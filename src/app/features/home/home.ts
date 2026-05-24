import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { Product, ProductColor } from '@core/models/product.model';
import { CartService } from '@core/services/cart/cart.service';
import { AuthService } from '@core/services/auth/auth.service';
import { isInStock, stockLabel, stockStatusClass } from '@core/utils/stock.util';
import { resolveImageUrl, resolveImageList } from '@core/utils/image.util';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  products: Product[] = [];
  selectedColors = new Map<number, ProductColor>();
  message = '';
  messageType: 'success' | 'error' | '' = '';

  isInStock = isInStock;
  stockLabel = stockLabel;
  stockStatusClass = stockStatusClass;
  resolveImageUrl = resolveImageUrl;

  constructor(
    private route: ActivatedRoute,
    private cartService: CartService,
    private auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const res = data['products'];
      this.products = (res?.data ?? []).filter((p: Product) => p.enabled !== false);
      this.products.forEach((p) => {
        if (p.colors?.length) {
          this.selectedColors.set(p.id, p.colors[0]);
        }
      });
    });
  }

  getProductImage(product: Product): string {
    const color = this.selectedColors.get(product.id);
    if (color) {
      const imgs =
        color.images?.length ? color.images : resolveImageList((color as { image?: string }).image);
      if (imgs[0]) {
        return resolveImageUrl(imgs[0]);
      }
    }
    return resolveImageUrl(product.image);
  }

  selectColor(productId: number, color: ProductColor): void {
    this.selectedColors.set(productId, color);
  }

  goToProduct(id: number): void {
    this.router.navigate(['/product', id]);
  }

  addToCart(event: Event, product: Product): void {
    event.stopPropagation();
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: `/product/${product.id}` } });
      return;
    }
    const selectedColor = this.selectedColors.get(product.id);
    if (!selectedColor?.id) {
      this.showMessage('Please select a color', 'error');
      return;
    }
    if (!isInStock(product.stock)) {
      this.showMessage('Out of stock', 'error');
      return;
    }
    this.cartService.addToCart({ ...product, selectedColor }).subscribe((res) => {
      if (res.status === 'success') {
        this.showMessage(`${product.name} added to cart!`, 'success');
      } else {
        this.showMessage(res.message || 'Could not add to cart', 'error');
      }
    });
  }

  showMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000);
  }
}

