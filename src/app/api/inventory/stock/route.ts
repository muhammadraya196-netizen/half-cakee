import { NextResponse, type NextRequest } from "next/server";
import { adjustStock } from "@/server/inventory/inventory-service";
import type { StockMovementPayload } from "@/types/inventory";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as StockMovementPayload;

    if (!body.productId || !body.outletId || !body.quantity || !body.type) {
      return NextResponse.json({ message: "Missing required fields." }, { status: 400 });
    }

    const result = await adjustStock(body);
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    console.error("[POST /api/inventory/stock]", error);
    return NextResponse.json({ message: "Failed to adjust stock." }, { status: 500 });
  }
}
