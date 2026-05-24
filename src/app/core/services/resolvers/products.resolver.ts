import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable, map } from 'rxjs';
import { ApiService } from '../api/api.service';
import { ApiResponse, Product } from '@core/models/api.models';
import { Product as StoreProduct } from '@core/models/product.model';
import { normalizeProducts } from '@core/utils/product.util';

@Injectable({
  providedIn: 'root',
})
export class ProductsResolver implements Resolve<ApiResponse<Product[]>> {
  constructor(private api: ApiService) {}

  resolve(): Observable<ApiResponse<Product[]>> {
    return this.api.getProducts().pipe(
      map((res) => ({
        ...res,
        data: res.data ? normalizeProducts(res.data as unknown as StoreProduct[]) : [],
      })),
    );
  }
}
