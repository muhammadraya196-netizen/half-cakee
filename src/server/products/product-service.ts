import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getStockStatus } from "@/lib/stock";
import { getMockProductsPaginated } from "@/server/products/product-catalog";
import type {
  CategoryOption,
  PaginatedProductsResponse,
  ProductListItem,
  ProductQueryParams,
  ProductSort,
  StockStatus
} from "@/types/product";

const DEFAULT_PAGE_SIZE = 10;

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    category: true;
    inventory: { include: { outlet: true } };
  };
}>;

function mapProduct(product: ProductWithRelations, outletId?: string): ProductListItem {
  const inventoryRows = outletId
    ? product.inventory.filter((row) => row.outletId === outletId)
    : product.inventory;

  const stock = inventoryRows.reduce((sum, row) => sum + row.stock, 0);
  const lowStockAt =
    inventoryRows.length > 0
      ? Math.min(...inventoryRows.map((row) => row.lowStockAt))
      : 10;
  const outlet = inventoryRows[0]?.outlet;

  return {
    id: product.id,
    name: product.name,
    sku: product.sku,
    barcode: product.barcode,
    category: product.category.name,
    categoryId: product.categoryId,
    image: product.imageUrl,
    price: Number(product.price),
    cost: Number(product.cost),
    stock,
    lowStockAt,
    active: product.active,
    stockStatus: getStockStatus(stock, lowStockAt),
    outletId: outlet?.id,
    outletName: outlet?.name
  };
}

function buildSearchFilter(search: string): Prisma.ProductWhereInput | undefined {
  const query = search.trim();
  if (!query) return undefined;

  return {
    OR: [
      { name: { contains: query, mode: "insensitive" } },
      { sku: { contains: query, mode: "insensitive" } },
      { barcode: { contains: query, mode: "insensitive" } },
      { category: { name: { contains: query, mode: "insensitive" } } }
    ]
  };
}

async function getProductIdsByStockStatus(
  stockStatus: StockStatus,
  outletId?: string
): Promise<string[] | null> {
  const inventories = await prisma.inventory.findMany({
    where: outletId ? { outletId } : undefined,
    select: { productId: true, stock: true, lowStockAt: true, outletId: true }
  });

  const stockByProduct = new Map<string, { stock: number; lowStockAt: number }>();

  for (const row of inventories) {
    const current = stockByProduct.get(row.productId) ?? { stock: 0, lowStockAt: row.lowStockAt };
    current.stock += row.stock;
    current.lowStockAt = Math.min(current.lowStockAt, row.lowStockAt);
    stockByProduct.set(row.productId, current);
  }

  const matchingIds: string[] = [];

  for (const [productId, { stock, lowStockAt }] of stockByProduct) {
    const status = getStockStatus(stock, lowStockAt);
    if (status === stockStatus) matchingIds.push(productId);
  }

  if (stockStatus === "OUT_OF_STOCK") {
    const allProducts = await prisma.product.findMany({ select: { id: true } });
    const withInventory = new Set(stockByProduct.keys());
    for (const product of allProducts) {
      if (!withInventory.has(product.id)) matchingIds.push(product.id);
    }
  }

  return matchingIds;
}

function buildOrderBy(sort: ProductSort): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "oldest":
      return { id: "asc" };
    case "latest":
      return { id: "desc" };
    case "highest_price":
      return { price: "desc" };
    case "lowest_price":
      return { price: "asc" };
    case "highest_stock":
    case "lowest_stock":
    default:
      return { name: "asc" };
  }
}

async function getProductsSortedByStock(
  where: Prisma.ProductWhereInput,
  sort: "highest_stock" | "lowest_stock",
  outletId: string | undefined,
  skip: number,
  take: number
): Promise<{ products: ProductWithRelations[]; total: number }> {
  const inventories = await prisma.inventory.findMany({
    where: {
      ...(outletId ? { outletId } : {}),
      product: where
    },
    select: { productId: true, stock: true }
  });

  const stockMap = new Map<string, number>();
  for (const row of inventories) {
    stockMap.set(row.productId, (stockMap.get(row.productId) ?? 0) + row.stock);
  }

  const sortedIds = Array.from(stockMap.entries())
    .sort((a, b) => (sort === "highest_stock" ? b[1] - a[1] : a[1] - b[1]))
    .map(([id]) => id);

  const total = await prisma.product.count({ where });
  const pageIds = sortedIds.slice(skip, skip + take);

  if (pageIds.length === 0) {
    const [products, count] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take,
        orderBy: { name: "asc" },
        include: {
          category: true,
          inventory: {
            where: outletId ? { outletId } : undefined,
            include: { outlet: true }
          }
        }
      }),
      prisma.product.count({ where })
    ]);
    return { products, total: count };
  }

  const products = await prisma.product.findMany({
    where: { id: { in: pageIds } },
    include: {
      category: true,
      inventory: {
        where: outletId ? { outletId } : undefined,
        include: { outlet: true }
      }
    }
  });

  const orderMap = new Map(pageIds.map((id, index) => [id, index]));
  products.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));

  return { products, total };
}

export async function getProductsPaginated(
  params: ProductQueryParams = {}
): Promise<PaginatedProductsResponse> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? DEFAULT_PAGE_SIZE));
  const skip = (page - 1) * pageSize;
  const take = pageSize;
  const sort = params.sort ?? "latest";

  const filters: Prisma.ProductWhereInput[] = [];

  const searchFilter = buildSearchFilter(params.search ?? "");
  if (searchFilter) filters.push(searchFilter);

  if (params.categoryId) {
    filters.push({ categoryId: params.categoryId });
  }

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    filters.push({
      price: {
        ...(params.minPrice !== undefined ? { gte: params.minPrice } : {}),
        ...(params.maxPrice !== undefined ? { lte: params.maxPrice } : {})
      }
    });
  }

  if (params.outletId) {
    filters.push({ inventory: { some: { outletId: params.outletId } } });
  }

  try {
    if (params.stockStatus) {
      const stockIds = await getProductIdsByStockStatus(params.stockStatus, params.outletId);
      if (stockIds && stockIds.length === 0) {
        return { items: [], total: 0, page, pageSize, totalPages: 1 };
      }
      if (stockIds) filters.push({ id: { in: stockIds } });
    }

    const where: Prisma.ProductWhereInput = filters.length > 0 ? { AND: filters } : {};

    let products: ProductWithRelations[];
    let total: number;

    if (sort === "highest_stock" || sort === "lowest_stock") {
      const result = await getProductsSortedByStock(where, sort, params.outletId, skip, take);
      products = result.products;
      total = result.total;
    } else {
      [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          skip,
          take,
          orderBy: buildOrderBy(sort),
          include: {
            category: true,
            inventory: {
              where: params.outletId ? { outletId: params.outletId } : undefined,
              include: { outlet: true }
            }
          }
        }),
        prisma.product.count({ where })
      ]);
    }

    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    return {
      items: products.map((product) => mapProduct(product, params.outletId)),
      total,
      page,
      pageSize,
      totalPages
    };
  } catch (error) {
    console.warn("[getProductsPaginated] Falling back to mock catalog:", error);
    return getMockProductsPaginated({
      page,
      pageSize,
      search: params.search,
      categoryId: params.categoryId,
      stockStatus: params.stockStatus,
      outletId: params.outletId,
      minPrice: params.minPrice,
      maxPrice: params.maxPrice,
      sort
    });
  }
}

export async function getCategories(): Promise<CategoryOption[]> {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true }
    });
    return categories;
  } catch {
    const unique = [...new Set(
      (await import("@/server/products/product-catalog")).productCatalogSeed.map((p) => p.category)
    )];
    return unique.map((name, i) => ({ id: `cat-${i}`, name }));
  }
}
