import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product, ProductColor } from '@core/models/product.model';
import { CartService } from '@core/services/cart/cart.service';
import { AuthService } from '@core/services/auth/auth.service';
import { isInStock, stockLabel, stockStatusClass } from '@core/utils/stock.util';
import { resolveImageUrl, resolveImageList } from '@core/utils/image.util';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './explore.html',
  styleUrl: './explore.css',
})
export class Explore implements OnInit {
  products: Product[] = [];
  filtered: Product[] = [];
  search = '';
  selectedColors = new Map<number, ProductColor>();
  message = '';
  messageType: 'success' | 'error' | '' = '';

  isInStock = isInStock;
  stockLabel = stockLabel;
  stockStatusClass = stockStatusClass;

  constructor(
    private route: ActivatedRoute,
    private cartService: CartService,
    private auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const res = data['products'];
      this.products = res?.data ?? [];
      this.applyFilter();
      this.products.forEach((p) => {
        if (p.colors?.length) {
          this.selectedColors.set(p.id, p.colors[0]);
        }
      });
    });
  }

  applyFilter(): void {
    const q = this.search.toLowerCase().trim();
    this.filtered = this.products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.category ?? '').toLowerCase().includes(q),
    );
  }

  getProductImage(product: Product): string {
    const color = this.selectedColors.get(product.id);
    if (color) {
      const imgs = color.images?.length ? color.images : resolveImageList(color.image);
      if (imgs[0]) return resolveImageUrl(imgs[0]);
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
        this.showMessage(`${product.name} added!`, 'success');
      } else {
        this.showMessage(res.message || 'Could not add', 'error');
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
