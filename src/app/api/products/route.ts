import { NextResponse, type NextRequest } from "next/server";
import { getProductsPaginated } from "@/server/products/product-service";
import type { ProductSort, StockStatus } from "@/types/product";

export const dynamic = "force-dynamic";

const VALID_SORTS: ProductSort[] = [
  "latest", "oldest", "highest_stock", "lowest_stock", "highest_price", "lowest_price"
];

const VALID_STOCK_STATUS: StockStatus[] = ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const page = Number(searchParams.get("page") ?? "1");
    const pageSize = Number(searchParams.get("pageSize") ?? "10");
    const search = searchParams.get("search") ?? "";
    const outletId = searchParams.get("outletId") ?? undefined;
    const categoryId = searchParams.get("categoryId") ?? undefined;
    const stockStatus = searchParams.get("stockStatus") as StockStatus | null;
    const sort = searchParams.get("sort") as ProductSort | null;
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");

    const data = await getProductsPaginated({
      page: Number.isFinite(page) ? page : 1,
      pageSize: Number.isFinite(pageSize) ? pageSize : 10,
      search,
      outletId: outletId || undefined,
      categoryId: categoryId || undefined,
      stockStatus: stockStatus && VALID_STOCK_STATUS.includes(stockStatus) ? stockStatus : undefined,
      sort: sort && VALID_SORTS.includes(sort) ? sort : "latest",
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("[GET /api/products]", error);
    return NextResponse.json({ message: "Failed to fetch products." }, { status: 500 });
  }
}
