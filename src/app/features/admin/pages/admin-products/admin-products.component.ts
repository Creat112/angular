import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@core/services/api/api.service';
import { Product, ProductVariant } from '@core/models/api.models';
import { resolveImageList, resolveImageUrl } from '@core/utils/image.util';

interface VariantForm {
  id?: number;
  name: string;
  code: string;
  stock: number;
  images: string[];
}

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.css',
})
export class AdminProductsComponent implements OnInit {
  products: Product[] = [];
  loading = false;
  saving = false;
  showForm = false;
  editingId: number | null = null;
  message = '';
  messageType: 'success' | 'error' | '' = '';

  form = {
    name: '',
    description: '',
    price: 0,
    image: '',
    category: '',
    discount: 0,
    enabled: true,
    variants: [] as VariantForm[],
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.api.getProductsList().subscribe({
      next: (list) => {
        this.products = list;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showMessage('Failed to load products', 'error');
      },
    });
  }

  openAdd(): void {
    this.editingId = null;
    this.form = {
      name: '',
      description: '',
      price: 0,
      image: '',
      category: '',
      discount: 0,
      enabled: true,
      variants: [this.emptyVariant()],
    };
    this.showForm = true;
  }

  openEdit(product: Product): void {
    this.editingId = product.id;
    this.form = {
      name: product.name,
      description: product.description ?? '',
      price: product.price,
      image: product.image ?? '',
      category: product.category ?? '',
      discount: product.discount ?? 0,
      enabled: product.enabled !== false,
      variants: (product.colors ?? []).map((c) => ({
        id: c.id,
        name: c.name,
        code: c.code,
        stock: c.stock ?? 0,
        images: c.images?.length
          ? [...c.images]
          : resolveImageList(c.image ?? ''),
      })),
    };
    if (!this.form.variants.length) {
      this.form.variants = [this.emptyVariant()];
    }
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  emptyVariant(): VariantForm {
    return { name: '', code: '#000000', stock: 0, images: [] };
  }

  addVariant(): void {
    this.form.variants.push(this.emptyVariant());
  }

  removeVariant(index: number): void {
    this.form.variants.splice(index, 1);
    if (!this.form.variants.length) {
      this.form.variants.push(this.emptyVariant());
    }
  }

  addImageUrl(variant: VariantForm, url: string): void {
    const trimmed = url.trim();
    if (trimmed) {
      variant.images.push(trimmed);
    }
  }

  removeImage(variant: VariantForm, index: number): void {
    variant.images.splice(index, 1);
  }

  onMainImageSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.readFileAsDataUrl(file, (dataUrl) => {
      this.form.image = dataUrl;
    });
  }

  onVariantImagesSelected(variant: VariantForm, event: Event): void {
    const files = (event.target as HTMLInputElement).files;
    if (!files?.length) return;
    Array.from(files).forEach((file) => {
      this.readFileAsDataUrl(file, (dataUrl) => variant.images.push(dataUrl));
    });
    (event.target as HTMLInputElement).value = '';
  }

  private readFileAsDataUrl(file: File, cb: (url: string) => void): void {
    const reader = new FileReader();
    reader.onload = () => cb(reader.result as string);
    reader.readAsDataURL(file);
  }

  productThumb(product: Product): string {
    const first = product.colors?.[0];
    if (first?.images?.[0]) return resolveImageUrl(first.images[0]);
    if (first?.image) return resolveImageUrl(resolveImageList(first.image)[0]);
    return resolveImageUrl(product.image);
  }

  saveProduct(): void {
    const colors = this.form.variants
      .filter((v) => v.name.trim())
      .map((v) => ({
        id: v.id,
        name: v.name.trim(),
        code: v.code,
        stock: Number(v.stock) || 0,
        images: v.images.filter(Boolean),
      }));

    const payload: Partial<Product> & { colors?: ProductVariant[] } = {
      name: this.form.name,
      description: this.form.description,
      price: Number(this.form.price),
      image: this.form.image,
      category: this.form.category,
      discount: Number(this.form.discount),
      enabled: this.form.enabled,
      colors,
    };

    this.saving = true;
    const req =
      this.editingId != null
        ? this.api.updateProduct({ ...payload, id: this.editingId })
        : this.api.addProduct(payload);

    req.subscribe({
      next: (res) => {
        this.saving = false;
        if (res.status === 'success') {
          this.showMessage(this.editingId ? 'Product updated' : 'Product added', 'success');
          this.closeForm();
          this.loadProducts();
        } else {
          this.showMessage(res.message || 'Save failed', 'error');
        }
      },
      error: (err) => {
        this.saving = false;
        this.showMessage(err?.error?.message || 'Save failed', 'error');
      },
    });
  }

  deleteProduct(id: number): void {
    if (!confirm('Delete this product?')) return;
    this.api.deleteProduct(id).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          this.loadProducts();
          this.showMessage('Product deleted', 'success');
        }
      },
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
