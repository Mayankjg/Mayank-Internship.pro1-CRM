// Product Types
export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  sku: string;
  category?: string;
  stock: number;
  imageUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// API Response Types
export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateProductPayload {
  name: string;
  description?: string;
  price: number;
  sku: string;
  category?: string;
  stock: number;
  imageUrl?: string;
  isActive?: boolean;
}

export interface UpdateProductPayload extends Partial<CreateProductPayload> {
  id: number;
}

// Filter Types
export interface ProductFilters {
  category?: string[];
  priceMin?: number;
  priceMax?: number;
  inStock?: boolean;
  isActive?: boolean;
  search?: string;
}
