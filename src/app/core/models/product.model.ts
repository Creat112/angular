export interface ProductColor {
  id?: number;
  name: string;
  code: string;
  image?: string;
  images?: string[];
  stock?: number;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  discountPercentage?: number;
  image: string;
  description?: string;
  colors?: ProductColor[];
  stock?: number;
  in_stock?: boolean;
  enabled?: boolean;
  category?: string;
  displayImage?: string;
  selectedColor?: ProductColor;
}

export interface CartItem extends Product {
  quantity: number;
  product_id?: number;
  variant_id?: number;
}
