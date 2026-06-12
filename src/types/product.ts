export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export type ProductSort =
  | "latest"
  | "oldest"
  | "highest_stock"
  | "lowest_stock"
  | "highest_price"
  | "lowest_price";

export type ProductListItem = {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  categoryId?: string;
  image: string;
  price: number;
  cost: number;
  stock: number;
  lowStockAt: number;
  active: boolean;
  stockStatus: StockStatus;
  outletId?: string;
  outletName?: string;
  createdAt?: string;
};

export type ProductOutletStock = {
  outletId: string;
  outletName: string;
  stock: number;
  lowStockAt: number;
};

export type ProductDetail = ProductListItem & {
  description: string;
  outletStock: ProductOutletStock[];
  createdAt: string;
  updatedAt: string;
};

export type UpdateProductPayload = {
  name: string;
  categoryId: string;
  barcode: string;
  sku: string;
  price: number;
  stock: number;
  description?: string;
  imageUrl: string;
  active?: boolean;
};

export type PaginatedProductsResponse = {
  items: ProductListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ProductQueryParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  outletId?: string;
  categoryId?: string;
  stockStatus?: StockStatus;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
};

export type CategoryOption = {
  id: string;
  name: string;
};

export type OutletOption = {
  id: string;
  name: string;
  city: string;
};

export type ProductMutationResult = {
  success: boolean;
  message: string;
  product?: ProductDetail;
  softDeleted?: boolean;
};
