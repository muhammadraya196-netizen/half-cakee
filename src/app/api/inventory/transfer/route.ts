import { NextResponse, type NextRequest } from "next/server";
import { transferStock } from "@/server/inventory/inventory-service";
import type { StockTransferPayload } from "@/types/inventory";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as StockTransferPayload;

    if (!body.productId || !body.fromOutletId || !body.toOutletId || !body.quantity) {
      return NextResponse.json({ message: "Missing required fields." }, { status: 400 });
    }

    const result = await transferStock(body);
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    console.error("[POST /api/inventory/transfer]", error);
    return NextResponse.json({ message: "Failed to transfer stock." }, { status: 500 });
  }
}
