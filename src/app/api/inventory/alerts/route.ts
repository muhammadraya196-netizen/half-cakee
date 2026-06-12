import { NextResponse } from "next/server";
import { getStockAlerts } from "@/server/inventory/inventory-service";

export async function GET() {
  try {
    const alerts = await getStockAlerts();
    return NextResponse.json(alerts);
  } catch (error) {
    console.error("[GET /api/inventory/alerts]", error);
    return NextResponse.json({ message: "Failed to fetch stock alerts." }, { status: 500 });
  }
}
