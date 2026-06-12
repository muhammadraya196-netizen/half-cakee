import { NextResponse } from "next/server";
import { getOutlets } from "@/server/outlets/outlet-service";

export async function GET() {
  try {
    const outlets = await getOutlets();
    return NextResponse.json(outlets);
  } catch (error) {
    console.error("[GET /api/outlets]", error);
    return NextResponse.json({ message: "Failed to fetch outlets." }, { status: 500 });
  }
}
