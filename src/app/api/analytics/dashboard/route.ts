import { NextResponse } from "next/server";
import { getDashboardAnalytics } from "@/server/analytics/analytics-service";

export async function GET() {
  try {
    const data = await getDashboardAnalytics();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[GET /api/analytics/dashboard]", error);
    return NextResponse.json({ message: "Failed to fetch dashboard analytics." }, { status: 500 });
  }
}
