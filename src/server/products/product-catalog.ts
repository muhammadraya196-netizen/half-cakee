import { getStockStatus } from "@/lib/stock";
import type {
  ProductDetail,
  ProductListItem,
  ProductSort,
  StockStatus,
  UpdateProductPayload
} from "@/types/product";
export const productCatalogSeed: Array<{
  name: string;
  sku: string;
  barcode: string;
  category: string;
  imageUrl: string;
  price: number;
  cost: number;
  stock: number;
  lowStockAt: number;
  active?: boolean;
}> = [
  {
    name: "Ray Signature Chocolate Cake",
    sku: "RAY-CAK-001",
    barcode: "899700100001",
    category: "Cake",
    imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80",
    price: 185000,
    cost: 92000,
    stock: 18,
    lowStockAt: 8
  },
  {
    name: "Strawberry Chantilly Slice",
    sku: "RAY-CAK-014",
    barcode: "899700100014",
    category: "Cake",
    imageUrl: "https://images.unsplash.com/photo-1622621746668-59fb299bc4d7?auto=format&fit=crop&w=900&q=80",
    price: 42000,
    cost: 19000,
    stock: 34,
    lowStockAt: 12
  },
  {
    name: "Butter Croissant",
    sku: "RAY-PAS-021",
    barcode: "899700100021",
    category: "Pastry",
    imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80",
    price: 28000,
    cost: 11000,
    stock: 42,
    lowStockAt: 15
  },
  {
    name: "Iced Latte",
    sku: "RAY-COF-007",
    barcode: "899700100007",
    category: "Coffee",
    imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80",
    price: 36000,
    cost: 12000,
    stock: 86,
    lowStockAt: 25
  },
  {
    name: "Pandan Klepon Cake",
    sku: "RAY-CAK-033",
    barcode: "899700100033",
    category: "Cake",
    imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80",
    price: 155000,
    cost: 76000,
    stock: 7,
    lowStockAt: 8
  },
  {
    name: "Macaron Gift Box",
    sku: "RAY-DES-018",
    barcode: "899700100018",
    category: "Dessert",
    imageUrl: "https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&w=900&q=80",
    price: 98000,
    cost: 42000,
    stock: 23,
    lowStockAt: 10
  },
  {
    name: "Cinnamon Roll",
    sku: "RAY-BRD-005",
    barcode: "899700100005",
    category: "Bread",
    imageUrl: "https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=900&q=80",
    price: 32000,
    cost: 13000,
    stock: 28,
    lowStockAt: 12
  },
  {
    name: "Sweet Couple Package",
    sku: "RAY-BUN-002",
    barcode: "899700100102",
    category: "Bundle",
    imageUrl: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80",
    price: 120000,
    cost: 54000,
    stock: 20,
    lowStockAt: 8
  },
  {
    name: "Red Velvet Cupcake",
    sku: "RAY-CAK-041",
    barcode: "899700100041",
    category: "Cake",
    imageUrl: "https://images.unsplash.com/photo-1614707267537-b85daf70f64d?auto=format&fit=crop&w=900&q=80",
    price: 38000,
    cost: 16000,
    stock: 52,
    lowStockAt: 15
  },
  {
    name: "Espresso Double Shot",
    sku: "RAY-COF-012",
    barcode: "899700100012",
    category: "Coffee",
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80",
    price: 28000,
    cost: 9000,
    stock: 120,
    lowStockAt: 30
  },
  {
    name: "Almond Danish",
    sku: "RAY-PAS-028",
    barcode: "899700100028",
    category: "Pastry",
    imageUrl: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=80",
    price: 34000,
    cost: 14000,
    stock: 31,
    lowStockAt: 12
  },
  {
    name: "Tiramisu Slice",
    sku: "RAY-DES-022",
    barcode: "899700100022",
    category: "Dessert",
    imageUrl: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80",
    price: 52000,
    cost: 23000,
    stock: 19,
    lowStockAt: 10
  },
  {
    name: "Sourdough Loaf",
    sku: "RAY-BRD-011",
    barcode: "899700100011",
    category: "Bread",
    imageUrl: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=900&q=80",
    price: 45000,
    cost: 18000,
    stock: 16,
    lowStockAt: 8
  },
  {
    name: "Matcha Roll Cake",
    sku: "RAY-CAK-052",
    barcode: "899700100052",
    category: "Cake",
    imageUrl: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80",
    price: 68000,
    cost: 28000,
    stock: 14,
    lowStockAt: 8
  },
  {
    name: "Caramel Macchiato",
    sku: "RAY-COF-019",
    barcode: "899700100019",
    category: "Coffee",
    imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80",
    price: 42000,
    cost: 14000,
    stock: 64,
    lowStockAt: 20
  },
  {
    name: "Cheese Puff Pastry",
    sku: "RAY-PAS-035",
    barcode: "899700100035",
    category: "Pastry",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
    price: 26000,
    cost: 10000,
    stock: 38,
    lowStockAt: 12
  },
  {
    name: "Lava Chocolate Pudding",
    sku: "RAY-DES-031",
    barcode: "899700100031",
    category: "Dessert",
    imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80",
    price: 48000,
    cost: 21000,
    stock: 22,
    lowStockAt: 10
  },
  {
    name: "Whole Wheat Baguette",
    sku: "RAY-BRD-018",
    barcode: "899700100118",
    category: "Bread",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
    price: 29000,
    cost: 11000,
    stock: 25,
    lowStockAt: 10
  },
  {
    name: "Family Celebration Bundle",
    sku: "RAY-BUN-008",
    barcode: "899700100108",
    category: "Bundle",
    imageUrl: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80",
    price: 245000,
    cost: 118000,
    stock: 11,
    lowStockAt: 6
  },
  {
    name: "Blueberry Cheesecake",
    sku: "RAY-CAK-067",
    barcode: "899700100067",
    category: "Cake",
    imageUrl: "https://images.unsplash.com/photo-1524351199678-941a58a3df50?auto=format&fit=crop&w=900&q=80",
    price: 175000,
    cost: 82000,
    stock: 9,
    lowStockAt: 8
  }
];

const categoryIdMap = new Map(
  [...new Set(productCatalogSeed.map((item) => item.category))].map((name, index) => [name, `cat-${index}`])
);

type MockCatalogItem = (typeof productCatalogSeed)[number] & { active?: boolean };

let mockCatalog: MockCatalogItem[] = productCatalogSeed.map((item) => ({ ...item, active: item.active ?? true }));
const mockDeletedIds = new Set<string>();
const mockMeta = new Map<string, { description: string; createdAt: string; updatedAt: string }>();

export function toProductListItem(product: (typeof productCatalogSeed)[number]): ProductListItem {
  const stock = product.stock;
  const lowStockAt = product.lowStockAt;
  return {
    id: `mock-${product.sku}`,
    name: product.name,
    sku: product.sku,
    barcode: product.barcode,
    category: product.category,
    categoryId: categoryIdMap.get(product.category),
    image: product.imageUrl,
    price: product.price,
    cost: product.cost,
    stock,
    lowStockAt,
    active: product.active ?? true,
    stockStatus: getStockStatus(stock, lowStockAt)
  };
}

function sortMockProducts(items: ProductListItem[], sort: ProductSort): ProductListItem[] {
  const sorted = [...items];
  switch (sort) {
    case "oldest":
      return sorted.sort((a, b) => a.id.localeCompare(b.id));
    case "latest":
      return sorted.sort((a, b) => b.id.localeCompare(a.id));
    case "highest_stock":
      return sorted.sort((a, b) => b.stock - a.stock);
    case "lowest_stock":
      return sorted.sort((a, b) => a.stock - b.stock);
    case "highest_price":
      return sorted.sort((a, b) => b.price - a.price);
    case "lowest_price":
      return sorted.sort((a, b) => a.price - b.price);
    default:
      return sorted.sort((a, b) => b.id.localeCompare(a.id));
  }
}

export function getMockProductsPaginated(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
  stockStatus?: StockStatus;
  outletId?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
}) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 10));
  const search = (params.search ?? "").trim().toLowerCase();
  const sort = params.sort ?? "latest";

  let filtered = mockCatalog
    .filter((item) => !mockDeletedIds.has(`mock-${item.sku}`))
    .map(toProductListItem);

  if (search) {
    filtered = filtered.filter((product) =>
      `${product.name} ${product.sku} ${product.barcode} ${product.category}`.toLowerCase().includes(search)
    );
  }

  if (params.categoryId) {
    filtered = filtered.filter((product) => product.categoryId === params.categoryId);
  }

  if (params.stockStatus) {
    filtered = filtered.filter((product) => product.stockStatus === params.stockStatus);
  }

  if (params.minPrice !== undefined) {
    filtered = filtered.filter((product) => product.price >= params.minPrice!);
  }

  if (params.maxPrice !== undefined) {
    filtered = filtered.filter((product) => product.price <= params.maxPrice!);
  }

  filtered = sortMockProducts(filtered, sort);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const skip = (page - 1) * pageSize;
  const items = filtered.slice(skip, skip + pageSize);

  return {
    items,
    total,
    pageSize,
    page,
    totalPages
  };
}

function getMockMeta(id: string) {
  if (!mockMeta.has(id)) {
    const now = new Date().toISOString();
    mockMeta.set(id, {
      description: "Premium bakery product from Ray Cake catalog.",
      createdAt: now,
      updatedAt: now
    });
  }
  return mockMeta.get(id)!;
}

function findMockItemById(id: string) {
  const sku = id.replace(/^mock-/, "");
  return mockCatalog.find((item) => item.sku === sku && !mockDeletedIds.has(id));
}

export function getMockProductDetail(id: string): ProductDetail | null {
  const item = findMockItemById(id);
  if (!item) return null;

  const listItem = toProductListItem(item);
  const meta = getMockMeta(id);

  return {
    ...listItem,
    description: meta.description,
    outletStock: [
      { outletId: "out_ray_sudirman", outletName: "Ray Cake Sudirman", stock: item.stock, lowStockAt: item.lowStockAt },
      { outletId: "out_ray_kemang", outletName: "Ray Cake Kemang", stock: Math.max(0, item.stock - 4), lowStockAt: item.lowStockAt },
      { outletId: "out_ray_bandung", outletName: "Ray Cake Bandung", stock: Math.max(0, item.stock - 8), lowStockAt: item.lowStockAt }
    ],
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt
  };
}

export function updateMockProduct(id: string, payload: UpdateProductPayload): ProductDetail | null {
  const item = findMockItemById(id);
  if (!item) return null;

  const categoryName = [...categoryIdMap.entries()].find(([, catId]) => catId === payload.categoryId)?.[0] ?? item.category;
  const oldSku = item.sku;

  Object.assign(item, {
    name: payload.name,
    sku: payload.sku,
    barcode: payload.barcode,
    category: categoryName,
    imageUrl: payload.imageUrl,
    price: payload.price,
    stock: payload.stock,
    active: payload.active ?? item.active ?? true
  });

  const meta = getMockMeta(id);
  if (payload.description !== undefined) meta.description = payload.description;
  meta.updatedAt = new Date().toISOString();

  if (payload.sku !== oldSku) {
    const newId = `mock-${payload.sku}`;
    mockMeta.set(newId, { ...meta });
    mockMeta.delete(id);
    return getMockProductDetail(newId);
  }

  return getMockProductDetail(id);
}

export function deleteMockProduct(id: string): boolean {
  if (!findMockItemById(id)) return false;
  mockDeletedIds.add(id);
  return true;
}
