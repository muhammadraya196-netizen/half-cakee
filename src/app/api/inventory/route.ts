import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";
import { getInventorySummary, getOutletStockPaginated } from "@/server/inventory/inventory-service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const view = searchParams.get("view");

    if (view === "summary") {
      const summary = await getInventorySummary();
      return NextResponse.json(summary);
    }

    const page = Number(searchParams.get("page") ?? "1");
    const pageSize = Number(searchParams.get("pageSize") ?? "10");
    const outletId = searchParams.get("outletId") ?? undefined;
    const search = searchParams.get("search") ?? "";

    const data = await getOutletStockPaginated({
      page: Number.isFinite(page) ? page : 1,
      pageSize: Number.isFinite(pageSize) ? pageSize : 10,
      outletId,
      search
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("[GET /api/inventory]", error);
    return NextResponse.json({ message: "Failed to fetch inventory." }, { status: 500 });
  }
}
