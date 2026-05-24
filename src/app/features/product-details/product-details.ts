import { Component, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CartService } from '@core/services/cart/cart.service';
import { AuthService } from '@core/services/auth/auth.service';
import { BehaviorSubject } from 'rxjs';
import { Product, ProductColor } from '@core/models/product.model';
import { isInStock, stockLabel, stockStatusClass } from '@core/utils/stock.util';
import { resolveImageUrl, resolveImageList } from '@core/utils/image.util';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {
  product: Product | null = null;
  selectedColor: ProductColor | null = null;
  notFound = false;
  quantity = 1;

  message$ = new BehaviorSubject<{ text: string; type: 'success' | 'error' } | null>(null);
  private messageTimeout: ReturnType<typeof setTimeout> | undefined;
  private cdr = inject(ChangeDetectorRef);

  isInStock = isInStock;
  stockLabel = stockLabel;
  stockStatusClass = stockStatusClass;

  constructor(
    private route: ActivatedRoute,
    private cartService: CartService,
    private router: Router,
    private auth: AuthService,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.route.data.subscribe((data) => {
      if (data['products']) {
        const productId = Number(id);
        this.product =
          data['products'].data?.find((item: Product) => Number(item.id) === productId) ?? null;
        this.notFound = !this.product;
        if (this.product?.colors?.length) {
          this.selectedColor = this.product.colors[0];
        } else {
          this.selectedColor = null;
        }
        this.quantity = 1;
        this.activeImageIndex = 0;
        this.cdr.detectChanges();
      }
    });
  }

  activeImageIndex = 0;

  get maxQuantity(): number {
    return this.product?.stock ?? 0;
  }

  getVariantImages(): string[] {
    if (this.selectedColor?.images?.length) {
      return this.selectedColor.images.map((img) => resolveImageUrl(img));
    }
    if (this.selectedColor?.image) {
      return resolveImageList(this.selectedColor.image);
    }
    return this.product?.image ? [resolveImageUrl(this.product.image)] : [];
  }

  getDisplayImage(): string {
    const images = this.getVariantImages();
    if (images.length > 0 && this.activeImageIndex < images.length) {
      return images[this.activeImageIndex];
    }
    return resolveImageUrl(this.product?.image);
  }

  selectColor(color: ProductColor): void {
    this.selectedColor = color;
    this.activeImageIndex = 0;
    this.cdr.detectChanges();
  }

  increaseQuantity(): void {
    if (this.quantity < this.maxQuantity) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/product/${this.product?.id}` },
      });
      return;
    }
    if (!this.product || !isInStock(this.product.stock)) {
      this.showMessage('This product is out of stock', 'error');
      return;
    }
    if (!this.selectedColor?.id) {
      this.showMessage('Please select a color', 'error');
      return;
    }

    this.cartService
      .addToCart({ ...this.product, selectedColor: this.selectedColor }, this.quantity)
      .subscribe((res) => {
        if (res.status === 'success') {
          this.showMessage(
            `${this.product!.name}${this.selectedColor ? ' (' + this.selectedColor.name + ')' : ''} added to cart!`,
            'success',
          );
        } else {
          this.showMessage(res.message || 'Could not add to cart', 'error');
        }
      });
  }

  showMessage(msg: string, type: 'success' | 'error'): void {
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
    this.message$.next({ text: msg, type });
    this.cdr.detectChanges();
    this.messageTimeout = setTimeout(() => {
      this.message$.next(null);
      this.cdr.detectChanges();
    }, 3000);
  }
}

