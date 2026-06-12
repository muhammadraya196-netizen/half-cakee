import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";
import { getStockLogs } from "@/server/inventory/inventory-service";

export async function GET(request: NextRequest) {
  try {
    const limit = Number(request.nextUrl.searchParams.get("limit") ?? "20");
    const logs = await getStockLogs(Number.isFinite(limit) ? limit : 20);
    return NextResponse.json(logs);
  } catch (error) {
    console.error("[GET /api/inventory/logs]", error);
    return NextResponse.json({ message: "Failed to fetch stock logs." }, { status: 500 });
  }
}
